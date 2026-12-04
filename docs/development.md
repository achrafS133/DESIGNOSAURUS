# Development: token core and compiler

Requires Node.js 22 or newer and pnpm.

```sh
pnpm install
pnpm test
pnpm typecheck
pnpm theme fintech
pnpm build:tokens
pnpm build:tokens healthtech
```

The resolver validates whole-token aliases, inherited types, unknown overrides, missing references and cycles. Primitive names are not exposed to consumers.

Style Dictionary compiles the resolved semantic tokens into `dist/<industry>/theme.css` and `dist/<industry>/tailwind.css`. The former declares stable kebab-case `--ds-*` CSS variables. The latter defines Tailwind v4 theme aliases with `@theme inline`, using a separate namespace to avoid self-references.

For a Tailwind v4 app, import the selected theme in its stylesheet:

```css
@import "tailwindcss";
@import "./dist/fintech/tailwind.css";
```

Adjust the relative path for your application. Utilities include `bg-surface-card`, `text-text-primary`, `text-text-on-accent`, `rounded-card`, `p-content` and `font-body`. Import only one industry theme at a time.

Generated dist files are ignored by Git. The first install generates the pnpm lockfile; commit it after verification.

This is a deliberately limited DTCG subset. The draft palettes are not contrast validated. Light/dark pairs, e-commerce, full modular typography, APCA, WCAG checks and automatic repair are follow-up work. No accessibility or latency guarantee is made.
