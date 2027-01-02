/**
 * Egg Farm: ten eggs go into a box. That is the whole idea of tens and ones, and here it lies on the table: a box is
 * ten, however it is turned, and the eggs beside it are counted on from there. Thirty-two is three boxes and two eggs,
 * and twenty-three is something else. At the end of a round an egg that was nobody's order hatches.
 */
import type { Who } from '../books/people'
import { numberWord } from '../data/letters'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export const EGGS_TASKS = 5
export const EGGS_LEVELS = 10
/** So many eggs go into a box. */
export const BOX = 10

/** Who comes to buy eggs. */
export const BUYERS = [
  'bear',
  'fox',
  'rabbit',
  'cat',
  'pig',
  'monkey',
  'panda',
  'mouse',
] as const satisfies readonly Who[]
export type Buyer = (typeof BUYERS)[number]

export const EGGS_KINDS = ['fill', 'teen', 'order', 'tens', 'read', 'send', 'make', 'change', 'more', 'sell'] as const
export type Kind = (typeof EGGS_KINDS)[number]
/** Boxes, and eggs beside them. */
export type Lot = { tens: number; ones: number }
export const countOf = ({ tens, ones }: Lot): number => tens * BOX + ones
export const lotOf = (n: number): Lot => ({ tens: Math.floor(n / BOX), ones: n % BOX })

export type EggsTask = {
  kind: Kind
  key: string
  guide: string
  text: string
  /** When it is done together. */
  show: string
  done: string
  /** What is said when it was another card: one for all of them, or one for each. */
  why: readonly string[]
  /** What lies on the table. In `fill` and `make` the ones are still beside an open box with `inBox` eggs. */
  lot: Lot
  inBox?: number
  /** What lies there when it is right, where that is something else. */
  after?: Lot
  /** The numbers on the cards, and which of them it is. In `more` there are two lots to choose from. */
  cards: readonly number[]
  right: number
  lots?: readonly Lot[]
  /** So many eggs somebody wants. */
  want?: number
  buyer?: Buyer
}

// ------------------------------------------------------------------ what is said

export const EGGS_SAYS = {
  how: 'How many eggs are there?',
  full: 'Ten! The box is full.',
  few: 'I need more eggs.',
  many: 'That is too many.',
  take: 'Tap an egg to take it back.',
  open: 'The box is open now.',
} as const
export const EGGS_THANKS = 'All the eggs are sold. But look, this one is moving!'
export const EGGS_HATCHED = 'Cheep, cheep! Hello, little chick!'
export const isSo = (n: number): string => `That is ${n}.`

const big = (text: string): string => text[0].toUpperCase() + text.slice(1)
const word = (n: number): string => numberWord(n)
const eggs = (n: number): string => `${word(n)} ${n === 1 ? 'egg' : 'eggs'}`
const boxes = (n: number): string => `${word(n)} ${n === 1 ? 'box' : 'boxes'}`
/** "ten, twenty, thirty" */
const inTens = (tens: number): string => Array.from({ length: tens }, (_, i) => word((i + 1) * BOX)).join(', ')

// ------------------------------------------------------------------ level by level

type Maker = (rng: Rng, weigh: Weigh) => EggsTask[]
const upTo = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i)
const five = <T>(rng: Rng, pool: readonly T[], weigh: Weigh, key: (one: T) => string) =>
  chooseRound(rng, pool, (one) => weigh(key(one)), EGGS_TASKS, { again: true })
const buyers = (rng: Rng): Buyer[] => sample(rng, BUYERS, EGGS_TASKS)

/** The right number, with two others from those that come near it, in order. */
function among(rng: Rng, right: number, must: readonly number[], others: readonly number[] = []) {
  const good = (all: readonly number[]) => [...new Set(all)].filter((n) => n > 0 && n !== right)
  const sure = good(must).slice(0, 2)
  const rest = good(others).filter((n) => !sure.includes(n))
  const cards = [right, ...sure, ...sample(rng, rest, 2 - sure.length)].sort((a, b) => a - b)
  return { cards, right: cards.indexOf(right) }
}
/** The same two digits the other way round. */
export const turned = (n: number): number => (n % BOX) * BOX + Math.floor(n / BOX)

