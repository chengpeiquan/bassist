import type { OxfmtConfig } from 'oxfmt'

declare const preset: Pick<
  OxfmtConfig,
  'printWidth' | 'semi' | 'singleQuote' | 'trailingComma'
>
export default preset
