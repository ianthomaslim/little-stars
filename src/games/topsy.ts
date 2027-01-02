/**
 * Topsy-Turvy: opposites. A machine turns everything round: something hot goes in, and something cold comes out.
 * First with pictures, then by the sound of the word, two that belong together, "not", two things at once, and at last
 * with written words. In the middle is topsy-turvy day: she touches the opposite of what Twinkle says.
 */
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { sample, shuffle, type Rng } from '../lib/random'

/** The two words of each pair, and whose picture it is. */
export const PAIRS = {
  size: { words: ['big', 'small'], what: 'ball' },
  heat: { words: ['hot', 'cold'], what: 'cup' },
  fill: { words: ['full', 'empty'], what: 'glass' },
  door: { words: ['open', 'closed'], what: 'door' },
  mood: { words: ['happy', 'sad'], what: 'moon' },
  sky: { words: ['day', 'night'], what: 'sky' },
  rain: { words: ['wet', 'dry'], what: 'dog' },
  lamp: { words: ['on', 'off'], what: 'lamp' },
  mud: { words: ['clean', 'dirty'], what: 'shirt' },
  tree: { words: ['up', 'down'], what: 'monkey' },
  pencil: { words: ['long', 'short'], what: 'pencil' },
  sleep: { words: ['awake', 'asleep'], what: 'star' },
  book: { words: ['thick', 'thin'], what: 'book' },
  shoe: { words: ['new', 'old'], what: 'shoe' },
  weight: { words: ['heavy', 'light'], what: 'parcel' },
  race: { words: ['fast', 'slow'], what: 'race' },
} as const
export type Pair = keyof typeof PAIRS
export const PAIR_IDS = Object.keys(PAIRS) as Pair[]
/** The ones to begin with. */
const EASY: readonly Pair[] = ['size', 'heat', 'fill', 'door', 'mood', 'sky', 'rain', 'lamp']
/** "The lamp is not on": these can be said like that. */
const PLAIN: readonly Pair[] = [
  'heat',
  'fill',
  'door',
  'mood',
  'rain',
  'lamp',
  'mud',
  'pencil',
  'sleep',
  'book',
  'shoe',
]
/** These can be big and small as well. */
const SIZED: readonly Pair[] = ['heat', 'fill', 'door', 'rain', 'mud', 'shoe']

/** One side of a pair, as a picture or as a word. With `size`: the same, but big or small. */
export type Side = { pair: Pair; side: 0 | 1; size?: 0 | 1 }
export const over = ({ pair, side, size }: Side): Side => ({
  pair,
  side: side === 0 ? 1 : 0,
  ...(size === undefined ? {} : { size: size === 0 ? 1 : 0 }),
})
export const wordOf = ({ pair, side }: Side): string => PAIRS[pair].words[side]
/** "big and wet" */
export const wordsOf = (one: Side): string =>
  one.size === undefined ? wordOf(one) : `${PAIRS.size.words[one.size]} and ${wordOf(one)}`
export const same = (a: Side, b: Side): boolean => a.pair === b.pair && a.side === b.side && a.size === b.size

export type Kind = 'easy' | 'see' | 'hear' | 'match' | 'day' | 'not' | 'word' | 'two' | 'line' | 'read'

export type TopsyTask = {
  kind: Kind
  key: string
  guide: string
  /** What goes into the machine: a picture, a written word, or nothing. */
  goes: { side: Side; as: 'picture' | 'word' } | null
  /** line: the sentence on the machine, with a gap. */
  line?: string
  /** The cards: pictures or words. */
  cards: Side[]
  as: 'picture' | 'word'
  /** Which card to touch. In "day" one after the other, in "match" both. */
  answers: number[]
  /** What is said for each of them; one, except in "day". */
  asks: string[]
  text: string
  right: string
  /** Said after what the wrong card was. */
  hint: string
}

export const LEVELS = 10
const JOBS = 5
/** So many calls on topsy-turvy day. */
export const CALLS = 3

