# Architecture

The engine keeps four jobs apart: understanding the request, generating components, injecting rules, and showing a live preview. Auto-repair runs before any code reaches the browser.

## Four gates

| Gate | Name | What it holds |
| --- | --- | --- |
| 1 | Intent input | The prompt, the domain, and a JSON Schema. |
| 2 | Context router | Industry rules, applied through Style Dictionary. |
| 3 | Guardrails | A ts-morph AST pass, plus APCA contrast and axe-core. |
| 4 | Live UI | WebContainers, React, and export. |

If contrast fails, or an ARIA check fails, the auto-repair loop sends the result back through the guardrails. The beginner sees the interface only after those loops finish.

```mermaid
flowchart LR
  intent[IntentInput]
  router[ContextRouter]
  guard[Guardrails]
  repair[AutoRepair]
  live[LiveUI]

  intent --> router
  router --> guard
  guard -->|pass| live
  guard -->|contrast or ARIA failure| repair
  repair --> guard
```

## What each gate does

### 1. Intent input

The user writes a request. The context classifier names the domain. The allowed shape of the answer is a JSON Schema, so the model returns structure rather than a free-form page.

### 2. Context router

The router selects the industry rules for that domain and resolves them with Style Dictionary. Swapping the context file changes palette, type, radius, and density. Component code stays in place.

### 3. Guardrails

ts-morph reads the generated React and TSX. APCA checks contrast. axe-core checks accessibility. Failures are repaired here, still before the browser. The checks themselves are specified in [Guardrails](guardrails.md).

### 4. Live UI

The checked React and Tailwind code runs in the user's browser through WebContainers. The user can preview it and export it. Remote runtime servers are not required for this step.
