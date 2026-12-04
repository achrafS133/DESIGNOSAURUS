import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createPipeline } from "../src/pipeline/orchestrator.mjs";
import { renderStatic } from "../src/pipeline/render.mjs";
import { validateUi } from "../src/pipeline/index.mjs";
const source='export const Page=()=> <main><h1>Account</h1><button type="button">Save</button></main>;';
const args={source,industry:"fintech",mode:"light",title:"Account",repair:true};
function dependencies(){
  return {loadTheme:async()=>({}),repairTheme:theme=>({theme,changes:[]}),auditTheme:()=>({pass:true}),repairTsx:source=>({source,changes:0}),auditTsx:()=>({pass:true}),renderStatic:()=>"<main>Account</main>",auditHtml:async()=>({pass:true})};
}
test("static success does not claim browser verification",async()=>{
  const result=await createPipeline(dependencies())(args);
  assert.equal(result.pass,true);
  assert.equal(result.browserVerified,false);
  assert.equal(result.stages.length,5);
  assert.ok(result.candidate.html);
});
test("AST failure blocks subsequent stages and candidate output",async()=>{
  const deps=dependencies();
  deps.auditTsx=()=>({pass:false});
  deps.renderStatic=()=>{throw Error("must not run");};
  const result=await createPipeline(deps)(args);
  assert.equal(result.pass,false);
  assert.equal(result.stages.length,2);
  assert.equal(result.candidate,undefined);
});
test("exceptions and incomplete accessibility block publication",async()=>{
  for(const auditHtml of [async()=>({pass:false,status:"needs-review"}),async()=>{throw Error("audit failed");}]){
    const result=await createPipeline({...dependencies(),auditHtml})(args);
    assert.equal(result.pass,false);
    assert.equal(result.candidate,undefined);
  }
});
test("renders literal JSX but never arbitrary executable expressions",()=>{
  const html=renderStatic(source,{title:"A & B"});
  assert.match(html,/<title>A &amp; B<\/title>/);
  assert.match(html,/<button type="button">Save<\/button>/);
  for(const input of ['const X=()=> <main>{process.exit()}</main>;','const X=()=> <Custom/>;','const X=()=> <button onClick={()=>0}/>;','const X=()=> <a href="javascript:alert(1)">X</a>;','const X=()=> <div/>; process.exit();'])assert.throws(()=>renderStatic(input,{title:"X"}),/Static TSX/);
});
test("real pipeline audits HTML derived from repaired source",async()=>{
  const input=await readFile(new URL("../examples/pipeline-page.tsx",import.meta.url),"utf8");
  const result=await validateUi({...args,source:input});
  assert.equal(result.pass,true,JSON.stringify(result.stages));
  assert.match(result.candidate.html,/bg-action-primary text-text-on-accent/);
});
test("real pipeline blocks unnamed buttons",async()=>{
  const result=await validateUi({...args,source:'const X=()=> <main><h1>Account</h1><button /></main>;'});
  assert.equal(result.pass,false);
  assert.equal(result.stages.at(-1).name,"accessibility");
});
