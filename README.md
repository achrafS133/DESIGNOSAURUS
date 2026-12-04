<div align="center">
  <img width="1500" height="276" alt="DESIGNOSAURUS" src="banner.png" />

  <h3 align="center">A design engine that checks the interface before a beginner sees it</h3>

  <br/>

  <div align="center">
    <a href="#about">About</a> |
    <a href="docs/architecture.md">Architecture</a> |
    <a href="docs/roadmap.md">Roadmap</a>
  </div>
</div>

<br/>

<div align="center">

[![GitHub issues](https://img.shields.io/github/issues/achrafS133/DESIGNOSAURUS)](https://github.com/achrafS133/DESIGNOSAURUS/issues)
[![GitHub pull requests](https://img.shields.io/github/issues-pr/achrafS133/DESIGNOSAURUS)](https://github.com/achrafS133/DESIGNOSAURUS/pulls)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

</div>

## About

DESIGNOSAURUS is the Dynamic Design Engine. A person who is new to design or frontend describes a screen. The language model writes the structure only. A deterministic engine then applies design tokens, contrast, and accessibility before the screen is shown.

The full specification is in [docs](docs/README.md).

| | |
| --- | --- |
| 4 layers | Context, component generation, rule injection, and live preview stay separate. |
| 3 token tiers | Primitive, then semantic, then industry. |
| Under 4.0 seconds | From the written request to a fully checked interface. |

## Who this is for

- Beginners and vibe coders who want a screen that already follows design and accessibility rules.
- Developers who can write code and do not want a model to invent colors, type, or spacing.
- Anyone evaluating the product as something that can be invested in, because every exported screen is checked before it ships.

## Specification

- [Overview](docs/overview.md) covers why direct UI generation fails.
- [Architecture](docs/architecture.md) covers the four gates and the auto-repair loop.
- [Design tokens](docs/design-tokens.md) covers the three tiers and the FinTech, HealthTech, DevTools, and e-commerce packs.
- [Guardrails](docs/guardrails.md) covers APCA, the AST check, axe-core, and clean-room UI.
- [Tech stack](docs/tech-stack.md) covers the tools and the 3.8 second budget.
- [Roadmap](docs/roadmap.md) covers the 12 weeks from the token core to the first 10 paying subscribers.
- [References](docs/references.md) lists the specifications and libraries.

## Status

The specification is written. The token engine and the guardrails are the first code to build, and they are proven from the command line before the editor or payments exist. The week-by-week gates are in the [roadmap](docs/roadmap.md).

## Contributing

You can help with little design or frontend experience.

- Clarify wording that is hard to follow.
- Flag a rule that assumes knowledge a beginner does not have.
- Propose an industry pack, a token, or a guardrail case.

Open an issue or a pull request. First contributions are welcome.

## License

Licensed under the [MIT License](LICENSE).

<p align="center">
  <img width="100%" alt="DESIGNOSAURUS terminal card: the stegosaurus drawn in characters, with the product readout beside it" src="designosaurus-terminal.png" />
</p>

## Authors

<table align="center">
  <tr>
    <td align="center">
      <a href="https://www.linkedin.com/in/achraf-errahouti/">
        <img src="authors/achraf-errahouti.png" width="180" alt="QR code for Achraf Errahouti's LinkedIn" />
      </a>
      <br />
      <a href="https://www.linkedin.com/in/achraf-errahouti/"><strong>Achraf Errahouti</strong></a>
      <br />
      Data and AI Engineer
    </td>
    <td align="center">
      <a href="https://www.linkedin.com/in/adam-imloul/">
        <img src="authors/adam-imloul.png" width="180" alt="QR code for Adam Imloul's LinkedIn" />
      </a>
      <br />
      <a href="https://www.linkedin.com/in/adam-imloul/"><strong>Adam Imloul</strong></a>
      <br />
      Data Scientist &amp; AI Engineer
    </td>
  </tr>
</table>
