// The result never authorizes execution of arbitrary TSX or browser publication.
export function createPipeline({loadTheme, repairTheme, auditTheme, repairTsx, auditTsx, renderStatic, auditHtml}) {
  return async function validate({source, industry, mode, title, lang="en", repair=false}) {
    const stages = [];
    const blocked = () => ({pass:false, status:"blocked", scope:"static-preflight", browserVerified:false, stages});
    async function stage(name, operation) {
      try {
        const result = await operation();
        if (!result || typeof result.pass !== "boolean") throw Error("Stage did not return a validation decision");
        stages.push({name,status:result.pass?"passed":"failed",report:result.report??null});
        return result;
      } catch(error) {
        stages.push({name,status:"error",report:{message:error instanceof Error?error.message:String(error)}});
        return {pass:false};
      }
    }
    const context = await stage("context",async()=>({pass:true,theme:await loadTheme(industry,mode)}));
    if(!context.pass)return blocked();
    const code = await stage("ast",()=>{
      const candidate=repair?repairTsx(source):{source};
      const report=auditTsx(candidate.source);
      return {pass:report.pass,report:{...report,changes:candidate.changes??0},source:candidate.source};
    });
    if(!code.pass)return blocked();
    const contrast=await stage("contrast",()=>{
      const candidate=repairTheme(context.theme,industry);
      // Without repair, reject any candidate needing normalization or a color change.
      const theme=repair?candidate.theme:context.theme;
      const report=auditTheme(theme,industry);
      return {pass:report.pass&&(repair||candidate.changes.length===0),report:{...report,changes:repair?candidate.changes:[],normalizationRequired:!repair&&candidate.changes.length>0},theme};
    });
    if(!contrast.pass)return blocked();
    const render=await stage("static-render",()=>({pass:true,html:renderStatic(code.source,{title,lang})}));
    if(!render.pass)return blocked();
    const accessibility=await stage("accessibility",async()=>{
      const report=await auditHtml(render.html);
      return {pass:report.pass,report};
    });
    if(!accessibility.pass)return blocked();
    return {pass:true,status:"static-preflight-passed",scope:"static-preflight",browserVerified:false,stages,candidate:{source:code.source,html:render.html,theme:contrast.theme}};
  };
}
