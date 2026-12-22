import preset from '@bassist/lint/oxlint' with { type: 'json' }
import structure from '@bassist/lint/structure' with { type: 'json' }
import { defineConfig } from 'oxlint'

export default defineConfig({
  ...preset,
  jsPlugins: structure.jsPlugins,
  plugins: ['typescript', 'oxc', 'vitest'],
  env: { browser: false, node: true },
  options: { typeAware: true },
  ignorePatterns: ['**/dist/**', '**/.build/**', '**/*.md'],
  rules: {
    ...preset.rules,
    ...structure.rules,
    'prefer-promise-reject-errors': 'off',
    'require-unicode-regexp': 'off',
    'typescript/no-deprecated': 'off',
    'typescript/no-unsafe-argument': 'off',
    'typescript/no-unsafe-assignment': 'off',
    'typescript/no-unsafe-call': 'off',
    'typescript/no-unsafe-member-access': 'off',
    'typescript/no-unsafe-return': 'off',
    'typescript/prefer-nullish-coalescing': 'off',
    'typescript/prefer-promise-reject-errors': 'off',
    'typescript/prefer-readonly-parameter-types': 'off',
    'typescript/require-await': 'off',
    'typescript/strict-boolean-expressions': 'off',
    'vitest/no-conditional-in-test': 'off',
  },
  overrides: [
    ...structure.overrides,
    {
      files: ['**/*.{test,spec}.{js,jsx,ts,tsx}'],
      rules: {
        'no-new-array': 'off',
        'no-new-wrappers': 'off',
        'no-object-constructor': 'off',
        'no-thenable': 'off',
      },
    },
  ],
})
