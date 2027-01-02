/**
 * Twinkle Says: listening, and doing what was said. One thing by its name and colour, then big and small, two things
 * in the right order, where something is, "not", putting things away, three things one after the other, and "if".
 * In the middle is the party game: she only does it when it begins with "Twinkle says".
 */
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export const THINGS = ['ball', 'car', 'cup', 'hat', 'boat', 'kite'] as const
export type Thing = (typeof THINGS)[number]
export const COLOURS = ['red', 'blue', 'yellow', 'green'] as const
export type Colour = (typeof COLOURS)[number]

/** Where something can be in the playroom, and the words for it. */
export const PLACES = {
  ontable: 'on the table',
  undertable: 'under the table',
  onchair: 'on the chair',
  underchair: 'under the chair',
  inbox: 'in the box',
  onshelf: 'on the shelf',
} as const
export type Place = keyof typeof PLACES
export const PLACE_IDS = Object.keys(PLACES) as Place[]
/** The place that is easily mixed up with it. */
const ACROSS: Record<Place, Place> = {
  ontable: 'undertable',
  undertable: 'ontable',
  onchair: 'underchair',
  underchair: 'onchair',
  inbox: 'undertable',
  onshelf: 'ontable',
}

/** What is to be seen outside the window. */
export type Outside = 'sun' | 'rain' | 'night' | 'cat' | 'nothing'
const WEATHER: Record<'sun' | 'rain' | 'night', { when: string; look: string }> = {
  sun: { when: 'it is sunny', look: 'It is sunny.' },
  rain: { when: 'it is raining', look: 'It is raining.' },
  night: { when: 'it is dark', look: 'It is dark.' },
}

export type Kind = 'one' | 'size' | 'two' | 'where' | 'says' | 'not' | 'put' | 'three' | 'before' | 'if'

export type Item = { thing: Thing; colour: Colour; size: 'big' | 'small' | 'middle'; at?: Place }

/** Something Twinkle says. */
export type Call = {
  say: string
  text: string
  /** Which things to touch, one after the other. */
  taps: number[]
  /** put: where it goes. */
  to?: Place
  /** False: Twinkle did not say "Twinkle says", and nothing is to be done. */
  go: boolean
}

export type SaysTask = {
  kind: Kind
  key: string
  guide: string
  items: Item[]
  outside: Outside
  /** One, except in the party game. */
  calls: Call[]
  /** What comes before it is said again, when it was not that. */
  hint: string
  right: string
}

export const LEVELS = 10
const JOBS = 5
/** So many calls in one go of the party game. */
export const CALLS = 3

export const TELLS = {
  again: 'Listen once more.',
  listen: 'Listen for the colour, and for what it is.',
  size: 'Is it the big one or the small one?',
  first: 'One after the other. What comes first?',
  where: 'Listen for where it is.',
  not: 'Listen for the little word not.',
  order: 'What has to come first?',
  window: 'Look out of the window.',
  waited: 'Good waiting! I did not say: Twinkle says.',
  trick: 'Oh! I did not say: Twinkle says. Then you wait.',
  rule: 'Do it only when I say: Twinkle says.',
  yes: 'Yes!',
  boss: 'Now you are the boss! What shall I do?',
} as const

const RIGHTS = [
  'You listened so well!',
  'That is just what I said!',
  'What good ears you have!',
  'Yes! You heard every word.',
  'Just right!',
] as const

/** What Twinkle does when she is the boss. */
export const BOSS = ['jump', 'spin', 'hide', 'dance'] as const
export type Boss = (typeof BOSS)[number]
export const bossSay = (what: Boss, name: string): string => `${name} says: ${what}!`

const keyOf = (kind: Kind, what: string) => `listen:${kind}-${what}`
const capital = (words: string) => words[0].toUpperCase() + words.slice(1)

/** "the red ball", "the big red ball", "the ball": only what is needed to know which. */
type Naming = 'plain' | 'colour' | 'size' | 'full'
function named({ thing, colour, size }: Item, how: Naming): string {
  if (how === 'plain') return `the ${thing}`
  if (how === 'colour') return `the ${colour} ${thing}`
  return how === 'size' ? `the ${size} ${thing}` : `the ${size} ${colour} ${thing}`
}

