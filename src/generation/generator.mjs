import { compileDocument } from "./compile.mjs";
import { resolveProvider } from "./provider.mjs";
import { validateDocument } from "./schema.mjs";

export function generateFromPrompt(prompt, options = {}) {
  const started = performance.now();
  const provider = resolveProvider(options.provider);
  const filled = provider.fill(prompt);
  if (filled && typeof filled.then === "function") {
    throw new Error("Generation provider fill must return a document synchronously");
  }
  const document = validateDocument(filled);
  const source = compileDocument(document);
  return {
    document,
    source,
    industry: document.industry,
    mode: document.mode,
    pageType: document.pageType,
    title: document.title,
    providerId: provider.id,
    durationMs: performance.now() - started
  };
}
