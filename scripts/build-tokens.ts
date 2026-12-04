import { buildTheme } from "../src/compiler/build.js";
import { INDUSTRIES, isIndustry } from "../src/compiler/types.js";

async function main() {
  const argument = process.argv[2] ?? "all";
  if (argument !== "all" && !isIndustry(argument)) throw new Error("Usage: pnpm build:tokens [all|" + INDUSTRIES.join("|") + "]");
  for (const industry of argument === "all" ? INDUSTRIES : [argument]) {
    const result = await buildTheme(industry);
    console.log(`Built ${result.industry}: ${result.outputDirectory}`);
  }
}
main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
