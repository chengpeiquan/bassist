# @bassist/lint

The first workspace preview checks explicit JSON and JSONC file paths. Build
the native checker once from the repository root, then pass one or more files:

```sh
pnpm --filter @bassist/lint build:native
node packages/lint/bin/basslint.mjs messages.jsonc
node packages/lint/bin/basslint.mjs --fix messages.jsonc
pnpm --filter @bassist/lint test:native
```

Object keys are checked recursively in natural order. Arrays retain their order.
The checker skips `package.json`. Duplicate keys and ambiguous comments require
manual edits; `--fix` leaves the affected file unchanged. Standalone leading
line comments move with their property. A nonzero exit code means that a file
could not be checked or still needs attention.

This preview requires Cargo for the local build. The npm package is private
until prebuilt binaries are available. Markdown and Oxlint orchestration are
outside this first slice.
