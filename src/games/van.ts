/**
 * Ice Cream Van: picture graphs. The animals queue for an ice cream, and what they want goes into a graph, one picture
 * for each. She reads what most of them want, how many, and how many more; then tally marks, pictures that stand for
 * two, and bars beside a scale of numbers.
 */
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export const FLAVOURS = ['strawberry', 'mango', 'mint', 'chocolate', 'blueberry'] as const
export type Flavour = (typeof FLAVOURS)[number]
/** The ice cream, its edge, and the row it stands in. */
export const COLORS: Record<Flavour, { scoop: string; shade: string; tile: string }> = {
  strawberry: { scoop: '#ff8fab', shade: '#ee6f90', tile: '#ffe0e8' },
  mango: { scoop: '#ffb52e', shade: '#ef9a0c', tile: '#ffedc2' },
  mint: { scoop: '#7fdcb5', shade: '#55c095', tile: '#d6f6e8' },
  chocolate: { scoop: '#95603d', shade: '#774a2c', tile: '#ecdccd' },
  blueberry: { scoop: '#8087ea', shade: '#646bd0', tile: '#e0e2fd' },
}

export const GUESTS = [
  'bear',
  'rabbit',
  'fox',
  'panda',
  'mouse',
  'pig',
  'frog',
  'monkey',
  'cat',
  'dog',
  'tiger',
] as const
export type Guest = (typeof GUESTS)[number]

export type Kind = 'build' | 'most' | 'count' | 'find' | 'more' | 'total' | 'tally' | 'mark' | 'pairs' | 'bars'
/** What a row is made of. */
export type Shape = 'pictures' | 'tally' | 'pairs' | 'bars'

/** So many of them want this one. */
export type Row = { flavour: Flavour; n: number }

export type VanTask = {
  kind: Kind
  key: string
  /** Who stands at the van and asks. */
  guest: Guest
  shape: Shape
  rows: Row[]
  /** build and mark: the queue, in order, and what each of them wants. */
  queue: { guest: Guest; wants: Flavour }[]
  /** Which rows it is about: lit up when it is right. */
  about: number[]
  /** The numbers to choose from. None: a row is tapped. */
  cards: number[]
  /** Which row, or which card. For a tally it is how many lines. */
  answer: number
  guide: string
  text: string
  say: string
  right: string
  /** Said when it is not that. */
  wrong: string
}

export const LEVELS = 10
const JOBS = 5
/** No row is longer than this. */
export const MOST = 6

export const NUMBERS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
] as const
const capital = (words: string) => words[0].toUpperCase() + words.slice(1)

export const TELLS = {
  build: 'What does each animal want? Put it in the graph.',
  next: 'And the next one?',
  together: "Let's do it together.",
  row: 'Here is its row. Tap it.',
  longest: 'Look for the longest row.',
  shortest: 'Look for the shortest row.',
  count: 'Count again, one by one.',
  rowCount: 'Count how many are in that row.',
  extra: 'Look at what sticks out. Count only those.',
  all: 'Count all of them, one after the other.',
  bundle: 'A bundle is five. Then count on.',
  twos: 'Count in twos: two, four, six.',
  bar: 'Go from the end of the bar to the number.',
  few: 'Somebody has no line yet.',
  many: 'There are too many lines. Rub one out.',
  fifth: 'The fifth line goes across. That is a bundle.',
  party: 'Ice cream for everybody! Tap the van!',
} as const

/** What a row is called when somebody taps it by mistake. */
export const thatSay = (flavour: Flavour): string => `That is ${flavour}.`
export const wantsSay = (flavour: Flavour): string => `${capital(flavour)}, please!`
const wantSay = (n: number): string => (n === 1 ? 'Only one!' : `${capital(NUMBERS[n])} of them!`)
const moreSay = (n: number): string => `${capital(NUMBERS[n])} more!`
const inAllSay = (n: number): string => `${capital(NUMBERS[n])} altogether!`

const keyOf = (kind: Kind, what: string | number) => `van:${kind}-${what}`

type Made = Omit<VanTask, 'kind' | 'key' | 'guest' | 'guide' | 'shape' | 'queue'> &
  Partial<Pick<VanTask, 'shape' | 'queue'>>

