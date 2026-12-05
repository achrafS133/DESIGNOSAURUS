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

function assertTheme(industry, mode) {
  if (!INDUSTRIES.has(industry) || !MODES.has(mode)) throw new Error("Choose a supported industry and appearance.");
}

async function compileValidatedPage(document, industry, mode, useComponents) {
  const source = compileDocument(document, { components: useComponents });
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
    stages: report.stages.map(stage => ({
      name: stage.name,
      status: stage.status,
      message: stage.report?.message ?? null
    })),
    source: report.candidate?.source ?? null,
    themeCss: theme.themeCss,
    tailwindCss: theme.tailwindCss,
    previewCss: previewCss(theme.themeCss)
  };
}

export async function recompilePage(input) {
  const document = input?.document;
  const industry = input?.industry;
  const mode = input?.mode;
  const useComponents = input?.useComponents === true;
  if (!document || typeof document !== "object") throw new Error("A UI document is required.");
  assertTheme(industry, mode);
  const started = performance.now();
  const compiled = await compileValidatedPage({ ...document, industry, mode }, industry, mode, useComponents);
  return {
    ...compiled,
    title: document.title,
    pageType: document.pageType,
    industry,
    mode,
    document,
    useComponents,
    durationMs: Math.round(performance.now() - started)
  };
}

export async function restorePage(input) {
  const source = typeof input?.source === "string" ? input.source : "";
  const industry = input?.industry;
  const mode = input?.mode;
  const title = typeof input?.title === "string" && input.title.trim() ? input.title.trim() : "Restored page";
  const useComponents = input?.useComponents === true;
  const document = input?.document ?? null;
  if (!source.trim()) throw new Error("Saved source is required.");
  assertTheme(industry, mode);

  const started = performance.now();
  const report = await validateUi({ source, industry, mode, title, repair: true });
  const theme = await themeFiles(industry, mode);
  const pageType = typeof document?.pageType === "string" ? document.pageType : "landing";
  return {
    pass: report.pass,
    status: report.status,
    stages: report.stages.map(stage => ({
      name: stage.name,
      status: stage.status,
      message: stage.report?.message ?? null
    })),
    source: report.candidate?.source ?? source,
    title,
    pageType,
    industry,
    mode,
    detected: { industry, mode, pageType },
    themeCss: theme.themeCss,
    tailwindCss: theme.tailwindCss,
    previewCss: previewCss(theme.themeCss),
    document,
    useComponents,
    durationMs: Math.round(performance.now() - started)
  };
}

export async function generatePage(input) {
  const prompt = typeof input?.prompt === "string" ? input.prompt.trim() : "";
  const industry = input?.industry;
  const mode = input?.mode;
  const useComponents = input?.useComponents === true;
  if (!prompt || prompt.length > 500) throw new Error("Enter a prompt of 1 to 500 characters.");
  assertTheme(industry, mode);

  const started = performance.now();
  const generated = generateFromPrompt(prompt);
  const document = { ...generated.document, industry, mode };
  const compiled = await compileValidatedPage(document, industry, mode, useComponents);
  return {
    ...compiled,
    title: document.title,
    pageType: document.pageType,
    industry,
    mode,
    detected: {
      industry: generated.industry,
      mode: generated.mode,
      pageType: generated.pageType
    },
    document,
    useComponents,
    providerId: generated.providerId,
    durationMs: Math.round(performance.now() - started)
  };
}
