import { componentImportBlock } from "./component-library.mjs";
import { registry } from "./registry.mjs";
import { validateDocument } from "./schema.mjs";

function text(value) {
  return `{${JSON.stringify(value)}}`;
}

function element(tag, attributes, children, { selfClosing = false, indent = 0 } = {}) {
  const pad = "  ".repeat(indent);
  const rendered = Object.entries(attributes)
    .map(([key, value]) => ` ${key}=${JSON.stringify(value)}`)
    .join("");
  if (selfClosing) return `${pad}<${tag}${rendered} />`;
  if (!String(children).includes("\n")) return `${pad}<${tag}${rendered}>${children}</${tag}>`;
  return `${pad}<${tag}${rendered}>\n${children}\n${pad}</${tag}>`;
}

function renderButton(label, type, indent, useComponents) {
  if (useComponents) return element("PrimaryButton", { type }, text(label), { indent });
  return element(registry.button.tag, { type, className: registry.button.className }, text(label), { indent });
}

function renderField(kind, count, indent) {
  const control = registry.field.controls[kind];
  if (!control) throw new Error(`Unsupported field: ${kind}`);
  const id = `${kind}-${count}`;
  const label = element(registry.field.labelTag, { htmlFor: id }, text(control.label), { indent });
  const input = element(registry.field.inputTag, {
    id,
    type: control.type,
    name: id,
    className: registry.field.className
  }, "", { selfClosing: true, indent });
  return `${label}\n${input}`;
}

function renderFields(fields, indent) {
  const seen = new Map();
  return fields.map(kind => {
    const count = (seen.get(kind) ?? 0) + 1;
    seen.set(kind, count);
    return renderField(kind, count, indent);
  }).join("\n");
}

function renderRegion(region, indent, useComponents) {
  const inner = indent + 1;
  const lines = [
    element(registry.heading.region, { className: registry.heading.className }, text(region.heading), { indent: inner })
  ];
  if (region.kind === "hero" || region.kind === "card") {
    lines.push(element(registry.text.tag, {}, text(region.body), { indent: inner }));
    if (region.button) lines.push(renderButton(region.button, "button", inner, useComponents));
  } else if (region.kind === "form") {
    const fields = renderFields(region.fields, inner + 1);
    const submit = renderButton(region.submitLabel, "submit", inner + 1, useComponents);
    lines.push(element(registry.form.tag, {}, `${fields}\n${submit}`, { indent: inner }));
  } else if (region.kind === "list") {
    const items = region.items
      .map(item => element(registry.list.itemTag, {}, text(item), { indent: inner + 1 }))
      .join("\n");
    lines.push(element(registry.list.tag, {}, items, { indent: inner }));
  } else {
    throw new Error(`Unsupported region: ${region.kind}`);
  }
  const sectionTag = useComponents ? "SurfaceSection" : registry.section.tag;
  const sectionAttrs = useComponents ? {} : { className: registry.section.className };
  return element(sectionTag, sectionAttrs, lines.join("\n"), { indent });
}

export function compileDocument(document, options = {}) {
  const useComponents = options.components === true;
  const valid = validateDocument(document);
  const heading = element(registry.heading.page, { className: registry.heading.className }, text(valid.title), { indent: 2 });
  const regions = valid.regions.map(region => renderRegion(region, 2, useComponents)).join("\n");
  const pageTag = useComponents ? "PageShell" : registry.page.tag;
  const pageAttrs = useComponents ? {} : { className: registry.page.className };
  const page = element(pageTag, pageAttrs, `${heading}\n${regions}`, { indent: 1 });
  const component = `export const Page = () => (\n${page}\n);\n`;
  if (!useComponents) return component;
  return `${componentImportBlock()}\n\n${component}`;
}
