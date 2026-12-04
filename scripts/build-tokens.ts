import { buildTheme } from "../src/compiler/build.js";
import { INDUSTRIES, MODES, isIndustry, isMode } from "../src/compiler/types.js";
async function main() {
  const [industry = "all", mode = "all"] = process.argv.slice(2);
  if ((industry !== "all" && !isIndustry(industry)) || (mode !== "all" && !isMode(mode)) || process.argv.length > 4) {
    throw new Error("Usage: pnpm build:tokens [all|" + INDUSTRIES.join("|") + "] [all|" + MODES.join("|") + "]");
  }
  for (const selectedIndustry of industry === "all" ? INDUSTRIES : [industry]) {
    for (const selectedMode of mode === "all" ? MODES : [mode]) {
      const result = await buildTheme(selectedIndustry, "dist", selectedMode);
      console.log(`Built ${result.industry}/${result.mode}: ${result.outputDirectory}`);
    }
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
