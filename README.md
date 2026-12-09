
<div align="center">
  <img width="1500" height="276" alt="DESIGNOSAURUS" src="banner.png" />

  <h3>A design engine that checks the interface before a beginner sees it</h3>

  <br/>

  <a href="#about">About</a> |
  <a href="#features">Features</a> |
  <a href="#quick-start">Quick Start</a> |
  <a href="#architecture">Architecture</a> |
  <a href="#roadmap">Roadmap</a> |
  <a href="#authors">Authors</a>

  <br/><br/>

  [![GitHub issues](https://img.shields.io/github/issues/achrafS133/DESIGNOSAURUS)](https://github.com/achrafS133/DESIGNOSAURUS/issues)
  [![Open pull requests](https://img.shields.io/github/issues-pr/achrafS133/DESIGNOSAURUS?label=PRs%20open)](https://github.com/achrafS133/DESIGNOSAURUS/pulls?q=is%3Apr+is%3Aopen)
  [![Closed pull requests](https://img.shields.io/github/issues-pr-closed/achrafS133/DESIGNOSAURUS?label=PRs%20closed)](https://github.com/achrafS133/DESIGNOSAURUS/pulls?q=is%3Apr+is%3Aclosed)
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
  ![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?logo=node.js&logoColor=white)
  ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
  ![Version](https://img.shields.io/badge/version-0.1.0-blue)
  ![Status](https://img.shields.io/badge/status-in%20development-orange)

</div>

---

## About

**DESIGNOSAURUS** is the Dynamic Design Engine, an accessibility-oriented design system built to bridge the gap between AI-generated interfaces and professional design standards.

A person who is new to design or frontend development describes a screen. The engine transforms that request into a structured interface, applies industry-specific design tokens, validates design rules, checks contrast, and audits accessibility before presenting a validated candidate.

Instead of allowing a language model to make arbitrary decisions about colors, typography, spacing, and accessibility, DESIGNOSAURUS separates structural generation from visual decisions.

The current implementation uses an offline, rule-based generation provider. Model-backed generation remains a planned milestone.

The project now includes a command-line engine, a Next.js visual editor, live Sandpack previews, code export, user accounts, saved projects, and subscription billing integration.

| Metric | Current implementation |
| --- | --- |
| Architectural layers | 4 |
| Design token tiers | 3 |
| Industry contexts | 4 |
| Theme configurations | 8 |
| Appearance modes | Light and Dark |
| Contrast algorithms | WCAG and APCA |
| Accessibility rules | 16 selected structural checks |
| Validation pipeline | 5 stages |
| UI region types | Hero, Card, Form, List |
| Generation provider | Deterministic offline provider |
| Performance target | Under 4 seconds — not yet benchmarked |

The full technical specification is available in [docs](docs/README.md).

## Pull Request History

As of December 9, 2026:

| Total PRs | Merged | Open | Closed without merging |
| :---: | :---: | :---: | :---: |
| 3 | 3 | 0 | 0 |

| Pull Request | Contribution | Status |
| --- | --- | --- |
| [#1 — Validation Pipeline](https://github.com/achrafS133/DESIGNOSAURUS/pull/1) | Unified design and accessibility validation pipeline | Merged |
| [#2 — Structured UI Compiler](https://github.com/achrafS133/DESIGNOSAURUS/pull/2) | Offline generation, intent classification, JSON Schema, and TSX compilation | Merged |
| [#3 — Editor and Sandbox](https://github.com/achrafS133/DESIGNOSAURUS/pull/3) | Next.js editor, Sandpack live preview, and adaptive themes | Merged |

The repository badges automatically track open and closed pull requests.

[View all pull requests](https://github.com/achrafS133/DESIGNOSAURUS/pulls?q=is%3Apr).

## Features

### Design Token Engine

A deterministic token system based on a subset of the Design Tokens Community Group specification.

- Primitive, semantic, and industry-adaptive token layers.
- OKLCH color definitions.
- Semantic token resolution.
- Industry-specific overrides.
- Circular reference detection.
- Token type validation.
- Missing reference detection.
- CSS custom properties.
- Tailwind CSS v4 theme compilation.

### Adaptive Industry Themes

Four industry-specific design contexts, each supporting light and dark modes.

| Industry | Design direction | Default mode | Contrast target |
| --- | --- | --- | --- |
| FinTech | Professional, precise, high-density | Light | 7:1 |
| HealthTech | Calm, readable, spacious | Light | 7:1 |
| DevTools | Technical, minimal, disciplined | Dark | 5.5:1 |
| E-commerce | Editorial, neutral, product-focused | Light | 4.5:1 |

The 5.5:1 DevTools threshold is a custom DESIGNOSAURUS policy.

### Contrast Engine

- WCAG relative luminance calculation.
- WCAG contrast ratio validation.
- APCA perceptual contrast scoring.
- OKLCH-to-sRGB conversion.
- Color gamut mapping.
- Industry-specific contrast thresholds.
- Automatic repair of supported contrast violations.
- Structured validation reports.

| Industry | WCAG ratio | APCA absolute Lc target |
| --- | ---: | ---: |
| FinTech | 7:1 | 75 |
| HealthTech | 7:1 | 75 |
| DevTools | 5.5:1 | 60 |
| E-commerce | 4.5:1 | 60 |

APCA thresholds are provisional project policies, not official WCAG compliance levels.

### AST Guardrails

Static analysis of React and TSX source code using `ts-morph`.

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

Structural accessibility auditing powered by `axe-core` and `jsdom`.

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

1. Context resolution.
2. AST validation and optional repair.
3. Contrast validation and optional repair.
4. Restricted static TSX-to-HTML rendering.
5. DOM accessibility auditing.

Candidates are rejected when required validation stages fail.

### Structured UI Generation

The offline generation engine transforms a natural language prompt into a validated UI document and TSX source code.

- Automatic industry classification.
- Rule-based prompt and intent analysis.
- Industry-specific generation templates.
- JSON Schema validation using Ajv.
- Approved component registry.
- Deterministic UI-to-TSX compilation.
- Integration with the unified validation pipeline.
- Replaceable generation provider.
- No LLM API key required.

The supported UI region types are `hero`, `card`, `form`, and `list`.

The generation contract is available in [schemas/ui-document.schema.json](schemas/ui-document.schema.json).

### Visual Editor

The Next.js editor provides an interactive environment for generating and previewing validated interfaces.

- Natural language prompt interface.
- Sandpack live React preview.
- Runtime industry switching.
- Light and dark mode switching.
- Validation dashboard.
- Source code editor.
- Approved React components.
- ZIP project export.
- GitHub repository export using a personal access token.

#### Light Mode

![DESIGNOSAURUS editor in light mode](docs/screenshots/editor-light.png)

#### Dark Mode

![DESIGNOSAURUS editor in dark mode](docs/screenshots/editor-dark.png)

### Accounts and Subscriptions

- Supabase email and password authentication.
- User dashboard.
- Project persistence.
- Saved project restoration.
- Stripe Checkout.
- Stripe webhook integration.
- Customer billing portal.
- Server-side generation quotas.

| Feature | Free | Pro |
| --- | :---: | :---: |
| Daily generations | 10 | Unlimited |
| Industry themes | 4 | 4 |
| Light and dark modes | Yes | Yes |
| Validation pipeline | Yes | Yes |
| Project persistence | Yes | Yes |
| Code export | Yes | Yes |

Free generation quotas reset daily in UTC. Unlimited Pro generations require an active or trialing subscription.

Account and billing integrations are implemented in code and require external service configuration and end-to-end verification.

## Who This Is For

- Beginners and vibe coders who want interfaces that already follow consistent design and accessibility rules.
- Developers who do not want a model to invent colors, typography, spacing, or design conventions.
- Designers who want to enforce visual rules programmatically.
- AI engineers building controlled UI generation systems.
- Product teams and investors evaluating deterministic design validation as a foundation for AI-generated interfaces.

## Architecture

```mermaid
flowchart TD
    A["User Prompt"] --> B["Offline Intent Classifier"]
    B --> C["Structured UI Document"]
    C --> D["JSON Schema Validation"]
    D --> E["TSX Compiler"]

    E --> F["Context and Token Resolution"]
    F --> G["AST Guardrails"]
    G --> H["Contrast Engine"]
    H --> I["Static JSX Renderer"]
    I --> J["Accessibility Engine"]

    J --> K{"Validation Passed?"}

    K -->|Yes| L["Validated Static Candidate"]
    K -->|No| M["Reject and Report Violations"]

    L --> N["Sandpack Live Preview"]
    L --> O["ZIP / GitHub Export"]
    L --> P["Save Project"]

    F --> Q["Style Dictionary"]
    Q --> R["CSS Variables"]
    Q --> S["Tailwind CSS Themes"]

    T["Model-Backed Provider — Planned"] -.-> C

    style L fill:#166534,color:#ffffff
    style M fill:#991b1b,color:#ffffff
    style T stroke-dasharray:5 5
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
    F --> H["Tailwind CSS v4"]
```

The three token tiers separate raw visual values from their intended purpose and industry-specific appearance.

Passing static checks does not guarantee complete WCAG compliance or browser-level accessibility.

For the full technical architecture, see [Architecture](docs/architecture.md).

## Quick Start

### Prerequisites

- Node.js 22 or newer.
- npm.
- Git.

### Installation

Clone the main repository:

```bash
git clone https://github.com/achrafS133/DESIGNOSAURUS.git
cd DESIGNOSAURUS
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

### Generate an Interface

```bash
npm run generate -- "login page for a bank"
```

```bash
npm run generate -- "dark mode dashboard for developers"
```

```bash
npm run generate -- "hospital landing page"
```

The command reports the detected intent, generated UI document, TSX source code, and validation results.

A passing generation writes `generated-page.tsx`.

### Start the Web Editor

Install the editor dependencies:

```bash
npm install --prefix apps/editor
```

Create the environment configuration:

```bash
cp apps/editor/.env.example apps/editor/.env.local
```

Configure Supabase and apply the SQL migrations located in:

```text
apps/editor/supabase/migrations/
```

Configure Stripe if subscription billing is required.

Start the editor:

```bash
npm run editor
```

Open [http://localhost:3000](http://localhost:3000) and sign in.

For the complete environment configuration, see the [Editor Setup Guide](apps/editor/README.md).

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

Automatically repair supported violations:

```bash
npm run guard -- examples/guardrail-button.tsx --repair
```

Before repair:

```tsx
<button className="bg-[#ff00ff] text-white rounded-[23px] p-4">
  Continue
</button>
```

After repair:

```tsx
<button className="bg-action-primary text-text-on-accent rounded-card p-content">
  Continue
</button>
```

Repair commands return candidate source code without overwriting the original file.

### Accessibility Audit

```bash
npm run a11y -- examples/accessibility-invalid.html
```

```bash
npm run a11y -- examples/accessibility-valid.html
```

### Full Validation Pipeline

```bash
npm run validate -- examples/pipeline-page.tsx fintech light "Account settings" --repair
```

Successful reports include candidate TSX, generated static HTML, resolved tokens, and detailed validation results.

Failed or incomplete stages block candidate output.

## CLI Reference

| Command | Description |
| --- | --- |
| `npm test` | Run automated tests |
| `npm run typecheck` | Validate TypeScript |
| `npm run theme -- fintech dark` | Resolve semantic tokens |
| `npm run build:tokens` | Compile all eight themes |
| `npm run build:tokens -- fintech dark` | Compile a specific theme |
| `npm run contrast` | Audit theme contrast pairs |
| `npm run contrast -- all all --repair` | Repair supported contrast violations |
| `npm run guard -- <file.tsx>` | Validate TSX design rules |
| `npm run guard -- <file.tsx> --repair` | Repair supported design violations |
| `npm run a11y -- <file.html>` | Run structural accessibility audit |
| `npm run validate -- <file.tsx> <industry> <mode> "<title>" --repair` | Run the validation pipeline |
| `npm run generate -- "<prompt>"` | Generate and validate an interface offline |
| `npm run editor` | Start the Next.js visual editor |

## Project Structure

```text
DESIGNOSAURUS/
├── apps/
│   └── editor/
│       ├── app/
│       │   ├── api/
│       │   ├── auth/
│       │   ├── components/
│       │   ├── dashboard/
│       │   ├── login/
│       │   └── signup/
│       ├── lib/
│       │   ├── billing/
│       │   └── supabase/
│       ├── server/
│       ├── supabase/
│       │   └── migrations/
│       ├── .env.example
│       ├── package.json
│       └── README.md
├── authors/
├── docs/
│   ├── screenshots/
│   ├── architecture.md
│   ├── design-tokens.md
│   ├── development.md
│   ├── guardrails.md
│   ├── overview.md
│   ├── references.md
│   ├── roadmap.md
│   └── tech-stack.md
├── tokens/
│   ├── primitive.json
│   ├── semantic.json
│   ├── contexts/
│   └── modes/
├── src/
│   ├── tokens/
│   ├── compiler/
│   ├── contrast/
│   ├── guardrails/
│   ├── accessibility/
│   ├── generation/
│   └── pipeline/
├── schemas/
│   └── ui-document.schema.json
├── scripts/
│   └── build-tokens.ts
├── examples/
├── test/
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
| TypeScript | Type-safe development |
| DTCG | Design token format |
| Style Dictionary | Token compilation |
| Tailwind CSS v4 | Semantic styling |
| OKLCH | Perceptual color space |
| APCA-W3 | Perceptual contrast calculation |
| ts-morph | Static TSX analysis |
| axe-core | Accessibility auditing |
| jsdom | Static DOM environment |
| JSON Schema | Structured UI generation contract |
| Ajv | Schema validation |
| Node.js Test Runner | Automated testing |

### Web Application

| Technology | Purpose |
| --- | --- |
| Next.js 15 | Web application |
| React 19 | Component rendering |
| Sandpack | Live preview and code editing |
| JSZip | Downloadable project bundles |
| GitHub | Repository export |
| Supabase | Authentication and project persistence |
| Stripe | Subscription billing and customer portal |

### Planned Technologies

| Technology | Purpose |
| --- | --- |
| Vercel AI SDK | Model-backed structured UI generation |
| shadcn/ui | Expanded component library |
| Radix UI | Accessible UI primitives |
| WebContainers | Potential additional preview environment |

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
- [x] Implement restricted static rendering.
- [x] Build the unified validation pipeline.
- [x] Integrate validated themes into the preview.
- [ ] Verify the complete integration suite.
- [ ] Implement browser-level accessibility checks.

### Phase 3 — AI and Context Classifier

- [x] Implement rule-based prompt analysis.
- [x] Implement automatic industry classification.
- [x] Implement intent classification.
- [x] Define the UI document JSON Schema.
- [x] Build the approved component registry.
- [x] Implement the offline generation provider.
- [x] Implement structured UI generation.
- [x] Connect offline generation to the validation pipeline.
- [ ] Integrate a model-backed generation provider.
- [ ] Integrate the Vercel AI SDK.
- [ ] Measure generation performance.

### Phase 4 — Editor and Sandbox

- [x] Initialize the Next.js application.
- [x] Implement the prompt interface.
- [x] Implement Sandpack live preview.
- [x] Integrate approved React components.
- [x] Implement runtime industry switching.
- [x] Implement light and dark mode switching.
- [x] Implement the validation dashboard.
- [x] Implement the source code editor.
- [x] Implement ZIP export.
- [x] Implement GitHub export.
- [ ] Complete browser-level verification.

### Phase 5 — Accounts and Subscriptions

- [x] Integrate Supabase authentication.
- [x] Implement the user dashboard.
- [x] Implement project persistence.
- [x] Implement saved project restoration.
- [x] Integrate Stripe Checkout.
- [x] Implement Stripe webhooks.
- [x] Implement the customer billing portal.
- [x] Implement Free and Pro plans.
- [x] Implement generation quotas.
- [ ] Complete end-to-end authentication and billing verification.

### Phase 6 — Beta Launch

- [ ] Closed beta testing.
- [ ] User feedback collection.
- [ ] Performance optimization.
- [ ] Accessibility improvements.
- [ ] Production deployment.
- [ ] First 10 paying subscribers.

For the complete development plan, see [Roadmap](docs/roadmap.md).

## Current Status

DESIGNOSAURUS is currently in active development at version `0.1.0`.

The token engine, validation pipeline, offline generation engine, visual editor, and account and billing integrations are available on the main branch.

| Phase | Status |
| --- | --- |
| Phase 1 — Token Core | Implemented |
| Phase 2 — Guardrail Engine | Implemented, verification ongoing |
| Phase 3 — AI Generation | Offline generation implemented; model integration pending |
| Phase 4 — Editor and Sandbox | Implemented |
| Phase 5 — Accounts and Payments | Implemented in code; end-to-end verification pending |
| Phase 6 — Beta Launch | Planned |

### Current Limitations

- The token resolver implements a limited DTCG subset.
- Contrast validation covers declared opaque color pairs.
- APCA targets are not yet font-size or font-weight aware.
- Static TSX validation is intentionally restrictive.
- The static renderer does not execute arbitrary React components.
- Browser layout, keyboard interaction, and focus behavior require additional validation.
- The validation engine is not a security sandbox.
- Passing automated checks does not guarantee full WCAG compliance.
- The current generation provider is rule-based rather than model-backed.
- Generation latency has not yet been benchmarked against the performance target.
- Production deployment and end-to-end billing verification remain outstanding.

## Documentation

| Document | Description |
| --- | --- |
| [Overview](docs/overview.md) | Product vision and motivation |
| [Architecture](docs/architecture.md) | Engine architecture and validation gates |
| [Design Tokens](docs/design-tokens.md) | Token hierarchy and adaptive themes |
| [Guardrails](docs/guardrails.md) | Design and accessibility validation |
| [Development](docs/development.md) | Setup, commands, and development workflow |
| [Tech Stack](docs/tech-stack.md) | Engineering choices and performance budget |
| [Roadmap](docs/roadmap.md) | Development phases |
| [References](docs/references.md) | Specifications and external resources |
| [Editor Setup](apps/editor/README.md) | Authentication, billing, and environment configuration |

## Contributing

Contributions are welcome from developers, designers, AI engineers, and beginners.

You can contribute by:

- Improving design token definitions.
- Adding industry-specific themes.
- Expanding guardrail test coverage.
- Improving accessibility validation.
- Optimizing the validation pipeline.
- Expanding the approved component registry.
- Improving the visual editor.
- Reporting bugs.
- Improving documentation.
- Implementing planned roadmap features.

### Development Workflow

1. Fork the repository.
2. Clone your fork.
3. Start from the latest `main` branch.
4. Create a feature branch.
5. Install dependencies.
6. Implement your changes.
7. Run tests, type checking, and theme compilation.
8. Submit a pull request.

```bash
git switch -c feat/your-feature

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

## Brand

The project mark is a stegosaurus. The plates on its back carry design and code icons: interface, brush, components, color, layout grids, and source code.

Use [`logo_project.png`](logo_project.png) when you need the project logo.

---

<p align="center">
  <img width="100%" alt="DESIGNOSAURUS terminal card" src="designosaurus-terminal.png" />
</p>

## Authors

<table align="center">
  <tr>
    <td align="center">
      <a href="https://www.linkedin.com/in/achraf-errahouti/">
        <img src="authors/achraf-errahouti.png" width="180" alt="Achraf Errahouti LinkedIn QR code" />
      </a>
      <br/>
      <a href="https://www.linkedin.com/in/achraf-errahouti/">
        <strong>Achraf Errahouti</strong>
      </a>
      <br/>
      Data and AI Engineer
      <br/><br/>
      <a href="https://github.com/achrafS133">
        <img src="https://img.shields.io/badge/GitHub-achrafS133-181717?logo=github" alt="Achraf's GitHub" />
      </a>
    </td>
    <td align="center">
      <a href="https://www.linkedin.com/in/adam-imloul/">
        <img src="authors/adam-imloul.png" width="180" alt="Adam Imloul LinkedIn QR code" />
      </a>
      <br/>
      <a href="https://www.linkedin.com/in/adam-imloul/">
        <strong>Adam Imloul</strong>
      </a>
      <br/>
      Data Scientist &amp; AI Engineer
      <br/><br/>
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
