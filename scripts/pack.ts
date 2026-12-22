import { execSync } from 'node:child_process'
import { getArgv } from './utils.ts'

const run = async () => {
  const { name } = getArgv()
  const command = [
    `pnpm run build:lib ${name}`,
    `pnpm --filter @bassist/${name} pack`,
  ].join(' && ')

  execSync(command, { stdio: 'inherit' })
}

run().catch((error) => {
  console.log(error)
  process.exitCode = 1
})
