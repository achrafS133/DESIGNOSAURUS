# Development: token core

Requires Node.js 22 or later. No dependencies are needed for this first slice.

```sh
npm test
npm run theme -- fintech
npm run theme -- healthtech
npm run theme -- devtools
```

With pnpm, use `pnpm test` or `pnpm theme fintech`.

The CLI prints resolved semantic tokens as JSON. Primitive values are not exposed as public token names. Contexts may override existing semantic paths without changing their types. The resolver handles nested groups, inherited types and whole-token aliases; it rejects missing references, cycles, and mismatched types.

This is a deliberately small DTCG subset, not a complete specification validator or a Style Dictionary replacement. The initial palettes are draft OKLCH values, with one default appearance per domain. Contrast, dark/light pairs, full modular typography, e-commerce, CSS/Tailwind compilation and TypeScript integration are follow-up work. No accessibility or performance claim is made.
