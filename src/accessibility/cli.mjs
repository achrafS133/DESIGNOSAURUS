import { readFile } from "node:fs/promises";
import { auditHtml } from "./audit.mjs";
try {
  const [path,...rest] = process.argv.slice(2);
  if (!path || rest.length) throw new Error("Usage: npm run a11y -- <file.html>");
  const report = await auditHtml(await readFile(path,"utf8"));
  console.log(JSON.stringify(report,null,2));
  if (!report.pass) process.exitCode=1;
} catch(error) {
  console.error(error.message);
  process.exitCode=2;
}
