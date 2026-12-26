# `.lens` DSL — Open Plain-Text Optical Design Language

[![License: Apache-2.0](https://img.shields.io/badge/Code%20%26%20Grammars-Apache--2.0-blue.svg)](./LICENSE)
[![Spec: CC BY 4.0](https://img.shields.io/badge/Spec-CC%20BY%204.0-lightgrey.svg)](./LICENSE-SPEC)
[![Core Spec](https://img.shields.io/badge/Core%20Spec-v1.0--draft-brightgreen.svg)](./spec/SPEC.md)

<p>
  <strong>English</strong> ·
  <a href="./README.zh-CN.md"><strong>简体中文</strong></a> ·
  <a href="./spec/SPEC.md"><strong>Language Spec</strong></a> ·
  <a href="./grammar/lens.ebnf"><strong>EBNF</strong></a> ·
  <a href="./examples/"><strong>Examples</strong></a> ·
  <a href="https://optic.chat/en/"><strong>optic.chat / LensBench</strong></a>
</p>

---

**`.lens`** is an open, human-readable, Git-diffable, and AI-native domain-specific language (DSL) for **sequential optical lens design** — initiated by **[optic.chat](https://optic.chat/en/)** for **[LensBench](https://optic.chat/en/product.html)**.

A single plain-text `.lens` file holds the entire optical design state: system settings, surface table (`OBJ = 0 … IMA`), solves & pickups, variables, merit functions & expressions, multi-configuration zoom data, tolerancing & compensators, ghost paths, and verification specifications — with **no executable code** and **no hidden binary state**.

```lens
# Cooke Triplet — F/5, EFL ≈ 50 mm, 20° half-field
title "Cooke Triplet"
units mm
aperture EPD 10
field angle 0, 14, 20
wave F, d*, C

surf OBJ  T=inf
surf 1    R=22.01359    T=3.25896   glass=SCHOTT:N-SK16
surf 2    R=-435.76044  T=6.00755
surf 3    R=-22.21328   T=0.99997   glass=SCHOTT:F2
surf 4    stop  R=20.29192  T=4.75041   # Aperture stop on rear of flint
surf 5    R=79.6836     T=2.95208   glass=SCHOTT:N-SK16
surf 6    R=-18.39533   T=42.20778
surf IMA

var R1..R6 T6
default spot centroid rings=3 arms=6
op EFFL target=50 weight=10

spec efl target=50mm tol=1%
spec spot_rms max=15um
spec mtf freq=40/mm min=0.4
```

---

## Why `.lens`?

- **Text as Single Source of Truth**: One statement per line, comment-preserving, cleanly diffable in Git and code review. Solves are evaluated at build time rather than overwriting source text.
- **Familiar Optical Conventions**: Uses established sequential optical terminology and conventions (comparable to Zemax LDE / MCE / MFE / TDE): `OBJ=0 … IMA`, post-surface glass (`CATALOG:NAME`), explicit physical units (`mm`, `µm`, `°`, `/mm`), and power-indexed aspheric coefficients (`a4` = $r^4$).
- **Built for AI & Human Collaboration**:
  - **Safe by construction**: Pure declarative data — expressions are whitelist-evaluated, never arbitrary scripts.
  - **Progressive intent (`spec`)**: Distinguish confirmed hard acceptance gates from AI-inferred soft targets (`status=inferred from=...`) right inside the prescription.
  - **Minimal-diff editing**: Every parameter has an unambiguous canonical reference (`R3`, `T6`, `a4@5`, `field@2`).
- **Open Standard, Vendor-Neutral Core**: Anyone can build parsers, linters, formatters, editor integrations, or custom workflows around the open Core Profile without vendor lock-in.

---

## Architecture: Core Profile vs. Vendor Extensions

The `.lens` ecosystem deliberately separates the **open language core** from application-specific extensions:

```text
┌───────────────────────────────────────────────────────────────┐
│  .lens Core Profile (Open Standard — this repository)         │
│  • 27 Core statements: system, surf, var, config/mc, tol/comp │
│    op/let/default, table, ghost, spec                         │
│  • 20 optical surface types · 11 solves · 115 operands        │
│  • Formal EBNF · Tree-sitter · TextMate/VS Code · Vocabulary  │
├───────────────────────────────────────────────────────────────┤
│  Vendor Extensions (Preserved verbatim by Core tools)         │
│  • Application-specific workflows (e.g. CAD housing, 2D       │
│    engineering drawings, report templates, study automation)  │
└───────────────────────────────────────────────────────────────┘
```

- **This repository (`OpticChat/lens-dsl`)** publishes the **Core Profile** specification, formal grammars, editor syntax highlighting, machine-readable vocabulary, and validated reference prescriptions.
- **Compliant Core tools** must parse all Core statements and should preserve unknown vendor extension lines verbatim during formatting or round-trip editing. See [TRADEMARKS.md](./TRADEMARKS.md) for compatibility guidelines.

---

## Repository Contents

| Path | Description |
| :--- | :--- |
| [`spec/SPEC.md`](./spec/SPEC.md) · [`SPEC.zh-CN.md`](./spec/SPEC.zh-CN.md) | Formal `.lens` Core Language Specification (v1.0-draft) in English & Chinese |
| [`grammar/lens.ebnf`](./grammar/lens.ebnf) | Authoritative EBNF lexical and line-statement grammar |
| [`grammar/tree-sitter-lens/`](./grammar/tree-sitter-lens/) | Tree-sitter grammar, highlight queries (`highlights.scm`), and test corpus (Neovim, Zed, Helix, Emacs) |
| [`editors/vscode/`](./editors/vscode/) | VS Code language extension (`language-configuration.json` + TextMate `lens.tmLanguage.json`, also reusable in Shiki / VitePress / GitHub Linguist) |
| [`schemas/core-vocabulary.json`](./schemas/core-vocabulary.json) | Machine-readable Core v1.0 vocabulary (27 statements, 20 surface types, 11 solves, units, spectral lines, tolerance kinds, spec kinds, 115 operands) |
| [`examples/`](./examples/) | 9 validated optical prescriptions covering singlets, Cooke Triplet, Double Gauss, wide-angle, fold mirrors, aspherics, zoom multi-config, tolerancing, and ghost paths |

---

## Using `.lens` in Practice

### Syntax Highlighting in VS Code

Copy or symlink [`editors/vscode/`](./editors/vscode/) into your VS Code extensions directory (`~/.vscode/extensions/opticchat.lens-dsl`), or open it in VS Code and press `F5` to run the Extension Development Host.

### Running Ray Tracing, Optimization & Analysis

To evaluate, optimize, tolerance, plot, or convert `.lens` files (including bidirectional `.zmx` / `.seq` interoperability and local MCP / CLI), use the reference implementation **[LensBench](https://optic.chat/en/product.html)**:

- **Desktop App (Windows x64)**: [Download LensBench](https://optic.chat/en/download.html) (signed installers also mirrored on [`OpticChat/lensbench-releases`](https://github.com/OpticChat/lensbench-releases))
- **AI Agent Integration (MIT MCP Launcher)**: [`OpticChat/lensbench-mcp`](https://github.com/OpticChat/lensbench-mcp)
- **Documentation & Community**: [optic.chat/en](https://optic.chat/en/) · [Forum](https://forum.optic.chat)

### Open-Source & Commercial Boundaries

- **Open-Source Layer**: This `.lens` Core specification & grammars (`OpticChat/lens-dsl`, Apache-2.0 / CC BY 4.0) and the thin MCP launcher (`OpticChat/lensbench-mcp`, MIT, zero optical-compute code).
- **Login-Free Free Tier**: LensBench desktop app, CLI (`lb`), and MCP (`lensbench-mcp`) run basic sequential optical calculations locally using **all CPU cores with no sign-in required** (Free tier figures and `.zmx`/`.seq` exports carry the *"Free edition · Learning & teaching only"* watermark).
- **Commercial & Cloud Tiers**: Personal Basic, Personal Pro, and Enterprise unlock delivery reports, Monte Carlo tolerancing, 2D engineering drawings (`PDF` + `DXF`) / 3D STEP housing, desktop & built-in AI 3D scene mode, built-in AI quota, and one-click cloud starter library fetching. See [Pricing](https://optic.chat/en/pricing.html).
- **Local Computation & Privacy**: Optical calculations run locally and LensBench **never uploads your design files** (`.lens` prescriptions stay on your machine). When you use built-in AI, proposals, diagnostic advice, or other online features, diagnostic information and analysis results computed from your design are sent to `optic.chat` servers or backend LLM providers; we cannot rule out that hackers or backend LLM providers could reverse-engineer part or all of your design prescription from that information. See the [Privacy Policy](https://optic.chat/en/privacy.html).

---

## Roadmap

- **Phase 1 (Live now)**: Open Core v1.0 specification, formal EBNF, Tree-sitter grammar, VS Code / TextMate highlighting, machine-readable vocabulary, and reference `.lens` corpus.
- **Phase 2 (Planned)**: Standalone, zero-dependency reference parser/AST/formatter SDKs (Python & Rust) and LSP server.

---

## License

- **Grammars, schemas, editor plugins, and code**: [Apache License 2.0](./LICENSE)
- **Specification documents (`spec/`) and example prose**: [CC BY 4.0](./LICENSE-SPEC)
- **Trademarks**: See [TRADEMARKS.md](./TRADEMARKS.md)

<p align="center">
  <sub>Initiated by <a href="https://optic.chat/en/">optic.chat</a> · Contact: <a href="mailto:support@optic.chat">support@optic.chat</a></sub>
</p>
