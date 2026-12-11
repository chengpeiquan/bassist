import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const cli = fileURLToPath(new URL('../bin/basslint.mjs', import.meta.url))

void test('ships editor settings for every supported language in the apply preset', () => {
  const readJson = (path) =>
    JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
  const preset = readJson('../preset.json')
  const settingsPath = '.vscode/settings.json'
  assert.ok(preset.include.includes(settingsPath))
  const settings = readJson(
    `../../../${preset.source.directory}/${settingsPath}`,
  )
  for (const language of [
    'javascript',
    'javascriptreact',
    'typescript',
    'typescriptreact',
    'json',
    'jsonc',
    'markdown',
  ]) {
    assert.deepEqual(settings[`[${language}]`], {
      'editor.defaultFormatter': 'oxc.oxc-vscode',
      'editor.formatOnSave': true,
      'editor.formatOnSaveMode': 'file',
    })
  }
  assert.equal(
    settings['editor.codeActionsOnSave']['source.fixAll.oxc'],
    'always',
  )
})

function fixture(context) {
  const cwd = mkdtempSync(join(tmpdir(), 'basslint-cli-'))
  context.after(() => {
    rmSync(cwd, { recursive: true, force: true })
  })
  return {
    cwd,
    write: (name, text) => {
      writeFileSync(join(cwd, name), text)
    },
    read: (name) => readFileSync(join(cwd, name), 'utf8'),
    run: (...args) => {
      const result = spawnSync(process.execPath, [cli, ...args], {
        cwd,
        encoding: 'utf8',
      })
      return { code: result.status, output: result.stdout + result.stderr }
    },
  }
}

void test('checks mixed files without writing and fixes them idempotently', (context) => {
  const project = fixture(context)
  const original = {
    'hello.ts': 'export const hello="world";',
    'guide.md': '# 使用Rust\n',
    'strings.jsonc': '{"item10":0,"item2":1}',
  }
  for (const [name, text] of Object.entries(original)) project.write(name, text)
  project.write('.gitignore', 'generated/\n')
  mkdirSync(join(project.cwd, 'generated'))
  project.write('generated/bad.json', 'invalid')
  const check = project.run()
  assert.notEqual(check.code, 0)
  for (const [name, text] of Object.entries(original)) {
    assert.ok(check.output.includes(name), check.output)
    assert.equal(project.read(name), text)
  }
  for (let index = 0; index < 2; index++) {
    const fix = project.run('--fix')
    assert.equal(fix.code, 0, fix.output)
    assert.equal(project.read('hello.ts'), "export const hello = 'world'\n")
    assert.equal(project.read('guide.md'), '# 使用 Rust\n')
    assert.equal(project.read('strings.jsonc'), '{"item2":1,"item10":0}')
  }
  assert.equal(project.run().code, 0)
})

void test('honors project config and reports type-aware rules', (context) => {
  const project = fixture(context)
  project.write(
    'tsconfig.json',
    '{"compilerOptions":{"strict":true,"target":"ES2022"}}',
  )
  project.write(
    '.oxlintrc.json',
    '{"plugins":["typescript"],"rules":{"typescript/no-floating-promises":"error"}}',
  )
  project.write('.oxfmtrc.json', '{"semi":true}')
  project.write('main.ts', 'Promise.resolve(42);\n')
  const check = project.run('main.ts')
  assert.notEqual(check.code, 0)
  assert.match(check.output, /no-floating-promises/)
  assert.equal(project.run('--no-type-aware', 'main.ts').code, 0)
  for (const typeAware of [false, true]) {
    project.write(
      '.oxlintrc.json',
      JSON.stringify({
        options: { typeAware },
        plugins: ['typescript'],
        rules: { 'typescript/no-floating-promises': 'error' },
      }),
    )
    assert.equal(project.run('main.ts').code, typeAware ? 1 : 0)
    const override = project.run(
      typeAware ? '--no-type-aware' : '--type-aware',
      'main.ts',
    )
    assert.equal(override.code, typeAware ? 0 : 1, override.output)
  }
  project.write('main.ts', 'void Promise.resolve(42)\n')
  const fix = project.run('--type-aware', '--fix', 'main.ts')
  assert.equal(fix.code, 0, fix.output)
  assert.equal(project.read('main.ts'), 'void Promise.resolve(42);\n')
})
