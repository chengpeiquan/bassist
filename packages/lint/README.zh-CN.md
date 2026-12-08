# @bassist/lint

[![npm 版本](https://img.shields.io/npm/v/@bassist/lint?color=f43f5e&label=npm)](https://www.npmjs.com/package/@bassist/lint)
[![npm 下载量](https://img.shields.io/npm/dy/@bassist/lint?color=f43f5e&label=downloads)](https://www.npmjs.com/package/@bassist/lint)
[![文档和示例](https://img.shields.io/static/v1?label=&message=docs%20%26%20demos&color=f43f5e)](https://github.com/chengpeiquan/bassist/tree/main/packages/lint)
[![GitHub stars](https://img.shields.io/github/stars/chengpeiquan/bassist?style=social)](https://github.com/chengpeiquan/bassist)

[English](./README.md) | 简体中文

`basslint` 用一条命令检查和格式化 JavaScript、TypeScript、JSON、JSONC 和 Markdown。它面向希望采用纯 Oxc 工作流、不想混用 ESLint 的项目，将 [Oxlint](https://oxc.rs/docs/guide/usage/linter)、[Oxfmt](https://oxc.rs/docs/guide/usage/formatter) 与内置 Rust 检查器整合在一起，补齐 Oxc 目前尚未覆盖的 JSON/JSONC 和 Markdown 检查能力。在项目根目录运行即可报告问题，加上 `--fix` 可自动修复安全范围内的改动。

## 安装

需要 Node.js `^20.19.0 || >=22.12.0`。

```sh
npm install -D @bassist/lint
```

在项目的 `package.json` 中添加检查命令：

```json
{
  "scripts": {
    "lint": "basslint",
    "lint:fix": "basslint --fix"
  }
}
```

## 使用方式

```sh
npm run lint                         # 检查当前目录
npm run lint -- src README.md        # 只检查指定路径
npm run lint:fix                     # 修复所有支持的文件
npm run lint -- --fix messages.jsonc # 只修复指定文件
npm run lint -- --no-type-aware src  # 本次跳过类型感知规则
```

### 命令行选项

```text
basslint [--fix] [--type-aware | --no-type-aware] [file or directory ...]
```

| 选项 | 说明 |
| --- | --- |
| `--fix` | 就地修复文件（依次执行 Oxlint `--fix`、Oxfmt `--write` 及内置 JSON/Markdown 修复）。 |
| `--type-aware` | 本次强制开启 Oxlint 类型感知检查，优先于项目配置。 |
| `--no-type-aware` | 本次关闭 Oxlint 类型感知检查，优先于项目配置。 |
| `-h`、`--help` | 显示命令行用法。 |

退出码：`0` 表示检查通过，`1` 表示存在检查或格式问题，`2` 表示参数错误或运行异常。

## 检查范围

| 文件 | 检查与修复 |
| --- | --- |
| `.js`、`.jsx`、`.ts`、`.tsx`、`.mjs`、`.mts`、`.cjs`、`.cts` | 先用 [Oxlint](https://oxc.rs/docs/guide/usage/linter) 检查代码，再用 [Oxfmt](https://oxc.rs/docs/guide/usage/formatter) 检查格式。`--fix` 按相同顺序执行。 |
| `.json`、`.jsonc` | Rust 检查器检测重复键，并对每层对象的键做自然排序（例如 `item2` 排在 `item10` 前面）。保留数组顺序，跳过 `package.json`。 |
| `.md`、`.markdown` | [AutoCorrect](https://github.com/huacnlee/autocorrect) 检查中日韩文字与拉丁字母、数字之间的间距等排版问题。其 Markdown 模式也可能修改 JavaScript 代码围栏中的字符串。 |

JSONC 排序时，键前独占一行的 `//` 行注释会随键一起移动。遇到重复键或无法确定注释归属时，`--fix` 会保留文件原文，供手动处理。

## 忽略文件

`basslint` 默认遵循 `.gitignore`，并跳过 `.git`、`node_modules`、`dist`、`target`、`coverage`、`.turbo` 和 `package-lock.json`。

对于已纳入 Git 管理的生成文件（如多语言产物或测试夹具），可以在项目根目录添加 `.basslintignore`：

```gitignore
public/generated/**/*.json
```

## 类型感知检查

项目根目录存在 `tsconfig.json`，且本次检查包含 TypeScript 文件时，`basslint` 会通过内置的 `oxlint-tsgolint` 自动开启类型感知检查。例如，启用 `typescript/no-floating-promises` 后，Oxlint 可以报告未处理的 Promise。只检查 Markdown 或 JSON 时会跳过 Oxlint。

如需在项目中长期关闭，在 Oxlint 配置中设置 `options.typeAware: false`。命令行参数 `--type-aware` 和 `--no-type-aware` 优先于项目配置，仅对本次运行生效。需要完整的 TypeScript 编译诊断时，请单独运行 `tsc --noEmit`。

## 配置与预设

没有项目配置时，`basslint` 使用包内预设：

- **Oxlint（`@bassist/lint/oxlint`）**：启用 `typescript` 和 `oxc` 插件及 `browser` 环境，将 `correctness` 和 `suspicious` 设为 `error`、`pedantic` 设为 `warn`、`style` 设为 `off`，并放宽了 `typescript/no-explicit-any`、`max-lines` 等少量偏严规则。
- **Oxfmt（`@bassist/lint/oxfmt`）**：`printWidth: 80`、`semi: false`、`singleQuote: true`、`trailingComma: "all"`。

如果项目根目录已有 Oxlint 配置（`.oxlintrc.json(c)` 或 `oxlint.config.{ts,mts,cts,js,mjs,cjs}`）或 Oxfmt 配置（`.oxfmtrc.json(c)` 或 `oxfmt.config.{ts,mts,cts,js,mjs,cjs}`），对应工具会自动使用项目配置。

要保留共享默认规则并补充项目规则，可以直接导入 JSON 预设：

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

扩展格式化预设时，在 `oxfmt.config.mjs` 中展开预设对象并覆盖所需选项：

```js
// oxfmt.config.mjs
import preset from '@bassist/lint/oxfmt' with { type: 'json' }

export default {
  ...preset,
  semi: true,
}
```

## 许可证

[MIT](https://github.com/chengpeiquan/bassist/blob/main/LICENSE) © 2022-PRESENT [chengpeiquan](https://github.com/chengpeiquan)
