# Design tokens

The token library follows the [Design Tokens Community Group](https://www.designtokens.org/) format. [Style Dictionary](https://styledictionary.com/) compiles the JSON into CSS variables and Tailwind. The structure has three strict tiers. A graduated path from primitive values to semantic names to an industry pack stops the product from repeating the same template.

## 1. Primitive

This tier holds raw values only.

- Color ramps in OKLCH
- A type scale built as a modular scale
- Spacing in multiples of 4px

Generated code never uses this tier directly.

## 2. Semantic

Each token is tied to a job, for example `--surface-card` or `--text-primary`. The engine checks, mathematically, that every text color meets its background for both light mode and dark mode.

## 3. Adaptive context

Ready-made rule packs, one per industry, change the personality of the interface: corner radius, information density, and typeface. Changing the context file is enough. Component code is not edited.

## Industry packs

| Industry | Palette | Type scale and typography | Corners and density | Minimum contrast |
| --- | --- | --- | --- | --- |
| FinTech | Pure white, dark navy, and a financial green. No loud gradients. | Precise geometric type, with tabular numerals. | Sharp corners, 4px to 6px. High data density for tables. | WCAG AAA, 7:1 |
| HealthTech | Warm white, a calm sky blue, and a turquoise that is easy on the eyes. | Clear humanist type. Body text is at least 16px. | Soft corners, 12px to 16px. Wide whitespace. | WCAG AAA, 7:1 |
| DevTools | Charcoal dark `#0B0F17`, fine gray borders, and a single accent color. | Sans-serif for headings. Monospace for data and code. | 6px corners. A disciplined grid. | WCAG AA+, 5.5:1 |
| E-commerce | A neutral background that lets photographs stand out, and high-contrast buy buttons. | Editorial serif or display headings, plus a simple text face. | Corners at 0px or 8px. The layout stresses visual hierarchy. | WCAG AA, 4.5:1 |
