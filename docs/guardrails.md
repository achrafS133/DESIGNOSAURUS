# Guardrails

The advantage over generation tools such as VoltAgent is an automated validation pipeline. It rejects or repairs any code the model produces before that code appears on a beginner's screen.

## 1. Perceptual contrast

[APCA (apca-w3)](https://github.com/Myndex/SAPC-APCA) measures the actual contrast between text and background from the font size and the font weight, alongside WCAG. When a proposed color fails, the engine changes lightness in OKLCH until the check passes. No extra model call is required.

## 2. AST guardrails

[ts-morph](https://ts-morph.com/) reads the generated React and TSX. It blocks arbitrary values, including a hardcoded hex such as `bg-[#ff00ff]` and unusual font sizes. Each blocked value is replaced with the nearest approved semantic token.

## 3. Accessibility audit

[axe-core](https://www.deque.com/axe/axe-core/) from Deque runs in a virtual DOM. It checks that controls have an `aria-label` where one is required, that headings follow the order h1, then h2, then h3, and that the screen can be operated from the keyboard.

## 4. Clean-room UI

The system does not copy code from well-known websites. It composes [Radix UI](https://ui.shadcn.com/docs/changelog/2026-02-radix-ui) components, which are open source under the MIT License, with design tokens that belong to this project. The output is therefore not a copy of a proprietary interface, and it is in a form that can be invested in.

## Where the checks sit

Contrast and the AST pass are gate 3 in the [architecture](architecture.md). Together they are budgeted at 150 milliseconds because they run locally. A contrast failure or an ARIA failure starts the auto-repair loop and returns to this gate before live preview.
