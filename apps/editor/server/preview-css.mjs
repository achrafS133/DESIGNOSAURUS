const SPACING = {
  p: ["padding"],
  px: ["padding-left", "padding-right"],
  py: ["padding-top", "padding-bottom"],
  pt: ["padding-top"],
  pr: ["padding-right"],
  pb: ["padding-bottom"],
  pl: ["padding-left"],
  m: ["margin"],
  mx: ["margin-left", "margin-right"],
  my: ["margin-top", "margin-bottom"],
  mt: ["margin-top"],
  mr: ["margin-right"],
  mb: ["margin-bottom"],
  ml: ["margin-left"],
  gap: ["gap"],
  "gap-x": ["column-gap"],
  "gap-y": ["row-gap"]
};

function rule(selector, declarations) {
  return `${selector} { ${declarations.join(" ")} }`;
}

function spacingRules() {
  return Object.entries(SPACING).map(([name, properties]) => rule(
    `.${name}-content`,
    properties.map(property => `${property}: var(--ds-space-content);`)
  ));
}

export function previewCss(themeCss) {
  const utilities = [
    "html, body, #root { height: 100%; }",
    "body { margin: 0; background: var(--ds-surface-page); color: var(--ds-text-primary); font-family: var(--ds-font-body); font-size: var(--ds-font-body-size); }",
    "h1, h2, h3, p { margin: 0; }",
    "button, input { font: inherit; }",
    "button { border: 0; cursor: pointer; }",
    "input { width: min(100%, 24rem); border: 1px solid var(--ds-text-primary); }",
    "main { min-height: 100%; }",
    "section, form { width: 100%; display: flex; flex-direction: column; align-items: stretch; gap: var(--ds-space-content); }",
    "ul { margin: 0; padding-left: 1.25rem; }",
    rule(".bg-surface-page", ["background-color: var(--ds-surface-page);"]),
    rule(".bg-surface-card", ["background-color: var(--ds-surface-card);"]),
    rule(".bg-action-primary", ["background-color: var(--ds-action-primary);"]),
    rule(".text-text-primary", ["color: var(--ds-text-primary);"]),
    rule(".text-text-on-accent", ["color: var(--ds-text-on-accent);"]),
    rule(".rounded-card", ["border-radius: var(--ds-radius-card);"]),
    rule(".font-body", ["font-family: var(--ds-font-body);"]),
    rule(".font-data", ["font-family: var(--ds-font-data);"]),
    rule(".text-body", ["font-size: var(--ds-font-body-size);"]),
    rule(".space-y-content > * + *", ["margin-top: var(--ds-space-content);"]),
    rule(".space-x-content > * + *", ["margin-left: var(--ds-space-content);"]),
    ...spacingRules()
  ];
  return `${themeCss.trim()}\n\n/* Preview utilities for the semantic class names emitted by the compiler. */\n${utilities.join("\n")}\n`;
}
