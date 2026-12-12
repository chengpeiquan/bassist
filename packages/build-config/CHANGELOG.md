# [0.3.0](https://github.com/chengpeiquan/bassist/compare/9d3418ea4d0ecc38df8d978d3e6d8eac7d380821...build-config@0.3.0) (2026-12-13)

### Features

- **build-config:** add `withClientDirectives` to `@bassist/build-config/tsdown` ([6fa3a07](https://github.com/chengpeiquan/bassist/commit/6fa3a07ae0ad69e55e180e6050230639aaf9f769)). Wrap your tsdown config to filter Rolldown's `'use client'` warning only when the corresponding output module retains the directive. The helper checks each output format separately and leaves generated code and `createBaseConfig` defaults unchanged.

# [0.2.0](https://github.com/chengpeiquan/bassist/compare/build-config@0.1.0...build-config@0.2.0) (2026-04-05)

### Features

- **build-config:** introduce tsdown configuration utilities ([a3aa09f](https://github.com/chengpeiquan/bassist/commit/a3aa09fc4127db78f5c590a6089111b5bdd1b389))

# 0.1.0 (2025-07-06)

### Features

- **build-config:** add tsup configuration utilities ([b9ce9df](https://github.com/chengpeiquan/bassist/commit/b9ce9df24cec3ba55f52f7469a07a7d29e229c66))
