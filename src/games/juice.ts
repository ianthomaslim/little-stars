/**
 * Juice Bar: full and half full, more and less, and how much a jug holds.
 *
 * A glass is not a number, and that is what makes it hard: the juice in a tall
 * thin glass goes up high, and is no more than it was in the wide one. She
 * looks, pours, measures with cups, and in the end works it out without
 * pouring anything.
 */
import { emojiName, type EmojiId } from '../data/emoji'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, randInt, sample, shuffle, type Rng } from '../lib/random'

export const DRINKS = 5
export const JUICE_LEVELS = 10

export type Juice = 'mango' | 'strawberry' | 'blueberry' | 'kiwi' | 'orange' | 'grape'
export const JUICES: readonly Juice[] = ['mango', 'strawberry', 'blueberry', 'kiwi', 'orange', 'grape']
/** Guests of the bar. The first six come in pairs. */
export const GUESTS: readonly EmojiId[] = ['cat', 'dog', 'pig', 'frog', 'bear', 'rabbit', 'panda', 'fox', 'koala']
const PAIRS: readonly [EmojiId, EmojiId][] = [
  ['cat', 'dog'],
  ['pig', 'frog'],
  ['bear', 'rabbit'],
]

type Words = {
  /** What it practises. */
  key: string
  /** The first one with this mark is done together. */
  guide: string
  /** Short, for the bubble. */
  text: string
  say: string
  hint: string
  done: string
  show: string
  guests: EmojiId[]
}

/** She taps a glass. */
export type Pick = Words & {
  kind: 'pick'
  juice: Juice
  /** How full each of them is, from 0 to 1. */
  glasses: number[]
  right: number
  why: string[]
}

/** She pours, and stops in time. */
export type Pour = Words & {
  kind: 'pour'
  juice: Juice
  target: number
  /** What shows her where to stop: a line, another glass beside it, or nothing. */
  by: 'line' | 'glass' | 'eye'
}

/** From the least to the most, or the other way round. */
export type Order = Words & {
  kind: 'order'
  juice: Juice
  glasses: number[]
  /** Places in `glasses`, in the order in which she taps them. */
  asks: number[]
  /** What is said when another one has less (or more). */
  why: string
}

export const COLOURS = ['red', 'blue', 'yellow'] as const
export type Colour = (typeof COLOURS)[number]
export type JugLook = 'round' | 'high' | 'flat'
export type Jug = { look: JugLook; colour: Colour; cups: number }

/** Which jug holds more? They are poured into cups: before the question, or only to show that it is right. */
export type Jugs = Words & {
  kind: 'jugs'
  jugs: Jug[]
  poured: 'before' | 'after'
  /** What is known when nothing is poured: the first holds more than the second, or less. */
  clues: { text: string; jugs: [number, number]; more: boolean }[]
  right: number
  why: string[]
}

/** Poured over into another kind of glass: is it more now? */
export type Same = Words & {
  kind: 'same'
  juice: Juice
  who: [EmojiId, EmojiId]
  fills: [number, number]
  into: 'tall' | 'wide'
  /** 0 and 1: one of the two. 2: the same. */
  right: number
  start: string
  move: string
}

/** She fills a jug, cup by cup, and says how many there were. */
export type Fill = Words & { kind: 'fill'; juice: Juice; cups: number; choices: number[]; ask: string }

/** A jug with marks on it: how many more, how many are left? */
export type Marks = Words & {
  kind: 'marks'
  juice: Juice
  marks: number
  from: number
  to: number
  choices: number[]
  right: number
}

/** A drink from a recipe, and its colour. */
export type Mix = Words & {
  kind: 'mix'
  recipe: [{ juice: Juice; cups: number }, { juice: Juice; cups: number }]
  into: Juice
  colour: string
  choices: number[]
  ask: string
  enough: [string, string]
}

/** One jug fills three glasses. And two jugs? */
export type Many = Words & { kind: 'many'; juice: Juice; per: number; jugs: number; choices: number[]; right: number }

export type JuiceTask = Pick | Pour | Order | Jugs | Same | Fill | Marks | Mix | Many

// ------------------------------------------------------------------ what is said

