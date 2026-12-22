import { desktopUserAgents, mobileUserAgents, userAgents } from './ua'

/**
 * Generate random number
 *
 * @category Random
 * @param min - The minimum value in the range
 * @param max - The maximum value in the range
 * @param roundingType - Round the result
 */
export const randomNumber = (
  min = 0,
  max = 100,
  roundingType: 'round' | 'ceil' | 'floor' = 'round',
) => {
  return Math[roundingType](Math.random() * (max - min) + min)
}

/**
 * Generate random string
 *
 * @category Random
 * @param length - The length of the string to be returned
 */
export const randomString = (length = 10) => {
  // https://github.com/ai/nanoid/blob/main/url-alphabet/index.js
  const dict =
    'useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict'

  let str = ''
  let i = length
  const len = dict.length
  while (i--) str += dict[(Math.random() * len) | 0]
  return str
}

/**
 * Generate random boolean
 *
 * @category Random
 */
export const randomBoolean = () => {
  const index = randomNumber(0, 1)
  return [true, false][index]
}

/**
 * Shuffle the array and sort it randomly
 *
 * @category Random
 */
export const shuffle = (arr: any[]): any[] => {
  if (!Array.isArray(arr)) return arr

  for (let i = arr.length - 1; i > 0; i--) {
    const j: number = Math.floor(Math.random() * (i + 1))
    const item: any = arr[i]
    arr[i] = arr[j]
    arr[j] = item
  }

  return arr
}

/**
 * Randomly returns a mocked UA
 *
 * @category Random
 * @param device - Get a random UA on the specified device type
 */
export const randomUserAgent = (device?: 'desktop' | 'mobile') => {
  const uaList =
    device === 'desktop'
      ? desktopUserAgents
      : device === 'mobile'
        ? mobileUserAgents
        : userAgents

  const index = randomNumber(0, uaList.length - 1)
  return uaList[index]
}
