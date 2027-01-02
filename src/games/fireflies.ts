/**
 * Firefly Night: seeing how many there are without counting. Fireflies light up for a moment and go out again. Three
 * are seen at a glance, seven as five and two, and a whole cloud of them is "about fifty". With every answer a lamp
 * goes on along the path, until a small mouse is home.
 *
 * Nothing here is a race: they light up again as often as she likes, longer each time, and at last they stay.
 */
import { numberWord } from '../data/letters'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export const FIREFLY_TASKS = 5
export const FIREFLY_LEVELS = 10

export const FIREFLY_KINDS = [
  'look',
  'dice',
  'groups',
  'windows',
  'dark',
  'more',
  'twice',
  'about',
  'tens',
  'near',
] as const
export type Kind = (typeof FIREFLY_KINDS)[number]

/** The piece of night sky they fly in, and where each of them is in it. */
export const FIELD = { width: 120, height: 84 } as const
export type Spot = readonly [x: number, y: number]
/** So many fit into a jar, and so many windows has the house. */
export const TEN = 10

export type FireflyTask = {
  kind: Kind
  key: string
  guide: string
  text: string
  /** When it is done together. */
  show: string
  done: string
  why: string
  /** All that light up together are in one of these. In `twice` they come one after the other, in `more` there are two skies. */
  swarms: readonly (readonly Spot[])[]
  /** In `windows` and `dark`: so many of the ten windows have a light. */
  lit?: number
  /** In `near`, and when a big number has been guessed: they sit in jars of ten. */
  jars?: number
  /** The numbers on the cards, and which of them it is. */
  cards: readonly number[]
  right: number
}

// ------------------------------------------------------------------ where they are

type Area = { x: number; y: number; width: number; height: number }
const ALL: Area = { x: 9, y: 9, width: FIELD.width - 18, height: FIELD.height - 18 }

/** Anywhere in there, but never closer together than they have to be. */
export function scatter(rng: Rng, many: number, { x, y, width, height }: Area, room: number): Spot[] {
  for (let apart = room; ; apart *= 0.95) {
    const at: Spot[] = []
    for (let tries = 0; tries < many * 50 && at.length < many; tries++) {
      const spot: Spot = [x + rng() * width, y + rng() * height]
      if (at.every(([a, b]) => Math.hypot(a - spot[0], b - spot[1]) >= apart)) at.push(spot)
    }
    if (at.length === many) return at
  }
}

/** The dots of a dice, from -1 to 1. Six are two rows of three. */
const DICE: Record<number, readonly Spot[]> = {
  1: [[0, 0]],
  2: [
    [-0.8, 0.8],
    [0.8, -0.8],
  ],
  3: [
    [-1, 1],
    [0, 0],
    [1, -1],
  ],
  4: [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ],
  5: [
    [-1, -1],
    [1, -1],
    [0, 0],
    [-1, 1],
    [1, 1],
  ],
  6: [
    [-1.3, -0.8],
    [0, -0.8],
    [1.3, -0.8],
    [-1.3, 0.8],
    [0, 0.8],
    [1.3, 0.8],
  ],
}
const dots = (n: number, [x, y]: Spot, size: number): Spot[] => DICE[n].map(([a, b]) => [x + a * size, y + b * size])
/** A small group, so close together that it is seen as one. */
const group = (rng: Rng, n: number, x: number): Spot[] => {
  const turn = rng() < 0.5 ? 1 : -1
  return dots(n, [x, FIELD.height / 2 + (rng() - 0.5) * 12], n > 4 ? 15 : 13).map(([a, b]) => [
    x + (a - x) * turn + (rng() - 0.5) * 4,
    b + (rng() - 0.5) * 4,
  ])
}
const LEFT = 31
const RIGHT = FIELD.width - 31

/** Groups of about ten, each in a corner of its own. */
const CORNERS: Record<number, readonly Spot[]> = {
  2: [
    [0, 0.5],
    [1, 0.5],
  ],
  3: [
    [0, 0],
    [1, 0],
    [0.5, 1],
  ],
  4: [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ],
  5: [
    [0, 0],
    [0.5, 0],
    [1, 0],
    [0.25, 1],
    [0.75, 1],
  ],
}
export const CLUMP = { width: 24, height: 25 } as const
/** The middle of each of the groups. */
export const clumpsOf = (many: number): Spot[] =>
  CORNERS[many].map(([x, y]) => [
    21 + x * (FIELD.width - 42),
    many === 2 ? FIELD.height / 2 : 21 + y * (FIELD.height - 42),
  ])

// ------------------------------------------------------------------ what is said

