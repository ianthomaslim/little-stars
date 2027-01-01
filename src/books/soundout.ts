/** The words of the first readers, taken apart into their sounds: f-i-sh. */
import { BY_LETTERS } from '../data/sounds'
import { bare } from './book'

/** Small words that are not written as they sound. They are learned by heart, and are said whole. (The th of "this" is not that of "bath".) */
export const TRICKY = new Set([
  'a',
  'the',
  'is',
  'his',
  'has',
  'was',
  'to',
  'of',
  'i',
  'my',
  'no',
  'go',
  'he',
  'she',
  'we',
  'me',
  'this',
])

/** Letters that make one sound together: those with a recording of their own, and a letter written twice. */
const PAIRS = [
  ...['igh', 'sh', 'ch', 'th', 'ng', 'ck', 'qu', 'll', 'ss', 'ff', 'gg', 'zz'],
  ...['ee', 'ea', 'oo', 'oa', 'ai', 'ay', 'ar', 'or', 'ow', 'ou', 'oi', 'oy', 'ir', 'er'],
]
/** After these the s at the end of a word is heard as a z: digs, hens, sees. */
const HUMMED = /([bdglmnrvw]|ee|ea|oo|ai|ay|oa)$/

export type Sounded = { letters: string; sound: string }[]

/** The sounds of a word that is written as it is said, or null for one that is not. */
export function soundsOf(word: string): Sounded | null {
  const text = bare(word)
  if (!text || TRICKY.has(text)) return null
  const out: Sounded = []
  for (let at = 0; at < text.length;) {
    const pair = PAIRS.find((two) => text.startsWith(two, at))
    const letters = pair ?? text[at]
    const known = BY_LETTERS[letters] ?? BY_LETTERS[letters[0]]
    if (!known) return null
    const last = at + letters.length === text.length
    const hums = letters === 's' && last && HUMMED.test(text.slice(0, at))
    out.push({ letters, sound: hums ? 'z' : known.sound })
    at += letters.length
  }
  return out.length > 1 && /[aeiou]/.test(text) ? out : null
}