const fill: Maker = (rng, weigh) =>
  five(rng, upTo(5, 8), weigh, (have) => `eggs:fill-${have}`).map((have) => {
    // Never more than nine beside the box, so that there is room for all of them.
    const left = 1 + Math.floor(rng() * Math.min(5, have - 1))
    return {
      kind: 'fill',
      key: `eggs:fill-${have}`,
      guide: 'eggs-fill',
      text: 'Fill the box. Ten eggs fit in.',
      show: 'Tap an egg, and it goes into the box.',
      done: `Ten and ${word(left)}: ${eggs(BOX + left)}!`,
      why: ['There are ten in the box. Count on from there.'],
      lot: { tens: 0, ones: BOX - have + left },
      inBox: have,
      ...among(rng, BOX + left, [], [left, BOX + left + 1, BOX + left - 1, BOX + left + 2]),
    }
  })

const teens: Maker = (rng, weigh) =>
  five(rng, upTo(11, 19), weigh, (n) => `eggs:teen-${n}`).map((n) => ({
    kind: 'teen',
    key: `eggs:teen-${n}`,
    guide: 'eggs-teen',
    text: EGGS_SAYS.how,
    show: 'One box is ten. Count on from ten.',
    done: `Ten and ${word(n - BOX)}: that is ${word(n)}!`,
    why: ['One box is ten. Count on from ten.'],
    lot: lotOf(n),
    ...among(
      rng,
      n,
      [],
      [n - BOX, n + 1, n - 1, n + 2].filter((m) => m < 21),
    ),
  }))

const order =
  (kind: 'order' | 'send', from: number, to: number): Maker =>
  (rng, weigh) => {
    const who = buyers(rng)
    // Both digits the same would not show which of them she has packed as boxes.
    const pool = upTo(from, to).filter((n) => n % BOX && n % 11)
    // Small numbers one by one; the big ones by how many boxes they need.
    const keyOf = (n: number) => `eggs:${kind}-${kind === 'order' ? n : Math.floor(n / BOX)}`
    const keys = [...new Set(pool.map(keyOf))]
    return five(rng, keys, weigh, (key) => key).map((key, i) => {
      const n = pick(
        rng,
        pool.filter((one) => keyOf(one) === key),
      )
      const { tens, ones } = lotOf(n)
      return {
        kind,
        key,
        guide: `eggs-${kind}`,
        text: `${n} eggs, please!`,
        show:
          kind === 'order'
            ? 'First a box of ten, and then the single eggs.'
            : 'First the boxes, ten in each. Then the single eggs.',
        done: `${big(boxes(tens))} and ${eggs(ones)}: ${n}! Thank you!`,
        why: [],
        lot: lotOf(0),
        after: { tens, ones },
        cards: [],
        right: -1,
        want: n,
        buyer: who[i],
      }
    })
  }

const tens: Maker = (rng, weigh) =>
  five(rng, upTo(2, 6), weigh, (n) => `eggs:tens-${n}`).map((n) => ({
    kind: 'tens',
    key: `eggs:tens-${n}`,
    guide: 'eggs-tens',
    text: `${big(boxes(n))}, and ten eggs in each. How many eggs are there?`,
    show: `Count in tens: ${inTens(n)}.`,
    done: `${big(boxes(n))} of ten: ${n * BOX} eggs!`,
    why: ['There are ten eggs in every box. Count in tens.'],
    lot: { tens: n, ones: 0 },
    ...among(rng, n * BOX, [pick(rng, [n, BOX + n])], [n * BOX + BOX, n * BOX - BOX]),
  }))

