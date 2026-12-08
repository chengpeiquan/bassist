import type defaults from './oxlint.json'

declare const preset: {
  categories: {
    correctness: 'error'
    pedantic: 'warn'
    style: 'off'
    suspicious: 'error'
  }
  env: typeof defaults.env
  plugins: ['typescript', 'oxc']
  rules: Record<keyof typeof defaults.rules, 'off'>
}
export default preset
