/**
 * Kart Race: animals in go-karts, and first, second, third.
 *
 * She watches a race and says who came where, reads the signs (1st, 2nd,
 * 3rd), finds her way in a long row of karts, and works out what happens to a
 * place when somebody overtakes. The last levels are the riddles of a first
 * maths book: the third from the front is the second from the back, so how
 * many are there?
 */
import { emojiName, type EmojiId } from '../data/emoji'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { randInt, sample, shuffle, type Rng } from '../lib/random'

export const RACES = 5
export const RACE_LEVELS = 10

export const PLACES = [
  ...['first', 'second', 'third', 'fourth', 'fifth'],
  ...['sixth', 'seventh', 'eighth', 'ninth', 'tenth'],
] as const
/** As it stands on a sign, for a place counted from 1. */
export const signOf = (place: number): string => `${place}${['st', 'nd', 'rd'][place - 1] ?? 'th'}`

/** These can be told apart from far away, also when they are small. The first seven are named in pairs. */
export const DRIVERS: EmojiId[] = [
  ...(['dog', 'cat', 'rabbit', 'pig', 'frog', 'fox', 'panda'] as EmojiId[]),
  ...(['lion', 'cow', 'koala', 'monkey', 'bear', 'tiger', 'mouse'] as EmojiId[]),
]
const PAIRED = DRIVERS.slice(0, 7)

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
}

/** The karts stand in the order in which `drivers` has them: the first one is in front. */
type Karts = {
  drivers: EmojiId[]
  /** Who is where while they race, from the start to the finish: places in `drivers`, the one in front first. None: they do not race. */
  laps: number[][]
}

/** She taps a kart. */
export type Tap = Words &
  Karts & {
    kind: 'tap'
    /** Along a road with bends there is room for ten. */
    road: 'straight' | 'bends'
    right: number
    /** The karts that the question is about. */
    about: number[]
    /** What the right one gets. */
    prize: 'trophy' | 'icecream' | null
    /** What is said about each of them when it is not the one. */
    why: string[]
  }

/** Three steps, and she calls them up one after the other. */
export type Podium = Words & Karts & { kind: 'podium'; asks: number[]; came: string[] }

/** One kart has lost its sign. Or it overtakes, and gets another one. */
export type Sign = Words &
  Karts & {
    kind: 'sign'
    at: number
    /** The place it has in the end. The same as `at` when nobody overtakes. */
    to: number
    /** Places, counted from 0. */
    choices: number[]
  }

/** Some of the karts cannot be seen, and she says how many there are. */
export type Hidden = Words &
  Karts & {
    kind: 'hidden'
    cover: 'tunnel' | 'fog'
    at: number
    choices: number[]
    right: number
  }

/** Clues, and the karts are put in a row. The right order is that of `drivers`. */
export type Grid = Words &
  Karts & {
    kind: 'grid'
    shelf: number[]
    clues: Clue[]
    /** For each place, what is said when somebody else is put there. */
    why: string[]
  }
export type Clue = { text: string; who: EmojiId[] }

export type RaceTask = Tap | Podium | Sign | Hidden | Grid

// ------------------------------------------------------------------ what is said

export const GO = 'Ready, steady, go!'
export const COUNT_FRONT = 'Count from the front.'
export const TAP_SIGN = 'Tap this sign.'
export const PARADE = 'Look, all ten are on the road.'
export const LINE_UP = 'Line them up at the start.'
export const IN_TUNNEL = 'The karts in front of it are in the tunnel.'
export const HOW_MANY_TUNNEL = 'How many karts are in the tunnel?'
export const COUNT_PLACES = 'Count the places in front of it.'
export const HOW_MANY = 'How many karts are there?'
export const NOW_WHERE = 'Which place is it now?'
export const LAP = 'And now everybody drives a lap with you!'
export const GENERAL = [GO, PARADE, LAP]

