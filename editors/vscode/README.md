# `.lens` Optical Design Language for VS Code

Provides syntax highlighting, comment toggling (`#`), and bracket/quote pairing for `.lens` sequential optical design files (Core v1.0).

## Local Installation

### Option 1: Symlink into VS Code Extensions

- **macOS / Linux**:
  ```bash
  ln -s "$(pwd)" ~/.vscode/extensions/opticchat.lens-dsl
  ```
- **Windows (PowerShell)**:
  ```powershell
  Copy-Item -Recurse . "$env:USERPROFILE\.vscode\extensions\opticchat.lens-dsl"
  ```

Restart VS Code and open any `.lens` file.

### Option 2: Run in Extension Development Host

Open this folder (`editors/vscode`) in VS Code and press `F5`.

## Reuse in Other Tools

[`syntaxes/lens.tmLanguage.json`](./syntaxes/lens.tmLanguage.json) is a standard TextMate grammar and can be loaded directly by **Shiki**, **VitePress**, **Sublime Text**, or **GitHub Linguist**.
