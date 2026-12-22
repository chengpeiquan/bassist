import { execSync } from 'child_process'
import { getArgv } from './utils.ts'

const run = async () => {
  const { name } = getArgv()

  execSync(`pnpm exec turbo run build --filter @bassist/${name}`, {
    stdio: 'inherit',
  })
}

run().catch((e) => {
  console.log(e)
})
