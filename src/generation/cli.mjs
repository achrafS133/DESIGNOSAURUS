import { generateFromPrompt } from "./generator.mjs";
import { validateUi } from "../pipeline/index.mjs";
import { writeFile } from "node:fs/promises";

async function main() {
  const prompt = process.argv.slice(2).join(" ");
  if (!prompt) {
    console.error('Usage: npm run generate -- "describe the page you want"');
    process.exit(2);
  }
  const generated = generateFromPrompt(prompt);
  console.log("Classified:", {
    industry: generated.industry,
    mode: generated.mode,
    pageType: generated.pageType,
    provider: generated.providerId,
    durationMs: Math.round(generated.durationMs)
  });
  console.log("\n--- UI Document ---\n");
  console.log(JSON.stringify(generated.document, null, 2));
  console.log("\n--- Generated TSX ---\n");
  console.log(generated.source);

  const report = await validateUi({
    source: generated.source,
    industry: generated.industry,
    mode: generated.mode,
    title: generated.title,
    repair: true
  });

  console.log("\n--- Validation Report ---\n");
  console.log(JSON.stringify(report, null, 2));

  if (report.pass && report.candidate) {
    const outPath = "generated-page.tsx";
    await writeFile(outPath, report.candidate.source);
    console.log(`\nValidated candidate written to ${outPath}`);
  } else {
    console.error("\nValidation failed. Candidate rejected.");
    process.exitCode = 1;
  }
}

main().catch(err => {
  console.error(err);
  process.exit(2);
});
