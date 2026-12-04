# Development: token core and compiler

Requires Node.js 22 or newer and pnpm.

```sh
pnpm install
pnpm test
pnpm typecheck
pnpm theme fintech dark
pnpm build:tokens
pnpm build:tokens healthtech dark
```

Four industry contexts (fintech, healthtech, devtools, ecommerce) support light and dark. Default appearance is light except DevTools (dark). Mode files override colors while retaining layout and typography.

The compiler writes `dist/<industry>/<mode>/theme.css` and `dist/<industry>/<mode>/tailwind.css`. This replaces the former one-directory-per-industry layout. Running `pnpm build:tokens` builds all eight themes; supply industry and optional mode to narrow the build. The theme CLI defaults to the original industry appearance.

In a Tailwind v4 app import one selected theme:

```css
@import "tailwindcss";
@import "./dist/fintech/dark/tailwind.css";
```

CSS exports stable `--ds-*` variables. Tailwind aliases reference them without circular references. Utilities include `bg-surface-card`, `text-text-primary`, `text-text-on-accent`, `rounded-card`, `p-content` and `font-body`. Runtime stylesheet switching is not implemented yet. Do not import several root themes at once.

Generated dist files are ignored. Generate and commit the pnpm lockfile after dependency installation and verification. This remains a limited DTCG subset; palettes are draft, contrast validation and foreground repair are available through the standalone CLI; compiler enforcement is follow-up work. No accessibility or latency guarantee is made.

## Contrast guardrail

```sh
pnpm contrast
pnpm contrast fintech dark
pnpm contrast all all --repair
```

Checks three declared opaque text/background pairs per theme with WCAG 2.2 relative luminance and APCA-W3 signed Lc. FinTech and HealthTech use 7:1 and |Lc| 75; DevTools uses a custom 5.5:1 and |Lc| 60; e-commerce uses 4.5:1 and |Lc| 60. APCA cutoffs are provisional project policy, not WCAG conformance or a font-size-aware APCA certification. See https://www.w3.org/TR/WCAG22/ and https://apcaw3.myndex.com/.

The sRGB analysis reduces OKLCH chroma for out-of-gamut colors. Repair normalizes color tokens to that gamut and searches foreground lightness in bounded 0.01 increments in both directions, preserving hue and as much chroma as possible. It rechecks all associated backgrounds, does not modify source JSON, and exits nonzero if a pair remains unresolved. The report contains a candidate repaired theme, not compiled CSS. Translucent colors, gradients, actual font sizes/weights, browser rendering, and integration with the compiler gate remain follow-up work.

## TSX guardrail

```sh
npm run guard -- examples/guardrail-button.tsx
npm run guard -- examples/guardrail-button.tsx --repair
```

The first command intentionally fails for the example; the second prints a repaired candidate and re-audits it. The CLI never overwrites the input. Both exit nonzero when unresolved issues remain.

This is a strict starter policy for generated TSX, not a general Tailwind linter or a security sandbox. Static class strings are checked against the current semantic utility allowlist and a small structural utility allowlist. Dynamic class expressions, spread attributes, inline styles, direct stylesheets, arbitrary values, unsupported modifiers and unknown classes are rejected. Responsive and state variants are deliberately deferred.

Repair is conservative and rule-based rather than nearest-color matching: literal spacing and radii are mapped to their semantic role, a hardcoded button background is mapped to the primary action role, and black/white or hex foregrounds are mapped only when the action background is explicit. Ambiguous colors and unresolved violations remain blocked. Review the candidate before use. This does not prove component accessibility or prevent arbitrary JavaScript behavior. AST checks and contrast audits are still standalone; compiler/preview enforcement and axe-core remain follow-up work.

## Static DOM accessibility audit

```sh
npm install --include=dev
npm run a11y -- examples/accessibility-invalid.html
npm run a11y -- examples/accessibility-valid.html
```

The first fixture intentionally contains accessibility violations. The second is a corrected example. The CLI returns structured JSON with rule IDs, impact, selectors, affected HTML, suggested remediation, incomplete checks and manual review requirements. Exit 0 means the selected static rules passed; exit 1 means violations or review items remain; exit 2 means an input or execution error.

The auditor uses axe-core in jsdom, with input scripts and subresource loading disabled, and only a selected set of structural rules. It does not run generated React/TSX or external CSS. jsdom has no real visual layout; rendered contrast, keyboard interaction, focus behavior and screen reader testing require browser and manual checks. See https://github.com/dequelabs/axe-core#supported-browsers and https://github.com/jsdom/jsdom.

The engine suggests fixes rather than inventing labels, alt text or semantic heading structure. Incomplete or missing rule results are not treated as passes. A passing static audit is not an accessibility certification. The tool is for local fixtures, not a hardened security sandbox or public untrusted-input service. Unified pre-preview enforcement remains follow-up work.

## Unified static validation pipeline

```sh
npm run validate -- examples/pipeline-page.tsx fintech light "Account settings" --repair
```

Runs context resolution, AST audit (optional repair and re-audit), contrast audit (optional gamut normalization and repair), a restricted static TSX-to-HTML renderer and axe-core. Each failed or errored stage stops the pipeline. Successful reports include the exact static HTML, candidate source and candidate tokens. Without repair, normalization requirements also block the pipeline.

Only a single const parameterless arrow component with literal native JSX is supported. No imports, executable expressions, custom components, event handlers or spreads are executed. This is a conservative preflight, not a security sandbox, not a React runtime and not approval to publish. It does not apply compiled CSS to the HTML or check arbitrary foreground/background combinations, actual rendered layout or interactivity. Browser validation, a trusted component renderer, compiler enforcement and complete accessibility review remain required.

The existing AST and accessibility test failures have not been diagnosed from their summary alone. The full dependency-backed suite must pass before merging. The AST parser now uses the CommonJS default import and TypeScript's own ScriptKind to avoid potential ESM named-export incompatibilities.
