import { isBrowser } from './device'

/**
 * The preferred color scheme for the appearance of the user interface
 *
 * @category Appearance
 */
export type PrefersColorScheme = 'light' | 'dark'

/**
 * Dark mode media query
 *
 * @category Appearance
 */
export const darkMediaQuery = isBrowser
  ? window.matchMedia('(prefers-color-scheme: dark)')
  : undefined

/**
 * Checks if the user's preferred color scheme is dark
 *
 * @category Appearance
 */
export const isDark = () => {
  if (!isBrowser) return false
  return darkMediaQuery!.matches
}

/**
 * Light mode media query
 *
 * @category Appearance
 */
export const lightMediaQuery = isBrowser
  ? window.matchMedia('(prefers-color-scheme: light)')
  : undefined

/**
 * Checks if the user's preferred color scheme is light
 *
 * @category Appearance
 */
export const isLight = () => {
  if (!isBrowser) return false
  return lightMediaQuery!.matches
}

/**
 * Retrieves the user's preferred color scheme
 *
 * @category Appearance
 */
export const getPrefersColorScheme = (): PrefersColorScheme | undefined => {
  if (isDark()) return 'dark'
  if (isLight()) return 'light'
  return undefined
}

/**
 * Portrait orientation media query
 *
 * @category Appearance
 */
export const portraitMediaQuery = isBrowser
  ? window.matchMedia('(orientation: portrait)')
  : undefined

/**
 * Check whether the current screen is in portrait mode
 *
 * @category Appearance
 */
export const isPortrait = () => {
  if (!isBrowser) return false
  return portraitMediaQuery!.matches
}

/**
 * Landscape orientation media query
 *
 * @category Appearance
 */
export const landscapeMediaQuery = isBrowser
  ? window.matchMedia('(orientation: landscape)')
  : undefined

/**
 * Check whether the current screen is in landscape mode
 *
 * @category Appearance
 */
export const isLandscape = () => {
  if (!isBrowser) return false
  return landscapeMediaQuery!.matches
}
