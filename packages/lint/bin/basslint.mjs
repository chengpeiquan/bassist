#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { existsSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { createRequire } from 'node:module'
import { delimiter, dirname, extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { convertPathToPattern, globby } from 'globby'

const require = createRequire(import.meta.url)
const source = /\.[cm]?[jt]sx?$/
const content = /\.(?:jsonc?|md|markdown)$/
const extensions = [
  'js',
  'jsx',
  'ts',
  'tsx',
  'mjs',
  'mts',
  'cjs',
  'cts',
  'json',
  'jsonc',
  'md',
  'markdown',
]

function run(command, args) {
  const env = { ...process.env }
  if (command === process.execPath && args[0] === toolEntry('oxlint')) {
    const backend = createRequire(
      require.resolve('oxlint-tsgolint/package.json'),
    )
    const executable = `tsgolint${process.platform === 'win32' ? '.exe' : ''}`
    const specifier = `@oxlint-tsgolint/${process.platform}-${process.arch}/${executable}`
    try {
      env.PATH = [dirname(backend.resolve(specifier)), env.PATH].join(delimiter)
    } catch (error) {
      if (error.code !== 'MODULE_NOT_FOUND') throw error
    }
  }
  const result = spawnSync(command, args, { stdio: 'inherit', env })
  if (result.error) throw result.error
  return result.status ?? 1
}

function toolEntry(tool) {
  const manifest = require.resolve(`${tool}/package.json`)
  return resolve(dirname(manifest), require(manifest).bin[tool])
}

function projectConfig(tool) {
  const configNames = [
    `.${tool}rc.json`,
    `.${tool}rc.jsonc`,
    ...['ts', 'mts', 'cts', 'js', 'mjs', 'cjs'].map(
      (ext) => `${tool}.config.${ext}`,
    ),
  ]
  return configNames.find((name) => existsSync(name))
}

function oxc(tool, options, files) {
  const config = projectConfig(tool)
    ? []
    : ['-c', require.resolve(`@bassist/lint/${tool}`)]
  return run(process.execPath, [
    toolEntry(tool),
    ...config,
    ...options,
    ...files,
  ])
}

function lintScripts(files, flags) {
  const args = flags.fix ? ['--fix'] : []
  const lint = () => oxc('oxlint', args, files)
  if (flags['type-aware']) {
    args.push('--type-aware')
    return lint()
  }
  const auto =
    files.some((file) => /\.[cm]?tsx?$/.test(file)) &&
    existsSync('tsconfig.json')
  const disable = flags['no-type-aware']
  const config = projectConfig('oxlint')
  if ((auto || disable) && config) {
    const printed = spawnSync(
      process.execPath,
      [toolEntry('oxlint'), '--print-config'],
      { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
    )
    if (printed.error) throw printed.error
    if (printed.status !== 0)
      throw new Error(
        printed.stderr || printed.stdout || 'Unable to resolve Oxlint config',
      )
    const options = JSON.parse(printed.stdout).options
    if (disable && (options?.typeAware || options?.typeCheck)) {
      const json = /\.jsonc?$/.test(config)
      const path = resolve(`.basslint-${randomUUID()}.${json ? 'json' : 'mjs'}`)
      const override = { typeAware: false, typeCheck: false }
      const contents = json
        ? JSON.stringify({ extends: [`./${config}`], options: override })
        : `import base from './${config}'; export default { ...base, options: { ...base.options, ...${JSON.stringify(override)} } }`
      writeFileSync(path, contents, { flag: 'wx', mode: 0o600 })
      try {
        return run(process.execPath, [
          toolEntry('oxlint'),
          '-c',
          path,
          ...args,
          ...files,
        ])
      } finally {
        unlinkSync(path)
      }
    }
    if (options?.typeAware !== undefined) return lint()
  }
  if (auto && !disable) args.push('--type-aware')
  return lint()
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      fix: { type: 'boolean' },
      'type-aware': { type: 'boolean' },
      'no-type-aware': { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  })
  if (values.help) {
    console.log(
      'Usage: basslint [--fix] [--type-aware | --no-type-aware] [file or directory ...]',
    )
    return 0
  }
  if (values['type-aware'] && values['no-type-aware'])
    throw new Error('Choose either --type-aware or --no-type-aware')
  const patterns = (positionals.length ? positionals : ['.']).map((input) => {
    const directory = statSync(input).isDirectory()
    if (!directory && !source.test(input) && !content.test(input))
      throw new Error(`Unsupported extension: ${extname(input)}`)
    const path = convertPathToPattern(input)
    return directory ? `${path}/**/*.{${extensions.join(',')}}` : path
  })
  const files = await globby(patterns, {
    absolute: true,
    dot: true,
    gitignore: true,
    ignoreFiles: '.basslintignore',
    followSymbolicLinks: false,
    ignore: [
      '**/{.git,node_modules,dist,target,coverage,.turbo}/**',
      '**/package-lock.json',
    ],
  })
  const scripts = files.filter((file) => source.test(file))
  const documents = files.filter((file) => content.test(file))
  let status = 0
  if (scripts.length) {
    status = lintScripts(scripts, values)
    status = Math.max(
      status,
      oxc('oxfmt', [values.fix ? '--write' : '--check'], scripts),
    )
  }
  if (documents.length) {
    const name = process.platform === 'win32' ? 'basslint.exe' : 'basslint'
    const binary = fileURLToPath(new URL(`../native/${name}`, import.meta.url))
    if (!existsSync(binary))
      throw new Error(
        `No basslint checker for ${process.platform}-${process.arch}. The installed package includes the checker from its build platform. In this repository, run pnpm --filter @bassist/lint build.`,
      )
    status = Math.max(
      status,
      run(binary, values.fix ? ['--fix', ...documents] : documents),
    )
  }
  return status
}

try {
  process.exitCode = await main()
} catch (error) {
  console.error(`basslint: ${error.message}`)
  process.exitCode = 2
}