export const CHEERS = 'Cheers! Juice for everybody!'
export const WATCH = 'Watch. Each jug is poured into cups.'
export const TOO_MUCH = 'Oh, that is too much! Pour it again.'
export const A_LITTLE_MORE = 'A little more.'
export const HOW_MANY_IN = 'How many cups does the jug hold?'
export const COUNT_MARKS = 'Each mark on the jug is one cup. Count the marks.'
export const WHO_NOW = 'Who has more juice now?'
export const GENERAL = [CHEERS, WATCH, A_LITTLE_MORE, TOO_MUCH, ...Array.from({ length: 8 }, (_, i) => String(i + 1))]

const cupsOf = (n: number) => (n === 1 ? '1 cup' : `${n} cups`)
const there = (n: number) => `There ${n === 1 ? 'is' : 'are'} ${cupsOf(n)} in the jug.`
const five = <T>(rng: Rng, pool: readonly T[], weigh: Weigh, key: (one: T) => string) =>
  chooseRound(rng, pool, (one) => weigh(key(one)), DRINKS, { again: true })
/** The right number and two near it. */
function numbersAround(rng: Rng, right: number, trap: number[] = [], least = 1): number[] {
  const near = shuffle(rng, [right - 1, right + 1, right + 2, right - 2]).sort(
    (a, b) => Math.abs(a - right) - Math.abs(b - right),
  )
  const all = [...new Set([right, ...trap, ...near])].filter((n) => n >= least)
  return shuffle(rng, all.slice(0, 3))
}

/** Everything that one job can say. */
export function wordsOf(task: JuiceTask): string[] {
  const own = [task.say, task.hint, task.done, task.show]
  if (task.kind === 'pick' || task.kind === 'jugs') return [...own, ...task.why]
  if (task.kind === 'order') return [...own, task.why]
  if (task.kind === 'same') return [...own, task.start, task.move]
  if (task.kind === 'fill') return [...own, task.ask]
  if (task.kind === 'mix') return [...own, task.ask, ...task.enough]
  return own
}

type Maker = (rng: Rng, weigh: Weigh) => JuiceTask[]
const guestsOf = (rng: Rng, count = 3) => sample(rng, GUESTS, count)

// ------------------------------------------------------------------ more, less, the most, the least

const LOOKS = ['more', 'less', 'most', 'least'] as const
const moreOrLess: Maker = (rng, weigh) =>
  five(rng, LOOKS, weigh, (what) => `juice:look-${what}`).map((what) => {
    const many = what === 'most' || what === 'least'
    const up = what === 'more' || what === 'most'
    const low = 0.16 + rng() * 0.16
    const fills = many ? [low, low + 0.28, low + 0.56] : [low + rng() * 0.2, low + 0.48 + rng() * 0.12]
    const order = shuffle(
      rng,
      fills.map((_, i) => i),
    )
    const question = `Which glass has ${many ? `the ${what}` : what} juice?`
    const right = order.indexOf(up ? fills.length - 1 : 0)
    return {
      kind: 'pick',
      key: `juice:look-${what}`,
      guide: `juice:${up ? 'more' : 'less'}`,
      text: question,
      say: question,
      hint: `Look how high the juice goes. ${question}`,
      done: `That glass has ${many ? `the ${what}` : what} juice.`,
      show: `Look how high the juice goes. ${up ? 'This one goes up the highest.' : 'This one is the lowest.'}`,
      juice: pick(rng, JUICES),
      glasses: order.map((i) => fills[i]),
      right,
      why: order.map(() => `Look how high the juice goes. ${question}`),
      guests: guestsOf(rng),
    }
  })

// ------------------------------------------------------------------ full, half full, empty

const STATES = {
  empty: { fill: 0, ask: 'Tap the empty glass.', is: 'That glass is empty.' },
  little: { fill: 0.14, ask: 'Tap the glass that is almost empty.', is: 'That glass is almost empty.' },
  half: { fill: 0.5, ask: 'Tap the glass that is half full.', is: 'That glass is half full.' },
  almost: { fill: 0.84, ask: 'Tap the glass that is almost full.', is: 'That glass is almost full.' },
  full: { fill: 1, ask: 'Tap the full glass.', is: 'That glass is full.' },
} as const
type State = keyof typeof STATES
const STATE_IDS = Object.keys(STATES) as State[]
const MEANS: Record<State, string> = {
  empty: 'Empty means that nothing is in it.',
  little: 'There is only a little juice left.',
  half: 'Half full goes up to the middle.',
  almost: 'Only a little juice is missing at the top.',
  full: 'Full goes right up to the top.',
}