const the = (id: EmojiId) => `the ${emojiName(id)}`
const The = (id: EmojiId) => `The ${emojiName(id)}`
const Capital = (word: string) => word[0].toUpperCase() + word.slice(1)
/** "First, second, third." */
export const countTo = (place: number): string => `${Capital(PLACES.slice(0, place + 1).join(', '))}.`
const came = (id: EmojiId, place: string) => `${The(id)} came ${place}.`
const isAt = (id: EmojiId, place: string) => `${The(id)} is ${place}.`
const signSays = (place: number) => `That sign says ${PLACES[place]}.`
const karts = (n: number) => (n === 1 ? '1 kart' : `${n} karts`)
const behind = (a: EmojiId, b: EmojiId) => `${The(a)} is right behind ${the(b)}.`
const before = (a: EmojiId, b: EmojiId) => `${The(a)} is right in front of ${the(b)}.`
/** Always in the same order, so that there are fewer sentences to record. */
const both = (a: EmojiId, b: EmojiId): string => {
  const [x, y] = DRIVERS.indexOf(a) < DRIVERS.indexOf(b) ? [a, b] : [b, a]
  return `${the(x)} and ${the(y)}`
}

/** Everything that one job can say. */
export function wordsOf(task: RaceTask): string[] {
  const { say, hint, done, show } = task
  const own = [say, hint, done, show]
  if (task.kind === 'tap') return [...own, ...task.why]
  if (task.kind === 'podium')
    return [...own, ...task.asks.map((at) => whoCame(at)), ...task.came, ...task.asks.map(countTo)]
  if (task.kind === 'sign') return [...own, ...task.choices.map(signSays)]
  if (task.kind === 'grid') return [...own, ...task.why, ...task.drivers.map((_, at) => whoIs(at))]
  return own
}
export const whoCame = (at: number): string => `Who came ${PLACES[at]}?`
export const whoIs = (at: number): string => `Who is ${PLACES[at]}?`
export const wrongSign = signSays

// ------------------------------------------------------------------ the race

/**
 * They overtake each other a few times, and arrive in the order 0, 1, 2 …
 * It is made backwards, from the finish to the start. Somebody else is in
 * front at first, or there would be nothing to watch.
 */
export function makeLaps(rng: Rng, count: number, turns = 4): number[][] {
  for (;;) {
    const laps = [Array.from({ length: count }, (_, i) => i)]
    while (laps.length < turns + 1) {
      const order = [...laps[0]]
      const at = randInt(rng, 0, count - 2)
      const more = at + 2 <= count - 2 ? at + 2 : at - 2
      for (const i of count > 3 && more >= 0 ? [at, more] : [at]) [order[i], order[i + 1]] = [order[i + 1], order[i]]
      laps.unshift(order)
    }
    const still = laps.some((order, i) => i > 0 && order.every((one, k) => one === laps[i - 1][k]))
    if (!still && laps[0][0] !== 0) return laps
  }
}

type Maker = (rng: Rng, weigh: Weigh) => RaceTask[]

/** What the round asks, the shaky things more often. */
const five = <T>(rng: Rng, pool: readonly T[], weigh: Weigh, key: (one: T) => string) =>
  chooseRound(rng, pool, (one) => weigh(key(one)), RACES, { again: true })

// ------------------------------------------------------------------ who came where

function whoTask(rng: Rng, count: number, at: number, last = false): Tap {
  const drivers = sample(rng, DRIVERS, count)
  const place = last ? 'last' : PLACES[at]
  const question = `Who came ${place}?`
  return {
    kind: 'tap',
    key: `race:place-${place}`,
    guide: 'race:who',
    text: question,
    say: question,
    hint: `${last ? 'The last one is at the back.' : COUNT_FRONT} ${question}`,
    done: came(drivers[at], place),
    show: `${last ? 'The last one is at the back.' : countTo(at)} ${came(drivers[at], place)}`,
    drivers,
    laps: makeLaps(rng, count),
    road: 'straight',
    right: at,
    about: [],
    prize: last ? 'icecream' : at === 0 ? 'trophy' : null,
    why: drivers.map((id, i) => `${came(id, i === count - 1 && last ? 'last' : PLACES[i])} ${question}`),
  }
}

const three: Maker = (rng, weigh) =>
  five(rng, ['first', 'second', 'last'] as const, weigh, (place) => `race:place-${place}`).map((place) =>
    whoTask(rng, 3, { first: 0, second: 1, last: 2 }[place], place === 'last'),
  )

const upToFifth: Maker = (rng, weigh) =>
  five(rng, [0, 1, 2, 3, 4], weigh, (at) => `race:place-${PLACES[at]}`).map((at) => whoTask(rng, 5, at))

