import test from "node:test";
import assert from "node:assert/strict";
import { auditTsx, repairTsx } from "../src/guardrails/ast.mjs";
import { classifyClass } from "../src/guardrails/policy.mjs";

test("accepts semantic and structural utility classes",()=>{
  assert.ok(auditTsx('export const Card = () => <article className="bg-surface-card text-text-primary rounded-card p-content flex flex-col gap-content" />;').pass);
  assert.ok(auditTsx('const x=<div className={"font-body text-body"}/>;').pass);
});
test("rejects hardcoded and unknown visual tokens",()=>{
  const result=auditTsx('const x=<button className="bg-[#ff00ff] text-white rounded-[23px] p-4 bg-unknown"/>;');
  assert.equal(result.pass,false);
  assert.equal(result.issues.length,5);
  assert.ok(result.issues.every(issue=>issue.line===1));
});
test("repairs a simple primary button and rechecks",()=>{
  const source='const x=<button className="bg-[#ff00ff] text-white rounded-[23px] p-4">Continue</button>;';
  const result=repairTsx(source);
  assert.equal(result.before.pass,false);
  assert.ok(result.pass);
  assert.match(result.source,/bg-action-primary text-text-on-accent rounded-card p-content/);
  assert.equal(repairTsx(result.source).changes,0);
});
test("does not guess colors for ambiguous components",()=>{
  const result=repairTsx('const x=<div className="bg-[#ff00ff] text-white"/>;');
  assert.equal(result.pass,false);
  assert.equal(result.changes,0);
});
test("fails closed for dynamic classes, styles and spreads",()=>{
  const result=auditTsx('const x=<div className={dynamic} style={{color:"red"}} {...props}/>;');
  assert.equal(result.pass,false);
  assert.deepEqual(result.issues.map(x=>x.code),["dynamic-class","unapproved-attribute","spread-attribute"]);
});
test("rejects external stylesheet and unsupported tags",()=>{
  const result=auditTsx('import "./custom.css"; const x=<style>{"body{}"}</style>;');
  assert.ok(result.issues.some(x=>x.code==="stylesheet-import"));
  assert.ok(result.issues.some(x=>x.code==="unsupported-element"));
});
test("syntax errors fail without edits",()=>{
  const result=repairTsx('const x=<div');
  assert.equal(result.pass,false);
  assert.equal(result.changes,0);
  assert.ok(result.before.issues.some(x=>x.code==="syntax-error"));
});
test("policy rejects modifiers, opacity and arbitrary utilities",()=>{
  for(const item of ["hover:bg-action-primary","bg-action-primary/50","w-[200px]","!font-body","text-red-500"])assert.ok(classifyClass(item));
});
test("repairs multiple static attributes without corrupting offsets",()=>{
  const result=repairTsx('const x=<div className="p-4"><button className="bg-[#fff] text-black">Go</button></div>;');
  assert.ok(result.pass);
  assert.equal(result.changes,2);
});
