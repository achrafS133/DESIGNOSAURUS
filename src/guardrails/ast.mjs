import morph from "ts-morph";
const { Project, Node, SyntaxKind, ts } = morph;
import { classifyClass, repairClasses } from "./policy.mjs";

function parse(source) {
  const project = new Project({ useInMemoryFileSystem: true, compilerOptions: { jsx: ts.JsxEmit.Preserve, noResolve: true, noLib: true }, skipAddingFilesFromTsConfig: true });
  const file = project.createSourceFile("generated.tsx", source, { scriptKind: ts.ScriptKind.TSX });
  const errors = project.getProgram().compilerObject.getSyntacticDiagnostics(file.compilerNode);
  return { file, errors };
}
function staticClasses(attribute) {
  const init = attribute.getInitializer();
  if (!init) return null;
  if (Node.isStringLiteral(init)) return init.getLiteralText();
  if (!Node.isJsxExpression(init)) return null;
  const expr = init.getExpression();
  return expr && (Node.isStringLiteral(expr) || Node.isNoSubstitutionTemplateLiteral(expr)) ? expr.getLiteralText() : null;
}
function inspect(source, repair) {
  const { file, errors } = parse(source);
  const issues = [], edits = [];
  const add = (node, code, detail) => issues.push({ code, detail, line: node.getStartLineNumber(), start: node.getStart() });
  if (errors.length) {
    for (const error of errors) {
      const start = error.start ?? 0;
      issues.push({ code: "syntax-error", detail: ts.flattenDiagnosticMessageText(error.messageText, "\n"), line: file.getLineAndColumnAtPos(start).line, start });
    }
    return { issues, edits };
  }
  for (const node of file.getDescendants()) {
    if (Node.isJsxOpeningElement(node) || Node.isJsxSelfClosingElement(node)) {
      const tag = node.getTagNameNode().getText();
      if (["style","link","script","iframe","object","embed","svg","math"].includes(tag.toLowerCase())) add(node,"unsupported-element",tag);
      for (const attr of node.getAttributes()) {
        if (Node.isJsxSpreadAttribute(attr)) { add(attr,"spread-attribute","Cannot verify spread props"); continue; }
        const name = attr.getNameNode().getText();
        if (["style","dangerouslySetInnerHTML","class","classList","color","bgcolor","fill","stroke","width","height"].includes(name)) {
          add(attr,"unapproved-attribute",name);
          continue;
        }
        if (name !== "className") continue;
        const value = staticClasses(attr);
        if (value === null) { add(attr,"dynamic-class","Only static className strings are allowed"); continue; }
        const classes = value.trim().split(/\s+/).filter(Boolean);
        for (const item of classes) {
          const code = classifyClass(item);
          if (code) add(attr,code,item);
        }
        if (repair) {
          const replacement = repairClasses(classes,tag);
          if (replacement.some((item,i)=>item!==classes[i])) {
            // Replace the whole attribute with a quoted JS string to avoid JSX escaping issues.
            edits.push({ start:attr.getStart(),end:attr.getEnd(),text:"className={" + JSON.stringify(replacement.join(" ")) + "}" });
          }
        }
      }
    }
    if (node.getKind() === SyntaxKind.ImportDeclaration && /\.(?:css|scss|sass|less)(?:[?#].*)?$/.test(node.getModuleSpecifierValue())) add(node,"stylesheet-import","Generated code must use compiled semantic styles");
  }
  return { issues, edits };
}
export function auditTsx(source) {
  if (typeof source !== "string") throw new Error("Expected TSX source");
  const { issues } = inspect(source,false);
  return { pass: issues.length === 0, issues };
}
export function repairTsx(source) {
  const before = auditTsx(source);
  if (before.issues.some(issue=>issue.code==="syntax-error")) return { source, before, after:before, changes:0, pass:false };
  const { edits } = inspect(source,true);
  let output=source;
  for (const edit of edits.sort((a,b)=>b.start-a.start)) output=output.slice(0,edit.start)+edit.text+output.slice(edit.end);
  const after = auditTsx(output);
  return { source:output, before, after, changes:edits.length, pass:after.pass };
}
