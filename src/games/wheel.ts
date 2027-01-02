/**
 * Ferris Wheel: at the fair two friends sit in every cabin, and that is all there is to odd and even numbers. When
 * everybody has a friend, the number is even; when one is left alone, it is odd. First she fills the wheel and sees it,
 * then she says it beforehand, and the wheel shows whether she was right.
 */
import type { Who } from '../books/people'
import { numberWord } from '../data/letters'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export const WHEEL_TASKS = 5
export const WHEEL_LEVELS = 10
/** The wheel has so many cabins, and two friends sit in each. */
export const CABINS = 8

/** Who has come to the fair: as many as the longest queue. */
export const GUESTS = [
  'rabbit',
  'fox',
  'mouse',
  'pig',
  'bear',
  'dog',
  'cat',
  'frog',
  'cow',
  'monkey',
  'tiger',
  'panda',
] as const satisfies readonly Who[]
export type Guest = (typeof GUESTS)[number]
export type Kind = 'even' | 'odd'
export const kindOf = (n: number): Kind => (n % 2 ? 'odd' : 'even')

/** What is on a card that she can tap. */
export type Card = 'alone' | 'pairs' | Kind | number | { who: Guest; many: number }
export const WHEEL_KINDS = ['fill', 'guess', 'word', 'group', 'light', 'cabins', 'full', 'big', 'two', 'next'] as const
export type WheelTask = {
  kind: (typeof WHEEL_KINDS)[number]
  key: string
  guide: string
  text: string
  /** When it is done together. */
  show: string
  done: string
  /** What is said when it was another card: one for all of them, or one for each. */
  why: readonly string[]
  /** Who stands in the queue, and rides when it is right. */
  who: readonly Guest[]
  cards: readonly Card[]
  right: number
  /** The numbers on the cabins, from the one at the bottom on. */
  plates?: readonly number[]
  want?: Kind
}

// ------------------------------------------------------------------ what is said

export const WHEEL_SAYS = {
  pairs: 'Two by two, and everybody has a friend!',
  alone: 'Two by two, and one is left alone.',
  ask: 'Is somebody alone?',
  tap: 'Tap the cabin, and two friends get in.',
  more: 'And there are more of them!',
} as const
export const WHEEL_THANKS = 'Everybody has had a ride. What a view from up there!'

const big = (text: string): string => text[0].toUpperCase() + text.slice(1)
const friends = (n: number): string => `${numberWord(n)} friends`
const RIDE = { even: WHEEL_SAYS.pairs, odd: WHEEL_SAYS.alone } as const
export const isIt = (n: number): string => `${n} is ${kindOf(n)}.`

// ------------------------------------------------------------------ level by level

type Maker = (rng: Rng, weigh: Weigh) => WheelTask[]
const upTo = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i)
const five = <T>(rng: Rng, pool: readonly T[], weigh: Weigh, key: (one: T) => string) =>
  chooseRound(rng, pool, (one) => weigh(key(one)), WHEEL_TASKS, { again: true })
const guests = (rng: Rng, many: number): Guest[] => sample(rng, GUESTS, Math.min(many, GUESTS.length))
/** Alone or not: always in the same order, so that she looks at the animals and not for the card. */
const SEATS = ['pairs', 'alone'] as const

const fill: Maker = (rng, weigh) =>
  five(rng, upTo(2, 7), weigh, (n) => `wheel:fill-${n}`).map((n) => ({
    kind: 'fill',
    key: `wheel:fill-${n}`,
    guide: 'wheel-fill',
    text: 'Fill the wheel, two by two. Is somebody alone?',
    show: WHEEL_SAYS.tap,
    done: n % 2 ? `${big(friends(n))}, and one sits alone.` : `${big(friends(n))}, and nobody is alone!`,
    why: [RIDE[kindOf(n)]],
    who: guests(rng, n),
    cards: SEATS,
    right: n % 2,
  }))

const guess: Maker = (rng, weigh) =>
  five(rng, upTo(3, 10), weigh, (n) => `wheel:guess-${n}`).map((n) => ({
    kind: 'guess',
    key: `wheel:guess-${n}`,
    guide: 'wheel-guess',
    text: `${big(friends(n))} want a ride. Will somebody sit alone?`,
    show: 'Put them two by two, and you can see it.',
    done: n % 2 ? `${big(friends(n))}, and one sits alone.` : `${big(friends(n))}, and nobody is alone!`,
    why: [RIDE[kindOf(n)]],
    who: guests(rng, n),
    cards: SEATS,
    right: n % 2,
  }))