const LINES: readonly { says: string; asks: string; gap: string; whole: string; side: Side }[] = [
  {
    says: 'An elephant is big.',
    asks: 'And a mouse?',
    gap: 'A mouse is',
    whole: 'A mouse is small.',
    side: { pair: 'size', side: 1 },
  },
  { says: 'Fire is hot.', asks: 'And ice?', gap: 'Ice is', whole: 'Ice is cold.', side: { pair: 'heat', side: 1 } },
  {
    says: 'A rabbit is fast.',
    asks: 'And a snail?',
    gap: 'A snail is',
    whole: 'A snail is slow.',
    side: { pair: 'race', side: 1 },
  },
  {
    says: 'A feather is light.',
    asks: 'And a stone?',
    gap: 'A stone is',
    whole: 'A stone is heavy.',
    side: { pair: 'weight', side: 0 },
  },
  {
    says: 'A worm is short.',
    asks: 'And a snake?',
    gap: 'A snake is',
    whole: 'A snake is long.',
    side: { pair: 'pencil', side: 0 },
  },
  {
    says: 'The fish is wet.',
    asks: 'The sand is the opposite!',
    gap: 'The sand is',
    whole: 'The sand is dry.',
    side: { pair: 'rain', side: 1 },
  },
  {
    says: 'The pig is dirty.',
    asks: 'The cat is the opposite!',
    gap: 'The cat is',
    whole: 'The cat is clean.',
    side: { pair: 'mud', side: 0 },
  },
  {
    says: 'The owl is awake.',
    asks: 'The hen is the opposite!',
    gap: 'The hen is',
    whole: 'The hen is asleep.',
    side: { pair: 'sleep', side: 1 },
  },
  {
    says: 'My cup is empty.',
    asks: 'Your cup is the opposite!',
    gap: 'Your cup is',
    whole: 'Your cup is full.',
    side: { pair: 'fill', side: 0 },
  },
  {
    says: 'My shoes are old.',
    asks: 'Your shoes are the opposite!',
    gap: 'Your shoes are',
    whole: 'Your shoes are new.',
    side: { pair: 'shoe', side: 0 },
  },
]

export const TELLS = {
  machine: 'This machine turns everything round.',
  match: 'Which two are opposites?',
  day: 'It is topsy-turvy day! Touch the opposite of what I say.',
  same: 'That is what I said. It is topsy-turvy day!',
  read: 'Read the word. What is the opposite?',
  not: 'Not: that means the other one.',
  sentence: 'Listen to the sentence once more.',
  both: 'Change both words.',
  first: 'And which one is the opposite of it?',
  lever: 'Pull the lever!',
} as const

const capital = (words: string) => words[0].toUpperCase() + words.slice(1)
const keyOf = (kind: Kind, what: string) => `topsy:${kind === 'easy' ? 'see' : kind}-${what}`

/** "Hot! What is the opposite?" */
export const inSay = (side: Side): string => `${capital(wordsOf(side))}! What is the opposite?`
/** "Hot and cold!" */
const bothSay = (side: Side): string =>
  side.size === undefined ? `${capital(wordOf(side))} and ${wordOf(over(side))}!` : `${capital(wordsOf(over(side)))}!`
export const thatSay = (side: Side): string => `That is ${wordsOf(side)}.`
const needSay = (side: Side): string => `We need the opposite of ${wordOf(side)}.`

const side = (rng: Rng, pair: Pair): Side => ({ pair, side: rng() < 0.5 ? 0 : 1 })
const others = (rng: Rng, pair: Pair, many: number, from: readonly Pair[] = PAIR_IDS): Side[] =>
  sample(
    rng,
    from.filter((one) => one !== pair),
    many,
  ).map((one) => side(rng, one))

type Made = Omit<TopsyTask, 'kind' | 'key' | 'guide'>

