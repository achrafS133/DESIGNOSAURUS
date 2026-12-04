import StyleDictionary from "style-dictionary";
import { resolve, sep } from "node:path";
import { loadTheme } from "../tokens/load.mjs";
import { defaultMode, type Industry, type Mode, type BuildResult, type DesignToken } from "./types.js";
import "./formats.js";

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
export async function buildTheme(industry: Industry, outputRoot = "dist", mode: Mode = defaultMode(industry)): Promise<BuildResult> {
  const tokens = await loadTheme(industry, mode);
  const outputDirectory = resolve(outputRoot, industry, mode);
  const dictionary = new StyleDictionary({
    usesDtcg: true,
    tokens: nestTokens(tokens),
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
  return { industry, mode, outputDirectory };
}