const words: Maker = (rng, weigh) =>
  five(rng, upTo(2, 11), weigh, (n) => `wheel:word-${n}`).map((n) => ({
    kind: 'word',
    key: `wheel:word-${n}`,
    guide: 'wheel-word',
    text: `Is ${n} even or odd?`,
    show: n % 2 ? 'One is left alone. That is called odd.' : 'Everybody has a friend. That is called even.',
    done: n % 2 ? `${n} is odd. One is left alone.` : `${n} is even. Everybody has a friend.`,
    why: [RIDE[kindOf(n)]],
    who: guests(rng, n),
    cards: ['even', 'odd'],
    right: n % 2,
  }))

const WANTS: readonly Kind[] = ['even', 'odd']
const groups: Maker = (rng, weigh) =>
  five(rng, WANTS, weigh, (want) => `wheel:group-${want}`).map((want) => {
    const [right] = sample(
      rng,
      upTo(2, 9).filter((n) => kindOf(n) === want),
      1,
    )
    const others = sample(
      rng,
      upTo(2, 9).filter((n) => kindOf(n) !== want),
      2,
    )
    const many = shuffle(rng, [right, ...others])
    const who = guests(rng, 3)
    return {
      kind: 'group',
      key: `wheel:group-${want}`,
      guide: 'wheel-group',
      text:
        want === 'even'
          ? 'Which group is even? Everybody has a friend there.'
          : 'Which group is odd? One is left alone there.',
      show: 'Look at them two by two.',
      done: isIt(right),
      why: many.map(isIt),
      who: Array.from({ length: right }, () => who[many.indexOf(right)]),
      cards: many.map((n, i) => ({ who: who[i], many: n })),
      right: many.indexOf(right),
    }
  })

const lights: Maker = (rng, weigh) =>
  five(rng, WANTS, weigh, (want) => `wheel:light-${want}`).map((want) => {
    const from = 1 + Math.floor(rng() * 5)
    return {
      kind: 'light',
      key: `wheel:light-${want}`,
      guide: 'wheel-light',
      text: `Tap all the ${want} numbers, and their lights go on.`,
      show: want === 'even' ? 'Even numbers: two, four, six, eight.' : 'Odd numbers: one, three, five, seven.',
      done: `All the ${want} numbers are shining!`,
      why: [],
      // Two get in wherever a light goes on.
      who: guests(rng, CABINS),
      cards: [],
      right: -1,
      plates: shuffle(rng, upTo(from, from + CABINS - 1)),
      want,
    }
  })

/** A number, with two that come near it. */
const near = (rng: Rng, right: number, others: readonly number[]): { cards: number[]; right: number } => {
  const cards = [
    right,
    ...sample(
      rng,
      [...new Set(others)].filter((n) => n > 0 && n !== right),
      2,
    ),
  ].sort((a, b) => a - b)
  return { cards, right: cards.indexOf(right) }
}
const cabins: Maker = (rng, weigh) =>
  five(rng, upTo(3, 12), weigh, (n) => `wheel:cabins-${n}`).map((n) => {
    const need = Math.ceil(n / 2)
    return {
      kind: 'cabins',
      key: `wheel:cabins-${n}`,
      guide: 'wheel-cabins',
      text: `${big(friends(n))} want a ride. How many cabins do they need?`,
      show: 'Two friends in each cabin. Count the cabins!',
      done: `${big(friends(n))} need ${numberWord(need)} cabins.`,
      why: [`Two friends sit in each cabin.`],
      who: guests(rng, n),
      ...near(rng, need, [need - 1, need + 1, need + 2]),
    }
  })

const full: Maker = (rng, weigh) =>
  five(rng, upTo(2, 6), weigh, (c) => `wheel:full-${c}`).map((c) => ({
    kind: 'full',
    key: `wheel:full-${c}`,
    guide: 'wheel-full',
    text: `${big(numberWord(c))} cabins are full, with two in each. How many friends are riding?`,
    show: 'Count in twos: two for every cabin.',
    done: `${big(numberWord(c))} cabins, two in each: ${friends(c * 2)}!`,
    why: ['There are two friends in each of them.'],
    who: guests(rng, c * 2),
    ...near(rng, c * 2, [c * 2 - 2, c * 2 + 2, c * 2 - 1, c * 2 + 1, c]),
  }))

const bigger: Maker = (rng, weigh) =>
  five(
    rng,
    upTo(12, 29).filter((n) => n % 10),
    weigh,
    (n) => `wheel:big-${n}`,
  ).map((n) => ({
    kind: 'big',
    key: `wheel:big-${n}`,
    guide: 'wheel-big',
    text: `Is ${n} even or odd?`,
    show: `Only the last number counts. ${isIt(n % 10)}`,
    done: `${isIt(n % 10)} So ${n} is ${kindOf(n)}, too!`,
    why: [`Only the last number counts. ${isIt(n % 10)}`],
    who: [],
    cards: ['even', 'odd'],
    right: n % 2,
    plates: [n],
  }))