/** Rows with these numbers, each with a flavour of its own. */
const rowsOf = (rng: Rng, numbers: readonly number[]): Row[] => {
  const flavours = sample(rng, FLAVOURS, numbers.length)
  return numbers.map((n, i) => ({ flavour: flavours[i], n }))
}
const between = (rng: Rng, from: number, to: number) => from + Math.floor(rng() * (to - from + 1))
/** Different numbers, in any order. */
const different = (rng: Rng, many: number, from: number, to: number, not: readonly number[] = []) =>
  sample(
    rng,
    Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((n) => !not.includes(n)),
    many,
  )

/** The right number and two or three near it, in order, as on a ruler. */
function cardsFor(rng: Rng, right: number, tempting?: number): { cards: number[]; answer: number } {
  const near = [-3, -2, -1, 1, 2, 3].map((d) => right + d).filter((n) => n > 0)
  const first =
    tempting ??
    pick(
      rng,
      near.filter((n) => Math.abs(n - right) === 1),
    )
  const cards = [...new Set([right, first, ...shuffle(rng, near)])].slice(0, 4).sort((a, b) => a - b)
  return { cards, answer: cards.indexOf(right) }
}

/** With one at the top, or at the bottom, and nobody beside it. */
function withEnd(rng: Rng, most: boolean, many: number): { rows: Row[]; answer: number } {
  const end = most ? between(rng, 4, MOST) : between(rng, 1, 2)
  const others = most
    ? Array.from({ length: many - 1 }, () => between(rng, 1, end - 1))
    : Array.from({ length: many - 1 }, () => between(rng, end + 1, MOST))
  const numbers = shuffle(rng, [end, ...others])
  return { rows: rowsOf(rng, numbers), answer: numbers.indexOf(end) }
}

/** Five or six animals, and one flavour that more of them want than any other. */
function makeBuild(rng: Rng, rows: readonly Row[]): VanTask['queue'] {
  const wishes = shuffle(
    rng,
    rows.flatMap(({ flavour, n }) => Array.from({ length: n }, () => flavour)),
  )
  const guests = sample(rng, GUESTS, wishes.length)
  return wishes.map((wants, i) => ({ guest: guests[i], wants }))
}

const BUILDS: readonly (readonly number[])[] = [
  [3, 1, 1],
  [3, 2, 0],
  [1, 3, 1],
  [2, 3, 1],
  [1, 2, 3],
  [4, 1, 1],
  [1, 1, 4],
  [0, 2, 3],
]

