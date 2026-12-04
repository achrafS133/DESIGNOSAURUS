import { readFile } from "node:fs/promises";
import { resolveTheme } from "./resolve.mjs";
export const INDUSTRIES = Object.freeze(["fintech", "healthtech", "devtools", "ecommerce"]);
export const MODES = Object.freeze(["light", "dark"]);
export const isIndustry = value => INDUSTRIES.includes(value);
export const isMode = value => MODES.includes(value);
export function defaultMode(industry) {
  if (!isIndustry(industry)) throw new Error("Unsupported industry: " + industry);
  return industry === "devtools" ? "dark" : "light";
}
const read = async path => JSON.parse(await readFile(new URL("../../tokens/" + path, import.meta.url), "utf8"));
export async function loadTheme(industry, mode = defaultMode(industry)) {
  if (!isIndustry(industry)) throw new Error("Unsupported industry: " + industry);
  if (!isMode(mode)) throw new Error("Unsupported mode: " + mode);
  const [primitive, semantic, base] = await Promise.all([
    read("primitive.json"), read("semantic.json"), read("contexts/" + industry + ".json")
  ]);
  if (mode === defaultMode(industry)) return resolveTheme(primitive, semantic, base);
  const overrides = await read("modes/" + industry + "/" + mode + ".json");
  resolveTheme(primitive, semantic, base);
  resolveTheme(primitive, semantic, overrides);
  const context = structuredClone(base);
  for (const [group, tokens] of Object.entries(overrides)) {
    context[group] = { ...context[group], ...tokens };
  }
  return resolveTheme(primitive, semantic, context);
}
