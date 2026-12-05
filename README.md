
<div align="center">
  <img width="1500" height="276" alt="DESIGNOSAURUS" src="banner.png" />

  <h3>A deterministic design engine for accessible, AI-generated interfaces.</h3>

  <br/>

  <a href="#about">About</a> |
  <a href="#features">Features</a> |
  <a href="#quick-start">Quick Start</a> |
  <a href="#architecture">Architecture</a> |
  <a href="#roadmap">Roadmap</a> |
  <a href="#authors">Authors</a>

  <br/><br/>

  [![GitHub issues](https://img.shields.io/github/issues/achrafS133/DESIGNOSAURUS)](https://github.com/achrafS133/DESIGNOSAURUS/issues)
  [![GitHub pull requests](https://img.shields.io/github/issues-pr/achrafS133/DESIGNOSAURUS)](https://github.com/achrafS133/DESIGNOSAURUS/pulls)
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
  ![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?logo=node.js&logoColor=white)
  ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
  ![Version](https://img.shields.io/badge/version-0.1.0-blue)
  ![Status](https://img.shields.io/badge/status-in%20development-orange)

</div>

---

## About

**DESIGNOSAURUS** is the Dynamic Design Engine, an accessibility-oriented design system built to bridge the gap between AI-generated interfaces and professional design standards.

Instead of letting a language model make arbitrary decisions about colors, typography, spacing and accessibility, DESIGNOSAURUS separates structural generation from visual decisions.

The language model will generate the interface structure. A deterministic engine applies industry-specific design tokens, validates design rules, checks contrast and audits accessibility before returning a validated candidate.

The current implementation is CLI-first, establishing the engineering foundation before introducing AI generation, a visual editor and live previews.

| Metric | Current implementation |
| --- | --- |
| Token hierarchy | 3 tiers |
| Industry contexts | 4 |
| Theme configurations | 8 |
| Appearance modes | Light and Dark |
| Contrast algorithms | WCAG and APCA |
| Accessibility rules | 16 selected structural checks |
| Validation pipeline | 5 stages |
| Target generation time | Under 4 seconds — not yet benchmarked |

The full technical specification is available in [docs](docs/README.md).

## Features

### Design Token Engine

A deterministic token system based on a subset of the Design Tokens Community Group specification.

- Primitive, semantic and adaptive token layers.
- OKLCH color definitions.
- Semantic token resolution.
- Industry-specific overrides.
- Circular reference detection.
- Token type validation.
- Missing reference detection.

### Adaptive Industry Themes

Four industry-specific design contexts, each supporting light and dark modes.

| Industry | Design direction | Default mode | Contrast target |
| --- | --- | --- | --- |
| FinTech | Professional, precise, high-density | Light | 7:1 |
| HealthTech | Calm, readable, spacious | Light | 7:1 |
| DevTools | Technical, minimal, disciplined | Dark | 5.5:1 |
| E-commerce | Editorial, neutral, product-focused | Light | 4.5:1 |

The 5.5:1 DevTools threshold is a custom DESIGNOSAURUS policy.

### Style Dictionary Compiler

Transforms resolved semantic tokens into reusable design assets.

- CSS custom properties.
- Tailwind CSS v4 theme definitions.
- TypeScript compiler modules.
- Industry-specific output.
- Light and dark theme compilation.
- Stable semantic variable names.
- Deterministic output.

### Contrast Engine

Mathematical validation of declared foreground and background color pairs.

- WCAG relative luminance calculation.
- WCAG contrast ratio validation.
- APCA perceptual contrast scoring.
- OKLCH-to-sRGB conversion.
- Color gamut mapping.
- Industry-specific contrast thresholds.
- Bounded automatic foreground repair.
- Structured validation reports.

| Industry | WCAG ratio | APCA absolute Lc target |
| --- | ---: | ---: |
| FinTech | 7:1 | 75 |
| HealthTech | 7:1 | 75 |
| DevTools | 5.5:1 | 60 |
| E-commerce | 4.5:1 | 60 |

APCA thresholds are provisional project policies, not official WCAG compliance levels.

### AST Guardrails

Static analysis of generated React and TSX source code using `ts-morph`.

The engine detects:

- Hardcoded colors.
- Arbitrary Tailwind values.
- Unauthorized design tokens.
- Unsupported spacing and border radius values.
- Inline styles.
- Dynamic class expressions.
- Invalid TSX syntax.
- External stylesheet imports.

Supported violations can be automatically repaired using approved semantic tokens.

### Accessibility Engine

Structural DOM accessibility auditing powered by `axe-core` and `jsdom`.

- Button accessible names.
- Form labels.
- Image alternative text.
- Heading hierarchy.
- Link accessible names.
- ARIA roles and attributes.
- Document language.
- Document titles.
- Remediation suggestions.
- Structured JSON reports.

### Unified Validation Pipeline

All core validation engines are connected through a fail-closed static preflight pipeline.

- Context resolution.
- AST validation and optional repair.
- Contrast validation and optional repair.
- Restricted static TSX-to-HTML rendering.
- DOM accessibility auditing.
- Candidate rejection when validation fails.

## Who This Is For

- Beginners and vibe coders who want better design defaults.
- Developers who want AI-generated interfaces to follow a consistent design system.
- Designers who want to enforce visual rules programmatically.
- AI engineers building controlled UI generation systems.
- Teams experimenting with deterministic accessibility and design validation.

## Architecture

```mermaid
flowchart TD
    A["User Prompt — Planned"] -.-> B["AI Context Classifier — Planned"]
    B -.-> C["Structured UI Generation — Planned"]
    C -.-> D["Context Router"]

    I["TSX + Industry + Mode"] --> D

    D --> E["Design Token Resolver"]
    E --> F["AST Guardrails"]
    F --> G["Contrast Engine"]
    G --> H["Static JSX Renderer"]
    H --> J["Accessibility Engine"]
    J --> K{"Validation Gate"}

    K -->|Pass| L["Validated Static Candidate"]
    K -->|Fail| M["Reject / Report Violations"]

    L -.-> N["Live Preview — Planned"]
    N -.-> O["Code Export — Planned"]

    E --> P["Style Dictionary"]
    P --> Q["CSS Variables"]
    P --> R["Tailwind Themes"]

    F -. Failure .-> M
    G -. Failure .-> M
    H -. Failure .-> M

    style L fill:#166534,color:#ffffff
    style M fill:#991b1b,color:#ffffff
    style N stroke-dasharray:5 5
    style O stroke-dasharray:5 5
```

### Token Architecture

```mermaid
flowchart LR
    A["Primitive Tokens"] --> B["Semantic Tokens"]
    B --> C["Industry Context"]
    C --> D["Light / Dark Mode"]
    D --> E["Resolved Theme"]
    E --> F["Style Dictionary"]
    F --> G["CSS Variables"]
    F --> H["Tailwind CSS"]
```

The three token tiers separate raw visual values from their intended purpose and industry-specific appearance.

For the complete architecture, see [Architecture](docs/architecture.md).

## Quick Start

### Prerequisites

- Node.js 22 or newer.
- npm or pnpm.
- Git.

### Installation

The latest integrated development implementation is available on the `feat/validation-pipeline` branch of the contributor repository.

```bash
git clone --branch feat/validation-pipeline https://github.com/adamfutur/DESIGNOSAURUS.git
```

```bash
cd DESIGNOSAURUS
```

```bash
npm install --include=dev
```

### Run Tests

```bash
npm test
```

### Type Checking

```bash
npm run typecheck
```

### Build All Themes

```bash
npm run build:tokens
```

The compiler generates CSS and Tailwind theme definitions for all eight industry and appearance combinations.

## Usage

### Resolve Design Tokens

```bash
npm run theme -- fintech light
```

```bash
npm run theme -- healthtech dark
```

### Compile a Specific Theme

```bash
npm run build:tokens -- fintech dark
```

Generated files:

```text
dist/
└── fintech/
    └── dark/
        ├── theme.css
        └── tailwind.css
```

### Validate Contrast

Audit all industry themes:

```bash
npm run contrast
```

Audit a specific theme:

```bash
npm run contrast -- fintech dark
```

Automatically repair supported contrast violations:

```bash
npm run contrast -- all all --repair
```

### Validate TSX Code

```bash
npm run guard -- examples/guardrail-button.tsx
```

The example intentionally contains design violations.

Automatically repair supported violations:

```bash
npm run guard -- examples/guardrail-button.tsx --repair
```

#### Before Repair

```tsx
<button className="bg-[#ff00ff] text-white rounded-[23px] p-4">
  Continue
</button>
```

#### After Repair

```tsx
<button className="bg-action-primary text-text-on-accent rounded-card p-content">
  Continue
</button>
```

Repair commands return candidate source code without overwriting the original file.

### Accessibility Audit

Audit an intentionally inaccessible interface:

```bash
npm run a11y -- examples/accessibility-invalid.html
```

Audit the corrected interface:

```bash
npm run a11y -- examples/accessibility-valid.html
```

The accessibility engine produces reports containing rule identifiers, affected elements, severity, remediation suggestions and review requirements.

### Full Validation Pipeline

```bash
npm run validate -- examples/pipeline-page.tsx fintech light "Account settings" --repair
```

Expected successful report structure:

```json
{
  "pass": true,
  "status": "static-preflight-passed",
  "scope": "static-preflight",
  "browserVerified": false,
  "stages": [
    {
      "name": "context",
      "status": "passed"
    },
    {
      "name": "ast",
      "status": "passed"
    },
    {
      "name": "contrast",
      "status": "passed"
    },
    {
      "name": "static-render",
      "status": "passed"
    },
    {
      "name": "accessibility",
      "status": "passed"
    }
  ]
}
```

Successful reports also contain candidate TSX, generated static HTML, resolved tokens and detailed validation results.

Failed or incomplete stages block candidate output.

## CLI Reference

| Command | Description |
| --- | --- |
| `npm test` | Run automated tests |
| `npm run typecheck` | Validate TypeScript |
| `npm run theme -- fintech dark` | Resolve semantic tokens |
| `npm run build:tokens` | Compile all eight themes |
| `npm run build:tokens -- fintech dark` | Compile a specific theme |
| `npm run contrast` | Audit all theme contrast pairs |
| `npm run contrast -- all all --repair` | Repair supported contrast violations |
| `npm run guard -- <file.tsx>` | Validate TSX design rules |
| `npm run guard -- <file.tsx> --repair` | Repair supported design violations |
| `npm run a11y -- <file.html>` | Run a structural accessibility audit |
| `npm run validate -- <file.tsx> <industry> <mode> "<title>" --repair` | Run the unified validation pipeline |
| `npm run generate -- "<prompt>"` | Build a validated page from a prompt and write it when the pipeline passes |
| `npm run editor` | Start the Next.js editor and Sandpack preview |

## Using Compiled Themes

Import a generated theme into a Tailwind CSS v4 application.

```css
@import "tailwindcss";
@import "./dist/fintech/light/tailwind.css";
```

Adjust the relative path for your application.

Use semantic classes instead of hardcoded design values.

```tsx
export function DashboardCard() {
  return (
    <article className="bg-surface-card text-text-primary rounded-card p-content font-body">
      <h2>Account Balance</h2>

      <p>$12,480.00</p>

      <button
        type="button"
        className="bg-action-primary text-text-on-accent rounded-card p-content"
      >
        Transfer Funds
      </button>
    </article>
  );
}
```

The appearance is controlled by the selected industry theme rather than arbitrary values inside the component.

## Project Structure

```text
DESIGNOSAURUS/
├── authors/
├── docs/
│   ├── architecture.md
│   ├── design-tokens.md
│   ├── development.md
│   ├── guardrails.md
│   ├── overview.md
│   ├── references.md
│   ├── roadmap.md
│   └── tech-stack.md
│
├── tokens/
│   ├── primitive.json
│   ├── semantic.json
│   ├── contexts/
│   │   ├── fintech.json
│   │   ├── healthtech.json
│   │   ├── devtools.json
│   │   └── ecommerce.json
│   └── modes/
│       ├── fintech/
│       ├── healthtech/
│       ├── devtools/
│       └── ecommerce/
│
├── src/
│   ├── tokens/
│   │   ├── resolve.mjs
│   │   ├── resolve.d.mts
│   │   ├── load.mjs
│   │   ├── load.d.mts
│   │   └── cli.mjs
│   │
│   ├── compiler/
│   │   ├── types.ts
│   │   ├── transforms.ts
│   │   ├── formats.ts
│   │   └── build.ts
│   │
│   ├── contrast/
│   │   ├── color.mjs
│   │   ├── engine.mjs
│   │   └── cli.mjs
│   │
│   ├── guardrails/
│   │   ├── policy.mjs
│   │   ├── ast.mjs
│   │   └── cli.mjs
│   │
│   ├── accessibility/
│   │   ├── policy.mjs
│   │   ├── audit.mjs
│   │   └── cli.mjs
│   │
│   ├── generation/
│   │   ├── classifier.mjs
│   │   ├── schema.mjs
│   │   ├── provider.mjs
│   │   ├── registry.mjs
│   │   ├── compile.mjs
│   │   ├── generator.mjs
│   │   └── cli.mjs
│   │
│   └── pipeline/
│       ├── orchestrator.mjs
│       ├── render.mjs
│       ├── index.mjs
│       └── cli.mjs
│
├── schemas/
│   └── ui-document.schema.json
│
├── scripts/
│   └── build-tokens.ts
│
├── examples/
│   ├── guardrail-button.tsx
│   ├── accessibility-invalid.html
│   ├── accessibility-valid.html
│   └── pipeline-page.tsx
│
├── test/
│   ├── tokens.test.mjs
│   ├── themes.test.mjs
│   ├── compiler.test.ts
│   ├── contrast.test.mjs
│   ├── guardrails.test.mjs
│   ├── accessibility.test.mjs
│   ├── pipeline.test.mjs
│   └── generation.test.mjs
│
├── banner.png
├── logo_project.png
├── designosaurus-terminal.png
├── package.json
├── tsconfig.json
├── LICENSE
└── README.md
```

## Tech Stack

### Core Engine

| Technology | Purpose |
| --- | --- |
| Node.js | Runtime |
| TypeScript | Type-safe compiler development |
| DTCG | Design token format |
| Style Dictionary | Token compilation |
| Tailwind CSS v4 | Semantic styling output |
| OKLCH | Perceptual color space |
| APCA-W3 | Perceptual contrast calculation |
| ts-morph | Static TSX analysis |
| axe-core | Accessibility auditing |
| jsdom | Static DOM environment |
| Node.js Test Runner | Automated testing |

### Planned Technologies

| Technology | Purpose |
| --- | --- |
| Vercel AI SDK | Structured AI generation |
| JSON Schema | UI generation contracts |
| Next.js | Web application |
| React | Component rendering |
| shadcn/ui | Component library |
| Radix UI | Accessible UI primitives |
| WebContainers / Sandpack | Live preview environment |
| Supabase | Authentication and persistence |
| Stripe | Subscriptions and payments |

## Roadmap

### Phase 1 — Token Core

- [x] Initialize the repository.
- [x] Define primitive design tokens.
- [x] Implement semantic token resolution.
- [x] Integrate Style Dictionary.
- [x] Generate CSS variables.
- [x] Generate Tailwind CSS themes.
- [x] Implement FinTech context.
- [x] Implement HealthTech context.
- [x] Implement DevTools context.
- [x] Implement e-commerce context.
- [x] Implement light and dark modes.
- [ ] Complete release-level verification.

### Phase 2 — Guardrail Engine

- [x] Implement WCAG contrast calculation.
- [x] Integrate APCA contrast scoring.
- [x] Implement bounded OKLCH foreground repair.
- [x] Implement AST guardrails.
- [x] Implement semantic class repair.
- [x] Integrate axe-core.
- [x] Implement accessibility reports.
- [x] Implement a restricted static renderer.
- [x] Build the unified validation pipeline.
- [x] Fix cross-realm accessibility report normalization.
- [ ] Verify the complete integration suite.
- [ ] Integrate validated tokens into the preview compiler.
- [ ] Implement browser-level accessibility checks.

### Phase 3 — AI & Context Classifier

- [ ] Natural language prompt analysis.
- [x] Automatic industry classification.
- [x] Intent classification.
- [x] UI component JSON Schema.
- [x] Approved component registry.
- [ ] Vercel AI SDK integration.
- [x] Structured UI generation.
- [x] Connect AI generation to the validation pipeline.
- [ ] Measure generation performance.

### Phase 4 — Editor & Sandbox

- [x] Initialize Next.js application.
- [x] Implement prompt interface.
- [x] Implement live UI preview.
- [x] Integrate approved React components.
- [x] Implement runtime industry switching.
- [x] Implement light and dark mode switching.
- [x] Implement validation dashboard.
- [x] Implement source code editor.
- [x] Implement ZIP export.
- [x] Implement GitHub export.

### Phase 5 — Accounts & Subscriptions

- [x] Supabase authentication.
- [x] User dashboard.
- [x] Project persistence.
- [x] Stripe integration.
- [x] Free and Pro plans.
- [x] Usage limits.

### Phase 6 — Beta Launch

- [ ] Closed beta testing.
- [ ] User feedback collection.
- [ ] Performance optimization.
- [ ] Accessibility improvements.
- [ ] Production deployment.
- [ ] First paying subscribers.

For the complete development plan, see [Roadmap](docs/roadmap.md).

## Current Status

DESIGNOSAURUS is currently in early development, with the token engine and static guardrail pipeline implemented on the development branches.

| Phase | Status |
| --- | --- |
| Phase 1 — Token Core | Implemented |
| Phase 2 — Guardrail Engine | Implemented, verification ongoing |
| Phase 3 — AI Generation | Started (schema, registry, offline compiler) |
| Phase 4 — Editor & Sandbox | Implemented |
| Phase 5 — Accounts & Payments | Started (auth, projects, Stripe) |
| Phase 6 — Beta Launch | Planned |

The current implementation operates through the command line. Model-backed generation, a production React renderer and a live visual editor are not yet available.

### Current Limitations

- The token resolver implements a limited DTCG subset.
- Contrast validation covers declared opaque color pairs.
- APCA targets are not yet font-size or font-weight aware.
- Static TSX validation is intentionally restrictive.
- The static renderer does not execute arbitrary React components.
- Browser layout, keyboard interaction and focus behavior require additional validation.
- The validation engine is not a security sandbox.
- Passing automated checks does not guarantee full WCAG compliance.
- Generation latency has not yet been benchmarked.

## Documentation

| Document | Description |
| --- | --- |
| [Overview](docs/overview.md) | Product vision and motivation |
| [Architecture](docs/architecture.md) | Engine architecture and validation gates |
| [Design Tokens](docs/design-tokens.md) | Token hierarchy and adaptive themes |
| [Guardrails](docs/guardrails.md) | Design and accessibility validation |
| [Development](docs/development.md) | Setup, commands and implementation details |
| [Tech Stack](docs/tech-stack.md) | Engineering choices |
| [Roadmap](docs/roadmap.md) | Development phases |
| [References](docs/references.md) | Specifications and external resources |

## Contributing

Contributions are welcome from developers, designers, AI engineers and beginners.

You can contribute by:

- Improving design token definitions.
- Adding industry-specific themes.
- Expanding guardrail test coverage.
- Improving accessibility validation.
- Optimizing the validation pipeline.
- Reporting bugs.
- Improving documentation.
- Implementing planned roadmap features.

### Development Workflow

1. Fork the repository.
2. Clone your fork.
3. Select the appropriate development base.
4. Create a feature branch.
5. Install dependencies.
6. Implement your changes.
7. Run tests, type checking and theme compilation.
8. Submit a pull request.

```bash
git switch -c feat/your-feature
```

```bash
npm install --include=dev
npm test
npm run typecheck
npm run build:tokens
```

```bash
git add .
git commit -m "feat: describe your contribution"
git push -u origin feat/your-feature
```

First contributions are welcome.

## License

Licensed under the [MIT License](LICENSE).

---

<p align="center">
  <img width="100%" alt="DESIGNOSAURUS terminal card: the stegosaurus drawn in characters, with the product readout beside it" src="designosaurus-terminal.png" />
</p>

## Authors

<table align="center">
  <tr>
    <td align="center">
      <a href="https://www.linkedin.com/in/achraf-errahouti/">
        <img src="authors/achraf-errahouti.png" width="180" alt="QR code for Achraf Errahouti's LinkedIn" />
      </a>
      <br />
      <a href="https://www.linkedin.com/in/achraf-errahouti/">
        <strong>Achraf Errahouti</strong>
      </a>
      <br />
      Data and AI Engineer
      <br /><br />
      <a href="https://github.com/achrafS133">
        <img src="https://img.shields.io/badge/GitHub-achrafS133-181717?logo=github" alt="Achraf's GitHub" />
      </a>
    </td>
    <td align="center">
      <a href="https://www.linkedin.com/in/adam-imloul/">
        <img src="authors/adam-imloul.png" width="180" alt="QR code for Adam Imloul's LinkedIn" />
      </a>
      <br />
      <a href="https://www.linkedin.com/in/adam-imloul/">
        <strong>Adam Imloul</strong>
      </a>
      <br />
      Data Scientist &amp; AI Engineer
      <br /><br />
      <a href="https://github.com/adamfutur">
        <img src="https://img.shields.io/badge/GitHub-adamfutur-181717?logo=github" alt="Adam's GitHub" />
      </a>
    </td>
  </tr>
</table>

---

<div align="center">

  <img src="logo_project.png" width="90" alt="DESIGNOSAURUS logo" />

  <h3>DESIGNOSAURUS</h3>

  <strong>Designed by rules. Powered by AI. Built for everyone.</strong>

  <br/><br/>

  If you find this project interesting, consider giving it a ⭐.

</div>

## Generation (Phase 3)

A prompt becomes a validated UI document, then TSX, then the same static validation pipeline. No model is called. The offline provider fills the document from the classified intent. Another provider with the same `fill(prompt)` shape can be injected later.

The contract is [schemas/ui-document.schema.json](schemas/ui-document.schema.json). Regions are `hero`, `card`, `form`, and `list`, and the compiler renders them only through the approved native-element registry.

```sh
npm run generate -- "login page for a bank"
npm run generate -- "dark mode dashboard for developers"
```

The command prints the intent, the document, the TSX, and the validation report. A passing run writes `generated-page.tsx`. `durationMs` is the local compile time, not the model budget.

## Editor (Phase 4)

The editor in [apps/editor](apps/editor) is a Next.js page. It calls the same offline compiler and validation pipeline, then previews the validated TSX in Sandpack with the compiled theme.

```sh
npm run editor
```

Open http://localhost:3000. Generate a validated page, preview it in Sandpack, optionally switch to approved registry components, then download a ZIP or push the export to GitHub with a personal access token. No API key is required.

FinTech light, after a passing validation run:

![DESIGNOSAURUS editor showing a validated FinTech login page in light mode](docs/screenshots/editor-light.png)

The same page after switching to dark. The TSX stays in place and the compiled theme changes:

![DESIGNOSAURUS editor preview after switching the FinTech theme to dark](docs/screenshots/editor-dark.png)

## Accounts (Phase 5)

Sign-in uses Supabase email and password. Saved projects stay on the signed-in account. The Free plan allows 10 generations per UTC day. Pro is unlimited. The editor shows the remaining uses and checks the limit before generation. Checkout and the Stripe webhook update the plan in Supabase. Env vars and the billing SQL are documented in [apps/editor/README.md](apps/editor/README.md).
