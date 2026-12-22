import process from 'node:process'

/**
 * Check the package name is valid
 *
 * @category Pkg
 */
export const isValidPackageName = (packageName: string) => {
  return /^(?:@[a-z0-9-*~][a-z0-9-*._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/.test(
    packageName,
  )
}

/**
 * Format the package name to valid
 *
 * @category Pkg
 */
export const toValidPackageName = (name: string) => {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/^[._]/, '')
    .replace(/[^a-z0-9-~]+/g, '-')
}

/**
 * Get package manager info
 *
 * @category Pkg
 */
export const getPackageManagerByUserAgent = () => {
  const defaultInfo = {
    name: '',
    version: '0.0.0',
  }

  try {
    const userAgent = process.env.npm_config_user_agent
    if (!userAgent) {
      return { ...defaultInfo }
    }

    const spec = userAgent.split(' ')[0]
    const [name, version] = spec.split('/')
    return { name, version }
  } catch {
    return { ...defaultInfo }
  }
}
