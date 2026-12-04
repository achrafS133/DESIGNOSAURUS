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

Generated dist files are ignored. Generate and commit the pnpm lockfile after dependency installation and verification. This remains a limited DTCG subset; palettes are draft, contrast validation and automatic repair are follow-up work. No accessibility or latency guarantee is made.