const item = (thing: Thing, colour: Colour, size: Item['size'] = 'middle', at?: Place): Item => ({
  thing,
  colour,
  size,
  ...(at ? { at } : {}),
})
const call = (say: string, taps: number[], more: Partial<Call> = {}): Call => ({
  say,
  text: say.replace(/\.$/, ''),
  taps,
  go: true,
  ...more,
})

/** So many things, no two of a kind, each in a colour. */
function different(rng: Rng, many: number): Item[] {
  const colours = shuffle(rng, [...COLOURS, ...COLOURS])
  return sample(rng, THINGS, many).map((thing, i) => item(thing, colours[i]))
}

/** The things, in another order, and where the ones that matter are now. */
function mixed(rng: Rng, items: readonly Item[], matter: readonly number[]): { items: Item[]; at: number[] } {
  const order = shuffle(
    rng,
    items.map((_, i) => i),
  )
  return { items: order.map((i) => items[i]), at: matter.map((i) => order.indexOf(i)) }
}

/** One of them, and some that are the same in one way only. */
function nearly(rng: Rng, thing: Thing): { items: Item[]; at: number[] } {
  const [colour, other, third] = sample(rng, COLOURS, 3)
  const [b, c, d] = sample(
    rng,
    THINGS.filter((one) => one !== thing),
    3,
  )
  return mixed(
    rng,
    [item(thing, colour), item(thing, other), item(thing, third), item(b, colour), item(c, colour), item(d, other)],
    [0],
  )
}

type Made = { items: Item[]; calls: Call[]; outside?: Outside; hint: string }