export const FIREFLY_HOME = 'Home at last! Thank you, little fireflies. Good night!'

const word = (n: number): string => numberWord(n)
const big = (text: string): string => text[0].toUpperCase() + text.slice(1)
/** "ten, twenty, thirty" */
const inTens = (tens: number): string => Array.from({ length: tens }, (_, i) => word((i + 1) * TEN)).join(', ')

// ------------------------------------------------------------------ level by level

type Maker = (rng: Rng, weigh: Weigh) => FireflyTask[]
const upTo = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i)
const five = <T>(rng: Rng, pool: readonly T[], weigh: Weigh, key: (one: T) => string): T[] =>
  chooseRound(rng, pool, (one) => weigh(key(one)), FIREFLY_TASKS, { again: true })

/** The right number between two that are close to it, in order. */
function among(rng: Rng, right: number, others: readonly number[]): { cards: number[]; right: number } {
  const wrong = sample(
    rng,
    [...new Set(others)].filter((n) => n > 0 && n !== right),
    2,
  )
  const cards = [right, ...wrong].sort((a, b) => a - b)
  return { cards, right: cards.indexOf(right) }
}
const around = (n: number, from = 1, to = 99): number[] =>
  [n - 2, n - 1, n + 1, n + 2].filter((one) => one >= from && one <= to)

const look: Maker = (rng, weigh) =>
  five(rng, upTo(1, 4), weigh, (n) => `fireflies:look-${n}`).map((n) => ({
    kind: 'look',
    key: `fireflies:look-${n}`,
    guide: 'fireflies-look',
    text: 'How many fireflies light up? Look!',
    show: `Look, there ${n === 1 ? 'is' : 'are'} ${word(n)}.`,
    done: `${big(word(n))} ${n === 1 ? 'firefly' : 'fireflies'}!`,
    why: 'Look once more.',
    swarms: [scatter(rng, n, { x: 26, y: 16, width: FIELD.width - 52, height: FIELD.height - 32 }, 27)],
    ...among(rng, n, upTo(1, 5)),
  }))

const ON_DICE: Record<number, string> = {
  2: 'One here, and one there: two.',
  3: 'Three in a row, from corner to corner.',
  4: 'Four, one in every corner.',
  5: 'Five: four in the corners, and one in the middle.',
  6: 'Six: two rows of three.',
}
const dice: Maker = (rng, weigh) =>
  five(rng, upTo(2, 6), weigh, (n) => `fireflies:dice-${n}`).map((n) => ({
    kind: 'dice',
    key: `fireflies:dice-${n}`,
    guide: 'fireflies-dice',
    text: 'They sit like the dots on a dice. How many are there?',
    show: ON_DICE[n],
    done: `${big(word(n))}, like on a dice!`,
    why: 'Look at the corners, and then at the middle.',
    swarms: [dots(n, [FIELD.width / 2, FIELD.height / 2], 23)],
    ...among(rng, n, upTo(Math.max(1, n - 2), n + 2)),
  }))

const PAIRS = [
  [2, 1],
  [2, 2],
  [3, 1],
  [3, 2],
  [4, 1],
  [3, 3],
  [4, 2],
  [4, 3],
  [4, 4],
] as const
const sides = <T>(rng: Rng, [a, b]: readonly [T, T]): [T, T] => (rng() < 0.5 ? [a, b] : [b, a])
const groups: Maker = (rng, weigh) =>
  five(rng, PAIRS, weigh, ([a, b]) => `fireflies:groups-${a}+${b}`).map((pair) => {
    const [a, b] = sides<number>(rng, pair)
    return {
      kind: 'groups',
      key: `fireflies:groups-${pair[0]}+${pair[1]}`,
      guide: 'fireflies-groups',
      text: 'Two little groups! How many fireflies are there altogether?',
      show: `${big(word(a))} and ${word(b)}: that is ${word(a + b)}.`,
      done: `${big(word(a))} and ${word(b)} is ${word(a + b)}!`,
      why: 'First look at one group, and then at the other one.',
      swarms: [group(rng, a, LEFT), group(rng, b, RIGHT)],
      ...among(rng, a + b, around(a + b, 2)),
    }
  })

const windows: Maker = (rng, weigh) =>
  five(rng, upTo(6, 10), weigh, (n) => `fireflies:windows-${n}`).map((n) => ({
    kind: 'windows',
    key: `fireflies:windows-${n}`,
    guide: 'fireflies-windows',
    text: 'They sit in the windows. How many windows have a light?',
    show: `The top row is full: that is five. And ${word(n - 5)} more: ${word(n)}.`,
    done: `Five and ${word(n - 5)} is ${word(n)}!`,
    why: 'The top row is full. That is always five.',
    swarms: [[]],
    lit: n,
    ...among(rng, n, around(n, 5, 10)),
  }))

