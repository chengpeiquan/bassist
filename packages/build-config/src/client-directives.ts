import type { Rolldown } from 'tsdown'

export const verifyClientDirectives = () => {
  const preserved = new Set<string>()

  return {
    name: 'bassist:verify-client-directives',
    buildStart() {
      preserved.clear()
    },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        for (const chunk of Object.values(bundle)) {
          if (
            chunk.type !== 'chunk' ||
            !chunk.facadeModuleId ||
            !chunk.code.includes('use client')
          ) {
            continue
          }

          const { body } = this.parse(chunk.code)
          if (
            body.some(
              (node) => 'directive' in node && node.directive === 'use client',
            )
          ) {
            preserved.add(chunk.facadeModuleId)
          }
        }
      },
    },
    onLog(this: void, level, log) {
      if (
        level === 'warn' &&
        log.code === 'MODULE_LEVEL_DIRECTIVE' &&
        log.id &&
        preserved.has(log.id) &&
        log.message.includes('module level directive "use client"')
      ) {
        return false
      }
      return undefined
    },
  } satisfies Rolldown.Plugin
}
