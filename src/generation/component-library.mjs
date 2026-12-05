import { registry } from "./registry.mjs";

export const COMPONENT_RENDER_TAGS = Object.freeze({
  PageShell: "main",
  SurfaceSection: "section",
  PrimaryButton: "button"
});

export const COMPONENT_DEFAULT_CLASS = Object.freeze({
  PageShell: registry.page.className,
  SurfaceSection: registry.section.className,
  PrimaryButton: registry.button.className
});

const DEFINITIONS = [
  { name: "PageShell", tag: registry.page.tag, className: registry.page.className, props: "children" },
  { name: "SurfaceSection", tag: registry.section.tag, className: registry.section.className, props: "children" },
  {
    name: "PrimaryButton",
    tag: registry.button.tag,
    className: registry.button.className,
    props: "children, type?: \"button\" | \"submit\""
  }
];

export function componentImportBlock() {
  return DEFINITIONS.map(({ name }) => `import { ${name} } from "./components/${name}";`).join("\n");
}

export function componentSourceFiles() {
  const files = {};
  for (const item of DEFINITIONS) {
    const body = item.name === "PrimaryButton"
      ? `export function PrimaryButton({ children, type = "button" }: { children: React.ReactNode; type?: "button" | "submit" }) {
  return <button type={type} className=${JSON.stringify(item.className)}>{children}</button>;
}
`
      : `export function ${item.name}({ children }: { children: React.ReactNode }) {
  return <${item.tag} className=${JSON.stringify(item.className)}>{children}</${item.tag}>;
}
`;
    files[`components/${item.name}.tsx`] = `import type { ReactNode } from "react";\n\n${body.replace(/React\.ReactNode/g, "ReactNode")}`;
  }
  return files;
}