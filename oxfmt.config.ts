import preset from '@bassist/lint/oxfmt' with { type: 'json' }
import { defineConfig } from 'oxfmt'

export default defineConfig({
  ...preset,
  ignorePatterns: ['**/*.md', '**/dist/**', '**/lib/**', '**/types/**'],
})