const states: Maker = (rng, weigh) =>
  five(rng, STATE_IDS, weigh, (id) => `juice:full-${id}`).map((id) => {
    const others = sample(
      rng,
      STATE_IDS.filter((other) => other !== id),
      3,
    )
    const shown = shuffle(rng, [id, ...others])
    const { ask, is } = STATES[id]
    return {
      kind: 'pick',
      key: `juice:full-${id}`,
      guide: 'juice:full',
      text: ask,
      say: ask,
      hint: `${MEANS[id]} ${ask}`,
      done: is,
      show: `${MEANS[id]} ${ask}`,
      juice: pick(rng, JUICES),
      glasses: shown.map((one) => STATES[one].fill),
      right: shown.indexOf(id),
      why: shown.map((one) => `${STATES[one].is} ${ask}`),
      guests: guestsOf(rng),
    }
  })

// ------------------------------------------------------------------ pouring

/** How far off she may be, and the juice is still at the line. */
export const NEAR = 0.075
const POURS = {
  line: { ask: 'Hold the tap, and stop at the line.', done: 'You stopped right at the line.' },
  half: { ask: 'Hold the tap. Fill the glass half full.', done: 'The glass is half full.' },
  full: { ask: 'Hold the tap. Fill the glass to the top.', done: 'The glass is full.' },
  same: { ask: 'Hold the tap. Make both glasses the same.', done: 'Both glasses have the same juice.' },
} as const
const pouring: Maker = (rng, weigh) =>
  five(rng, Object.keys(POURS) as (keyof typeof POURS)[], weigh, (id) => `juice:pour-${id}`).map((id) => {
    const { ask, done } = POURS[id]
    const somewhere = pick(rng, [0.3, 0.4, 0.65, 0.75])
    return {
      kind: 'pour',
      key: `juice:pour-${id}`,
      guide: 'juice:pour',
      text: ask,
      say: ask,
      hint: ask,
      done,
      show: 'Put your finger on the tap and hold it. Let go when it is enough.',
      juice: pick(rng, JUICES),
      target: { line: somewhere, half: 0.5, full: 1, same: somewhere }[id],
      by: id === 'line' ? 'line' : id === 'same' ? 'glass' : 'eye',
      guests: guestsOf(rng, 2),
    }
  })

// ------------------------------------------------------------------ in order

const ORDERS = ['up3', 'down3', 'up4', 'down4', 'up5'] as const
const inOrder: Maker = (rng, weigh) =>
  five(rng, ORDERS, weigh, (id) => `juice:order-${id}`).map((id) => {
    const count = Number(id.at(-1))
    const up = id.startsWith('up')
    const gap = 0.8 / (count - 1)
    const fills = Array.from({ length: count }, (_, i) => 0.13 + gap * i + (rng() - 0.5) * gap * 0.25)
    let order: number[]
    do
      order = shuffle(
        rng,
        fills.map((_, i) => i),
      )
    while (order.every((one, i) => one === i) || order.every((one, i) => one === count - 1 - i))
    const ask = `Begin with the ${up ? 'least' : 'most'} juice. Tap them in order.`
    const asks = fills.map((_, i) => order.indexOf(up ? i : count - 1 - i))
    return {
      kind: 'order',
      key: `juice:order-${id}`,
      guide: `juice:order-${up ? 'up' : 'down'}`,
      text: ask,
      say: ask,
      hint: ask,
      done: up ? 'From the least to the most.' : 'From the most to the least.',
      show: ask,
      juice: pick(rng, JUICES),
      glasses: order.map((i) => fills[i]),
      asks,
      why: up ? 'Another glass has less juice.' : 'Another glass has more juice.',
      guests: guestsOf(rng),
    }
  })

// ------------------------------------------------------------------ which holds more

