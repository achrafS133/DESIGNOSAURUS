import { INDUSTRIES, MODES, isIndustry, isMode, loadTheme } from "../tokens/load.mjs";
import { auditTheme, repairTheme } from "./engine.mjs";
try {
  const [industry="all",mode="all",flag,...extra]=process.argv.slice(2);
  if((industry!=="all"&&!isIndustry(industry))||(mode!=="all"&&!isMode(mode))||(flag!==undefined&&flag!=="--repair")||extra.length)throw Error("Usage: pnpm contrast [all|industry] [all|light|dark] [--repair]");
  const reports=[];
  for(const i of industry==="all"?INDUSTRIES:[industry])for(const m of mode==="all"?MODES:[mode]){
    const theme=await loadTheme(i,m);
    const report=flag==="--repair"?repairTheme(theme,i):auditTheme(theme,i);
    reports.push({industry:i,mode:m,...report});
  }
  console.log(JSON.stringify(reports,null,2));
  if(reports.some(report=>!report.pass))process.exitCode=1;
} catch(error){console.error(error.message);process.exitCode=1;}