/** Who comes together: always the same ones, or else there would be thousands of sentences to record. */
const TOGETHER = [
  ['cat', 'dog'],
  ['rabbit', 'bear'],
  ['pig', 'frog'],
  ['monkey', 'panda'],
] as const satisfies readonly (readonly [Guest, Guest])[]
const MIXES = ['even-even', 'odd-odd', 'even-odd'] as const
const both: Maker = (rng, weigh) =>
  five(rng, MIXES, weigh, (mix) => `wheel:two-${mix}`).map((mix) => {
    const [one, two] = mix.split('-') as [Kind, Kind]
    const a = sample(rng, one === 'even' ? [2, 4] : [3, 5], 1)[0]
    const b = sample(
      rng,
      (two === 'even' ? [2, 4, 6] : [3, 5]).filter((n) => a + n <= 10),
      1,
    )[0]
    const [x, y] = rng() < 0.5 ? [a, b] : [b, a]
    const [who, other] = pick(rng, TOGETHER)
    const sum = x + y
    return {
      kind: 'two',
      key: `wheel:two-${mix}`,
      guide: 'wheel-two',
      text: `${big(numberWord(x))} ${manyOf(who)} and ${numberWord(y)} ${manyOf(other)} want a ride. Will somebody sit alone?`,
      show: 'Put all of them two by two, and you can see it.',
      done: sum % 2 ? `${big(friends(sum))}, and one sits alone.` : `${big(friends(sum))}, and nobody is alone!`,
      why: [RIDE[kindOf(sum)]],
      who: [...Array.from({ length: x }, () => who), ...Array.from({ length: y }, () => other)],
      cards: SEATS,
      right: sum % 2,
    }
  })
export const manyOf = (who: Guest): string => (who === 'fox' ? 'foxes' : who === 'mouse' ? 'mice' : `${who}s`)

const nexts: Maker = (rng, weigh) =>
  five(rng, WANTS, weigh, (want) => `wheel:next-${want}`).map((want) => {
    const from = (want === 'even' ? 2 : 1) + 2 * Math.floor(rng() * 6)
    const plates = upTo(0, 4).map((i) => from + 2 * i)
    const right = from + 8
    return {
      kind: 'next',
      key: `wheel:next-${want}`,
      guide: 'wheel-next',
      text: `Only the ${want} numbers have a ticket. What comes next?`,
      show: 'They go in twos: one number is always left out.',
      done: `${plates.join(', ')}!`,
      why: ['Count in twos, and you will find it.'],
      // Two in each of the four, and two who are looking for the fifth.
      who: guests(rng, 10),
      ...near(rng, right, [right - 1, right + 1, right + 2]),
      plates,
      want,
    }
  })

const LEVELS: readonly Maker[] = [fill, guess, words, groups, lights, cabins, full, bigger, both, nexts]
export const makeWheelRound = (level: number, rng: Rng, weigh: Weigh = evenly): WheelTask[] =>
  LEVELS[Math.min(WHEEL_LEVELS, Math.max(1, level)) - 1](rng, weigh)

/** What can be said in a task, apart from the cheers. */
export const wheelWordsOf = ({ text, show, done, why, plates, want }: WheelTask): string[] => [
  text,
  show,
  done,
  ...why,
  ...Object.values(WHEEL_SAYS),
  ...(want ? (plates ?? []).flatMap((n) => [String(n), isIt(n)]) : []),
]

/** For the grown-up's list. */
export function wheelLabel(value: string): string | null {
  const at = value.indexOf('-')
  const [what, id] = [value.slice(0, at), value.slice(at + 1)]
  const n = Number(id)
  switch (what) {
    case 'fill':
      return n ? `Filling the wheel in twos: ${n}` : null
    case 'guess':
      return n ? `Will one be left over? ${n}` : null
    case 'word':
    case 'big':
      return n ? `Even or odd: ${n}` : null
    case 'group':
      return `Finding the ${id} group`
    case 'light':
      return `Finding all the ${id} numbers`
    case 'cabins':
      return n ? `Two in each: how many cabins for ${n}?` : null
    case 'full':
      return n ? `${n} times 2` : null
    case 'two':
      return `Two groups together: ${id.replace('-', ' and ')}`
    case 'next':
      return `The next ${id} number`
    default:
      return null
  }
}
