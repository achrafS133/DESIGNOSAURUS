// A deliberately limited structural audit for a DOM without layout.
export const RULES = Object.freeze([
  "document-title",
  "html-has-lang",
  "html-lang-valid",
  "button-name",
  "link-name",
  "input-button-name",
  "label",
  "select-name",
  "image-alt",
  "aria-roles",
  "aria-valid-attr",
  "aria-valid-attr-value",
  "aria-required-attr",
  "heading-order",
  "empty-heading",
  "duplicate-id-aria"
]);
export const MANUAL_CHECKS = Object.freeze([
  "Rendered contrast, focus indicators and visual layout",
  "Keyboard navigation, focus order and interactive states",
  "Accuracy of accessible names and image descriptions",
  "Screen reader behavior and full WCAG conformance"
]);
const hints = Object.freeze({
  "document-title": "Provide an accurate document title.",
  "html-has-lang": "Set the actual language on the html element.",
  "html-lang-valid": "Use a valid language tag for the document.",
  "button-name": "Give the button visible text or a meaningful accessible name.",
  "link-name": "Provide meaningful link text describing its destination.",
  "input-button-name": "Give the input button an accessible name.",
  "label": "Associate a meaningful label with the form control.",
  "select-name": "Associate a meaningful label with the select control.",
  "image-alt": "Provide meaningful alt text, or empty alt only for a truly decorative image.",
  "heading-order": "Review heading levels against the document structure.",
  "empty-heading": "Give the heading meaningful content or remove it.",
  "aria-roles": "Use a valid role or native semantic HTML.",
  "aria-valid-attr": "Review the ARIA attribute name.",
  "aria-valid-attr-value": "Review the ARIA value and any referenced element.",
  "aria-required-attr": "Supply the required ARIA state or use a native control.",
  "duplicate-id-aria": "Make IDs used by accessible references unique."
});
export function summarizeAudit(result) {
  function summarize(rule) {
    return {
      id: rule.id, impact: rule.impact ?? null,
      description: rule.description, help: rule.help, helpUrl: rule.helpUrl,
      suggestion: hints[rule.id] ?? rule.help,
      nodes: rule.nodes.map(node=>({
        target: node.target, html: node.html,
        impact: node.impact ?? null, failureSummary: node.failureSummary ?? null
      }))
    };
  }
  const violations = result.violations.map(summarize);
  const incomplete = result.incomplete.map(summarize);
  const passedRules = result.passes.map(rule=>rule.id);
  const inapplicableRules = result.inapplicable.map(rule=>rule.id);
  const reported = new Set([...violations.map(x=>x.id),...incomplete.map(x=>x.id),...passedRules,...inapplicableRules]);
  const missingRules = RULES.filter(id=>!reported.has(id));
  return {
    pass: violations.length===0 && incomplete.length===0 && missingRules.length===0,
    status: violations.length ? "failed" : incomplete.length || missingRules.length ? "needs-review" : "passed",
    scope: "static-dom-only",
    counts: { violations:violations.length, incomplete:incomplete.length, passed:passedRules.length, inapplicable:inapplicableRules.length, missing:missingRules.length },
    violations, incomplete, passedRules, inapplicableRules, missingRules,
    manualChecks: [...MANUAL_CHECKS]
  };
}
