import morph from "ts-morph";
const { ts } = morph;
const tags = new Set(["main","section","article","header","footer","nav","div","span","h1","h2","h3","h4","h5","h6","p","ul","ol","li","button","a","label","input","img","form","strong","em","br"]);
const voidTags = new Set(["input","img","br"]);
const attrs = new Set(["className","id","role","title","alt","type","name","value","placeholder","htmlFor","href","src","disabled","required","checked","readOnly"]);
const booleans=new Set(["disabled","required","checked","readOnly"]);
const esc = text=>String(text).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const reject = message=>{throw Error("Static TSX: "+message);};
function literal(node) {
  if (ts.isStringLiteral(node)||ts.isNoSubstitutionTemplateLiteral(node))return node.text;
  if(node.kind===ts.SyntaxKind.TrueKeyword)return true;
  if(node.kind===ts.SyntaxKind.FalseKeyword)return false;
  return reject("only string and boolean literals are supported");
}
function renderAttributes(node) {
  const entries=[],seen=new Set();
  for(const attr of node.properties){
    if(!ts.isJsxAttribute(attr)||!ts.isIdentifier(attr.name))reject("unsupported attribute");
    const key=attr.name.text;
    if(!attrs.has(key)&&!/^aria-[a-z-]+$/.test(key))reject("unsupported attribute "+key);
    if(seen.has(key))reject("duplicate attribute "+key);
    seen.add(key);
    const init=attr.initializer;
    const value=!init?true:ts.isStringLiteral(init)?init.text:ts.isJsxExpression(init)&&init.expression?literal(init.expression):reject("nonliteral attribute "+key);
    const name=({className:"class",htmlFor:"for",readOnly:"readonly"})[key]??key;
    if(booleans.has(key)){if(typeof value!=="boolean")reject("boolean attribute expected: "+key);if(value)entries.push(" "+name);continue;}
    if(typeof value!=="string"&&!key.startsWith("aria-"))reject("string attribute expected: "+key);
    if(key==="href"||key==="src"){
      if(typeof value!=="string"||!(/^(?:#[a-zA-Z0-9_-]+|\/(?!\/)[a-zA-Z0-9_./#?-]*|[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)+)$/.test(value)))reject("unsupported URL");
    }
    entries.push(" "+name+'="'+esc(value)+'"');
  }
  return entries.join("");
}
function renderNode(node,depth=0){
  if(depth>40)reject("maximum nesting exceeded");
  if(ts.isParenthesizedExpression(node))return renderNode(node.expression,depth+1);
  if(ts.isJsxText(node))return esc(node.getFullText().replace(/\s+/g," "));
  if(ts.isJsxExpression(node)){
    if(!node.expression)return "";
    const value=literal(node.expression);
    return typeof value==="boolean"?"":esc(value);
  }
  if(ts.isJsxFragment(node))return node.children.map(child=>renderNode(child,depth+1)).join("");
  if(!ts.isJsxElement(node)&&!ts.isJsxSelfClosingElement(node))return reject("unsupported expression");
  const opening=ts.isJsxElement(node)?node.openingElement:node;
  if(!ts.isIdentifier(opening.tagName))reject("unsupported tag");
  const tag=opening.tagName.text;
  if(!tags.has(tag))reject("unsupported tag "+tag);
  const attributes=renderAttributes(opening.attributes);
  if(voidTags.has(tag)){
    if(ts.isJsxElement(node)&&node.children.length)reject("void element has children");
    return "<"+tag+attributes+">";
  }
  const children=ts.isJsxElement(node)?node.children.map(child=>renderNode(child,depth+1)).join(""):"";
  return "<"+tag+attributes+">"+children+"</"+tag+">";
}
export function renderStatic(source,{title,lang="en"}={}){
  if(typeof source!=="string"||Buffer.byteLength(source,"utf8")>131072)reject("invalid source or source exceeds 128 KiB");
  if(typeof title!=="string"||!title.trim()||typeof lang!=="string"||!lang.trim())reject("title and language are required");
  const file=ts.createSourceFile("generated.tsx",source,ts.ScriptTarget.ES2022,true,ts.ScriptKind.TSX);
  if(file.parseDiagnostics.length)reject("invalid syntax");
  if(file.statements.length!==1||!ts.isVariableStatement(file.statements[0]))reject("expected one component declaration");
  const list=file.statements[0].declarationList;
  if(!(list.flags&ts.NodeFlags.Const)||list.declarations.length!==1)reject("expected one const component");
  const declaration=list.declarations[0],fn=declaration.initializer;
  if(!ts.isIdentifier(declaration.name)||!fn||!ts.isArrowFunction(fn)||fn.parameters.length||fn.modifiers?.length||ts.isBlock(fn.body))reject("expected a parameterless arrow returning JSX");
  let root=fn.body;while(ts.isParenthesizedExpression(root))root=root.expression;
  if(!ts.isJsxElement(root)&&!ts.isJsxSelfClosingElement(root)&&!ts.isJsxFragment(root))reject("expected JSX root");
  const body=renderNode(root);
  return '<!doctype html><html lang="'+esc(lang)+'"><head><meta charset="utf-8"><title>'+esc(title)+'</title></head><body>'+body+'</body></html>';
}
