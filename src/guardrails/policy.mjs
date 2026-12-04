export function classifyClass(value){
  const layout=new Set(["block","inline","inline-block","flex","inline-flex","grid","hidden","flex-row","flex-col","flex-wrap","flex-1","shrink-0","items-start","items-center","items-end","items-stretch","justify-start","justify-center","justify-end","justify-between","w-full","h-full","min-w-0","max-w-full","overflow-hidden","overflow-auto","text-left","text-center","text-right","font-normal","font-medium","font-semibold","font-bold","tabular-nums","underline","sr-only","cursor-pointer","relative","absolute","static","truncate","break-words","grid-cols-1","grid-cols-2","grid-cols-3","grid-cols-4"]);
  const semantic=new Set(["bg-surface-page","bg-surface-card","bg-action-primary","text-text-primary","text-text-on-accent","rounded-card","font-body","font-data","text-body","gap-content","gap-x-content","gap-y-content","p-content","px-content","py-content","pt-content","pr-content","pb-content","pl-content","m-content","mx-content","my-content","mt-content","mr-content","mb-content","ml-content","space-x-content","space-y-content"]);
  if(/[\[\]{}!]/.test(value))return "arbitrary-value";
  if(value.includes(":")||value.includes("/")||value.includes("\\"))return "unsupported-modifier";
  if(layout.has(value)||semantic.has(value))return null;
  if(/^(?:bg|text|border|ring|fill|stroke|outline|shadow)-/.test(value))return "unapproved-visual-token";
  if(/^(?:p[xytrblse]?|m[xytrblse]?|gap(?:-[xy])?|space-[xy]|rounded(?:-[trblse]+)?|font|leading|tracking)-/.test(value))return "unapproved-design-token";
  return "unknown-class";
}

export function repairClasses(classes,tag){
  const result=classes.map(value=>{
    if(!classifyClass(value))return value;
    if(/^rounded-(?:\d+|sm|md|lg|xl|2xl|3xl|full|none|\[[\d.]+(?:px|rem)\])$/.test(value))return "rounded-card";
    if(/^(?:p[xytrbl]?|m[xytrbl]?|gap(?:-[xy])?)-\d+$/.test(value))return value.replace(/-\d+$/,"-content");
    if(tag==="button"&&/^bg-\[#[0-9a-fA-F]{3,8}\]$/.test(value))return "bg-action-primary";
    return value;
  });
  // Only replace hardcoded foregrounds when the intended background is explicit.
  if(result.includes("bg-action-primary")&&result.filter(x=>x.startsWith("bg-")).length===1){
    for(let i=0;i<result.length;i++)if(/^text-(?:white|black|\[#[0-9a-fA-F]{3,8}\])$/.test(result[i]))result[i]="text-text-on-accent";
  }
  return result;
}
