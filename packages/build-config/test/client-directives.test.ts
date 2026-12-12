import { build, type InlineConfig } from 'tsdown'
import { expect, test, vi } from 'vitest'
import { verifyClientDirectives } from '../src/client-directives'
import { withClientDirectives } from '../src/tsdown'

const entry = import.meta.filename
const fixture = {
  config: false,
  entry: { index: entry },
  clean: false,
  write: false,
  dts: false,
  logLevel: 'warn',
  plugins: [
    {
      name: 'client-entry',
      load(id) {
        if (id === entry) return `'use client'; export const value = 1`
        return null
      },
    },
  ],
} satisfies InlineConfig

const warning = {
  code: 'MODULE_LEVEL_DIRECTIVE',
  id: entry,
  message:
    'The semantics of the module level directive "use client" may not be preserved.',
}

test('filters only verified client warnings for the current build', async () => {
  const verifier = verifyClientDirectives()
  expect(verifier.onLog('warn', warning)).toBeUndefined()
  await build({
    ...fixture,
    banner: { js: '/* library */\n"use strict";' },
    plugins: [...fixture.plugins, verifier],
  })

  expect(verifier.onLog('warn', warning)).toBe(false)
  expect(verifier.onLog('info', warning)).toBeUndefined()
  expect(verifier.onLog('warn', { ...warning, id: 'other.ts' })).toBeUndefined()
  expect(verifier.onLog('warn', { ...warning, code: 'OTHER' })).toBeUndefined()
  expect(
    verifier.onLog('warn', {
      ...warning,
      message: warning.message.replace('use client', 'use server'),
    }),
  ).toBeUndefined()

  verifier.buildStart()
  expect(verifier.onLog('warn', warning)).toBeUndefined()
})

test('keeps the warning when only a comment and a string remain', async () => {
  const verifier = verifyClientDirectives()
  await build({
    ...fixture,
    plugins: [
      ...fixture.plugins,
      {
        name: 'strip-directive',
        renderChunk: () => `/* use client */ console.log('use client')`,
      },
      verifier,
    ],
  })
  expect(verifier.onLog('warn', warning)).toBeUndefined()
})

test('preserves existing hooks, plugins and input options across formats', async () => {
  const output: string[] = []
  const config = withClientDirectives({
    ...fixture,
    format: ['esm', 'cjs'],
    inputOptions: { treeshake: false },
    hooks: {
      'build:before'({ buildOptions }) {
        expect(buildOptions.treeshake).toBe(false)
      },
      'build:done'({ chunks }) {
        for (const chunk of chunks) {
          if (chunk.type === 'chunk') output.push(chunk.code)
        }
      },
    },
  })
  await build(config)
  expect(output).toHaveLength(2)
  for (const code of output) expect(code).toMatch(/^['"]use client['"]/u)
})

test('composes with a hook registration function and custom input options', async () => {
  const before = vi.fn<() => void>()
  const inputOptions = vi.fn<() => void>()
  await build(
    withClientDirectives({
      ...fixture,
      inputOptions,
      hooks(hooks) {
        hooks.hook('build:before', before)
      },
    }),
  )
  expect(before).toHaveBeenCalledOnce()
  expect(inputOptions).toHaveBeenCalledOnce()
})