/** Everything that a level can ask, by what it is about. */
const ASKS: Record<Kind, { pool: readonly string[]; make: (what: string, rng: Rng) => Made }> = {
  one: {
    pool: THINGS,
    make: (thing, rng) => {
      const { items, at } = nearly(rng, thing as Thing)
      return { items, calls: [call(`Touch ${named(items[at[0]], 'colour')}.`, at)], hint: TELLS.listen }
    },
  },
  size: {
    pool: ['big', 'small'],
    make: (what, rng) => {
      const size = what as 'big' | 'small'
      const not = size === 'big' ? 'small' : 'big'
      const [thing, second] = sample(rng, THINGS, 2)
      const [colour, other] = sample(rng, COLOURS, 2)
      const { items, at } = mixed(
        rng,
        [
          item(thing, colour, size),
          item(thing, colour, not),
          item(thing, other, size),
          item(thing, other, not),
          item(second, colour, size),
          item(second, colour, not),
        ],
        [0],
      )
      return { items, calls: [call(`Touch ${named(items[at[0]], 'full')}.`, at)], hint: TELLS.size }
    },
  },
  two: {
    pool: ['first', 'then'],
    make: (what, rng) => {
      const items = different(rng, 5)
      const at = sample(rng, [0, 1, 2, 3, 4], 2)
      const [a, b] = at.map((i) => named(items[i], 'colour'))
      const say = what === 'first' ? `First touch ${a}, then ${b}.` : `Touch ${a}, and then ${b}.`
      return { items, calls: [call(say, at)], hint: TELLS.first }
    },
  },
  where: {
    pool: PLACE_IDS,
    make: (what, rng) => {
      const place = what as Place
      const [thing, second, third] = sample(rng, THINGS, 3)
      const colours = shuffle(rng, [...COLOURS, ...sample(rng, COLOURS, 1)])
      const free = shuffle(
        rng,
        PLACE_IDS.filter((one) => one !== place && one !== ACROSS[place]),
      )
      // The same thing three times: only the place tells which one.
      const { items, at } = mixed(
        rng,
        [
          item(thing, colours[0], 'middle', place),
          item(thing, colours[1], 'middle', ACROSS[place]),
          item(thing, colours[2], 'middle', free[0]),
          item(second, colours[3], 'middle', free[1]),
          item(third, colours[4], 'middle', free[2]),
        ],
        [0],
      )
      return { items, calls: [call(`Touch the ${thing} ${PLACES[place]}.`, at)], hint: TELLS.where }
    },
  },
  says: {
    pool: ['once', 'twice'],
    make: (what, rng) => {
      const items = different(rng, 5)
      const at = shuffle(rng, [0, 1, 2, 3, 4]).slice(0, CALLS)
      const traps = what === 'once' ? 1 : 2
      // The first one is never a trap.
      const wait = new Set(sample(rng, [1, 2], traps))
      return {
        items,
        calls: at.map((i, n) => {
          const touch = `touch ${named(items[i], 'colour')}.`
          return wait.has(n) ? call(capital(touch), [i], { go: false }) : call(`Twinkle says: ${touch}`, [i])
        }),
        hint: TELLS.again,
      }
    },
  },
  not: {
    pool: ['colour', 'thing', 'neither'],
    make: (what, rng) => {
      const [colour, other, third, fourth] = shuffle(rng, COLOURS)
      const [a, b, c, d] = sample(rng, THINGS, 4)
      if (what === 'colour') {
        const { items, at } = mixed(
          rng,
          [item(a, other), item(a, colour), item(b, third), item(c, colour), item(d, fourth)],
          [0],
        )
        return { items, calls: [call(`Touch the ${a} that is not ${colour}.`, at)], hint: TELLS.not }
      }
      if (what === 'thing') {
        const { items, at } = mixed(
          rng,
          [item(b, colour), item(a, colour), item(a, other), item(c, third), item(d, fourth)],
          [0],
        )
        return { items, calls: [call(`Touch something ${colour}, but not the ${a}.`, at)], hint: TELLS.not }
      }
      const { items, at } = mixed(
        rng,
        [item(a, third), item(a, colour), item(a, other), item(b, colour), item(c, other)],
        [0],
      )
      const say = `Touch the one that is not ${colour} and not ${other}.`
      return { items, calls: [call(say, at)], hint: TELLS.not }
    },
  },
  put: {
    pool: PLACE_IDS,
    make: (what, rng) => {
      const to = what as Place
      const [a, b] = sample(rng, THINGS, 2)
      const [colour, other] = sample(rng, COLOURS, 2)
      const { items, at } = mixed(rng, [item(a, colour), item(a, other), item(b, colour)], [0])
      const say = `Put ${named(items[at[0]], 'colour')} ${PLACES[to]}.`
      return { items, calls: [call(say, at, { to })], hint: TELLS.again }
    },
  },
  three: {
    pool: ['plain', 'colour', 'size'],
    make: (what, rng) => {
      const how = what as Naming
      const items = different(rng, 6)
      const at = sample(rng, [0, 1, 2, 3, 4, 5], 3)
      if (how === 'size') {
        // Each of the three is there in both sizes.
        const pairs = sample(rng, THINGS, 3).flatMap((thing, i) => [
          item(thing, items[i].colour, 'big'),
          item(thing, items[i].colour, 'small'),
        ])
        const wanted = [0, 2, 4].map((i) => i + Math.floor(rng() * 2))
        const made = mixed(rng, pairs, shuffle(rng, wanted))
        return { items: made.items, calls: [threeCall(made.items, made.at, how)], hint: TELLS.first }
      }
      return { items, calls: [threeCall(items, at, how)], hint: TELLS.first }
    },
  },
  before: {
    pool: ['before', 'after', 'but'],
    make: (what, rng) => {
      const items = different(rng, 4)
      const at = sample(rng, [0, 1, 2, 3], 2)
      const [a, b] = at.map((i) => named(items[i], 'plain'))
      const say = {
        before: `Before you touch ${b}, touch ${a}.`,
        after: `Touch ${b} after you touch ${a}.`,
        but: `Touch ${b}, but first touch ${a}.`,
      }[what as 'before' | 'after' | 'but']
      return { items, calls: [call(say, at)], hint: TELLS.order }
    },
  },
  if: {
    pool: ['sun', 'rain', 'night', 'cat', 'nothing'],
    make: (what, rng) => {
      const outside = what as Outside
      const items = different(rng, 4)
      const at = sample(rng, [0, 1, 2, 3], 2)
      const [a, b] = at.map((i) => named(items[i], 'plain'))
      if (outside === 'cat' || outside === 'nothing') {
        const say = `If you see a cat, touch ${a}. If not, touch ${b}.`
        return { items, outside, calls: [call(say, [at[outside === 'cat' ? 0 : 1]])], hint: TELLS.window }
      }
      const other = pick(
        rng,
        (['sun', 'rain', 'night'] as const).filter((one) => one !== outside),
      )
      // What is true comes first or second.
      const first = rng() < 0.5
      const [one, two] = first ? [outside, other] : [other, outside]
      const say = `If ${WEATHER[one].when}, touch ${a}. If ${WEATHER[two].when}, touch ${b}.`
      return { items, outside, calls: [call(say, [at[first ? 0 : 1]])], hint: TELLS.window }
    },
  },
}

