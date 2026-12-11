# @bassist/lint

[![npm version](https://img.shields.io/npm/v/@bassist/lint?color=f43f5e&label=npm)](https://www.npmjs.com/package/@bassist/lint)
[![npm downloads](https://img.shields.io/npm/dy/@bassist/lint?color=f43f5e&label=downloads)](https://www.npmjs.com/package/@bassist/lint)
[![Docs and demos](https://img.shields.io/static/v1?label=&message=docs%20%26%20demos&color=f43f5e)](https://github.com/chengpeiquan/bassist/tree/main/packages/lint)
[![GitHub stars](https://img.shields.io/github/stars/chengpeiquan/bassist?style=social)](https://github.com/chengpeiquan/bassist)

English | [简体中文](./README.zh-CN.md)

`basslint` checks JavaScript and TypeScript with Oxlint and Oxfmt, sorts JSON and JSONC keys in natural order, and checks Markdown typography with AutoCorrect. Run `basslint` to review findings or `basslint --fix` to apply fixes.

In Chinese blog posts or READMEs, `basslint --fix` adds spaces around English words and numbers and fixes punctuation:

| Before | After |
| --- | --- |
| `这个项目用Rust写了3个工具,其中一个叫basslint。` | `这个项目用 Rust 写了 3 个工具，其中一个叫 basslint。` |

## Choosing a Tool

| Use Case | Recommended Tool |
| --- | --- |
| TypeScript project with Chinese documentation and translation files | **Basslint** runs type-aware linting, checks CJK typography, and sorts nested translation keys (`item2` before `item10`) in one command. |
| Code quality and consistent formatting across JS/TS, CSS, JSON, and Markdown | **Biome** covers these formats, including Markdown lists and code fences. [Language support](https://biomejs.dev/internals/language-support/) |
| JS/TS project maintaining custom Oxlint and Oxfmt configs | Use **Oxlint and Oxfmt** directly. [Oxlint](https://oxc.rs/docs/guide/usage/linter) · [Oxfmt](https://oxc.rs/docs/guide/usage/formatter) |
| Documentation project with an existing code formatter needing CJK spacing and punctuation checks | Use **AutoCorrect** directly; Basslint uses the same engine for Markdown. [AutoCorrect](https://github.com/huacnlee/autocorrect) |

## Install

Requires Node.js `^20.19.0 || >=22.12.0`. Oxlint, Oxfmt, `oxlint-tsgolint`, and the native Rust binary (with AutoCorrect built in) are all bundled, so no extra dependencies are needed.

```sh
npm install -D @bassist/lint
```

To add editable Oxlint and Oxfmt configs to an existing repository, run this from its root:

```sh
npm create preset@latest -- apply . --from https://raw.githubusercontent.com/chengpeiquan/bassist/main/packages/lint/preset.json
npx basslint
```

Install the [Oxc VS Code extension](https://marketplace.visualstudio.com/items?itemName=oxc.oxc-vscode). The template selects Oxfmt for whole-file formatting on save for JS, JSX, TS, TSX, JSON, JSONC, and Markdown and enables Oxlint save fixes. Other languages keep their formatter. Run `npx basslint --fix` for natural JSON key sorting and Markdown typography; these native checks run in the CLI.

**Already have workspace settings?** At the `apply` prompt, choose **Merge objects** to switch the listed languages to Oxc while keeping unrelated keys and comments, or **Keep existing file** to leave your settings alone. To install only the editor settings, append `--include .vscode/settings.json`. Use `--dry-run` to preview without writing.

The preset leaves `package.json` unchanged. Optionally add lint scripts under available names:

```json
{
  "scripts": {
    "lint": "basslint",
    "lint:fix": "basslint --fix"
  }
}
```

## Usage

```sh
npm run lint                         # Check the current directory
npm run lint -- src README.md        # Check selected paths
npm run lint:fix                     # Fix all supported files
npm run lint -- --fix messages.jsonc # Fix selected files
npm run lint -- --no-type-aware src  # Skip type-aware rules for this run
```

### CLI Options

```text
basslint [--fix] [--type-aware | --no-type-aware] [file or directory ...]
```

| Option | Description |
| --- | --- |
| `--fix` | Apply fixes in place (runs Oxlint `--fix`, then Oxfmt `--write`, then the native JSON/Markdown fixer). |
| `--type-aware` | Force-enable Oxlint type-aware linting for this run, overriding project config. |
| `--no-type-aware` | Disable Oxlint type-aware linting for this run, overriding project config. |
| `-h`, `--help` | Show CLI usage. |

Exit codes: `0` when all checks pass, `1` when lint or format issues are reported, and `2` on invalid arguments or runtime errors.

## What Gets Checked

| Files | Checks and Fixes |
| --- | --- |
| `.js`, `.jsx`, `.ts`, `.tsx`, `.mjs`, `.mts`, `.cjs`, `.cts` | [Oxlint](https://oxc.rs/docs/guide/usage/linter) checks code, then [Oxfmt](https://oxc.rs/docs/guide/usage/formatter) checks formatting. `--fix` applies fixes in the same order. |
| `.json`, `.jsonc` | The built-in Rust checker reports duplicate keys and sorts object keys recursively in natural order (`item2` before `item10`). Array order is preserved, and `package.json` is skipped. |
| `.md`, `.markdown` | [AutoCorrect](https://github.com/huacnlee/autocorrect) checks CJK typography, including spacing around Latin words and numbers. In Markdown mode, AutoCorrect may also edit strings inside JavaScript code fences. |

When sorting JSONC, standalone `//` comments immediately above a key move with the key. Files with duplicate keys or ambiguous comment placement are left unchanged by `--fix` for manual editing.

## Ignoring Files

`basslint` respects `.gitignore` and skips `.git`, `node_modules`, `dist`, `target`, `coverage`, `.turbo`, and `package-lock.json` by default.

For tracked files that should also be skipped (such as generated translation or fixture data), add a `.basslintignore` file in the project root:

```gitignore
public/generated/**/*.json
```

## Type-Aware Linting

When the project root contains `tsconfig.json` and the target files include TypeScript, `basslint` enables type-aware linting automatically via the bundled `oxlint-tsgolint` backend. For example, Oxlint can report an unhandled promise when `typescript/no-floating-promises` is enabled. A Markdown-only or JSON-only run skips Oxlint entirely.

To opt out for a project, set `options.typeAware` to `false` in the project's Oxlint config. Use `--type-aware` or `--no-type-aware` to override that setting for a single run. For full TypeScript compiler diagnostics, run `tsc --noEmit` separately.

## Configuration & Presets

When no project config is present, `basslint` uses the bundled presets:

- **Oxlint (`@bassist/lint/oxlint`)**: enables the `typescript` and `oxc` plugins in the `browser` environment, sets `correctness` and `suspicious` to `error`, `pedantic` to `warn`, and `style` to `off`, and relaxes a few noisy rules (such as `typescript/no-explicit-any` and `max-lines`).
- **Oxfmt (`@bassist/lint/oxfmt`)**: `printWidth: 80`, `semi: false`, `singleQuote: true`, `trailingComma: "all"`.

If the project root already has an Oxlint config (`.oxlintrc.json(c)` or `oxlint.config.{ts,mts,cts,js,mjs,cjs}`) or an Oxfmt config (`.oxfmtrc.json(c)` or `oxfmt.config.{ts,mts,cts,js,mjs,cjs}`), the corresponding tool picks up the project config automatically.

To extend the bundled Oxlint preset with project-specific rules:

```js
// oxlint.config.mts
import preset from '@bassist/lint/oxlint' with { type: 'json' }

export default {
  ...preset,
  rules: {
    ...preset.rules,
    'typescript/no-floating-promises': 'error',
  },
}
```

To extend the bundled Oxfmt preset:

```js
// oxfmt.config.mts
import preset from '@bassist/lint/oxfmt' with { type: 'json' }

export default {
  ...preset,
  semi: true,
}
```

## License

[MIT](https://github.com/chengpeiquan/bassist/blob/main/LICENSE) © 2022-PRESENT [chengpeiquan](https://github.com/chengpeiquan)
