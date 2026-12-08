import preset from '@bassist/lint/oxlint' with { type: 'json' }
import { defineConfig } from 'oxlint'

export default defineConfig({
  ...preset,
  plugins: ['typescript', 'oxc', 'vitest'],
  env: { browser: false, node: true },
  ignorePatterns: ['**/dist/**', '**/.build/**', '**/*.md'],
  overrides: [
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