const LOOK_IDS: readonly JugLook[] = ['round', 'high', 'flat']
const fillsCups = (n: number) => `That jug fills ${cupsOf(n)}.`

const holds: Maker = (rng, weigh) =>
  five(rng, ['more', 'less'] as const, weigh, (what) => `juice:holds-${what}`).map((what) => {
    const few = randInt(rng, 2, 4)
    const lots = few + randInt(rng, 1, 2)
    const first = rng() < 0.5
    const cups = first ? [lots, few] : [few, lots]
    const looks = sample(rng, LOOK_IDS, 2)
    const colours = sample(rng, COLOURS, 2)
    const right = cups.indexOf(what === 'more' ? lots : few)
    const question = `Which jug holds ${what}?`
    return {
      kind: 'jugs',
      key: `juice:holds-${what}`,
      guide: `juice:holds-${what}`,
      text: question,
      say: question,
      hint: `Count the cups. ${question}`,
      done: `That jug holds ${what}. It fills ${cupsOf(cups[right])}.`,
      show: `Count the cups. ${fillsCups(cups[right])}`,
      jugs: cups.map((n, i) => ({ look: looks[i], colour: colours[i], cups: n })),
      poured: 'before',
      clues: [],
      right,
      why: cups.map((n) => `${fillsCups(n)} ${question}`),
      guests: [],
    }
  })

// ------------------------------------------------------------------ is it more now?

/** Of one pair both have the same: it only looks different afterwards. Of the other kind one had more from the start. */
const SAMES = ['tall', 'wide', 'more', 'less'] as const
const isItMore: Maker = (rng, weigh) =>
  five(rng, SAMES, weigh, (id) => `juice:same-${id}`).map((id) => {
    const who = pick(rng, PAIRS)
    const [a, b] = who.map((one) => `the ${emojiName(one)}`)
    const into = id === 'wide' ? 'wide' : id === 'tall' ? 'tall' : id === 'more' ? 'tall' : 'wide'
    // What is poured over looks like more in the tall glass and like less in the wide one: the others are just the other way round.
    const fills: [number, number] = id === 'more' ? [0.66, 0.42] : id === 'less' ? [0.36, 0.62] : [0.52, 0.52]
    const right = id === 'more' ? 0 : id === 'less' ? 1 : 2
    const more = right === 1 ? b : a
    return {
      kind: 'same',
      key: `juice:same-${id}`,
      guide: 'juice:same',
      text: WHO_NOW,
      say: WHO_NOW,
      hint: `Nobody drank any juice. Nobody got any more. ${WHO_NOW}`,
      done:
        right === 2
          ? 'It is still the same. It only looks different.'
          : `${more[0].toUpperCase()}${more.slice(1)} had more before, and still has more.`,
      show:
        right === 2
          ? 'Nobody drank any juice. Nobody got any more. So it is still the same.'
          : `Nobody drank any juice. Nobody got any more. So ${more} still has more.`,
      juice: pick(rng, JUICES),
      who,
      fills,
      into,
      right,
      start:
        right === 2
          ? `The ${a.slice(4)} and ${b} have the same.`
          : `${more[0].toUpperCase()}${more.slice(1)} has more juice than ${right === 1 ? a : b}.`,
      move: `Now ${b}'s juice goes into a ${into === 'tall' ? 'tall, thin glass' : 'wide, flat bowl'}.`,
      guests: [],
    }
  })

// ------------------------------------------------------------------ cup by cup

const cupByCup: Maker = (rng, weigh) =>
  five(rng, [3, 4, 5, 6, 7, 8], weigh, (cups) => `juice:cups-${cups}`).map((cups) => ({
    kind: 'fill',
    key: `juice:cups-${cups}`,
    guide: 'juice:cups',
    text: 'Fill the jug. Count the cups.',
    say: 'Tap the cup to fill the jug. Count the cups.',
    ask: HOW_MANY_IN,
    hint: COUNT_MARKS,
    done: `The jug holds ${cupsOf(cups)}.`,
    show: 'Tap the cup, and count.',
    juice: pick(rng, JUICES),
    cups,
    choices: numbersAround(rng, cups, [], 2),
    guests: guestsOf(rng, 2),
  }))

