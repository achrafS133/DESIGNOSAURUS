import { test } from "node:test";
import assert from "node:assert/strict";
import { classifyIntent } from "../src/generation/classifier.mjs";
import { compileDocument } from "../src/generation/compile.mjs";
import { generateFromPrompt } from "../src/generation/generator.mjs";
import { registry } from "../src/generation/registry.mjs";
import { validateDocument } from "../src/generation/schema.mjs";
import { classifyClass } from "../src/guardrails/policy.mjs";
import { validateUi } from "../src/pipeline/index.mjs";

test("classifier detects fintech and a form from bank login keywords", () => {
  const result = classifyIntent("login for my bank account");
  assert.equal(result.industry, "fintech");
  assert.equal(result.mode, "light");
  assert.equal(result.pageType, "form");
  assert.equal(result.confidence, "high");
});

test("care does not match inside careful", () => {
  const result = classifyIntent("careful planning");
  assert.equal(result.industry, "fintech");
  assert.equal(result.confidence, "low");
  assert.equal(result.pageType, "landing");
});

test("devtools stays dark unless the prompt says light", () => {
  assert.equal(classifyIntent("developer console").industry, "devtools");
  assert.equal(classifyIntent("developer console").mode, "dark");
  assert.equal(classifyIntent("light developer console").mode, "light");
});

test("registry classes are approved semantic utilities", () => {
  const lists = [
    registry.page.className,
    registry.section.className,
    registry.heading.className,
    registry.field.className,
    registry.button.className
  ];
  for (const list of lists) {
    for (const name of list.split(/\s+/)) assert.equal(classifyClass(name), null, name);
  }
});

test("each page type compiles and passes the pipeline", async () => {
  const cases = [
    ["login for my bank account", "fintech", "light", "form"],
    ["dark mode dashboard for developers", "devtools", "dark", "dashboard"],
    ["simple landing page for ecommerce", "ecommerce", "light", "landing"],
    ["product catalog for the store", "ecommerce", "light", "catalog"]
  ];
  for (const [prompt, industry, mode, pageType] of cases) {
    const generated = generateFromPrompt(prompt);
    assert.equal(generated.providerId, "offline", prompt);
    assert.equal(generated.industry, industry, prompt);
    assert.equal(generated.mode, mode, prompt);
    assert.equal(generated.pageType, pageType, prompt);
    assert.match(generated.source, /export const Page/);
    assert.equal(typeof generated.durationMs, "number");
    assert.ok(generated.durationMs >= 0);
    const report = await validateUi({
      source: generated.source,
      industry: generated.industry,
      mode: generated.mode,
      title: generated.title,
      repair: true
    });
    assert.equal(report.pass, true, `${prompt}\n${JSON.stringify(report.stages, null, 2)}`);
  }
});

test("schema rejects unknown fields and region kinds before compilation", () => {
  const valid = {
    title: "Account",
    industry: "fintech",
    mode: "light",
    pageType: "landing",
    regions: [{ kind: "hero", heading: "Welcome", body: "Ready.", button: "Start" }]
  };
  assert.throws(() => validateDocument({ ...valid, notes: "extra" }), /Invalid UI document/);
  assert.throws(() => compileDocument({
    ...valid,
    regions: [{ kind: "hero", heading: "Welcome", body: "Ready.", button: "Start", className: "bg-red-500" }]
  }), /Invalid UI document/);
  assert.throws(() => generateFromPrompt("ignored", {
    provider: {
      id: "bad",
      fill() {
        return {
          title: "Account",
          industry: "fintech",
          mode: "light",
          pageType: "landing",
          regions: [{ kind: "widget", heading: "Nope" }]
        };
      }
    }
  }), /Invalid UI document/);
});

test("healthtech hospital landing uses a richer multi-region layout", async () => {
  const generated = generateFromPrompt("i want front for hospital");
  assert.equal(generated.industry, "healthtech");
  assert.equal(generated.pageType, "landing");
  assert.equal(generated.title, "Hospital care portal");
  assert.equal(generated.document.regions.length, 4);
  assert.equal(generated.document.regions[0].kind, "hero");
  assert.match(generated.source, /Trusted hospital care/);
  const report = await validateUi({
    source: generated.source,
    industry: generated.industry,
    mode: generated.mode,
    title: generated.title,
    repair: true
  });
  assert.equal(report.pass, true, JSON.stringify(report.stages, null, 2));
});

test("healthtech appointment prompts compile as an appointment form", async () => {
  const generated = generateFromPrompt("book appointment at the clinic");
  assert.equal(generated.pageType, "form");
  assert.equal(generated.document.regions[0].heading, "Book an appointment");
  assert.deepEqual(generated.document.regions[0].fields, ["text", "email", "search"]);
  const report = await validateUi({
    source: generated.source,
    industry: generated.industry,
    mode: generated.mode,
    title: generated.title,
    repair: true
  });
  assert.equal(report.pass, true, JSON.stringify(report.stages, null, 2));
});

test("ecommerce product grid prompts use a hero plus product list", async () => {
  const generated = generateFromPrompt("product grid for my ecommerce store");
  assert.equal(generated.pageType, "catalog");
  assert.equal(generated.document.regions.length, 2);
  assert.equal(generated.document.regions[1].heading, "Product grid");
  assert.equal(generated.document.regions[1].items.length, 6);
  const report = await validateUi({
    source: generated.source,
    industry: generated.industry,
    mode: generated.mode,
    title: generated.title,
    repair: true
  });
  assert.equal(report.pass, true, JSON.stringify(report.stages, null, 2));
});

test("registry components compile and pass the validation pipeline", async () => {
  const generated = generateFromPrompt("login page for a bank");
  const source = compileDocument(generated.document, { components: true });
  assert.match(source, /PageShell/);
  assert.match(source, /PrimaryButton/);
  const report = await validateUi({
    source,
    industry: generated.industry,
    mode: generated.mode,
    title: generated.title,
    repair: true
  });
  assert.equal(report.pass, true, JSON.stringify(report.stages, null, 2));
});

test("an injected provider is schema-checked and compiled", async () => {
  const generated = generateFromPrompt("this prompt is ignored", {
    provider: {
      id: "fixture",
      fill() {
        return {
          title: "Tom & <Jerry> {ok}",
          industry: "healthtech",
          mode: "dark",
          pageType: "dashboard",
          regions: [{ kind: "card", heading: "Today", body: "No visits scheduled.", button: "Refresh" }]
        };
      }
    }
  });
  assert.equal(generated.providerId, "fixture");
  assert.equal(generated.industry, "healthtech");
  assert.equal(generated.mode, "dark");
  assert.equal(generated.title, "Tom & <Jerry> {ok}");
  assert.match(generated.source, /\{"Tom & <Jerry> \{ok\}"\}/);
  assert.match(generated.source, /bg-action-primary/);
  const report = await validateUi({
    source: generated.source,
    industry: generated.industry,
    mode: generated.mode,
    title: generated.title,
    repair: true
  });
  assert.equal(report.pass, true, JSON.stringify(report.stages, null, 2));
});