const read: Maker = (rng, weigh) =>
  five(rng, upTo(2, 5), weigh, (t) => `eggs:read-${t}`).map((t) => {
    const ones = pick(
      rng,
      upTo(1, 9).filter((o) => o !== t),
    )
    const n = t * BOX + ones
    const set = among(
      rng,
      n,
      [turned(n)],
      [n + BOX, n - BOX, n + 1, n - 1].filter((m) => m > BOX),
    )
    return {
      kind: 'read',
      key: `eggs:read-${t}`,
      guide: 'eggs-read',
      text: EGGS_SAYS.how,
      show: `First the boxes: ${inTens(t)}. Then count on.`,
      done: `${big(word(t))} tens and ${word(ones)}: that is ${n}!`,
      why: set.cards.map((card) =>
        card === turned(n)
          ? `For ${card} it would be ${boxes(Math.floor(card / BOX))}.`
          : 'Count the boxes in tens, and then the single eggs.',
      ),
      lot: { tens: t, ones },
      ...set,
    }
  })

/** Sums that go over ten: filling the box first makes them easy. */
export const OVER_TEN = [
  [9, 2],
  [9, 3],
  [9, 4],
  [9, 5],
  [9, 6],
  [9, 7],
  [8, 3],
  [8, 4],
  [8, 5],
  [8, 6],
  [7, 4],
  [7, 5],
  [7, 6],
  [6, 5],
  [6, 6],
] as const
const make: Maker = (rng, weigh) =>
  five(rng, OVER_TEN, weigh, ([a, b]) => `eggs:make-${a}+${b}`).map(([a, b]) => ({
    kind: 'make',
    key: `eggs:make-${a}+${b}`,
    guide: 'eggs-make',
    text: `${big(word(a))} eggs are in the box, and ${word(b)} more come. How many are there?`,
    show: 'Fill the box first. Then it is easy.',
    done: `Ten and ${word(a + b - BOX)}: ${eggs(a + b)}!`,
    why: ['Fill the box first. Then count on from ten.'],
    lot: { tens: 0, ones: b },
    inBox: a,
    ...among(
      rng,
      a + b,
      [],
      [a + b - 1, a + b + 1, a + b - 2, a + b + 2].filter((n) => n > BOX),
    ),
  }))

const CHANGES = {
  'box-more': { by: BOX, text: 'Another box comes. How many eggs are there now?', says: 'Ten more' },
  'box-less': { by: -BOX, text: 'One box is sold. How many eggs are there now?', says: 'Ten less' },
  'egg-more': { by: 1, text: 'One more egg comes. How many are there now?', says: 'One more' },
  'egg-less': { by: -1, text: 'One egg is sold. How many are there now?', says: 'One less' },
} as const
export type Change = keyof typeof CHANGES
const change: Maker = (rng, weigh) =>
  five(rng, Object.keys(CHANGES) as Change[], weigh, (what) => `eggs:change-${what}`).map((what) => {
    const { by, text, says } = CHANGES[what]
    const n = pick(rng, [2, 3, 4]) * BOX + 2 + Math.floor(rng() * 7)
    const set = among(rng, n + by, [], [n + BOX, n - BOX, n + 1, n - 1])
    return {
      kind: 'change',
      key: `eggs:change-${what}`,
      guide: 'eggs-change',
      text,
      show:
        Math.abs(by) === BOX
          ? 'A whole box: only the first number changes.'
          : 'A single egg: only the last number changes.',
      done: `${says} than ${n} is ${n + by}!`,
      why: [Math.abs(by) === BOX ? 'A whole box is ten eggs.' : 'It is only one egg.'],
      lot: lotOf(n),
      after: lotOf(n + by),
      ...set,
    }
  })

const MORES = ['boxes', 'eggs', 'turned'] as const
const more: Maker = (rng, weigh) =>
  five(rng, MORES, weigh, (what) => `eggs:more-${what}`).map((what) => {
    const t = pick(rng, [2, 3, 4])
    /** Fewer boxes but many eggs beside them; the same boxes; or the same two digits the other way round. */
    const [x, y] =
      what === 'boxes'
        ? [t * BOX + pick(rng, [1, 2, 3]), (t - 1) * BOX + pick(rng, [7, 8, 9])]
        : what === 'eggs'
          ? [t * BOX + pick(rng, [5, 6, 7, 8]), t * BOX + pick(rng, [1, 2, 3, 4])]
          : [t * BOX + pick(rng, upTo(1, t - 1)), 0]
    const most = x
    const least = what === 'turned' ? turned(x) : y
    const both = shuffle(rng, [most, least])
    return {
      kind: 'more',
      key: `eggs:more-${what}`,
      guide: 'eggs-more',
      text: 'Where are more eggs?',
      show:
        what === 'eggs'
          ? 'The boxes are the same. So look at the single eggs.'
          : 'Look at the boxes first. Every box is ten eggs.',
      done: `${most} is more than ${least}!`,
      why: [
        what === 'eggs'
          ? 'The boxes are the same. So look at the single eggs.'
          : 'Look at the boxes first. Every box is ten eggs.',
      ],
      lot: lotOf(0),
      lots: both.map(lotOf),
      cards: both,
      right: both.indexOf(most),
    }
  })

