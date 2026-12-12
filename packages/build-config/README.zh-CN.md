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

一些常用的构建工具配置，由 [@chengpeiquan](https://github.com/chengpeiquan) 精心打造。

目前提供了以下构建工具的配置：

- [tsdown](https://tsdown.dev): 基于 Rolldown 的优雅 TypeScript 库构建工具
- [tsup](https://github.com/egoist/tsup): 基于 ESBuild，构建 TypeScript 库最便捷的工具

## 🤔 为什么需要这个？

单一仓库使用某些工具的配置确实已经足够方便，但如果有很多个仓库都用相似的配置，这个过程就会显得繁琐。

把一些常用的工具配置抽象出来共享，不同的项目可以更快完成配置。

## ⚡ 用法

### 基于 tsdown

- 🎯 **预设配置**: 提供开箱即用的 tsdown 基础配置
- 📦 **多格式支持**: 默认支持 CommonJS 和 ESM 格式
- 🏷️ **自动 Banner**: 根据 package.json 自动生成文件头注释
- 🧹 **自动清理**: 构建前自动清理输出目录
- 📝 **类型声明**: 自动生成 TypeScript 类型声明文件
- ⚡ **代码压缩**: 内置代码压缩功能

### 安装

使用常用的包管理器安装该包：

```bash
npm install -D @bassist/build-config tsdown
```

**注意**: 该子模块需要你实际使用的构建工具作为 peer dependency。使用 `tsdown` 时请安装 `tsdown`；如果还在沿用旧的 `tsup` 入口，请继续安装 `tsup`。

### 用法

统一由 `@bassist/build-config/tsdown` 提供所有 API。

通常情况下进需要直接使用 `createBaseConfig` 返回的配置，可视情况传入自定义选项：

```ts
import { createBaseConfig } from '@bassist/build-config/tsdown'
import { defineConfig } from 'tsdown'
import pkg from './package.json'

const config = createBaseConfig({ pkg })

export default defineConfig(config)
```

如果配置项不满足，可以通过对象解构与合并，自行传给 `defineConfig` API 。

更多 API 和配置项请查看源码 [tsdown.ts](https://github.com/chengpeiquan/bassist/blob/main/packages/build-config/src/tsdown.ts) 。

### 检查 `'use client'` 指令

构建 React 组件库时，如果 Rolldown 提示 `'use client'` 指令可能丢失，可以用 `withClientDirectives` 包装 `createBaseConfig` 返回的配置，也可以直接传入自定义的 tsdown 配置。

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

在 `src/index.ts` 顶部声明 `'use client'`，服务端入口无需添加。使用 `unbundle: true` 逐模块输出时，在各个客户端边界模块中声明指令。

`withClientDirectives` 会分别检查每种格式的产物，只有对应的输出模块仍保留 `'use client'` 指令时，才会过滤该条警告。它不会插入指令或修改产物。如果仍有警告，请检查相关模块是否被合并到了其他文件中。

### 兼容旧版 tsup

迁移期间，原来的 `@bassist/build-config/tsup` 入口仍然保留：

```ts
import { createBaseConfig } from '@bassist/build-config/tsup'
import { defineConfig } from 'tsup'
```

## 📝 发布日志

详细更新内容请参考 [CHANGELOG](https://github.com/chengpeiquan/bassist/blob/main/packages/build-config/CHANGELOG.md) 。

## 📜 License

MIT License © 2025-PRESENT [chengpeiquan](https://github.com/chengpeiquan)
