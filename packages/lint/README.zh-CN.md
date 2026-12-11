# @bassist/lint

[![npm 版本](https://img.shields.io/npm/v/@bassist/lint?color=f43f5e&label=npm)](https://www.npmjs.com/package/@bassist/lint)
[![npm 下载量](https://img.shields.io/npm/dy/@bassist/lint?color=f43f5e&label=downloads)](https://www.npmjs.com/package/@bassist/lint)
[![文档和示例](https://img.shields.io/static/v1?label=&message=docs%20%26%20demos&color=f43f5e)](https://github.com/chengpeiquan/bassist/tree/main/packages/lint)
[![GitHub stars](https://img.shields.io/github/stars/chengpeiquan/bassist?style=social)](https://github.com/chengpeiquan/bassist)

[English](./README.md) | 简体中文

`basslint` 用 Oxlint 和 Oxfmt 检查 JavaScript 与 TypeScript 代码，按自然顺序整理 JSON 和 JSONC 的键，并用 AutoCorrect 检查 Markdown 文案排版。运行 `basslint` 检查问题，加上 `--fix` 自动修复。

处理中文博客或 README 时，`basslint --fix` 会补上中英文、中文与数字之间的空格（俗称「盘古之白」），并修正中文语境里的标点：

| 修复前 | 修复后 |
| --- | --- |
| `这个项目用Rust写了3个工具,其中一个叫basslint。` | `这个项目用 Rust 写了 3 个工具，其中一个叫 basslint。` |

## 如何选择工具

| 项目需求 | 建议工具 |
| --- | --- |
| TypeScript 项目同时维护中文文档和翻译文件 | **Basslint** 一条命令即可完成类型感知检查、中文排版校对，并将嵌套翻译键按自然顺序排列（`item2` 排在 `item10` 前面）。 |
| 检查代码质量，统一 JS/TS、CSS、JSON 和 Markdown 的源码格式 | **Biome** 覆盖这些格式，也支持整理 Markdown 列表和代码块。[语言支持](https://biomejs.dev/internals/language-support/) |
| 主要维护 JS/TS 代码，需要自定义 Oxc 规则与格式配置 | 直接使用 **Oxlint 和 Oxfmt**。[Oxlint](https://oxc.rs/docs/guide/usage/linter) · [Oxfmt](https://oxc.rs/docs/guide/usage/formatter) |
| 已有代码格式化工具，仅需补充文档的中日韩文字间距与标点检查 | 单独接入 **AutoCorrect**，Basslint 的 Markdown 排版同样基于该引擎。[AutoCorrect](https://github.com/huacnlee/autocorrect) |

## 安装

需要 Node.js `^20.19.0 || >=22.12.0`。已内置 Oxlint、Oxfmt、`oxlint-tsgolint` 及原生 Rust 二进制（含 AutoCorrect），无需额外安装依赖。

```sh
npm install -D @bassist/lint
```

要在现有仓库中添加可自定义的 Oxlint 和 Oxfmt 配置，在仓库根目录运行：

```sh
npm create preset@latest -- apply . --from https://raw.githubusercontent.com/chengpeiquan/bassist/main/packages/lint/preset.json
npx basslint
```

安装 [Oxc 的 VS Code 扩展](https://marketplace.visualstudio.com/items?itemName=oxc.oxc-vscode) 后，保存 JS、JSX、TS、TSX、JSON、JSONC 和 Markdown 文件时会使用 Oxfmt 格式化整个文件。预设也会启用 Oxlint 保存修复，其他语言保留原有格式化工具。JSON 键自然排序和 Markdown 中西文排版由 CLI 的原生检查器处理，运行 `npx basslint --fix` 即可应用。

**已有工作区设置？** 在 `apply` 提示时选择「按键合并」，将上述语言切换到 Oxc，保留无关设置和注释；选择「保留现有文件」则不修改原设置。只需编辑器设置时，在命令末尾加上 `--include .vscode/settings.json`。使用 `--dry-run` 可预览变更，不写入文件。

预设会保留项目的 `package.json`。如需通过 npm scripts 运行检查，可选用尚未占用的脚本名：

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
| `--fix` | 自动修复文件（依次执行 Oxlint `--fix`、Oxfmt `--write` 及内置 JSON/Markdown 修复）。 |
| `--type-aware` | 本次强制开启 Oxlint 类型感知检查，优先于项目配置。 |
| `--no-type-aware` | 本次关闭 Oxlint 类型感知检查，优先于项目配置。 |
| `-h`、`--help` | 显示命令行用法。 |

退出码：`0` 表示检查通过，`1` 表示存在检查或格式问题，`2` 表示参数错误或运行异常。

## 检查范围

| 文件 | 检查与修复 |
| --- | --- |
| `.js`、`.jsx`、`.ts`、`.tsx`、`.mjs`、`.mts`、`.cjs`、`.cts` | 先用 [Oxlint](https://oxc.rs/docs/guide/usage/linter) 检查代码，再用 [Oxfmt](https://oxc.rs/docs/guide/usage/formatter) 检查格式。`--fix` 按相同顺序执行。 |
| `.json`、`.jsonc` | 内置 Rust 检查器会检测重复键，并递归对每层对象的键做自然排序（例如 `item2` 排在 `item10` 前面）；数组顺序保持不变，`package.json` 会被跳过。 |
| `.md`、`.markdown` | [AutoCorrect](https://github.com/huacnlee/autocorrect) 检查中日韩文字与拉丁字母、数字之间的间距等排版问题。在 Markdown 模式下，JavaScript 代码块中的字符串也可能被修改。 |

JSONC 排序时，键上方独占一行的 `//` 注释会随对应键一起移动。如果存在重复键或注释归属不明确，`--fix` 会保持文件不变，需手动处理。

## 忽略文件

`basslint` 默认遵循 `.gitignore`，并跳过 `.git`、`node_modules`、`dist`、`target`、`coverage`、`.turbo` 和 `package-lock.json`。

对于已纳入 Git 管理但无需检查的文件（如自动生成的多语言文件或测试数据），可在项目根目录添加 `.basslintignore`：

```gitignore
public/generated/**/*.json
```

## 类型感知检查

项目根目录存在 `tsconfig.json`，且本次检查包含 TypeScript 文件时，`basslint` 会通过内置的 `oxlint-tsgolint` 自动开启类型感知检查。例如，启用 `typescript/no-floating-promises` 后，Oxlint 可以报告未处理的 Promise。只检查 Markdown 或 JSON 时会跳过 Oxlint。

如需在项目中长期关闭，在 Oxlint 配置中设置 `options.typeAware: false`。命令行参数 `--type-aware` 和 `--no-type-aware` 优先于项目配置，仅对本次运行生效。需要完整的 TypeScript 编译诊断时，单独运行 `tsc --noEmit` 即可。

## 配置与预设

未检测到项目配置时，`basslint` 默认使用内置预设：

- **Oxlint（`@bassist/lint/oxlint`）**：启用 `typescript` 和 `oxc` 插件及 `browser` 环境，将 `correctness` 和 `suspicious` 设为 `error`、`pedantic` 设为 `warn`、`style` 设为 `off`，并放宽了 `typescript/no-explicit-any`、`max-lines` 等少量偏严规则。
- **Oxfmt（`@bassist/lint/oxfmt`）**：`printWidth: 80`、`semi: false`、`singleQuote: true`、`trailingComma: "all"`。

如果项目根目录已有 Oxlint 配置（`.oxlintrc.json(c)` 或 `oxlint.config.{ts,mts,cts,js,mjs,cjs}`）或 Oxfmt 配置（`.oxfmtrc.json(c)` 或 `oxfmt.config.{ts,mts,cts,js,mjs,cjs}`），对应工具会自动使用项目配置。

如需在默认规则基础上补充项目规则，可在 `oxlint.config.mts` 中导入内置预设：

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

如需扩展格式化预设，可在 `oxfmt.config.mts` 中展开预设对象并覆盖对应选项：

```js
// oxfmt.config.mts
import preset from '@bassist/lint/oxfmt' with { type: 'json' }

export default {
  ...preset,
  semi: true,
}
```

## 许可证

[MIT](https://github.com/chengpeiquan/bassist/blob/main/LICENSE) © 2022-PRESENT [chengpeiquan](https://github.com/chengpeiquan)
