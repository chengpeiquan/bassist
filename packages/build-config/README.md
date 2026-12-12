# @bassist/build-config

<p>
  <a href='https://www.npmjs.com/package/@bassist/build-config'>
    <img src="https://img.shields.io/npm/v/@bassist/build-config?color=f43f5e&label=npm" />
  </a>
  <a href="https://www.npmjs.com/package/@bassist/build-config" target="__blank">
    <img src="https://img.shields.io/npm/dt/@bassist/build-config?color=f43f5e&label=downloads" />
  </a>
  <a href="https://jsdocs.io/package/@bassist/build-config" target="__blank">
    <img src="https://img.shields.io/static/v1?label=&message=docs%20%26%20demos&color=f43f5e" />
  </a>
  <a href="https://github.com/chengpeiquan/bassist" target="__blank">
    <img alt="GitHub stars" src="https://img.shields.io/github/stars/chengpeiquan/bassist?style=social" />
  </a>
</p>

Opinionated collection of common build tool configurations, carefully crafted by [@chengpeiquan](https://github.com/chengpeiquan).

Currently provides configurations for the following build tools:

- [tsdown](https://tsdown.dev): An elegant TypeScript library bundler powered by Rolldown
- [tsup](https://github.com/egoist/tsup): The most convenient tool for building TypeScript libraries based on ESBuild

## 🤔 Why do we need this?

While using certain tool configurations in a single repository is convenient enough, the process becomes tedious when many repositories use similar configurations.

By abstracting and sharing commonly used tool configurations, different projects can complete their setup faster.

## ⚡ Usage

### Based on tsdown

- 🎯 **Preset Configurations**: Provides out-of-the-box tsdown base configurations
- 📦 **Multi-format Support**: Default support for CommonJS and ESM formats
- 🏷️ **Auto Banner**: Automatically generates file header comments based on package.json
- 🧹 **Auto Clean**: Automatically cleans output directory before building
- 📝 **Type Declarations**: Automatically generates TypeScript type declaration files
- ⚡ **Code Minification**: Built-in code compression functionality

### Installation

Install the package using your preferred package manager:

```bash
npm install -D @bassist/build-config tsdown
```

**Note**: This submodule requires the build tool you use as a peer dependency. For `tsdown`, please install `tsdown`; for legacy `tsup` usage, please keep `tsup` installed.

### Usage

All APIs are provided uniformly by `@bassist/build-config/tsdown`.

Typically, you only need to use the configuration returned by `createBaseConfig`, and you can pass custom options as needed:

```ts
import { createBaseConfig } from '@bassist/build-config/tsdown'
import { defineConfig } from 'tsdown'
import pkg from './package.json'

const config = createBaseConfig({ pkg })

export default defineConfig(config)
```

If the configuration options don't meet your needs, you can destructure and merge objects to pass them to the `defineConfig` API.

For more APIs and configuration options, please check the source code [tsdown.ts](https://github.com/chengpeiquan/bassist/blob/main/packages/build-config/src/tsdown.ts).

### Checking `'use client'` directives

If Rolldown warns about `'use client'` in a React library, wrap your tsdown configuration with `withClientDirectives`. It works with `createBaseConfig` or a plain tsdown configuration.

```ts
import { createBaseConfig, withClientDirectives } from '@bassist/build-config/tsdown'
import { defineConfig } from 'tsdown'
import pkg from './package.json' with { type: 'json' }

const config = createBaseConfig({
  pkg,
  entry: { index: 'src/index.ts', rsc: 'src/rsc.ts' },
})

export default defineConfig(withClientDirectives(config))
```

Place `'use client'` at the top of `src/index.ts` and leave the server entry unmarked. With `unbundle: true`, mark each module that defines a client boundary.

The helper checks each output format separately. It filters a `'use client'` warning only when the corresponding output module still contains the directive. It never inserts directives or changes the generated code. If a warning remains, check whether the module was bundled into another file.

### Legacy tsup support

The original `@bassist/build-config/tsup` entry is still available during the migration window:

```ts
import { createBaseConfig } from '@bassist/build-config/tsup'
import { defineConfig } from 'tsup'
```

## 📝 Release Notes

Please refer to [CHANGELOG](https://github.com/chengpeiquan/bassist/blob/main/packages/build-config/CHANGELOG.md) for details.

## 📜 License

MIT License © 2025-PRESENT [chengpeiquan](https://github.com/chengpeiquan)
