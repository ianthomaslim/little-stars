/**
 * Pizza Chef: halves and quarters. Her guests want their pizza cut fairly, and then with something on a half or on
 * three quarters of it. She finds out that two quarters are a half, learns to read ½, ¼ and ¾, and at last halves
 * numbers of things. How a pizza is cut is in pizzacuts.ts.
 */
import type { EmojiId } from '../data/emoji'
import { chooseRound, evenly, isShaky, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'
import { fairCuts, unfairCuts, type Cuts } from './pizzacuts'

export type Kind = 'fair' | 'top' | 'left' | 'share'

/** What can be put on it: the picture, and how it is said at the beginning of a sentence and in it. */
export const TOPPINGS = {
  tomato: 'tomatoes',
  mushroom: 'mushrooms',
  corn: 'corn',
  pineapple: 'pineapple',
  pepper: 'peppers',
  shrimp: 'shrimps',
} as const satisfies Partial<Record<EmojiId, string>>
export type Topping = keyof typeof TOPPINGS
const TOPPING_IDS = Object.keys(TOPPINGS) as Topping[]
/** Of these one does not say how many. */
const ONE_MASS: readonly Topping[] = ['corn', 'pineapple']
const COUNTED = TOPPING_IDS.filter((id) => !ONE_MASS.includes(id))

/** How much of the pizza, in quarters. */
export type Quarters = 1 | 2 | 3 | 4
export const SIGNS: Record<Quarters, string> = { 1: '¼', 2: '½', 3: '¾', 4: '1' }
export const AMOUNTS: Record<Quarters, string> = {
  1: 'one quarter',
  2: 'one half',
  3: 'three quarters',
  4: 'the whole pizza',
}
export type Wish = { topping: Topping; quarters: Quarters }

export type PizzaTask = {
  kind: Kind
  key: string
  guest: EmojiId
  /** In how many pieces it is cut. */
  slices: 2 | 4
  /** fair: the pizzas to choose from. */
  pizzas: Cuts[]
  /** top: what goes on it. Anything else stays plain. */
  wishes: Wish[]
  /** What lies on the tray: also something that nobody wants. */
  tray: Topping[]
  /** The order is written and not said: ½ and ¼ have to be read. */
  written: boolean
  /** left: so much is still there. */
  left: Quarters
  /** share: so many things, for one half or for one quarter of the pizza. */
  many: number
  /** left and share: the cards to choose from. */
  cards: string[]
  /** fair, left and share: which one. */
  answer: number
  guide: string
  text: string
  say: string
  /** Said when it is right. */
  right: string
}

export const LEVELS = 10
const JOBS = 5
const GUESTS = [
  'bear',
  'rabbit',
  'fox',
  'panda',
  'mouse',
  'lion',
  'pig',
  'frog',
  'monkey',
  'cat',
  'dog',
  'tiger',
] as const

const capital = (words: string) => words[0].toUpperCase() + words.slice(1)

export const TELLS = {
  nothing: 'There is nothing on it yet. Tap the pizza.',
  bigger: 'One piece is bigger than the other. That is not fair.',
  notSame: 'These pieces are not all the same. That is not fair.',
  read: 'Read the order. What goes on the pizza?',
  party: 'Pizza for everybody! Enjoy it!',
  both: 'Two quarters are as much as one half.',
  two: 'These two pieces are the same. Tap this one.',
  four: 'These four pieces are all the same. Tap this one.',
  together: 'Let us do it together.',
  dealTwo: 'One here, and one there.',
  dealFour: 'One for each piece, all the way round.',
} as const

const FAIR_ASK = {
  2: 'Two friends share a pizza. Which one is cut into two equal pieces?',
  4: 'Four friends share a pizza. Which one is cut into four equal pieces?',
} as const
const FAIR_RIGHT = {
  2: 'Two equal pieces. Each one is a half.',
  4: 'Four equal pieces. Each one is a quarter.',
} as const

/** "Tomatoes on one half, and corn on one quarter." */
export const wishSay = (wishes: readonly Wish[]): string =>
  `${wishes
    .map(({ topping, quarters }, i) => {
      const on = `${TOPPINGS[topping]} on ${quarters === 4 ? AMOUNTS[4] : AMOUNTS[quarters]}`
      return i === 0 ? capital(on) : `and ${on}`
    })
    .join(', ')}, please!`

/** So much is there, and so much should be. */
export const amountSay = (there: number, wanted: Quarters): string =>
  there === 0 ? TELLS.nothing : `That is ${AMOUNTS[there as Quarters]}. We need ${AMOUNTS[wanted]}.`
export const missingSay = (topping: Topping): string =>
  `${ONE_MASS.includes(topping) ? 'Where is' : 'Where are'} the ${TOPPINGS[topping]}?`
export const unwantedSay = (topping: Topping): string => `Nobody asked for ${TOPPINGS[topping]}.`
export const leftSay = (quarters: Quarters): string => `That one says ${AMOUNTS[quarters]}.`
export const shareSay = (n: number, many: number, parts: 2 | 4): string =>
  `Not ${n}. Put the same on ${parts === 2 ? 'both halves' : 'all four quarters'}, until all ${many} are gone.`

const stillSay = (quarters: Quarters): string => `${capital(AMOUNTS[quarters])} ${quarters === 3 ? 'are' : 'is'} left.`
/** Said while the hand shows the card. */
export const writtenSay = (quarters: Quarters): string => `${stillSay(quarters)} It is written like this.`
export const eachSay = (n: number): string => `${n} on each piece.`

const topRight = (wishes: readonly Wish[], slices: 2 | 4): string =>
  wishes.length > 1
    ? 'Just what we wanted. It smells so good!'
    : wishes[0].quarters === 2 && slices === 4
      ? `That is one half. ${TELLS.both}`
      : `That is ${AMOUNTS[wishes[0].quarters]}. Yummy!`

/** What each level asks for. */
type Plan = { kind: Kind; slices?: 2 | 4; amounts?: readonly Quarters[][]; written?: boolean; extra?: number }
const PLANS: readonly Plan[] = [
  { kind: 'fair', slices: 2 },
  { kind: 'fair', slices: 4 },
  { kind: 'top', slices: 2, amounts: [[2], [4]] },
  { kind: 'top', slices: 4, amounts: [[1], [2]], extra: 1 },
  { kind: 'top', slices: 4, amounts: [[1], [2], [3]], extra: 1 },
  { kind: 'left' },
  { kind: 'top', slices: 4, amounts: [[1], [2], [3]], written: true, extra: 1 },
  {
    kind: 'top',
    slices: 4,
    amounts: [
      [2, 1],
      [1, 1],
      [2, 2],
      [3, 1],
    ],
    extra: 1,
  },
  {
    kind: 'top',
    slices: 4,
    amounts: [
      [2, 1],
      [1, 2],
      [1, 3],
      [1, 1],
    ],
    written: true,
    extra: 1,
  },
  { kind: 'share' },
]

const keyFor = (kind: Kind, what: string | number) => `pizza:${kind}-${what}`

export function makePizzaRound(level: number, rng: Rng, weigh: Weigh = evenly): PizzaTask[] {
  const at = Math.min(Math.max(1, level), LEVELS)
  const plan = PLANS[at - 1]
  const guests = sample(rng, GUESTS, JOBS)
  const base = (i: number): PizzaTask => ({
    kind: plan.kind,
    key: '',
    guest: guests[i],
    slices: plan.slices ?? 4,
    pizzas: [],
    wishes: [],
    tray: [],
    written: plan.written === true,
    left: 4,
    many: 0,
    cards: [],
    answer: -1,
    guide: `pizza:${plan.kind}${plan.written ? '-written' : ''}`,
    text: '',
    say: '',
    right: '',
  })

  if (plan.kind === 'fair') {
    const slices = plan.slices ?? 2
    return Array.from({ length: JOBS }, (_, i) => {
      const fair = fairCuts(slices, pick(rng, slices === 2 ? [90, 0, 45, 135, 70] : [0, 45, 20, 65]))
      const ways = sample(rng, [0, 1, 2] as const, 2)
      const all = shuffle(rng, [fair, ...ways.map((way) => unfairCuts(slices, pick(rng, [90, 0, 45, 120]), way))])
      return {
        ...base(i),
        key: keyFor('fair', slices),
        pizzas: all,
        answer: all.indexOf(fair),
        text: slices === 2 ? 'Cut into two equal pieces' : 'Cut into four equal pieces',
        say: FAIR_ASK[slices],
        right: FAIR_RIGHT[slices],
      }
    })
  }

  if (plan.kind === 'left') {
    const amounts = chooseRound(rng, [1, 2, 3] as Quarters[], (n) => weigh(keyFor('left', n)), JOBS)
    return amounts.map((left, i) => ({
      ...base(i),
      key: keyFor('left', left),
      left,
      cards: [SIGNS[1], SIGNS[2], SIGNS[3]],
      answer: left - 1,
      text: 'How much is left?',
      say: 'Some of the pizza is gone. How much is left?',
      right: stillSay(left),
    }))
  }

  if (plan.kind === 'share') {
    const weight = (parts: 2 | 4) => weigh(keyFor('share', parts))
    const all = chooseRound(rng, [2, 4] as const, weight, JOBS, { again: true })
    // Halves first, and then quarters, unless one of them is hard for her.
    if (!all.some((parts) => isShaky(weight(parts)))) all.sort()
    const numbers = { 2: shuffle(rng, [4, 6, 8, 10, 12]), 4: shuffle(rng, [4, 8, 12]) }
    return all.map((parts, i) => {
      const many = numbers[parts].shift()!
      const right = many / parts
      const near = [right + 1, right - 1, right + 2, many, right * 2].filter((n) => n > 0 && n !== right)
      const cards = shuffle(rng, [right, ...sample(rng, [...new Set(near)], 2)])
      const topping = pick(rng, COUNTED)
      return {
        ...base(i),
        key: keyFor('share', parts),
        slices: parts,
        many,
        tray: [topping],
        cards: cards.map(String),
        answer: cards.indexOf(right),
        guide: `pizza:share-${parts}`,
        text: parts === 2 ? `Half of ${many}` : `One quarter of ${many}`,
        say: `Here are ${many} ${TOPPINGS[topping]}. How many go on ${AMOUNTS[parts === 2 ? 2 : 1]} of the pizza?`,
        right: `${parts === 2 ? 'Half' : 'One quarter'} of ${many} is ${right}.`,
      }
    })
  }

  const orders = chooseRound(rng, plan.amounts!, (list) => weigh(keyFor('top', Math.max(...list))), JOBS)
  return orders.map((amounts, i) => {
    const toppings = sample(rng, TOPPING_IDS, amounts.length + (plan.extra ?? 0))
    const wishes = amounts.map((quarters, k) => ({ topping: toppings[k], quarters }))
    return {
      ...base(i),
      key: keyFor('top', Math.max(...amounts)),
      wishes,
      tray: shuffle(rng, toppings),
      guide: `pizza:top-${plan.slices}${wishes.length > 1 ? '-two' : ''}${plan.written ? '-written' : ''}`,
      text: plan.written ? 'Read the order' : 'What does your guest want?',
      say: plan.written ? TELLS.read : wishSay(wishes),
      right: topRight(wishes, plan.slices ?? 4),
    }
  })
}

// ------------------------------------------------------------ what is on it

/** What lies on each piece. */
export type Plate = (Topping | null)[]

const quartersOf = (plate: Plate, topping: Topping) =>
  (plate.filter((one) => one === topping).length * 4) / plate.length

/** What is still wrong with it, in words, or null when it is what was asked for. */
export function checkPizza({ wishes }: Pick<PizzaTask, 'wishes'>, plate: Plate): string | null {
  if (plate.every((one) => one === null)) return TELLS.nothing
  const other = plate.find((one) => one !== null && !wishes.some(({ topping }) => topping === one))
  if (other) return unwantedSay(other)
  for (const { topping, quarters } of wishes) {
    const there = quartersOf(plate, topping)
    if (there === quarters) continue
    return there === 0 ? missingSay(topping) : amountSay(there, quarters)
  }
  return null
}

/** What the hand shows when they do it together. */
export type Step = { take: Topping } | { tap: number } | 'give'
export function nextStep({ wishes }: Pick<PizzaTask, 'wishes'>, plate: Plate, holding: Topping | null): Step {
  if (checkPizza({ wishes }, plate) === null) return 'give'
  // First away with what is too much.
  const spare = plate.findIndex((one, i) => {
    if (one === null) return false
    const wish = wishes.find(({ topping }) => topping === one)
    const before = plate.slice(0, i).filter((other) => other === one).length
    return !wish || (before * 4) / plate.length >= wish.quarters
  })
  if (spare >= 0) return { tap: spare }
  const wish = wishes.find(({ topping, quarters }) => quartersOf(plate, topping) < quarters)!
  if (holding !== wish.topping) return { take: wish.topping }
  return { tap: plate.indexOf(null) }
}

/** Every sentence of the game that does not come with a round. */
export const PIZZA_SAYS: readonly string[] = [
  ...Object.values(TELLS),
  ...TOPPING_IDS.flatMap((topping) => [missingSay(topping), unwantedSay(topping)]),
  ...([1, 2, 3, 4] as Quarters[]).flatMap((there) =>
    ([1, 2, 3, 4] as Quarters[]).filter((n) => n !== there).map((wanted) => amountSay(there, wanted)),
  ),
  ...([1, 2, 3] as Quarters[]).flatMap((n) => [leftSay(n), writtenSay(n)]),
  ...[1, 2, 3, 4, 5, 6].map(eachSay),
]

/** What may be said about a card that is not the one. */
export function cardSay({ kind, cards, many, slices }: PizzaTask, at: number): string {
  if (kind === 'left') return leftSay((at + 1) as Quarters)
  return shareSay(Number(cards[at]), many, slices)
}

export const guestsOf = (round: readonly PizzaTask[]): EmojiId[] => round.map(({ guest }) => guest)
