# @bassist/lint

The workspace preview checks explicit JSON, JSONC and Markdown file paths. Build
the native checker once from the repository root, then pass one or more files:

```sh
pnpm --filter @bassist/lint build:native
node packages/lint/bin/basslint.mjs messages.jsonc
node packages/lint/bin/basslint.mjs --fix messages.jsonc
node packages/lint/bin/basslint.mjs --fix guide.md
pnpm --filter @bassist/lint test:native
```

Object keys are checked recursively in natural order. Arrays retain their order.
The checker skips `package.json`. Duplicate keys and ambiguous comments require
manual edits; `--fix` leaves the affected file unchanged. Standalone leading
line comments move with their property. A nonzero exit code means that a file
could not be checked or still needs attention.

Markdown uses AutoCorrect's native Markdown mode. It spaces Chinese, Japanese
and Korean text next to Latin words, numbers and Japanese kana, including
strings in JavaScript code fences. It leaves English-only headings and joined
German or French words unchanged. It does not append a full stop to a heading.
Run without `--fix` to preview edits.

This preview requires Cargo for the local build. The npm package is private
until prebuilt binaries are available. Oxlint orchestration is not included yet.