const MARKS = ['more1', 'more2', 'more3', 'more4', 'left1', 'left2', 'left3', 'left4'] as const
const onTheMarks: Maker = (rng, weigh) =>
  five(rng, MARKS, weigh, (id) => `juice:marks-${id}`).map((id) => {
    const by = Number(id.at(-1))
    const more = id.startsWith('more')
    const from = more ? randInt(rng, 1, 8 - by) : randInt(rng, by + 1, 8)
    const to = more ? from + by : from - by
    const right = more ? by : to
    const ask = more ? 'How many more cups?' : 'How many cups are left?'
    const guests = guestsOf(rng, 2)
    const what = more ? `We need ${cupsOf(to)}.` : `We drink ${cupsOf(by)}.`
    return {
      kind: 'marks',
      key: `juice:marks-${id}`,
      guide: `juice:marks-${more ? 'more' : 'left'}`,
      text: `${what} ${ask}`,
      say: `${there(from)} ${what} ${ask}`,
      hint: more ? `Count on from ${from}. Stop at ${to}. ${ask}` : `Start at ${from}. Go down ${by}. ${ask}`,
      done: more ? `${from} and ${by} make ${to}.` : `${from} take away ${by} is ${to}.`,
      show: more ? `Count on from ${from}. Stop at ${to}.` : `Start at ${from}. Go down ${by}.`,
      juice: pick(rng, JUICES),
      marks: 8,
      from,
      to,
      right,
      choices: numbersAround(rng, right, more && to < 9 ? [to] : []),
      guests,
    }
  })

// ------------------------------------------------------------------ recipes

type Blend = { id: string; juices: [Juice, Juice]; into: Juice; say: string }
const BLENDS: readonly Blend[] = [
  {
    id: 'green',
    juices: ['mango', 'blueberry'],
    into: 'kiwi',
    say: 'Yellow and blue make green!',
  },
  {
    id: 'orange',
    juices: ['strawberry', 'mango'],
    into: 'orange',
    say: 'Red and yellow make orange!',
  },
  {
    id: 'purple',
    juices: ['strawberry', 'blueberry'],
    into: 'grape',
    say: 'Red and blue make purple!',
  },
]
const mixing: Maker = (rng, weigh) =>
  five(rng, BLENDS, weigh, ({ id }) => `juice:mix-${id}`).map(({ id, juices, into, say }) => {
    const cups = [randInt(rng, 1, 4), randInt(rng, 1, 4)]
    const sum = cups[0] + cups[1]
    const order = `${cupsOf(cups[0])} of ${juices[0]}. ${cupsOf(cups[1])} of ${juices[1]}.`
    return {
      kind: 'mix',
      key: `juice:mix-${id}`,
      guide: 'juice:mix',
      text: order,
      say: `Mix a drink. ${order}`,
      hint: order,
      ask: 'How many cups are in the jug?',
      done: `${cups[0]} and ${cups[1]} make ${sum}.`,
      show: order,
      recipe: [
        { juice: juices[0], cups: cups[0] },
        { juice: juices[1], cups: cups[1] },
      ],
      into,
      colour: say,
      choices: numbersAround(rng, sum),
      enough: [`That is enough ${juices[0]}.`, `That is enough ${juices[1]}.`],
      guests: guestsOf(rng, 2),
    }
  })

// ------------------------------------------------------------------ without pouring

const MANY = ['2x2', '2x3', '2x4', '3x2'] as const
const RIDDLES = ['most', 'least'] as const
const jugsThat = (n: number) => (n === 1 ? '1 jug' : `${n} jugs`)

function manyTask(rng: Rng, id: (typeof MANY)[number]): Many {
  const [jugs, per] = id.split('x').map(Number)
  const right = jugs * per
  const ask = `How many glasses do ${jugsThat(jugs)} fill?`
  return {
    kind: 'many',
    key: `juice:many-${id}`,
    guide: 'juice:many',
    text: ask,
    say: `1 jug fills ${per} glasses. ${ask}`,
    hint: `Each jug fills ${per} glasses. ${ask}`,
    done: `${jugs} jugs fill ${right} glasses.`,
    show: `Each jug fills ${per} glasses. ${jugs} jugs fill ${right} glasses.`,
    juice: pick(rng, JUICES),
    per,
    jugs,
    right,
    choices: numbersAround(rng, right, [per === 2 && jugs === 2 ? 3 : per + jugs]),
    guests: [],
  }
}

