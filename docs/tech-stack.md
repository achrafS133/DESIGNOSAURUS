# Tech stack

The whole generation path stays under 4 seconds, so the user is not left waiting. [Vercel AI SDK](https://github.com/vercel/ai) streams structured output. The preview runs in the browser through [StackBlitz WebContainers](https://xcodx.io/blog/comparisons/codesandbox-vs-stackblitz), which removes the wait for a remote runtime server.

## Time budget

The target total is 3.8 seconds. Structure generation takes 71 percent of that time.

| Step | Time | Share |
| --- | --- | --- |
| Context classifier | 0.35 s | 9% |
| LLM component AST | 2.70 s | 71% |
| Token and APCA gate | 0.15 s | 4% |
| WebContainers render | 0.60 s | 16% |
| **Total** | **3.80 s** | **100%** |

The deterministic check, APCA plus the AST, takes 150 milliseconds because it runs locally and does not call a language model again.

## Layers

| Layer | Recommended tools | Role in the SaaS |
| --- | --- | --- |
| Frontend | [Next.js and Tailwind CSS](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs), plus [shadcn/ui (Radix)](https://ui.shadcn.com/docs/changelog/2026-02-radix-ui) | The web app, the user dashboard, and the trusted base component library. |
| AI orchestration | [Vercel AI SDK](https://vercel.com/kb/guide/startups-on-vercel-ai-sdk) and [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview) | Routing, streaming, and the auto-repair loops. |
| Design engine and rules | [Style Dictionary](https://styledictionary.com/), [ts-morph](https://ts-morph.com/), [apca-w3](https://github.com/Myndex/SAPC-APCA), and [axe-core](https://www.deque.com/axe/axe-core/) | Build token files, edit the AST, calculate contrast, and audit accessibility. |
| Live preview sandbox | [WebContainers](https://xcodx.io/blog/comparisons/codesandbox-vs-stackblitz) or [Sandpack](https://www.pandastack.ai/blog/best-stackblitz-alternatives-2026/) | Run React and Tailwind in the user's browser immediately, with no runtime-server cost. |
| Data, authentication, and payments | [Supabase (PostgreSQL and Auth)](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs), Stripe, and Vercel | Save user projects, run monthly subscriptions, and deploy the app. |
| Daily tools | Cursor or VS Code, Figma with Tokens Studio, GitHub, and pnpm | Design token packs visually in Figma, write the code with Cursor, and manage the repository. |
