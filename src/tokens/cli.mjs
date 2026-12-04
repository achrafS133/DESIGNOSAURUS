import { INDUSTRIES, MODES, isIndustry, isMode, loadTheme } from "./load.mjs";
try {
  const [industry, mode] = process.argv.slice(2);
  if (!isIndustry(industry) || (mode !== undefined && !isMode(mode)) || process.argv.length > 4) {
    throw new Error("Usage: pnpm theme <" + INDUSTRIES.join("|") + "> [" + MODES.join("|") + "]");
  }
  console.log(JSON.stringify(await loadTheme(industry, mode), null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
