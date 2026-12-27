/** Builds the deck for the memory game: picture pairs first, then letters and numbers. */
import type { EmojiId } from '../data/emoji'
import { emojiName } from '../data/emoji'
import { NUMBER_WORDS, UPPER } from '../data/letters'
import { sample, shuffle, type Rng } from '../lib/random'
import { emoji, glyph, shape, type Visual } from './types'

export type MemoryCard = {
  /** Two cards with the same pair belong together. */
  pair: string
  visual: Visual
  /** Said when the card is turned over. */
  say: string
}

/** Clear, friendly pictures that are easy to tell apart at a glance. */
const PICTURES: EmojiId[] = [
  'dog',
  'cat',
  'rabbit',
  'bear',
  'panda',
  'lion',
  'pig',
  'frog',
  'monkey',
  'penguin',
  'owl',
  'duck',
  'butterfly',
  'bee',
  'turtle',
  'fish',
  'octopus',
  'elephant',
  'apple',
  'banana',
  'strawberry',
  'watermelon',
  'carrot',
  'cupcake',
  'icecream',
  'car',
  'bus',
  'train',
  'rocket',
  'airplane',
  'ball',
  'balloon',
  'kite',
  'sun',
  'moon',
  'rainbow',
  'sunflower',
  'tree',
  'house',
  'umbrella',
]

/** Pairs for each level; levels 6 and 7 use 6 pairs of matching ideas rather than matching pictures. */
const PAIRS = [2, 3, 4, 6, 8, 6, 6]

/** Letters whose capital and small forms look different enough to be worth matching. */
const MATCH_LETTERS = UPPER.filter((l) => !'COSVWXZ'.includes(l))

export function pairsFor(level: number): number {
  return PAIRS[Math.max(1, Math.min(PAIRS.length, level)) - 1]
}

export function buildDeck(level: number, rng: Rng): MemoryCard[] {
  const pairs = pairsFor(level)
  let cards: MemoryCard[]
  if (level === 6) {
    cards = sample(rng, MATCH_LETTERS, pairs).flatMap((l) => [
      { pair: l, visual: glyph(l), say: `Capital ${l}` },
      { pair: l, visual: glyph(l.toLowerCase()), say: `Small ${l}` },
    ])
  } else if (level >= 7) {
    cards = sample(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9], pairs).flatMap((n) => [
      { pair: String(n), visual: glyph(String(n)), say: NUMBER_WORDS[n] },
      {
        pair: String(n),
        visual: { kind: 'group', item: shape('circle', 'blue'), count: n, cols: 3, rows: 3 },
        say: NUMBER_WORDS[n],
      },
    ])
  } else {
    cards = sample(rng, PICTURES, pairs).flatMap((id) => {
      const card = { pair: id, visual: emoji(id), say: emojiName(id) }
      return [card, card]
    })
  }
  return shuffle(rng, cards)
}

/** Columns and rows for a deck, for a tall screen and for a wide one. */
export function gridFor(cardCount: number): { tall: [number, number]; wide: [number, number] } {
  switch (cardCount) {
    case 4:
      return { tall: [2, 2], wide: [2, 2] }
    case 6:
      return { tall: [2, 3], wide: [3, 2] }
    case 8:
      return { tall: [2, 4], wide: [4, 2] }
    case 12:
      return { tall: [3, 4], wide: [4, 3] }
    default:
      return { tall: [4, 4], wide: [4, 4] }
  }
}