const dark: Maker = (rng, weigh) =>
  five(rng, upTo(4, 9), weigh, (n) => `fireflies:dark-${n}`).map((n) => ({
    kind: 'dark',
    key: `fireflies:dark-${n}`,
    guide: 'fireflies-dark',
    text: 'The house has ten windows. How many are dark?',
    show: `${big(word(n))} have a light. ${big(word(n))} and ${word(TEN - n)} make ten.`,
    done: `${big(word(n))} and ${word(TEN - n)} make ten: ${word(TEN - n)} ${n === 9 ? 'is' : 'are'} dark!`,
    why: 'Ten windows in all. How many have no light?',
    swarms: [[]],
    lit: n,
    ...among(rng, TEN - n, around(TEN - n)),
  }))

/** Twice as many, half as many again, and the trick: fewer of them, but all over the sky. */
const MORES = { far: [12, 6], near: [12, 8], wide: [10, 6] } as const
const more: Maker = (rng, weigh) =>
  five(rng, Object.keys(MORES) as (keyof typeof MORES)[], weigh, (how) => `fireflies:more-${how}`).map((how) => {
    const [most, least] = MORES[how].map((n) => n + Math.floor(rng() * 2)) as [number, number]
    const close: Area = { x: 32, y: 20, width: FIELD.width - 64, height: FIELD.height - 40 }
    const both = shuffle(rng, [
      { n: most, at: scatter(rng, most, how === 'wide' ? close : ALL, how === 'wide' ? 13 : 20) },
      { n: least, at: scatter(rng, least, ALL, how === 'wide' ? 30 : 20) },
    ])
    return {
      kind: 'more',
      key: `fireflies:more-${how}`,
      guide: 'fireflies-more',
      text: 'Where are more fireflies? Do not count. Just look!',
      show:
        how === 'wide'
          ? 'Here they sit close together, and that makes more of them.'
          : 'Here it is much fuller than there.',
      done: `${big(word(most))} here, and only ${word(least)} there!`,
      why: how === 'wide' ? 'Those have a lot of room between them. Look again.' : 'Where is it fuller? Look again.',
      swarms: both.map(({ at }) => at),
      cards: both.map(({ n }) => n),
      right: both.findIndex(({ n }) => n === most),
    }
  })

export const SUMS = [
  [3, 2],
  [4, 2],
  [3, 3],
  [5, 1],
  [5, 2],
  [4, 3],
  [5, 3],
  [4, 4],
  [5, 4],
  [6, 2],
  [6, 3],
  [5, 5],
  [6, 4],
] as const
const twice: Maker = (rng, weigh) =>
  five(rng, SUMS, weigh, ([a, b]) => `fireflies:twice-${a}+${b}`).map(([a, b]) => ({
    kind: 'twice',
    key: `fireflies:twice-${a}+${b}`,
    guide: 'fireflies-twice',
    text: 'First some light up, and then some more. How many is that altogether?',
    show: `First ${word(a)}, and then ${word(b)}: that is ${word(a + b)}.`,
    done: `${big(word(a))} and ${word(b)} is ${word(a + b)}!`,
    why: 'Keep the first number in your head, and then count on.',
    swarms: [group(rng, a, LEFT), group(rng, b, RIGHT)],
    ...among(rng, a + b, around(a + b, 3)),
  }))

export const ABOUT = [10, 20, 50] as const
const about: Maker = (rng, weigh) =>
  five(rng, ABOUT, weigh, (n) => `fireflies:about-${n}`).map((n) => {
    const many = n + pick(rng, n === 10 ? [-1, 1] : [-2, -1, 1, 2])
    return {
      kind: 'about',
      key: `fireflies:about-${n}`,
      guide: 'fireflies-about',
      text: 'About how many fireflies are there? Do not count!',
      show:
        n === 10
          ? 'In the jar are ten. Here are just about as many.'
          : n === 20
            ? 'In the jar are ten. Here are about twice as many.'
            : 'In the jar are ten. Here are many, many more.',
      done: `${many}! So that is about ${word(n)}.`,
      why: 'In the jar are ten. Are here just as many, or more?',
      swarms: [scatter(rng, many, ALL, n === 50 ? 11.5 : 17)],
      jars: many,
      cards: [...ABOUT],
      right: ABOUT.indexOf(n),
    }
  })