const podium: Maker = (rng, weigh) =>
  five(rng, [0, 1, 2], weigh, (at) => `race:podium-${PLACES[at]}`).map((first) => {
    const drivers = sample(rng, DRIVERS, 4)
    const asks = [
      first,
      ...shuffle(
        rng,
        [0, 1, 2].filter((at) => at !== first),
      ),
    ]
    return {
      kind: 'podium',
      key: `race:podium-${PLACES[first]}`,
      guide: 'race:podium',
      text: whoCame(first),
      say: whoCame(first),
      hint: COUNT_FRONT,
      done: 'Three winners! Hooray!',
      show: COUNT_FRONT,
      drivers,
      laps: makeLaps(rng, 4),
      asks,
      came: drivers.map((id, i) => came(id, PLACES[i])),
    }
  })

// ------------------------------------------------------------------ signs

/** Two others beside the right one, all of them in the race. */
function signsFor(rng: Rng, right: number, count: number, sure: number[] = []): number[] {
  const near = shuffle(
    rng,
    Array.from({ length: count }, (_, i) => i).filter((i) => i !== right && !sure.includes(i)),
  ).sort((a, b) => Math.abs(a - right) - Math.abs(b - right))
  return shuffle(rng, [right, ...sure, ...near].slice(0, 3))
}

const signs: Maker = (rng, weigh) =>
  five(rng, [0, 1, 2, 3, 4], weigh, (at) => `race:sign-${at + 1}`).map((at) => {
    const drivers = sample(rng, DRIVERS, 5)
    const question = `Which sign is for ${the(drivers[at])}?`
    return {
      kind: 'sign',
      key: `race:sign-${at + 1}`,
      guide: 'race:sign',
      text: question,
      say: question,
      hint: `${COUNT_FRONT} ${question}`,
      done: came(drivers[at], PLACES[at]),
      show: `${countTo(at)} ${TAP_SIGN}`,
      drivers,
      laps: makeLaps(rng, 5),
      at,
      to: at,
      choices: signsFor(rng, at, 5),
    }
  })

const MOVES = ['up1', 'up2', 'back1', 'back2'] as const
const passing: Maker = (rng, weigh) =>
  five(rng, MOVES, weigh, (move) => `race:pass-${move}`).map((move) => {
    const count = 6
    const by = Number(move.at(-1))
    const up = move.startsWith('up')
    const at = up ? randInt(rng, by, count - 1) : randInt(rng, 0, count - 1 - by)
    const to = up ? at - by : at + by
    const drivers = sample(rng, DRIVERS, count)
    const what = up ? `It overtakes ${karts(by)}.` : `${Capital(karts(by))} ${by === 1 ? 'overtakes' : 'overtake'} it.`
    return {
      kind: 'sign',
      key: `race:pass-${move}`,
      guide: 'race:pass',
      text: NOW_WHERE,
      say: `${isAt(drivers[at], PLACES[at])} ${what} ${NOW_WHERE}`,
      hint: `${what} ${up ? 'So it is further in front now.' : 'So it is further back now.'} ${NOW_WHERE}`,
      done: `Now it is ${PLACES[to]}.`,
      show: `${what} Now it is ${PLACES[to]}. ${TAP_SIGN}`,
      drivers,
      laps: [],
      at,
      to,
      choices: signsFor(rng, to, count, [at]),
    }
  })

// ------------------------------------------------------------------ in front, behind, between

const NEAR = ['behind', 'front', 'between'] as const
const near: Maker = (rng, weigh) =>
  five(rng, NEAR, weigh, (one) => `race:near-${one}`).map((what) => {
    const drivers = sample(rng, PAIRED, 5)
    const right = what === 'behind' ? randInt(rng, 1, 4) : what === 'front' ? randInt(rng, 0, 3) : randInt(rng, 1, 3)
    const about = what === 'behind' ? [right - 1] : what === 'front' ? [right + 1] : [right - 1, right + 1]
    const [a, b] = about.map((i) => drivers[i])
    const question = {
      behind: `Who is right behind ${the(a)}?`,
      front: `Who is right in front of ${the(a)}?`,
      between: `Who is between ${about.length > 1 ? both(a, b) : ''}?`,
    }[what]
    const means = {
      behind: 'Behind is further away from the flag.',
      front: 'In front is nearer to the flag.',
      between: 'Between is in the middle of the two.',
    }[what]
    const done = {
      behind: behind(drivers[right], a),
      front: before(drivers[right], a),
      between: `${The(drivers[right])} is between ${about.length > 1 ? both(a, b) : ''}.`,
    }[what]
    return {
      kind: 'tap',
      key: `race:near-${what}`,
      guide: `race:${what}`,
      text: question,
      say: question,
      hint: `${means} ${question}`,
      done,
      show: `${means} ${done}`,
      drivers,
      laps: makeLaps(rng, 5, 3),
      road: 'straight',
      right,
      about,
      prize: null,
      why: drivers.map(() => `${means} ${question}`),
    }
  })