/** What is taken away is always more than the eggs beside the box. */
export const FROM_BOX = [
  [11, 2],
  [11, 3],
  [11, 4],
  [12, 3],
  [12, 4],
  [12, 5],
  [13, 4],
  [13, 5],
  [13, 6],
  [14, 5],
  [14, 6],
  [15, 6],
  [15, 7],
] as const
const sell: Maker = (rng, weigh) => {
  const who = buyers(rng)
  return five(rng, FROM_BOX, weigh, ([n, off]) => `eggs:sell-${n}-${off}`).map(([n, off], i) => ({
    kind: 'sell',
    key: `eggs:sell-${n}-${off}`,
    guide: 'eggs-sell',
    text: `Here are ${eggs(n)}. The ${who[i]} wants ${word(off)}. How many are left?`,
    show: 'Take the single eggs first, and then some from the box.',
    done: `${big(word(n))} take away ${word(off)} is ${word(n - off)}!`,
    why: ['Take the single eggs first, and then some from the box.'],
    lot: lotOf(n),
    after: lotOf(n - off),
    want: off,
    buyer: who[i],
    ...among(
      rng,
      n - off,
      [],
      [n - off - 1, n - off + 1, n - off + 2].filter((m) => m < BOX + 2),
    ),
  }))
}

const LEVELS: readonly Maker[] = [
  fill,
  teens,
  order('order', 11, 19),
  tens,
  read,
  order('send', 21, 49),
  make,
  change,
  more,
  sell,
]
export const makeEggsRound = (level: number, rng: Rng, weigh: Weigh = evenly): EggsTask[] =>
  LEVELS[Math.min(EGGS_LEVELS, Math.max(1, level)) - 1](rng, weigh)

/** The most that fits on the counter when she packs an order. */
export const MOST: Lot = { tens: 5, ones: 9 }

/** What can be said in a task, apart from the cheers. */
export const eggsWordsOf = ({ text, show, done, why, kind }: EggsTask): string[] => [
  text,
  show,
  done,
  ...why,
  ...Object.values(EGGS_SAYS),
  ...(kind === 'order' || kind === 'send' ? upTo(1, countOf(MOST)).map(isSo) : []),
]

/** For the grown-up's list. */
export function eggsLabel(value: string): string | null {
  const at = value.indexOf('-')
  const [what, id] = [value.slice(0, at), value.slice(at + 1)]
  const n = Number(id)
  switch (what) {
    case 'fill':
      return n ? `Filling a ten: ${n} and how many more?` : null
    case 'teen':
      return n ? `${n} is ten and ${n - BOX}` : null
    case 'order':
      return n ? `Packing ${n} eggs` : null
    case 'send':
      return n ? `Packing numbers with ${n} tens` : null
    case 'tens':
      return n ? `${n} tens are ${n * BOX}` : null
    case 'read':
      return n ? `Tens and ones: ${n * BOX + 1} to ${n * BOX + 9}` : null
    case 'make':
      return `${id.replace('+', ' + ')}, by making ten`
    case 'change':
      return `${CHANGES[id as Change]?.says ?? id} with tens and ones`
    case 'more':
      return id === 'eggs' ? 'Which is more: the same tens' : 'Which is more: look at the tens first'
    case 'sell': {
      const [from, off] = id.split('-')
      return `${from} − ${off}, by opening a ten`
    }
    default:
      return null
  }
}