/** Everything that a level can ask, by what it is about. */
const ASKS: Record<Kind, { pool: readonly (string | number)[]; make: (what: string | number, rng: Rng) => Made }> = {
  build: {
    pool: [5, 6],
    make: (many, rng) => {
      const numbers = shuffle(
        rng,
        pick(
          rng,
          BUILDS.filter((one) => one.reduce((a, b) => a + b, 0) === many),
        ),
      )
      const rows = rowsOf(rng, numbers)
      const answer = numbers.indexOf(Math.max(...numbers))
      return {
        rows,
        queue: makeBuild(rng, rows),
        about: [answer],
        cards: [],
        answer,
        text: 'Put it in the graph',
        say: TELLS.build,
        right: `More of them want ${rows[answer].flavour} than anything else!`,
        wrong: '',
      }
    },
  },
  most: {
    pool: ['most', 'fewest'],
    make: (what, rng) => {
      const most = what === 'most'
      const { rows, answer } = withEnd(rng, most, between(rng, 3, 4))
      return {
        rows,
        about: [answer],
        cards: [],
        answer,
        text: most ? 'Which do the most want?' : 'Which do the fewest want?',
        say: most ? 'Which ice cream do the most animals want?' : 'Which ice cream do the fewest animals want?',
        right: `${capital(rows[answer].flavour)}! ${wantSay(rows[answer].n)}`,
        wrong: most ? TELLS.longest : TELLS.shortest,
      }
    },
  },
  count: {
    pool: [1, 2, 3, 4, 5, 6],
    make: (n, rng) => countIn(rng, Number(n), 'pictures'),
  },
  find: {
    pool: [2, 3, 4, 5, 6],
    make: (what, rng) => {
      const n = Number(what)
      const numbers = shuffle(rng, [n, ...different(rng, 3, 1, MOST, [n])])
      const answer = numbers.indexOf(n)
      const rows = rowsOf(rng, numbers)
      return {
        rows,
        about: [answer],
        cards: [],
        answer,
        text: `Which one do ${n} animals want?`,
        say: `Which ice cream do ${NUMBERS[n]} animals want?`,
        right: `${capital(rows[answer].flavour)}! ${wantSay(n)}`,
        wrong: TELLS.rowCount,
      }
    },
  },
  more: {
    pool: [1, 2, 3],
    make: (d, rng) => moreIn(rng, Number(d), 'pictures'),
  },
  total: {
    pool: ['two', 'all'],
    make: (what, rng) => {
      const numbers = what === 'all' ? sumTo(rng, 3, between(rng, 6, 10)) : shuffle(rng, different(rng, 3, 1, 5))
      const rows = rowsOf(rng, numbers)
      const about = what === 'all' ? [0, 1, 2] : sample(rng, [0, 1, 2], 2).sort()
      const sum = about.reduce((all, i) => all + numbers[i], 0)
      const [a, b] = about.map((i) => rows[i].flavour)
      return {
        rows,
        about,
        ...cardsFor(rng, sum),
        text: what === 'all' ? 'How many animals altogether?' : 'How many are these two together?',
        say:
          what === 'all'
            ? 'How many animals want ice cream? Count all of them.'
            : `Count ${a} and ${b} together. How many is that?`,
        right: inAllSay(sum),
        wrong: TELLS.all,
      }
    },
  },
  tally: {
    pool: [3, 4, 5, 6, 7, 8, 9, 10],
    make: (n, rng) => countIn(rng, Number(n), 'tally'),
  },
  mark: {
    pool: [3, 4, 5, 6, 7, 8, 9],
    make: (what, rng) => {
      const n = Number(what)
      const [flavour] = sample(rng, FLAVOURS, 1)
      return {
        shape: 'tally',
        rows: [{ flavour, n }],
        queue: sample(rng, GUESTS, n).map((guest) => ({ guest, wants: flavour })),
        about: [0],
        cards: [],
        answer: n,
        text: 'One line for each animal',
        say: 'Draw one line for each animal. The fifth line goes across.',
        right: wantSay(n),
        wrong: TELLS.few,
      }
    },
  },
  pairs: {
    pool: [2, 4, 6, 8, 10],
    make: (n, rng) => countIn(rng, Number(n), 'pairs'),
  },
  bars: {
    pool: ['count', 'more', 'most', 'fewest'],
    make: (what, rng) => {
      if (what === 'count') return countIn(rng, between(rng, 3, 9), 'bars')
      if (what === 'more') return moreIn(rng, between(rng, 1, 4), 'bars')
      const made = ASKS.most.make(what, rng)
      return { ...made, shape: 'bars', wrong: what === 'most' ? TELLS.longest : TELLS.shortest }
    },
  },
}

const HOW = { pictures: TELLS.count, tally: TELLS.bundle, pairs: TELLS.twos, bars: TELLS.bar } as const

/** How many want this one? */
function countIn(rng: Rng, n: number, shape: Shape): Made {
  const top = shape === 'pictures' ? MOST : 10
  const step = shape === 'pairs' ? 2 : 1
  const all = Array.from({ length: top / step }, (_, i) => (i + 1) * step).filter((one) => one !== n)
  const numbers = shuffle(rng, [n, ...sample(rng, all, 2)])
  const answer = numbers.indexOf(n)
  const rows = rowsOf(rng, numbers)
  const ask = `How many animals want ${rows[answer].flavour}?`
  return {
    shape,
    rows,
    about: [answer],
    // Who counts the pictures, and not the animals, finds that number too.
    ...cardsFor(rng, n, shape === 'pairs' ? n / 2 : undefined),
    text: ask,
    say: shape === 'pairs' ? `One picture means two animals. ${ask}` : ask,
    right: wantSay(n),
    wrong: HOW[shape],
  }
}

/** How many more want this than that? */
function moreIn(rng: Rng, d: number, shape: Shape): Made {
  const top = shape === 'pictures' ? MOST : 9
  const less = between(rng, 1, top - d)
  const third = pick(
    rng,
    Array.from({ length: top }, (_, i) => i + 1).filter((n) => n !== less && n !== less + d),
  )
  const numbers = shuffle(rng, [less + d, less, third])
  const rows = rowsOf(rng, numbers)
  const [a, b] = [numbers.indexOf(less + d), numbers.indexOf(less)]
  return {
    shape,
    rows,
    about: [a, b],
    ...cardsFor(rng, d),
    text: `How many more want ${rows[a].flavour} than ${rows[b].flavour}?`,
    say: `How many more animals want ${rows[a].flavour} than ${rows[b].flavour}?`,
    right: moreSay(d),
    wrong: TELLS.extra,
  }
}

