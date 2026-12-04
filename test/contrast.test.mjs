import test from "node:test";
import assert from "node:assert/strict";
import { mapColor, relativeLuminance, contrastRatio, repairForeground } from "../src/contrast/color.mjs";
import { auditTheme, measureContrast, repairTheme, POLICIES } from "../src/contrast/engine.mjs";
import { INDUSTRIES, MODES, loadTheme } from "../src/tokens/load.mjs";
const color=(l,c=0,h=0)=>({colorSpace:"oklch",components:[l,c,h],alpha:1});
const black=color(0),white=color(1);
test("WCAG reference values",()=>{
  assert.equal(contrastRatio([0,0,0],[1,1,1]),21);
  assert.equal(contrastRatio([1,1,1],[1,1,1]),1);
  assert.ok(Math.abs(relativeLuminance([0.5,0.5,0.5])-0.2140411405)<1e-9);
});
test("opaque sRGB gamut mapping",()=>{
  const mapped=mapColor(color(.65,.35,30));
  assert.ok(mapped.color.components[1]<.35);
  assert.ok(mapped.rgb.every(x=>x>=0&&x<=1));
  assert.throws(()=>mapColor({...black,alpha:.5}),/opaque/);
});
test("APCA polarity is preserved",()=>{
  assert.ok(measureContrast(black,white).apca>100);
  assert.ok(measureContrast(white,black).apca< -100);
  assert.equal(measureContrast(white,white).apca,0);
});
test("bounded repair can fail for incompatible backgrounds",()=>{
  const passes=(fg,bg)=>contrastRatio(mapColor(fg).rgb,mapColor(bg).rgb)>=7;
  assert.equal(repairForeground(color(.5),[black,white],passes),null);
});
test("repair is deterministic, immutable and rechecks every pair",()=>{
  const theme=Object.fromEntries(["text.primary","text.onAccent","surface.page","surface.card","action.primary"].map(key=>[key,{$type:"color",$value:white}]));
  const original=structuredClone(theme);
  const result=repairTheme(theme,"fintech");
  assert.equal(result.before.pass,false);
  assert.equal(result.pass,true);
  assert.deepEqual(theme,original);
  assert.deepEqual(result,repairTheme(theme,"fintech"));
  assert.equal(result.after.checks.length,3);
  assert.ok(result.changes.includes("text.primary"));
});
for(const industry of INDUSTRIES)for(const mode of MODES)test(industry+"/"+mode+" audit and repair",async()=>{
  const theme=await loadTheme(industry,mode);
  const original=structuredClone(theme);
  const audit=auditTheme(theme,industry);
  assert.equal(audit.checks.length,3);
  assert.equal(audit.policy.wcag,POLICIES[industry].wcag);
  const repaired=repairTheme(theme,industry);
  assert.deepEqual(theme,original);
  assert.deepEqual(repaired.after,auditTheme(repaired.theme,industry));
  assert.ok(repaired.pass,JSON.stringify(repaired.after));
});