function riddleTask(rng: Rng, what: (typeof RIDDLES)[number]): Jugs {
  const colours = shuffle(rng, COLOURS)
  const cups = shuffle(rng, [6, 4, 2])
  const at = (n: number) => cups.indexOf(n)
  const name = (i: number) => `the ${colours[i]} jug`
  const clue = (a: number, b: number, more: boolean) => ({
    text: `The ${colours[a]} jug holds ${more ? 'more' : 'less'} than ${name(b)}.`,
    jugs: [a, b] as [number, number],
    more,
  })
  const [big, middle, small] = [at(6), at(4), at(2)]
  const more = rng() < 0.6
  const clues = shuffle(rng, [clue(big, middle, true), more ? clue(middle, small, true) : clue(small, middle, false)])
  const question = `Which jug holds the ${what}?`
  const told = clues.map(({ text }) => text).join(' ')
  const right = what === 'most' ? big : small
  return {
    kind: 'jugs',
    key: `juice:riddle-${what}`,
    guide: 'juice:riddle',
    text: question,
    say: `${told} ${question}`,
    hint: `${told} ${question}`,
    done: `The ${colours[right]} jug holds the ${what}.`,
    show: `${told} So ${name(right)} holds the ${what}.`,
    jugs: cups.map((n, i) => ({ look: 'round', colour: colours[i], cups: n })),
    poured: 'after',
    clues,
    right,
    why: cups.map((n) => (n === 4 ? `One jug holds more, and one holds less. ${question}` : `${told} ${question}`)),
    guests: [],
  }
}

const workItOut: Maker = (rng, weigh) =>
  five(rng, [...MANY, ...RIDDLES], weigh, (id) => `juice:${id.length === 3 ? 'many' : 'riddle'}-${id}`).map((id) =>
    id === 'most' || id === 'least' ? riddleTask(rng, id) : manyTask(rng, id),
  )

// ------------------------------------------------------------------ a round

const LEVELS: readonly Maker[] = [
  ...[moreOrLess, states, pouring, inOrder, holds],
  ...[isItMore, cupByCup, onTheMarks, mixing, workItOut],
]

export function makeJuiceRound(level: number, rng: Rng, weigh: Weigh = evenly): JuiceTask[] {
  const make = LEVELS[Math.min(Math.max(level, 1), LEVELS.length) - 1]
  return make(rng, weigh)
}

/** For the grown-up's list. */
export function juiceLabel(value: string): string | null {
  const [kind, what] = value.split('-')
  switch (kind) {
    case 'look':
      return { more: 'More juice', less: 'Less juice', most: 'The most juice', least: 'The least juice' }[what] ?? null
    case 'full':
      return STATES[what as State]?.is.replace(/^That glass is (.*)\.$/, (_, word: string) => `A glass that is ${word}`)
    case 'pour':
      return (
        {
          line: 'Pouring up to a line',
          half: 'Pouring half a glass',
          full: 'Pouring a full glass',
          same: 'Pouring as much as there is in another glass',
        }[what] ?? null
      )
    case 'order':
      return `${what.at(-1)} glasses in order, from the ${what.startsWith('up') ? 'least' : 'most'}`
    case 'holds':
      return `Which jug holds ${what}, counted in cups`
    case 'same':
      return (
        {
          tall: 'The same juice in a tall, thin glass',
          wide: 'The same juice in a wide, flat bowl',
          more: 'Less juice that looks like more',
          less: 'More juice that looks like less',
        }[what] ?? null
      )
    case 'cups':
      return `Measuring a jug of ${what} cups`
    case 'marks':
      return what.startsWith('more')
        ? `How many more cups (${what.at(-1)})`
        : `How many are left after ${cupsOf(Number(what.at(-1)))}`
    case 'mix':
      return `A recipe, and mixing ${what}`
    case 'many':
      return `${what[0]} jugs of ${what[2]} glasses each`
    case 'riddle':
      return `Which jug holds the ${what}, worked out from two sentences`
    default:
      return null
  }
}