function threeCall(items: readonly Item[], at: number[], how: Naming): Call {
  const [a, b, c] = at.map((i) => named(items[i], how))
  return call(`Touch ${a}, then ${b}, and then ${c}.`, at)
}

const ORDER: readonly Kind[] = ['one', 'size', 'two', 'where', 'says', 'not', 'put', 'three', 'before', 'if']

export function makeSaysRound(level: number, rng: Rng, weigh: Weigh = evenly): SaysTask[] {
  const kind = ORDER[Math.min(Math.max(1, level), LEVELS) - 1]
  const { pool, make } = ASKS[kind]
  const chosen = chooseRound(rng, pool, (what) => weigh(keyOf(kind, what)), JOBS, { again: true })
  const rights = shuffle(rng, RIGHTS)
  return chosen.map((what, i) => ({
    outside: 'sun' as const,
    ...make(what, rng),
    kind,
    key: keyOf(kind, what),
    guide: `says:${kind}`,
    right: rights[i],
  }))
}

/** What she touched, said when it is not that one. */
export const thatSay = ({ thing, colour, size }: Item, kind: Kind): string =>
  kind === 'size' || (kind === 'three' && size !== 'middle')
    ? `That is the ${size} ${kind === 'size' ? `${colour} ` : ''}${thing}.`
    : `That is the ${colour} ${thing}.`

/** Said when something is put in the wrong place. */
export const thereSay = (place: Place): string => `That is ${PLACES[place]}.`

/** What is out there, when she did not look. */
export const outsideSay = (outside: Outside): string =>
  outside === 'cat'
    ? 'There is a cat!'
    : outside === 'nothing'
      ? 'There is no cat.'
      : WEATHER[outside as keyof typeof WEATHER].look

/** Why it was not that one: `done` of the things have been touched already. */
export function whySay({ kind, items, calls, outside, hint }: SaysTask, at: number, done = 0): string {
  if (kind === 'says') return thatSay(items[at], kind)
  if (kind === 'if') return `${hint} ${outsideSay(outside)}`
  if (kind === 'where') return `${thereSay(items[at].at!)} ${hint}`
  if (kind === 'before') return hint
  // The right things in the wrong order.
  if (kind === 'two' || kind === 'three')
    return done === 0 && calls[0].taps.includes(at) ? hint : thatSay(items[at], kind)
  return `${thatSay(items[at], kind)} ${hint}`
}

/** Everything that can be said about a job, besides the calls themselves. */
export const answersOf = (task: SaysTask): string[] => [
  task.hint,
  task.right,
  ...task.items.flatMap((_, i) => [whySay(task, i), whySay(task, i, 1)]),
  ...(task.kind === 'put' ? PLACE_IDS.map((place) => `${thereSay(place)} ${task.hint}`) : []),
]

/** Every sentence that does not come with a round. */
export const saysEnglish = (name: string): readonly string[] => [
  ...Object.values(TELLS),
  ...RIGHTS,
  ...BOSS.map((what) => bossSay(what, name)),
  ...COLOURS.flatMap((colour) => THINGS.map((thing) => `That is the ${colour} ${thing}.`)),
]
