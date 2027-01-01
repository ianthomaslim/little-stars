/** Builds the deck for the memory game: picture pairs first, then letters, numbers, sums and clocks. */
import type { EmojiId } from '../data/emoji'
import { emojiName } from '../data/emoji'
import { NUMBER_WORDS, UPPER } from '../data/letters'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pickWeighted, sample, shuffle, type Rng } from '../lib/random'
import type { RoundResult } from '../lib/store'
import { digitalTime, timeWords } from './clock'
import { range } from './numerals'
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
  /** The card is a sum, and its pair is the answer. */
  sum?: boolean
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
const PAIRS = [3, 4, 6, 8, 6, 6, 6, 6, 6, 6, 6]

/** What kind of pairs a level asks for, and how to explain it. */
const KINDS = [
  'pictures',
  'pictures',
  'pictures',
  'pictures',
  'letters',
  'amounts',
  'make-ten',
  'number-words',
  'sums',
  'make-twenty',
  'clocks',
] as const
export type MemoryKind = (typeof KINDS)[number]

export const kindFor = (level: number): MemoryKind => KINDS[Math.max(1, Math.min(KINDS.length, level)) - 1]

/** What two cards make together, on the levels where they are matched by adding. */
export const wholeFor = (kind: MemoryKind): number => (kind === 'make-twenty' ? 20 : 10)

export const MEMORY_SAY: Record<MemoryKind, string> = {
  pictures: 'Tap a card to turn it over. Then find the card that is the same.',
  letters: 'Tap a card to turn it over. Match each capital letter with its small letter.',
  amounts: 'Tap a card to turn it over. Match each number with the same number of dots.',
  'make-ten': 'Tap a card to turn it over. Find two numbers that make ten.',
  'number-words': 'Tap a card to turn it over. Match each number with its word.',
  sums: 'Tap a card to turn it over. Match each sum with its answer.',
  'make-twenty': 'Tap a card to turn it over. Find two numbers that make twenty.',
  clocks: 'Tap a card to turn it over. Match each clock with its time in numbers.',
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
  } else if (kind === 'make-twenty') {
    // No two pairs share a number: 9 goes with 11 and with nothing else.
    cards = chooseRound(rng, range(1, 10), (n) => weigh(`n:${20 - n}`), pairs).flatMap((n) => {
      const matched = `${n} and ${20 - n} make twenty.`
      return [n, 20 - n].map((value) => ({
        pair: `twenty-${n}`,
        visual: glyph(String(value)),
        say: NUMBER_WORDS[value],
        matched,
        value,
      }))
    })
  } else if (kind === 'number-words') {
    // Both cards sound the same, so what is matched is what they look like.
    cards = chooseRound(rng, range(1, 10), (n) => weigh(`numword:${n}`), pairs).flatMap((n) => {
      const word = NUMBER_WORDS[n]
      return [glyph(String(n)), glyph(word)].map((visual) => ({ pair: String(n), visual, say: word }))
    })
  } else if (kind === 'sums') {
    // Every answer is another number, so a sum has one card that fits.
    const sums = range(2, 10).map((answer) => {
      const adds = range(1, Math.floor(answer / 2)).map((b) => ({
        key: `add:${b}+${answer - b}`,
        text: `${answer - b} + ${b}`,
        say: `${answer - b} plus ${b}`,
      }))
      const takes = range(1, 10 - answer).map((b) => ({
        key: `take:${answer + b}-${b}`,
        text: `${answer + b} − ${b}`,
        say: `${answer + b} take away ${b}`,
      }))
      return { answer, sum: pickWeighted(rng, [...adds, ...takes], (one) => weigh(one.key)) }
    })
    cards = chooseRound(rng, sums, ({ sum }) => weigh(sum.key), pairs).flatMap(({ answer, sum }) => {
      const pair = `sum-${answer}`
      const matched = `${sum.say} makes ${answer}.`
      return [
        { pair, visual: glyph(sum.text), say: sum.say, matched, sum: true },
        { pair, visual: glyph(String(answer)), say: NUMBER_WORDS[answer], matched, sum: false },
      ]
    })
  } else if (kind === 'clocks') {
    // On the hour and half past, each with an hour of its own.
    cards = sample(rng, range(1, 12), pairs).flatMap((hour, i) => {
      const minutes = hour * 60 + (i % 2) * 30
      const card = { pair: `time-${minutes}`, say: timeWords(minutes) }
      return [
        { ...card, visual: { kind: 'clock', minutes } satisfies Visual },
        { ...card, visual: glyph(digitalTime(minutes)) },
      ]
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

/** Said when two cards do not belong together: what they make, or which sum it was, never the answer. */
export function missSay(kind: MemoryKind, first: MemoryCard, second: MemoryCard): string {
  if (first.value !== undefined && second.value !== undefined)
    return `${first.value} and ${second.value} make ${first.value + second.value}. Not ${wholeFor(kind) === 20 ? 'twenty' : 'ten'}.`
  if (first.sum !== undefined && first.sum !== second.sum) {
    const [sum, answer] = first.sum ? [first, second] : [second, first]
    return `${sum.say} is not ${answer.say}.`
  }
  return second.say
}

/** What is written on the balloon of a pair that was found: Aa, 3+7, 3:00. A picture has no writing: it is on its balloon itself. */
export function balloonText(pair: readonly MemoryCard[]): string | null {
  const texts = pair.flatMap(({ visual }) => (visual.kind === 'glyph' ? [visual.text.replaceAll(' ', '')] : []))
  if (texts.length === 0) return null
  if (texts.length === 1) return texts[0]
  const [first, second] = texts
  if (pair[0].value !== undefined) return [first, second].sort((a, b) => Number(a) - Number(b)).join('+')
  if (pair[0].sum !== undefined) return pair[0].sum ? `${first}=${second}` : `${second}=${first}`
  // A capital comes before its small letter; of a number and its word it is the word.
  if (first.length === 1 && second.length === 1) return [first, second].sort().join('')
  return first.length > second.length ? first : second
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

/** How a round went: how many wrong turns there were, and how many pairs the hand found for her. */
export function memoryResult(pairs: number, misses: number, helped: number): RoundResult {
  return {
    asked: pairs,
    firstTry: Math.max(0, pairs - misses - helped),
    stars: Math.max(1, pairs - Math.floor(misses / 2) - helped),
    // Moving up needs fewer wrong turns than there are pairs: better than guessing.
    outcome: misses + helped * 2 <= pairs ? 'up' : 'same',
    // Turning cards over without looking takes far more goes than this, and wins no sticker. Nor does following the hand.
    earned: misses <= pairs * 3 && helped * 2 <= pairs,
  }
}
