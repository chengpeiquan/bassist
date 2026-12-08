import { copyFileSync, mkdirSync } from 'node:fs'

const name = process.platform === 'win32' ? 'basslint.exe' : 'basslint'
const destination = new URL('../native/', import.meta.url)
mkdirSync(destination, { recursive: true })
copyFileSync(
  new URL(`../../../crates/basslint/target/release/${name}`, import.meta.url),
  new URL(name, destination),
)
