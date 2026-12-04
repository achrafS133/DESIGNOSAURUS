# Overview

To build a Dynamic Design Engine that beats random generation tools, do not let the language model predict colors or typefaces. The model generates semantic structure only. A deterministic engine then enforces design tokens, color contrast, and accessibility in the code before the result is shown to a beginner.

## Why direct UI prediction fails

When a language model writes an interface from its general training, two failures show up. Both matter to anyone putting money into the product.

1. **Repeated designs.** The model produces lookalike screens, often called AI slop, with the same purple palettes.
2. **Broken or copied UI.** The model breaks readability and contrast, or it copies components that someone else owns.

## The engineering alternative

The approach that creates real value is constraint-driven generation. Design becomes a set of strict programmatic constraints.

1. A context classifier reads the project domain. A finance app, a medical clinic, and a store are different domains.
2. The classifier loads a rules file that was prepared in advance, in the [W3C Design Tokens format, version 2025.10](https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/).
3. The model is required to compose [Radix UI / shadcn](https://ui.shadcn.com/docs/changelog/2026-02-radix-ui) components, and it may use semantic variable names only.

Every interface then passes four deterministic gates before a beginner sees it. The gates, the token tiers, the checks, the stack, and the 12-week plan are specified in the rest of this folder.

The value an investor and a beginner are both paying for is not merely attractive code. It is the guarantee that every screen leaving the platform is ready for production, readable, and matched to the identity of its domain.
