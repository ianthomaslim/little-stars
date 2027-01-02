/** The words of the first readers, taken apart into their sounds: f-i-sh. In Bahasa Indonesia it is syllables: to-pi. */
import { BY_LETTERS } from '../data/sounds'
import { KATA_BY_ID, sukuClip } from '../data/bahasa'
import { bare, type Lang } from './book'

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
  'be',
  'so',
  'oh',
  'this',
])

/** Letters that make one sound together: those with a recording of their own, and a letter written twice. */
const PAIRS = [
  ...['igh', 'sh', 'ch', 'th', 'ng', 'ck', 'qu', 'll', 'ss', 'ff', 'gg', 'zz'],
  ...['ee', 'ea', 'oo', 'oa', 'ai', 'ay', 'ar', 'or', 'ow', 'ou', 'oi', 'oy', 'ir', 'er'],
]
/** After these the s at the end of a word is heard as a z: digs, hens, sees. */
const HUMMED = /([bdglmnrvw]|ee|ea|oo|ai|ay|oa)$/

/** A magic e at the end, with or without an s: cake, likes. It is not heard, and the vowel before it says its name. */
const MAGIC = /([aio])[bcdfgklmnpstvz](e)s?$/

/** `magic`: this e is not heard. It lights up together with the vowel at that place in the word. */
export type Sounded = { letters: string; sound: string; magic?: number }[]

/** The sounds of a word that is written as it is said, or null for one that is not. */
export function soundsOf(word: string): Sounded | null {
  const text = bare(word)
  if (!text || TRICKY.has(text)) return null
  const out: Sounded = []
  const magic = MAGIC.exec(text)
  const [vowel, quiet] = magic ? [magic.index, magic.index + 2] : []
  for (let at = 0; at < text.length;) {
    if (at === vowel) {
      out.push({ letters: text[at], sound: BY_LETTERS[`${text[at]}_e`].sound })
      at++
      continue
    }
    if (at === quiet) {
      out.push({ letters: 'e', sound: '', magic: out.length - 2 })
      at++
      continue
    }
    const pair = PAIRS.find((two) => text.startsWith(two, at))
    const letters = pair ?? text[at]
    const known = BY_LETTERS[letters] ?? BY_LETTERS[letters[0]]
    if (!known) return null
    const last = at + letters.length === text.length
    // Before a magic e, too: rose, nose.
    const hums =
      letters === 's' &&
      ((last && HUMMED.test(text.slice(0, quiet ?? at))) || (at + 1 === quiet && text[vowel!] === 'o'))
    out.push({ letters, sound: hums ? 'z' : known.sound })
    at += letters.length
  }
  return out.length > 1 && /[aeiou]/.test(text) ? out : null
}

/**
 * The words in Bahasa that the games do not have, syllable by syllable, with ə for the weak e. A word of one syllable is
 * said whole, and so is one with a syllable that has no recording.
 */
const SPELT =
  'i-ni i-tu pu-nya ba-ru lu-cu sə-ka-li la-lu la-ri ma-na sa-ya kə-pa-la ma-lu ka-mu ju-ga bu-di ka-ki kə-ra ki-ta sə-mu-a ' +
  'su-ka mi-mi ma-kan a-ku ti-dak ha-lo lə-lah da-tang mə-re-ka ni-na bo-bo ba-u a-da cu-ci ko-dok la-gi'
const IN_BAHASA = new Map(
  SPELT.split(' ').map((word) => [word.replace(/-/g, '').replaceAll('ə', 'e'), word.split('-')]),
)
/** Words of the first books in Bahasa that are learned whole. */
export const WHOLE = new Set(['di', 'dan', 'mau', 'oh', 'tidur', 'pelanpelan', 'sikat'])

/** The syllables of a word in Bahasa: what is written, and the recording of it. */
export function syllablesOf(word: string): Sounded | null {
  const text = bare(word)
  if (WHOLE.has(text)) return null
  const suku = IN_BAHASA.get(text) ?? KATA_BY_ID[text]?.suku
  return suku?.map((one) => ({ letters: one.replaceAll('ə', 'e'), sound: sukuClip(one) })) ?? null
}

/** How a word of a first reader is taken apart in the language of the book. A Chinese character is said whole. */
export const partsOf = (word: string, lang: Lang): Sounded | null =>
  lang === 'en' ? soundsOf(word) : lang === 'id' ? syllablesOf(word) : null
