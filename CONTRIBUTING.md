# Contributing to `.lens` DSL

Thank you for helping improve the open `.lens` optical design language!

## What Belongs in This Repository

- Clarifications, errata, and RFC proposals for the **Core Profile** (`spec/`).
- Improvements to the EBNF grammar (`grammar/lens.ebnf`), Tree-sitter grammar
  (`grammar/tree-sitter-lens/`), and TextMate / VS Code highlighting
  (`editors/vscode/`).
- Machine-readable vocabulary tables (`schemas/`).
- Clean, non-proprietary textbook or original optical prescriptions (`examples/`).

## Design Principles

1. **Text is the single source of truth**: One line per statement, minimal diff,
   human-readable and AI-editable without binary sidecars.
2. **Standard optical conventions**: Surface numbering `OBJ=0 .. IMA`,
   post-surface glass, power-indexed aspheric coefficients (`a4` for r⁴), and
   familiar sequential optical vocabulary.
3. **Never throw on syntax errors**: Parsers should recover per line and emit
   structured diagnostics with spans and actionable hints.
4. **Backward compatibility**: Existing Core syntax never silently changes
   meaning. New behavior is introduced via new keywords or explicit options.
5. **No proprietary data**: Do not submit proprietary prescriptions, customer
   designs, or third-party vendor glass catalogs.

## Submitting Changes

1. Open an issue first for new Core statements or syntax changes.
2. Keep edits scoped and update `grammar/lens.ebnf`, `grammar/tree-sitter-lens/`,
   `editors/vscode/syntaxes/lens.tmLanguage.json`, and `spec/` together when
   syntax changes.
3. Ensure all examples and JSON/grammar validation checks pass before opening a PR.

All contributions are licensed under Apache-2.0 (code/grammars/schemas) and
CC BY 4.0 (specification prose).