/** The cards in any order, and where the right ones are. */
function dealt(rng: Rng, cards: Side[], right: readonly Side[]): { cards: Side[]; answers: number[] } {
  const order = shuffle(rng, cards)
  return { cards: order, answers: right.map((one) => order.findIndex((card) => same(card, one))) }
}

/** Something goes in, and one of three comes out: the opposite, the same once more, or something else. */
function machine(rng: Rng, pair: Pair, from: readonly Pair[], more: Partial<Made> = {}): Made {
  const goes = side(rng, pair)
  const out = over(goes)
  return {
    goes: { side: goes, as: 'picture' },
    as: 'picture',
    ...dealt(rng, [out, goes, ...others(rng, pair, 1, from)], [out]),
    asks: [inSay(goes)],
    text: `The opposite of ${wordOf(goes)}`,
    right: bothSay(goes),
    hint: needSay(goes),
    ...more,
  }
}

const ASKS: Record<Kind, { pool: readonly string[]; make: (what: string, rng: Rng) => Made }> = {
  easy: { pool: EASY, make: (pair, rng) => machine(rng, pair as Pair, EASY) },
  see: {
    pool: PAIR_IDS.filter((one) => !EASY.includes(one)),
    make: (pair, rng) => machine(rng, pair as Pair, PAIR_IDS),
  },
  hear: {
    pool: PAIR_IDS,
    make: (what, rng) => {
      const pair = what as Pair
      const made = machine(rng, pair, PAIR_IDS)
      const ask = `What is the opposite of ${wordOf(made.goes!.side)}?`
      const out = over(made.goes!.side)
      return {
        ...made,
        ...dealt(rng, [out, made.goes!.side, ...others(rng, pair, 2)], [out]),
        goes: null,
        asks: [ask],
        text: ask.replace('?', ''),
      }
    },
  },
  match: {
    pool: PAIR_IDS,
    make: (what, rng) => {
      const one = side(rng, what as Pair)
      const two = over(one)
      return {
        goes: null,
        as: 'picture',
        ...dealt(rng, [one, two, ...others(rng, one.pair, 4)], [one, two]),
        asks: [TELLS.match],
        text: TELLS.match,
        right: bothSay({ ...one, side: 0 }),
        hint: TELLS.match,
      }
    },
  },
  day: {
    pool: ['one', 'two', 'three'],
    make: (_, rng) => {
      const pairs = sample(rng, PAIR_IDS, 2)
      const cards = pairs.flatMap((pair): Side[] => [
        { pair, side: 0 },
        { pair, side: 1 },
      ])
      const said = sample(rng, cards, CALLS)
      return {
        goes: null,
        as: 'picture',
        ...dealt(rng, cards, said.map(over)),
        asks: said.map((one, i) => `${i === 0 ? `${TELLS.day} ` : ''}${capital(wordOf(one))}!`),
        text: 'Touch the opposite!',
        right: 'Topsy-turvy! You did it!',
        hint: TELLS.same,
      }
    },
  },
  not: {
    pool: PLAIN,
    make: (what, rng) => {
      const pair = what as Pair
      const said = side(rng, pair)
      const out = over(said)
      const say = `The ${PAIRS[pair].what} is not ${wordOf(said)}.`
      return {
        goes: null,
        as: 'picture',
        ...dealt(rng, [out, said, ...others(rng, pair, 1)], [out]),
        asks: [`${say} Which one is it?`],
        text: say.replace(/\.$/, ''),
        right: `The ${PAIRS[pair].what} is ${wordOf(out)}!`,
        hint: TELLS.not,
      }
    },
  },
  word: { pool: PAIR_IDS, make: (pair, rng) => machine(rng, pair as Pair, PAIR_IDS, { as: 'word' }) },
  two: {
    pool: SIZED,
    make: (what, rng) => {
      const goes: Side = { ...side(rng, what as Pair), size: rng() < 0.5 ? 0 : 1 }
      const out = over(goes)
      const half: Side[] = [
        { ...out, size: goes.size },
        { ...goes, size: out.size },
      ]
      return {
        goes: { side: goes, as: 'picture' },
        as: 'picture',
        ...dealt(rng, [out, ...half], [out]),
        asks: [inSay(goes)],
        text: `The opposite of ${wordsOf(goes)}`,
        right: bothSay(goes),
        hint: TELLS.both,
      }
    },
  },
  line: {
    pool: LINES.map(({ side: { pair } }) => pair),
    make: (what, rng) => {
      const { says, asks, gap, whole, side: out } = LINES.find((one) => one.side.pair === what)!
      return {
        goes: null,
        line: `${says} ${gap} …`,
        as: 'word',
        ...dealt(rng, [out, over(out), ...others(rng, out.pair, 1)], [out]),
        asks: [`${says} ${asks}`],
        text: `${says} ${asks}`,
        right: `${says} ${whole}`,
        hint: TELLS.sentence,
      }
    },
  },
  read: {
    pool: PAIR_IDS,
    make: (pair, rng) => {
      const made = machine(rng, pair as Pair, PAIR_IDS)
      return {
        ...made,
        goes: { side: made.goes!.side, as: 'word' },
        asks: [TELLS.read],
        text: 'Read the word. What is the opposite?',
      }
    },
  },
}

