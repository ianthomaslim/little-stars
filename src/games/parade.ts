/**
 * Monster Parade: the times tables of 2, 10, 5, 3 and 4.
 *
 * Every monster has the same number of something: 2 eyes, 4 legs, 10 toes. So
 * a row of them is a times table that can be counted, with legs and a hat.
 * She calls them with a drum and counts in twos as they come, then says how
 * many eyes there are, then does it with the curtain closed and only 4 × 2
 * written on it. A tray of cookies that is turned shows that 3 × 5 is 5 × 3.
 */
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export const MARCHES = 5
export const PARADE_LEVELS = 10

/** What a monster has so many of. */
export const PARTS = ['eyes', 'horns', 'legs', 'spots', 'toes'] as const
export type Part = (typeof PARTS)[number]
export type Each = 2 | 3 | 4 | 5 | 10
const OF: Record<Each, readonly Part[]> = {
  2: ['eyes', 'horns'],
  3: ['eyes', 'horns'],
  4: ['legs', 'eyes'],
  5: ['spots', 'eyes'],
  10: ['toes'],
}
const TABLE: Record<Each, string> = { 2: 'twos', 3: 'threes', 4: 'fours', 5: 'fives', 10: 'tens' }

/** How one of them looks. All numbers: the drawing knows what to make of them. */
export type Look = { body: number; colour: number; mouth: number; hat: number }
export const BODIES = 5
export const COLOURS = 8
export const MOUTHS = 5
export const HATS = 7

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
  choices: number[]
  right: number
}
type Monsters = { looks: Look[]; part: Part; each: Each }

/** They come one by one when she beats the drum, and are counted on the way. */
export type March = Words & Monsters & { kind: 'march'; ask: string }
/** All of them are there. How many eyes? */
export type Row = Words & Monsters & { kind: 'row' }
/** The curtain is closed, and only the sum is on it. */
export type Curtain = Words & Monsters & { kind: 'curtain'; sign: string }
/** So many eyes, and two for each: how many monsters are behind the curtain? */
export type Hidden = Words & Monsters & { kind: 'hidden'; total: number }
/** A tray of cookies, before and after it is turned. */
export type Turn = Words & { kind: 'turn'; rows: number; each: number; told: string }

export type ParadeTask = March | Row | Curtain | Hidden | Turn

export const DRUM = 'Beat the drum!'
export const PARTY = 'The monsters are dancing!'
const TURNED = 'The tray is turned. No cookie was added, and none was taken away.'
export const GENERAL = [DRUM, PARTY, ...Array.from({ length: 50 }, (_, i) => String(i + 1))]

export function wordsOf(task: ParadeTask): string[] {
  const own = [task.say, task.hint, task.done, task.show]
  return task.kind === 'march' ? [...own, task.ask] : task.kind === 'turn' ? [...own, task.told] : own
}

type Maker = (rng: Rng, weigh: Weigh) => ParadeTask[]
const five = <T>(rng: Rng, pool: readonly T[], weigh: Weigh, key: (one: T) => string) =>
  chooseRound(rng, pool, (one) => weigh(key(one)), MARCHES, { again: true })

/** Each of them different from the one before, in colour and in shape. */
function looks(rng: Rng, many: number): Look[] {
  const colours = shuffle(
    rng,
    Array.from({ length: COLOURS }, (_, i) => i),
  )
  const bodies = shuffle(
    rng,
    Array.from({ length: BODIES }, (_, i) => i),
  )
  return Array.from({ length: many }, (_, i) => ({
    body: bodies[i % BODIES],
    colour: colours[i % COLOURS],
    mouth: Math.floor(rng() * MOUTHS),
    hat: Math.floor(rng() * HATS),
  }))
}

/** One monster too many, one too few, and the two numbers added: those are the mistakes there are. */
function near(rng: Rng, many: number, each: number): number[] {
  const right = many * each
  const wrong = shuffle(rng, [right - each, right + each, many + each, right + 1, right + 2 * each]).filter(
    (n) => n > 0 && n !== right,
  )
  // The next one in the table always stands there.
  const one = pick(
    rng,
    [right - each, right + each].filter((n) => n > 0),
  )
  return shuffle(rng, [right, ...new Set([one, ...wrong])].slice(0, 3))
}

