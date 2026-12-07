#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const binary = process.platform === 'win32' ? 'basslint.exe' : 'basslint'
const path = fileURLToPath(
  new URL(`../../../crates/basslint/target/release/${binary}`, import.meta.url),
)
const result = spawnSync(path, process.argv.slice(2), { stdio: 'inherit' })
if (result.error) {
  console.error(result.error.message)
  console.error('Build the native CLI: pnpm --filter @bassist/lint build:native')
}
process.exitCode = result.status ?? 1