// ------------------------------------------------------------------ ten in a row

const ten: Maker = (rng, weigh) =>
  five(rng, [2, 3, 4, 5, 6, 7, 8, 9], weigh, (at) => `race:ten-${at + 1}`).map((right) => {
    const question = `Tap the ${PLACES[right]} kart.`
    return {
      kind: 'tap',
      key: `race:ten-${right + 1}`,
      guide: 'race:ten',
      text: question,
      say: question,
      hint: `The first one is at the flag. ${COUNT_FRONT} ${question}`,
      done: `That is the ${PLACES[right]} kart.`,
      show: `${countTo(right)} ${question}`,
      drivers: sample(rng, DRIVERS, 10),
      laps: [],
      road: 'bends',
      right,
      about: [],
      prize: null,
      why: PLACES.map((place) => `That is the ${place} kart. ${question}`),
    }
  })

// ------------------------------------------------------------------ what cannot be seen

const tunnel: Maker = (rng, weigh) =>
  five(rng, [3, 4, 5, 6, 7, 8], weigh, (at) => `race:tunnel-${at}`).map((at) => {
    const drivers = sample(rng, DRIVERS, at + 1)
    const start = `${isAt(drivers[at], PLACES[at])} ${IN_TUNNEL}`
    return {
      kind: 'hidden',
      key: `race:tunnel-${at}`,
      guide: 'race:tunnel',
      text: HOW_MANY_TUNNEL,
      say: `${start} ${HOW_MANY_TUNNEL}`,
      hint: `${COUNT_PLACES} ${countTo(at)}`,
      done: `There were ${karts(at)} in the tunnel.`,
      show: `${countTo(at - 1)} That is ${karts(at)}.`,
      drivers,
      laps: [],
      cover: 'tunnel',
      at,
      right: at,
      choices: shuffle(rng, [at, at + 1, rng() < 0.5 ? at - 1 : at + 2]),
    }
  })

/** From the front and from the back: the one that is counted twice is the trap. */
const fog: Maker = (rng, weigh) =>
  five(rng, [4, 5, 6, 7], weigh, (all) => `race:fog-${all}`).map((all) => {
    const at = randInt(rng, 1, all - 2)
    const back = all - 1 - at
    const drivers = sample(rng, DRIVERS, all)
    const who = the(drivers[at])
    return {
      kind: 'hidden',
      key: `race:fog-${all}`,
      guide: 'race:fog',
      text: HOW_MANY,
      say: `Look for ${who}. It is ${PLACES[at]} from the front. It is ${PLACES[back]} from the back. ${HOW_MANY}`,
      hint: `Do not count ${who} twice. ${HOW_MANY}`,
      done: `There are ${karts(all)}.`,
      show: `${Capital(karts(at))} in front. ${Capital(karts(back))} behind. And ${who}. There are ${karts(all)}.`,
      drivers,
      laps: [],
      cover: 'fog',
      at,
      right: all,
      choices: shuffle(rng, [all, all + 1, rng() < 0.5 ? all - 1 : all + 2]),
    }
  })

// ------------------------------------------------------------------ clues

/** Each makes one order only. `at` are places in the order that is looked for. */
type Hint =
  { kind: 'is'; at: number } | { kind: 'last'; at: number } | { kind: 'behind' | 'before'; a: number; b: number }
const RIDDLES: Record<string, { count: number; clues: Hint[] }> = {
  a: {
    count: 3,
    clues: [
      { kind: 'is', at: 0 },
      { kind: 'behind', a: 1, b: 0 },
    ],
  },
  b: {
    count: 3,
    clues: [
      { kind: 'last', at: 2 },
      { kind: 'before', a: 1, b: 2 },
    ],
  },
  c: {
    count: 4,
    clues: [
      { kind: 'is', at: 0 },
      { kind: 'last', at: 3 },
      { kind: 'behind', a: 1, b: 0 },
    ],
  },
  d: {
    count: 4,
    clues: [
      { kind: 'is', at: 1 },
      { kind: 'before', a: 0, b: 1 },
      { kind: 'last', at: 3 },
    ],
  },
  e: {
    count: 4,
    clues: [
      { kind: 'is', at: 2 },
      { kind: 'behind', a: 3, b: 2 },
      { kind: 'is', at: 0 },
    ],
  },
}
export const RIDDLE_IDS = Object.keys(RIDDLES)