const inSteps = (many: number, each: number) => Array.from({ length: many }, (_, i) => `${(i + 1) * each}.`).join(' ')
const countIn = (each: Each) => `Count in ${TABLE[each]}.`

type Fact = { many: number; each: Each }
const factKey = ({ many, each }: Fact) => `times:${many}x${each}`
const facts = (each: Each, least: number, most: number): Fact[] =>
  Array.from({ length: most - least + 1 }, (_, i) => ({ many: least + i, each }))

function march(rng: Rng, { many, each }: Fact): March {
  const part = pick(rng, OF[each])
  const ask = `How many ${part}?`
  return {
    kind: 'march',
    key: `parade:march-${many}x${each}`,
    guide: 'parade:march',
    text: DRUM,
    say: `Every monster has ${each} ${part}. ${DRUM}`,
    ask,
    hint: `${countIn(each)} ${ask}`,
    done: `${many} ${TABLE[each]} make ${many * each}.`,
    show: `${countIn(each)} ${inSteps(many, each)}`,
    looks: looks(rng, many),
    part,
    each,
    right: many * each,
    choices: near(rng, many, each),
  }
}

function row(rng: Rng, { many, each }: Fact): Row {
  const part = pick(rng, OF[each])
  const ask = `How many ${part}?`
  return {
    kind: 'row',
    key: factKey({ many, each }),
    guide: 'parade:row',
    text: ask,
    say: `${many} monsters with ${each} ${part} each. ${ask}`,
    hint: `${countIn(each)} ${ask}`,
    done: `${many} ${TABLE[each]} make ${many * each}.`,
    show: `${countIn(each)} ${inSteps(many, each)}`,
    looks: looks(rng, many),
    part,
    each,
    right: many * each,
    choices: near(rng, many, each),
  }
}

function curtain(rng: Rng, { many, each }: Fact): Curtain {
  const part = pick(rng, OF[each])
  const ask = `How much is ${many} times ${each}?`
  return {
    kind: 'curtain',
    key: factKey({ many, each }),
    guide: 'parade:curtain',
    text: `${many} × ${each} = ?`,
    say: ask,
    hint: `Look at the monsters. ${countIn(each)}`,
    done: `${many} times ${each} is ${many * each}.`,
    show: `Look at the monsters. ${countIn(each)} ${inSteps(many, each)}`,
    sign: `${many} × ${each}`,
    looks: looks(rng, many),
    part,
    each,
    right: many * each,
    choices: near(rng, many, each),
  }
}

function hidden(rng: Rng, { many, each }: Fact): Hidden {
  const part = pick(rng, OF[each])
  const total = many * each
  const ask = 'How many monsters are there?'
  const wrong = shuffle(rng, [many - 1, many + 1, many + 2]).filter((n) => n > 0)
  return {
    kind: 'hidden',
    key: `parade:hidden-${total}/${each}`,
    guide: 'parade:hidden',
    text: `${total} ${part}, and ${each} for each monster`,
    say: `There are ${total} ${part}. Every monster has ${each}. ${ask}`,
    hint: `${countIn(each)} Stop at ${total}. ${ask}`,
    done: `${many} monsters with ${each} ${part} each have ${total}.`,
    show: `${countIn(each)} ${inSteps(many, each)}`,
    total,
    looks: looks(rng, many),
    part,
    each,
    right: many,
    choices: shuffle(rng, [many, ...wrong.slice(0, 2)]),
  }
}

