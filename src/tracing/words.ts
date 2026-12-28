/**
 * Short words to write, one small letter at a time: words with a picture that
 * are spelled just as they sound, and little words that are on every page.
 */
import { NUMBER_WORDS } from '../data/letters'
import type { EmojiId } from '../data/emoji'
import { SHORT_WORDS } from '../data/sounds'
import { pick, type Rng } from '../lib/random'

export type TraceWord = {
  word: string
  /** What it means, to look at beside it: a picture, or a number. */
  picture?: EmojiId
  number?: number
}

/** Three letters each, in letters that all have their own sound. */
export const PICTURE_WORDS: TraceWord[] = (Object.keys(SHORT_WORDS) as EmojiId[]).map((id) => ({
  word: SHORT_WORDS[id]!.map((part) => part.letters).join(''),
  picture: id,
}))

export const LITTLE_WORDS: TraceWord[] = [
  ...['the', 'and', 'you', 'see', 'yes', 'can'].map((word) => ({ word })),
  ...[1, 2, 6, 10].map((number) => ({ word: NUMBER_WORDS[number], number })),
]

/** How often a word has been written is kept beside the letters, as "w:cat". */
export const wordKey = (word: string): string => `w:${word}`

/** Two words for one sitting: one with a picture, then a little word, each from those written least. */
export function pickWords(rng: Rng, traced: Record<string, number>): TraceWord[] {
  return [PICTURE_WORDS, LITTLE_WORDS].map((words) => {
    const times = words.map(({ word }) => traced[wordKey(word)] ?? 0)
    const least = Math.min(...times)
    return pick(
      rng,
      words.filter((_, i) => times[i] === least),
    )
  })
}

/** Which word, and which letter of it, is being written when the letters of all the words stand in one row. */
export function placeIn(words: TraceWord[], index: number): { which: number; letter: number } {
  let letter = index
  for (let which = 0; which < words.length; which++) {
    if (letter < words[which].word.length) return { which, letter }
    letter -= words[which].word.length
  }
  return { which: words.length - 1, letter: words[words.length - 1].word.length }
}