const tens: Maker = (rng, weigh) =>
  five(rng, upTo(2, 5), weigh, (n) => `fireflies:tens-${n}`).map((n) => {
    // The first group is exactly ten, and that is the one with the ring around it. The last one is not quite.
    const off = pick(rng, [-1, 1])
    const swarms = clumpsOf(n).map(([x, y], i) =>
      scatter(
        rng,
        i === n - 1 ? TEN + off : TEN,
        { x: x - CLUMP.width / 2, y: y - CLUMP.height / 2, width: CLUMP.width, height: CLUMP.height },
        7.6,
      ),
    )
    return {
      kind: 'tens',
      key: `fireflies:tens-${n}`,
      guide: 'fireflies-tens',
      text: 'In the ring are ten. About how many are there altogether?',
      show: `Every group is about ten. So: ${inTens(n)}.`,
      done: `${big(word(n))} groups of ten: that is about ${word(n * TEN)}!`,
      why: 'Every group is about ten. Count in tens.',
      swarms,
      jars: n * TEN + off,
      ...among(
        rng,
        n * TEN,
        [n - 1, n + 1, n + 2].map((t) => t * TEN),
      ),
    }
  })

const near: Maker = (rng, weigh) =>
  five(rng, ['up', 'down'] as const, weigh, (way) => `fireflies:near-${way}`).map((way) => {
    const full = pick(rng, [1, 2, 3, 4])
    const ones = pick(rng, way === 'up' ? [6, 7, 8, 9] : [1, 2, 3, 4])
    const n = full * TEN + ones
    const cards = [full * TEN, (full + 1) * TEN]
    const right = way === 'up' ? 1 : 0
    return {
      kind: 'near',
      key: `fireflies:near-${way}`,
      guide: 'fireflies-near',
      text: `Here are ${n}. Is that nearer to ${cards[0]}, or to ${cards[1]}?`,
      show:
        way === 'up'
          ? `The last jar is more than half full. So it is nearer to ${cards[1]}.`
          : `The last jar is not even half full. So it is nearer to ${cards[0]}.`,
      done: `${n} is nearer to ${cards[right]}!`,
      why: 'Look at the last jar. Is it more than half full?',
      swarms: [[]],
      jars: n,
      cards,
      right,
    }
  })

const LEVELS: readonly Maker[] = [look, dice, groups, windows, dark, more, twice, about, tens, near]
export const makeFireflyRound = (level: number, rng: Rng, weigh: Weigh = evenly): FireflyTask[] =>
  LEVELS[Math.min(FIREFLY_LEVELS, Math.max(1, level)) - 1](rng, weigh)

/** How long they shine the first time. The second time it is longer, and from the third on they stay. */
export const SHINE_MS: Record<Kind, number> = {
  look: 1500,
  dice: 1500,
  groups: 1900,
  windows: 2100,
  dark: 2400,
  more: 1900,
  twice: 1600,
  about: 2200,
  tens: 4200,
  near: Infinity,
}
export const shineFor = (kind: Kind, looks: number): number =>
  looks === 0 ? SHINE_MS[kind] : looks === 1 ? SHINE_MS[kind] * 1.8 : Infinity

/** A few of them are drawn larger than a whole cloud. */
export const SIZE: Partial<Record<Kind, number>> = { look: 1.7, dice: 1.6, groups: 1.45, twice: 1.45, tens: 0.85 }

/** What can be said in a task, apart from the cheers. */
export const fireflyWordsOf = ({ text, show, done, why }: FireflyTask): string[] => [text, show, done, why]

/** For the grown-up's list. */
export function firefliesLabel(value: string): string | null {
  const at = value.indexOf('-')
  const [what, id] = [value.slice(0, at), value.slice(at + 1)]
  const n = Number(id)
  switch (what) {
    case 'look':
      return n ? `${n} at a glance` : null
    case 'dice':
      return n ? `${n} as on a dice, at a glance` : null
    case 'groups':
      return `${id.replace('+', ' and ')} seen as one number`
    case 'windows':
      return n ? `${n} as five and ${n - 5}` : null
    case 'dark':
      return n ? `${n} and how many more make ten, at a glance` : null
    case 'more':
      return id === 'wide' ? 'Where are more, when the fewer take more room' : 'Where are more, at a glance'
    case 'twice':
      return `${id.replace('+', ' + ')} in the head`
    case 'about':
      return n ? `Estimating: about ${n}` : null
    case 'tens':
      return n ? `Estimating in groups of ten: about ${n * TEN}` : null
    case 'near':
      return id === 'up' ? 'Nearest ten: up' : 'Nearest ten: down'
    default:
      return null
  }
}
