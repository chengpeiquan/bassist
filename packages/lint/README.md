# @bassist/lint

[![npm version](https://img.shields.io/npm/v/@bassist/lint?color=f43f5e&label=npm)](https://www.npmjs.com/package/@bassist/lint)
[![npm downloads](https://img.shields.io/npm/dy/@bassist/lint?color=f43f5e&label=downloads)](https://www.npmjs.com/package/@bassist/lint)
[![Docs and demos](https://img.shields.io/static/v1?label=&message=docs%20%26%20demos&color=f43f5e)](https://github.com/chengpeiquan/bassist/tree/main/packages/lint)
[![GitHub stars](https://img.shields.io/github/stars/chengpeiquan/bassist?style=social)](https://github.com/chengpeiquan/bassist)

English | [简体中文](./README.zh-CN.md)

`basslint` checks and formats JavaScript, TypeScript, JSON, JSONC, and Markdown with one command. Built for projects adopting a pure Oxc workflow without mixing in ESLint, it pairs [Oxlint](https://oxc.rs/docs/guide/usage/linter) and [Oxfmt](https://oxc.rs/docs/guide/usage/formatter) with a bundled Rust checker to cover gaps Oxc does not handle yet, including JSON/JSONC and Markdown. Run it from the project root to report problems, or pass `--fix` to apply safe fixes.

## Install

Requires Node.js `^20.19.0 || >=22.12.0`.

```sh
npm install -D @bassist/lint
```

Add lint scripts to `package.json`:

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
| `.js`, `.jsx`, `.ts`, `.tsx`, `.mjs`, `.mts`, `.cjs`, `.cts` | [Oxlint](https://oxc.rs/docs/guide/usage/linter) checks code, then [Oxfmt](https://oxc.rs/docs/guide/usage/formatter) checks formatting. `--fix` runs them in the same order. |
| `.json`, `.jsonc` | The Rust checker reports duplicate keys and sorts object keys recursively in natural order (`item2` before `item10`). Arrays keep their order; `package.json` is skipped. |
| `.md`, `.markdown` | [AutoCorrect](https://github.com/huacnlee/autocorrect) checks CJK typography, including spacing around Latin words and numbers. Its Markdown mode can also edit strings inside JavaScript code fences. |

When sorting JSONC, standalone leading `//` line comments move with their key. Duplicate keys or ambiguous comment placement require a manual edit; `--fix` leaves that file unchanged.

## Ignoring Files

`basslint` respects `.gitignore` and skips `.git`, `node_modules`, `dist`, `target`, `coverage`, `.turbo`, and `package-lock.json` by default.

For tracked files that should also be skipped (such as generated translation or fixture data), add a `.basslintignore` file in the project root:

```gitignore
public/generated/**/*.json
```

## Type-Aware Linting

When the project root contains `tsconfig.json` and the target files include TypeScript, `basslint` enables type-aware linting automatically via the bundled `oxlint-tsgolint` backend. For example, Oxlint can report an unhandled promise when `typescript/no-floating-promises` is enabled. A Markdown-only or JSON-only run skips Oxlint entirely.

To opt out for a project, set `options.typeAware` to `false` in its Oxlint config. Use `--type-aware` or `--no-type-aware` to override that setting for a single run. Keep `tsc --noEmit` as a separate command for full TypeScript compiler diagnostics.

## Configuration & Presets

Without a project config, `basslint` uses its bundled presets:

- **Oxlint (`@bassist/lint/oxlint`)**: enables `typescript` and `oxc` plugins with `browser` env, sets `correctness` and `suspicious` to `error`, `pedantic` to `warn`, and `style` to `off`, with a few noisy rules relaxed (such as `typescript/no-explicit-any` and `max-lines`).
- **Oxfmt (`@bassist/lint/oxfmt`)**: `printWidth: 80`, `semi: false`, `singleQuote: true`, `trailingComma: "all"`.

If the project root already has an Oxlint config (`.oxlintrc.json(c)` or `oxlint.config.{ts,mts,cts,js,mjs,cjs}`) or an Oxfmt config (`.oxfmtrc.json(c)` or `oxfmt.config.{ts,mts,cts,js,mjs,cjs}`), that tool uses the project config automatically.

To extend the bundled Oxlint preset with project-specific rules:

```js
// oxlint.config.mjs
import preset from '@bassist/lint/oxlint' with { type: 'json' }

export default {
  extends: [preset],
  rules: {
    'typescript/no-floating-promises': 'error',
  },
}
```

To extend the bundled Oxfmt preset:

```js
// oxfmt.config.mjs
import preset from '@bassist/lint/oxfmt' with { type: 'json' }

export default {
  ...preset,
  semi: true,
}
```

## License

[MIT](https://github.com/chengpeiquan/bassist/blob/main/LICENSE) © 2022-PRESENT [chengpeiquan](https://github.com/chengpeiquan)