const ORDER: readonly Kind[] = ['easy', 'see', 'hear', 'match', 'day', 'not', 'word', 'two', 'line', 'read']

/** On topsy-turvy day it is explained once, and after that she knows what day it is. */
const told = (made: Made, i: number): Made =>
  i === 0 ? made : { ...made, asks: made.asks.map((ask) => ask.replace(`${TELLS.day} `, '')) }

export function makeTopsyRound(level: number, rng: Rng, weigh: Weigh = evenly): TopsyTask[] {
  const kind = ORDER[Math.min(Math.max(1, level), LEVELS) - 1]
  const { pool, make } = ASKS[kind]
  const chosen = chooseRound(rng, pool, (what) => weigh(keyOf(kind, what)), JOBS, { again: true })
  return chosen.map((what, i) => ({
    ...told(make(what, rng), i),
    kind,
    key: keyOf(kind, what),
    guide: `topsy:${kind === 'easy' ? 'see' : kind}`,
  }))
}

/** Said when the wrong card was touched: what that one is, and what to look for. `turn` is the call, on topsy-turvy day. */
export function whySay(task: TopsyTask, at: number, turn = 0): string {
  const card = task.cards[at]
  if (task.kind !== 'day') return `${thatSay(card)} ${task.hint}`
  return same(card, over(task.cards[task.answers[turn]])) ? task.hint : thatSay(card)
}

/** match: the first of the two has been touched, and it has an opposite among the cards or not. */
export const pickSay = (one: Side): string => `${capital(wordOf(one))}! ${TELLS.first}`

/** Everything that can be said about a job. */
export const saidOf = (task: TopsyTask): string[] => [
  ...task.asks,
  task.right,
  task.hint,
  ...task.cards.flatMap((_, i) => task.asks.map((_, turn) => whySay(task, i, turn))),
  ...(task.kind === 'match' ? task.cards.map(pickSay) : []),
]

/** What she can turn round at the end, by pulling the lever. */
export const PLAYTHINGS: readonly Pair[] = ['sky', 'size', 'mood', 'lamp', 'door', 'tree']
export const turnedSay = (one: Side): string => `${capital(wordOf(one))}!`

/** Every sentence that does not come with a round. */
export const TOPSY_SAYS: readonly string[] = [
  ...Object.values(TELLS),
  ...PAIR_IDS.flatMap((pair) =>
    ([0, 1] as const).flatMap((at) => [
      turnedSay({ pair, side: at }),
      inSay({ pair, side: at }),
      `What is the opposite of ${wordOf({ pair, side: at })}?`,
      `${capital(wordOf({ pair, side: at }))} and ${wordOf({ pair, side: at === 0 ? 1 : 0 })}!`,
      thatSay({ pair, side: at }),
      needSay({ pair, side: at }),
    ]),
  ),
]
