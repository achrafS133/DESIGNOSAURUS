import path from "node:path";
import { pathToFileURL } from "node:url";

export type ThemeSelection = { industry?: string; mode?: string };

type EngineModule = {
  generatePage: (input: ThemeSelection & { prompt?: string }) => Promise<unknown>;
  loadPreviewTheme: (input: ThemeSelection) => Promise<unknown>;
};

export async function loadEngine(): Promise<EngineModule> {
  const href = pathToFileURL(path.join(process.cwd(), "server", "generate.mjs")).href;
  const importer = new Function("specifier", "return import(specifier)") as (specifier: string) => Promise<EngineModule>;
  return importer(href);
}