/** So many numbers that make this together, none of them nothing. */
function sumTo(rng: Rng, many: number, sum: number): number[] {
  const parts = Array.from({ length: many }, () => 1)
  for (let left = sum - many; left > 0; left--) {
    const at = pick(
      rng,
      parts.map((_, i) => i).filter((i) => parts[i] < 5),
    )
    parts[at]++
  }
  return parts
}

const ORDER: readonly Kind[] = ['build', 'most', 'count', 'find', 'more', 'total', 'tally', 'mark', 'pairs', 'bars']

export function makeVanRound(level: number, rng: Rng, weigh: Weigh = evenly): VanTask[] {
  const kind = ORDER[Math.min(Math.max(1, level), LEVELS) - 1]
  const { pool, make } = ASKS[kind]
  const chosen = chooseRound(rng, pool, (what) => weigh(keyOf(kind, what)), JOBS, { again: true })
  const askers = sample(rng, GUESTS, JOBS)
  return chosen.map((what, i) => ({
    shape: 'pictures' as const,
    queue: [],
    ...make(what, rng),
    kind,
    guest: askers[i],
    key: keyOf(kind, what),
    guide: `van:${kind}`,
  }))
}

/** How far the longest row goes, so that the others can be seen beside it. */
export const longest = ({ rows, shape }: Pick<VanTask, 'rows' | 'shape'>): number =>
  shape === 'bars' ? 10 : Math.max(...rows.map(({ n }) => (shape === 'pairs' ? n / 2 : n)))

const isMore = ({ kind, key }: Pick<VanTask, 'kind' | 'key'>) => kind === 'more' || key === keyOf('bars', 'more')

/** What is counted aloud, one after the other: pictures, lines or squares of a bar, by row and place. */
export function counted(task: VanTask): [row: number, at: number][] {
  const { rows, about, shape } = task
  const places = (row: number, from = 0): [number, number][] =>
    Array.from({ length: rows[row].n / (shape === 'pairs' ? 2 : 1) - from }, (_, i) => [row, from + i])
  // How many more: only what sticks out.
  if (isMore(task)) return places(about[0], rows[about[1]].n)
  return about.flatMap((row) => places(row))
}

/** The numbers that are said on the way, and how many are lit by then: a bundle is five, a picture can be two. */
export function steps(task: VanTask): { lit: number; say: number }[] {
  const all = counted(task).length
  if (task.shape === 'bars' && !isMore(task)) return [{ lit: all, say: all }]
  const one = (i: number) => ({ lit: i, say: task.shape === 'pairs' ? i * 2 : i })
  if (task.shape !== 'tally' || all < 5) return Array.from({ length: all }, (_, i) => one(i + 1))
  return all === 10 ? [one(5), one(10)] : Array.from({ length: all - 4 }, (_, i) => one(i + 5))
}

/** Said when a row is tapped that is not the one: what it is, and how to look. */
export const rowSay = (task: VanTask, row: number): string =>
  task.kind === 'build' ? thatSay(task.rows[row].flavour) : `${thatSay(task.rows[row].flavour)} ${task.wrong}`

/** Every sentence of the game that does not come with a round. */
export const VAN_SAYS: readonly string[] = [
  ...Object.values(TELLS),
  ...Array.from({ length: 12 }, (_, i) => `${i + 1}.`),
  ...FLAVOURS.flatMap((flavour) => [
    thatSay(flavour),
    wantsSay(flavour),
    `More of them want ${flavour} than anything else!`,
    `How many animals want ${flavour}?`,
    `One picture means two animals. How many animals want ${flavour}?`,
    ...FLAVOURS.filter((other) => other !== flavour).map(
      (other) => `How many more animals want ${flavour} than ${other}?`,
    ),
    ...Array.from({ length: MOST }, (_, i) => `${capital(flavour)}! ${wantSay(i + 1)}`),
    ...[TELLS.longest, TELLS.shortest, TELLS.rowCount].map((wrong) => `${thatSay(flavour)} ${wrong}`),
  ]),
]
