import { readFile } from "node:fs/promises";
import { auditTsx, repairTsx } from "./ast.mjs";
try {
  const [path, flag, ...rest] = process.argv.slice(2);
  if (!path || (flag !== undefined && flag !== "--repair") || rest.length) throw Error("Usage: npm run guard -- <file.tsx> [--repair]");
  const source = await readFile(path,"utf8");
  const report = flag === "--repair" ? repairTsx(source) : auditTsx(source);
  console.log(JSON.stringify(report,null,2));
  if (!report.pass) process.exitCode=1;
} catch(error) { console.error(error.message); process.exitCode=1; }