const TRAYS = ['2x3', '2x4', '2x5', '3x4', '3x5', '4x5'] as const
function turn(rng: Rng, id: (typeof TRAYS)[number]): Turn {
  const [rows, each] = rng() < 0.5 ? id.split('x').map(Number) : id.split('x').map(Number).reverse()
  const right = rows * each
  const ask = `${each} rows of ${rows}. How many cookies now?`
  return {
    kind: 'turn',
    key: `parade:turn-${id}`,
    guide: 'parade:turn',
    text: `${each} × ${rows} = ?`,
    told: `${rows} rows of ${each} make ${right}.`,
    say: ask,
    hint: `${TURNED} ${ask}`,
    done: `${rows} times ${each} and ${each} times ${rows} are both ${right}.`,
    show: TURNED,
    rows,
    each,
    right,
    choices: shuffle(rng, [right, ...sample(rng, [...new Set([rows + each, right + rows, right + each])], 2)]),
  }
}

/** They march first, and then stand in a row. */
const marching =
  (each: Each): Maker =>
  (rng, weigh) => {
    const first = chooseRound(rng, facts(each, 2, 5), (one) => weigh(`parade:march-${one.many}x${each}`), 2)
    const then = chooseRound(rng, facts(each, 2, 6), (one) => weigh(factKey(one)), 3)
    return [...first.map((one) => march(rng, one)), ...then.map((one) => row(rng, one))]
  }
const inRows =
  (pool: readonly Fact[]): Maker =>
  (rng, weigh) =>
    five(rng, pool, weigh, factKey).map((one) => row(rng, one))
const behindCurtains =
  (pool: readonly Fact[]): Maker =>
  (rng, weigh) =>
    five(rng, pool, weigh, factKey).map((one) => curtain(rng, one))

const LEVELS: readonly Maker[] = [
  marching(2),
  inRows(facts(2, 3, 10)),
  marching(10),
  behindCurtains([...facts(2, 2, 10), ...facts(10, 2, 5)]),
  (rng, weigh) => [
    ...chooseRound(rng, facts(5, 2, 5), (one) => weigh(`parade:march-${one.many}x5`), 2).map((one) => march(rng, one)),
    ...chooseRound(rng, facts(5, 3, 10), (one) => weigh(factKey(one)), 3).map((one) => row(rng, one)),
  ],
  (rng, weigh) => five(rng, TRAYS, weigh, (id) => `parade:turn-${id}`).map((id) => turn(rng, id)),
  (rng, weigh) => [
    ...chooseRound(rng, facts(3, 2, 5), (one) => weigh(`parade:march-${one.many}x3`), 2).map((one) => march(rng, one)),
    ...chooseRound(rng, facts(3, 3, 10), (one) => weigh(factKey(one)), 3).map((one) => row(rng, one)),
  ],
  (rng, weigh) => [
    ...chooseRound(rng, facts(4, 2, 5), (one) => weigh(`parade:march-${one.many}x4`), 2).map((one) => march(rng, one)),
    ...chooseRound(rng, facts(4, 3, 10), (one) => weigh(factKey(one)), 3).map((one) => row(rng, one)),
  ],
  (rng, weigh) =>
    five(
      rng,
      [...facts(2, 2, 10), ...facts(5, 2, 8), ...facts(10, 2, 5)],
      weigh,
      ({ many, each }) => `parade:hidden-${many * each}/${each}`,
    ).map((one) => hidden(rng, one)),
  behindCurtains([...facts(2, 4, 10), ...facts(3, 2, 10), ...facts(4, 2, 10), ...facts(5, 3, 10), ...facts(10, 3, 5)]),
]

export function makeParadeRound(level: number, rng: Rng, weigh: Weigh = evenly): ParadeTask[] {
  return LEVELS[Math.min(Math.max(level, 1), LEVELS.length) - 1](rng, weigh)
}

/** For the grown-up's list. */
export function paradeLabel(value: string): string | null {
  const [kind, what] = value.split('-')
  if (kind === 'march') {
    const [many, each] = what.split('x')
    return `Counting in ${TABLE[Number(each) as Each]}, to ${Number(many) * Number(each)}`
  }
  if (kind === 'hidden') {
    const [total, each] = what.split('/').map(Number)
    return `How many times ${each} is ${total}`
  }
  if (kind === 'turn') return `${what.replace('x', ' × ')} is as much as ${what.split('x').reverse().join(' × ')}`
  return null
}
