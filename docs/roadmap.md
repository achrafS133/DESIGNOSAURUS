# Roadmap

Twelve weeks, from the programming core to a paid release.

Do not start with the editor interface or the payments page. Start with the core that creates the technical advantage: the token engine and the guardrails. Prove that core from the command line first. Add the context layer next, then the sandbox.

| Phase | Duration | Deliverables | Success gate |
| --- | --- | --- | --- |
| 1. Token core | Week 1 to week 2 | Three levels of DTCG JSON, and Style Dictionary producing CSS variables and Tailwind variables. | A full theme for 3 domains, with no errors. |
| 2. Guardrail engine | Week 3 to week 4 | A ts-morph checker that blocks arbitrary colors, integrated with apca-w3 and axe-core. | 100 percent of contrast failures are repaired automatically. |
| 3. Classifier and model | Week 5 to week 6 | Vercel AI SDK connected to the context classifier, generating UI structures constrained by a JSON Schema. | A compliant interface in under 4 seconds. |
| 4. Editor and sandbox | Week 7 to week 8 | Sandpack or WebContainers inside Next.js, with a sidebar that switches domain or dark mode immediately. | Live preview, and export as a ZIP file or to GitHub. |
| 5. Accounts and subscriptions | Week 9 to week 10 | Supabase Auth, saved projects, and Stripe with a limited free plan and a Pro plan. | A complete payment and subscription flow, with no failures. |
| 6. Beta | Week 11 to week 12 | Access for 50 developers and beginners (vibe coders). Measure the real code-export rate and tune the rules. | The first 10 paying subscribers. |

## Order of work

1. Token engine and guardrails, exercised through a CLI.
2. Context packs for the industries in [Design tokens](design-tokens.md).
3. Sandbox, editor, accounts, and billing.
4. A closed beta, then the first paid subscribers.
