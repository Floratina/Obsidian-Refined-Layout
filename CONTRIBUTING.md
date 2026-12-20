# Contributing to Refined Layout

Thank you for helping improve Refined Layout. The plugin focuses on layout and typography adjustments for Obsidian's Live Preview and reading views, with careful isolation from Canvas, DataviewJS, and Mermaid internals.

## Reporting Issues

When opening an issue, please include as much of the following as you can:

- Obsidian version (and whether the issue occurs on desktop or mobile)
- Refined Layout version
- Theme name and any layout-related CSS snippets or plugins that may interact with the same elements
- Whether the problem appears in Editing (Live Preview) mode, Reading mode, or both
- Minimal sample Markdown that reproduces the behavior
- Relevant plugin settings (or an exported JSON config) and screenshots if the issue is visual

## Local Development

### Prerequisites

- Node.js (with npm)
- A local Obsidian vault for manual testing

### Setup

```bash
npm install
```

### Build and Watch

- `npm run dev` watches `src/`, `styles.css`, and `manifest.json`, rebuilds `main.js`, and syncs the build output to the local Obsidian plugin directory configured in `esbuild.config.mjs`.
- `npm run build` runs TypeScript type checking, produces a production bundle, and syncs `main.js`, `styles.css`, and `manifest.json` without overwriting `data.json`.
- Append `-- --no-sync` (for example, `npm run build -- --no-sync`) to build without copying files into the vault.
- Because the default sync destination in `esbuild.config.mjs` is a machine-specific local vault path, update that path for your own vault before running synced builds or use `-- --no-sync`.

## Code and Style Guidelines

- Save all text files in **UTF-8** encoding.
- Keep all plugin-defined CSS custom properties under the `--rl-` namespace.
- Preserve existing layout isolation boundaries for Canvas (`.canvas-wrapper`, `.canvas-node`), DataviewJS (`.block-language-dataviewjs`), and Mermaid diagrams (`.mermaid`, including Pele zoom compatibility).
- In Editing (Live Preview) mode, adjust vertical spacing on CodeMirror line elements with `padding`, not non-zero vertical `margin`, so click targets and cursor measurements stay aligned.
- When adding or modifying user-facing strings, update all four language dictionaries under `src/i18n/` (`zh-CN`, `zh-TW`, `en`, `ja`).
- When changing CSS selectors or `!important` rules, verify that existing overrides still work across themes and do not alter intended specificity or cascade order.

## Verification

Before opening a pull request, run the full check suite:

```bash
npm run check
```

`npm run check` runs ESLint, Stylelint, CSS/i18n consistency checks (`scripts/check-css.mjs`), all unit test suites, and a non-sync production build.

If your changes touch `styles.css`, blank-line navigation, media/embed layout, Callouts, or blockquotes, also run the Playwright browser regression tests:

```bash
npm run test:navigation:browser
npm run test:video:browser
```

The browser scripts use `playwright-core` and default to Microsoft Edge (`msedge`). If Edge is not installed, specify another Chromium-based browser with `PLAYWRIGHT_CHANNEL` or `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`.

For visual or theme-compatibility changes, please also verify the synced plugin directly inside Obsidian across both Live Preview and Reading modes.
