import { readFile } from "node:fs/promises";
import { validateUi } from "./index.mjs";
try{
  const [path,industry,mode,title,flag,...rest]=process.argv.slice(2);
  if(!path||!industry||!mode||!title||(flag!==undefined&&flag!=="--repair")||rest.length)throw Error('Usage: npm run validate -- <file.tsx> <industry> <mode> "<title>" [--repair]');
  const report=await validateUi({source:await readFile(path,"utf8"),industry,mode,title,repair:flag==="--repair"});
  console.log(JSON.stringify(report,null,2));
  if(!report.pass)process.exitCode=1;
}catch(error){console.error(error.message);process.exitCode=2;}