function clueOf(clue: Hint, drivers: EmojiId[]): Clue {
  if (clue.kind === 'is') return { text: isAt(drivers[clue.at], PLACES[clue.at]), who: [drivers[clue.at]] }
  if (clue.kind === 'last') return { text: isAt(drivers[clue.at], 'last'), who: [drivers[clue.at]] }
  const [a, b] = [drivers[clue.a], drivers[clue.b]]
  return { text: clue.kind === 'behind' ? behind(a, b) : before(a, b), who: [a, b] }
}
const isAbout = (clue: Hint, at: number) => ('at' in clue ? clue.at === at : clue.a === at)

/** Is this order the one that the clues tell? For the tests. */
export function fits(id: string, order: readonly number[]): boolean {
  return RIDDLES[id].clues.every((clue) => {
    const at = (one: number) => order.indexOf(one)
    if (clue.kind === 'is') return at(clue.at) === clue.at
    if (clue.kind === 'last') return at(clue.at) === order.length - 1
    return clue.kind === 'behind' ? at(clue.a) === at(clue.b) + 1 : at(clue.a) === at(clue.b) - 1
  })
}

const grid: Maker = (rng, weigh) =>
  five(rng, RIDDLE_IDS, weigh, (id) => `race:grid-${id}`).map((id) => {
    const { count, clues } = RIDDLES[id]
    const drivers = sample(rng, PAIRED, count)
    const told = clues.map((clue) => clueOf(clue, drivers))
    /** What tells who stands there. Nothing does for the one that is left over. */
    const why = drivers.map((_, at) => {
      const found = clues.findIndex((clue) => isAbout(clue, at))
      return found < 0 ? told.map(({ text }) => text).join(' ') : told[found].text
    })
    const all = told.map(({ text }) => text).join(' ')
    let shelf: number[]
    do
      shelf = shuffle(
        rng,
        drivers.map((_, i) => i),
      )
    while (shelf.every((one, i) => one === i))
    return {
      kind: 'grid',
      key: `race:grid-${id}`,
      guide: 'race:grid',
      text: LINE_UP,
      say: `${LINE_UP} ${all}`,
      hint: all,
      done: 'They are all in the right place. Off they go!',
      show: all,
      drivers,
      laps: [],
      shelf,
      clues: told,
      why,
    }
  })

// ------------------------------------------------------------------ a round

const LEVELS: readonly Maker[] = [three, podium, upToFifth, signs, near, ten, passing, tunnel, grid, fog]

export function makeRaceRound(level: number, rng: Rng, weigh: Weigh = evenly): RaceTask[] {
  const make = LEVELS[Math.min(Math.max(level, 1), LEVELS.length) - 1]
  return make(rng, weigh)
}

/** Who drives the last lap with her: some of those she has seen, each of them once. */
export function lapCast(round: readonly RaceTask[], rng: Rng, count = 4): EmojiId[] {
  return sample(rng, [...new Set(round.flatMap(({ drivers }) => drivers))], count)
}

/** For the grown-up's list. */
export function raceLabel(value: string): string | null {
  const [kind, what] = value.split('-')
  const n = Number(what)
  switch (kind) {
    case 'place':
      return `Who came ${what}`
    case 'podium':
      return `The winners' steps, beginning with the ${what}`
    case 'sign':
      return `The sign ${signOf(n)}`
    case 'near':
      return { behind: 'Right behind', front: 'Right in front of', between: 'Between two others' }[what] ?? null
    case 'ten':
      return `The ${PLACES[n - 1]} of ten`
    case 'pass':
      return what.startsWith('up')
        ? `A new place after overtaking ${karts(Number(what[2]))}`
        : `A new place after ${karts(Number(what[4]))} went past`
    case 'tunnel':
      return `How many are in front of the ${PLACES[n]}`
    case 'grid':
      return `A row by clues (${'abcde'.indexOf(what) < 2 ? 3 : 4} karts)`
    case 'fog':
      return `How many in all, from the front and from the back (${n})`
    default:
      return null
  }
}
