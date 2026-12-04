import StyleDictionary from "style-dictionary";
import { resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import { resolveTheme } from "../tokens/resolve.mjs";
import { isIndustry, type Industry, type BuildResult, type DesignToken } from "./types.js";
import "./formats.js";

const tokenDirectory = fileURLToPath(new URL("../../tokens/", import.meta.url));
const readJson = async (path: string): Promise<unknown> => JSON.parse(await readFile(path, "utf8"));
interface TokenTree { [key: string]: TokenTree | DesignToken }
function nestTokens(tokens: Record<string, DesignToken>): TokenTree {
  const result: TokenTree = {};
  for (const [name, token] of Object.entries(tokens)) {
    const parts = name.split(".");
    let current = result;
    for (const [index, part] of parts.entries()) {
      if (!/^[a-zA-Z][a-zA-Z0-9-]*$/.test(part) || ["constructor", "prototype", "__proto__"].includes(part)) throw new Error(`Invalid token path: ${name}`);
      if (index === parts.length - 1) {
        if (Object.hasOwn(current, part)) throw new Error(`Conflicting token path: ${name}`);
        current[part] = token;
      } else {
        if (!Object.hasOwn(current, part)) current[part] = {};
        const child = current[part];
        if ("$value" in child) throw new Error(`Conflicting token path: ${name}`);
        current = child as TokenTree;
      }
    }
  }
  return result;
}
export async function buildTheme(industry: Industry, outputRoot = "dist"): Promise<BuildResult> {
  if (!isIndustry(industry)) throw new Error(`Unsupported industry: ${industry}`);
  const [primitives, semantics, context] = await Promise.all([
    readJson(resolve(tokenDirectory, "primitive.json")),
    readJson(resolve(tokenDirectory, "semantic.json")),
    readJson(resolve(tokenDirectory, "contexts", industry + ".json"))
  ]);
  const outputDirectory = resolve(outputRoot, industry);
  const dictionary = new StyleDictionary({
    usesDtcg: true,
    tokens: nestTokens(resolveTheme(primitives, semantics, context)),
    platforms: {
      css: {
        buildPath: outputDirectory + sep,
        files: [
          { destination: "theme.css", format: "designosaurus/css" },
          { destination: "tailwind.css", format: "designosaurus/tailwind" }
        ]
      }
    }
  });
  await dictionary.buildAllPlatforms();
  return { industry, outputDirectory };
}
