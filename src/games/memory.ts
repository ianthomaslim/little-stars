/** Builds the deck for the memory game: picture pairs first, then letters and numbers. */
import type { EmojiId } from '../data/emoji'
import { emojiName } from '../data/emoji'
import { NUMBER_WORDS, UPPER } from '../data/letters'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { sample, shuffle, type Rng } from '../lib/random'
import { emoji, glyph, shape, type Visual } from './types'

export type MemoryCard = {
  /** Two cards with the same pair belong together. */
  pair: string
  visual: Visual
  /** Said when the card is turned over. */
  say: string
  /** Said when its pair is found, if there is more to say than the card itself. */
  matched?: string
  /** The number on the card, where two cards are matched by adding them up. */
  value?: number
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
  'spider',
  'snowflake',
  'snowman',
  'crown',
  'castle',
  'princess',
  'superhero',
  'fairy',
  'mermaid',
  'dragon',
  'ninja',
  'polarbear',
  'deer',
  'swan',
  'pumpkin',
  'popcorn',
]

/** Pairs for each level; from level 5 the pairs are matching ideas rather than matching pictures. */
const PAIRS = [3, 4, 6, 8, 6, 6, 6]

/** What kind of pairs a level asks for, and how to explain it. */
export type MemoryKind = 'pictures' | 'letters' | 'amounts' | 'make-ten'

export function kindFor(level: number): MemoryKind {
  return level <= 4 ? 'pictures' : level === 5 ? 'letters' : level === 6 ? 'amounts' : 'make-ten'
}

export const MEMORY_SAY: Record<MemoryKind, string> = {
  pictures: 'Tap a card to turn it over. Then find the card that is the same.',
  letters: 'Tap a card to turn it over. Match each capital letter with its small letter.',
  amounts: 'Tap a card to turn it over. Match each number with the same number of dots.',
  'make-ten': 'Tap a card to turn it over. Find two numbers that make ten.',
}

/** Letters whose capital and small forms look different enough to be worth matching. */
const MATCH_LETTERS = UPPER.filter((l) => !'COSVWXZ'.includes(l))

export function pairsFor(level: number): number {
  return PAIRS[Math.max(1, Math.min(PAIRS.length, level)) - 1]
}

/** The letters and numbers in the deck are chosen for what is shaky in the other games; a card game shows what she remembers, not what she knows. */
export function buildDeck(level: number, rng: Rng, weigh: Weigh = evenly): MemoryCard[] {
  const pairs = pairsFor(level)
  const kind = kindFor(level)
  let cards: MemoryCard[]
  if (kind === 'make-ten') {
    // Every way to make ten with two numbers, including five and five.
    cards = [0, 1, 2, 3, 4, 5].flatMap((n) => {
      const pair = `ten-${n}`
      const matched = `${n} and ${10 - n} make ten.`
      return [n, 10 - n].map((value) => ({
        pair,
        visual: glyph(String(value)),
        say: NUMBER_WORDS[value],
        matched,
        value,
      }))
    })
  } else if (kind === 'letters') {
    cards = chooseRound(
      rng,
      MATCH_LETTERS,
      (l) => Math.max(weigh(`L:${l}`), weigh(`l:${l.toLowerCase()}`)),
      pairs,
    ).flatMap((l) => {
      const matched = `Capital ${l} and small ${l}.`
      return [
        { pair: l, visual: glyph(l), say: `Capital ${l}`, matched },
        { pair: l, visual: glyph(l.toLowerCase()), say: `Small ${l}`, matched },
      ]
    })
  } else if (kind === 'amounts') {
    cards = chooseRound(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9], (n) => weigh(`n:${n}`), pairs).flatMap((n) => [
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
