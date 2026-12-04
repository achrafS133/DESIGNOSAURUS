import { APCAcontrast, sRGBtoY } from "apca-w3";
import { mapColor, contrastRatio, repairForeground } from "./color.mjs";
export const POLICIES = Object.freeze({
  fintech: Object.freeze({ wcag: 7, apca: 75 }),
  healthtech: Object.freeze({ wcag: 7, apca: 75 }),
  devtools: Object.freeze({ wcag: 5.5, apca: 60 }),
  ecommerce: Object.freeze({ wcag: 4.5, apca: 60 })
});
export const PAIRS = Object.freeze([
  Object.freeze(["text.primary","surface.page"]),
  Object.freeze(["text.primary","surface.card"]),
  Object.freeze(["text.onAccent","action.primary"])
]);
function policyFor(industry){
  if(!Object.hasOwn(POLICIES,industry))throw Error("Unknown industry: "+industry);
  return POLICIES[industry];
}
function getColor(theme,key){
  const token=theme[key];
  if(!token || token.$type!=="color")throw Error("Missing color token: "+key);
  return token.$value;
}
export function measureContrast(foreground,background){
  const fg=mapColor(foreground).rgb,bg=mapColor(background).rgb;
  const wcag=contrastRatio(fg,bg);
  const apca=APCAcontrast(sRGBtoY(fg.map(x=>x*255)),sRGBtoY(bg.map(x=>x*255)));
  if(typeof apca!=="number"||!Number.isFinite(apca))throw Error("Invalid APCA result");
  return {wcag,apca};
}
export function auditTheme(theme,industry){
  const policy=policyFor(industry);
  const checks=PAIRS.map(([foreground,background])=>{
    const metrics=measureContrast(getColor(theme,foreground),getColor(theme,background));
    return {foreground,background,...metrics,pass:metrics.wcag>=policy.wcag&&Math.abs(metrics.apca)>=policy.apca};
  });
  return {industry,policy,checks,pass:checks.every(check=>check.pass)};
}
export function repairTheme(theme,industry){
  const policy=policyFor(industry);
  const before=auditTheme(theme,industry);
  const output=structuredClone(theme);
  // Normalize all opaque color tokens to the same sRGB gamut used by the audit.
  for(const token of Object.values(output))if(token.$type==="color")token.$value=mapColor(token.$value).color;
  const passes=(fg,bg)=>{const m=measureContrast(fg,bg);return m.wcag>=policy.wcag&&Math.abs(m.apca)>=policy.apca;};
  for(const foreground of new Set(PAIRS.map(pair=>pair[0]))){
    const backgrounds=PAIRS.filter(pair=>pair[0]===foreground).map(pair=>getColor(output,pair[1]));
    const candidate=repairForeground(getColor(output,foreground),backgrounds,passes);
    if(candidate)output[foreground].$value=candidate;
  }
  const after=auditTheme(output,industry);
  const changes=Object.keys(output).filter(key=>JSON.stringify(output[key])!==JSON.stringify(theme[key]));
  return {theme:output,before,after,changes,pass:after.pass};
}
