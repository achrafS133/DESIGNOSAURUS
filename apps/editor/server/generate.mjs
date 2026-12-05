import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { readFile } from "node:fs/promises";
import { previewCss } from "./preview-css.mjs";

const root = path.resolve(process.cwd(), "../..");

const { generateFromPrompt } = await import(pathToFileURL(path.join(root, "src/generation/generator.mjs")).href);
const { compileDocument } = await import(pathToFileURL(path.join(root, "src/generation/compile.mjs")).href);
const { validateUi } = await import(pathToFileURL(path.join(root, "src/pipeline/index.mjs")).href);

function compileTheme(industry, mode) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ["--import", "tsx", "scripts/build-tokens.ts", industry, mode], {
      cwd: root,
      stdio: ["ignore", "pipe", "pipe"]
    });
    let stderr = "";
    child.stderr.on("data", chunk => { stderr += chunk; });
    child.on("error", reject);
    child.on("exit", code => {
      if (code === 0) resolve();
      else reject(new Error(stderr.trim() || "Theme build failed"));
    });
  });
}

const INDUSTRIES = new Set(["fintech", "healthtech", "devtools", "ecommerce"]);
const MODES = new Set(["light", "dark"]);
const themes = new Map();

export function summarizeStage(stage) {
  const report = stage.report ?? {};
  const issues = [];
  if (typeof report.message === "string" && report.message) issues.push(report.message);
  if (Array.isArray(report.issues)) {
    for (const issue of report.issues) {
      const label = [issue.code, issue.detail].filter(Boolean).join(": ");
      issues.push(issue.line ? `${label} (line ${issue.line})` : label);
    }
  }
  if (Array.isArray(report.checks)) {
    for (const check of report.checks) {
      if (check.pass !== false) continue;
      const ratio = Number.isFinite(check.wcag) ? `${Number(check.wcag).toFixed(2)}:1` : "below the threshold";
      issues.push(`${check.foreground} on ${check.background} is ${ratio}`);
    }
  }
  for (const finding of [...(report.violations ?? []), ...(report.incomplete ?? [])]) {
    const target = Array.isArray(finding.nodes?.[0]?.target) ? finding.nodes[0].target.join(" ") : "";
    issues.push([finding.id, finding.suggestion || finding.help || finding.description, target].filter(Boolean).join(" — "));
  }
  if (Array.isArray(report.missingRules)) {
    for (const id of report.missingRules) issues.push(`Missing accessibility result: ${id}`);
  }
  if (stage.status !== "passed" && issues.length === 0) issues.push("This stage failed.");
  return { name: stage.name, status: stage.status, issues };
}

function assertTheme(industry, mode) {
  if (!INDUSTRIES.has(industry) || !MODES.has(mode)) throw new Error("Choose a supported industry and appearance.");
}

function themeFiles(industry, mode) {
  const key = `${industry}/${mode}`;
  if (!themes.has(key)) {
    themes.set(key, (async () => {
      const outputRoot = path.join(root, "dist");
      await compileTheme(industry, mode);
      const directory = path.join(outputRoot, industry, mode);
      const [themeCss, tailwindCss] = await Promise.all([
        readFile(path.join(directory, "theme.css"), "utf8"),
        readFile(path.join(directory, "tailwind.css"), "utf8")
      ]);
      return { themeCss, tailwindCss };
    })());
  }
  return themes.get(key);
}

export async function loadPreviewTheme(input) {
  const industry = input?.industry;
  const mode = input?.mode;
  assertTheme(industry, mode);
  const theme = await themeFiles(industry, mode);
  return {
    industry,
    mode,
    themeCss: theme.themeCss,
    tailwindCss: theme.tailwindCss,
    previewCss: previewCss(theme.themeCss)
  };
}

export async function generatePage(input) {
  const prompt = typeof input?.prompt === "string" ? input.prompt.trim() : "";
  const industry = input?.industry;
  const mode = input?.mode;
  if (!prompt || prompt.length > 500) throw new Error("Enter a prompt of 1 to 500 characters.");
  assertTheme(industry, mode);

  const started = performance.now();
  const generated = generateFromPrompt(prompt);
  const document = { ...generated.document, industry, mode };
  const source = compileDocument(document);
  const report = await validateUi({
    source,
    industry,
    mode,
    title: document.title,
    repair: true
  });
  const theme = await themeFiles(industry, mode);
  return {
    pass: report.pass,
    status: report.status,
    stages: report.stages.map(summarizeStage),
    source: report.candidate?.source ?? null,
    title: document.title,
    pageType: document.pageType,
    industry,
    mode,
    detected: {
      industry: generated.industry,
      mode: generated.mode,
      pageType: generated.pageType
    },
    themeCss: theme.themeCss,
    tailwindCss: theme.tailwindCss,
    previewCss: previewCss(theme.themeCss),
    providerId: generated.providerId,
    durationMs: Math.round(performance.now() - started)
  };
}
