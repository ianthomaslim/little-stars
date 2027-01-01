/**
 * Picture Squares: a house with many windows, in the evening. In every row each friend lives only once, and in every
 * column too. Where the light is on nobody is at home yet, and she finds out who is missing there: she looks along the
 * row, up and down the column, at the four windows of one colour, and in the end at two of them together.
 *
 * All the rules and all the words are here. Nothing has to be guessed: there is always a window where only one friend
 * can live.
 */
import { emojiPlural, withArticle } from '../data/emoji'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { sample, shuffle, type Rng } from '../lib/random'

/** They can be told apart by their ears alone, also without their colours. */
export const FRIENDS = ['lion', 'elephant', 'frog', 'pig', 'rabbit', 'monkey', 'giraffe', 'panda'] as const
export type FriendId = (typeof FRIENDS)[number]

/** Each colour is a hat of its own shape. */
export const HATS = ['red', 'blue', 'yellow'] as const
export type HatId = (typeof HATS)[number]

/** Whose heads have room for a hat. */
const HATTED = ['lion', 'elephant', 'pig', 'monkey', 'panda'] as const satisfies readonly FriendId[]

/** Who lives at a window: a friend, a friend with a hat on, or a penguin with a number on its tummy. */
export type Guest = { friend: FriendId | 'penguin'; hat?: HatId; number?: number }

/** What she can look along, and which one it is, counted from the top left. */
export type Way = 'row' | 'column' | 'block'
export type Line = { way: Way; at: number; windows: number[] }

/** The four windows at each corner of the house, when they belong together. */
export const COLOURS = ['yellow', 'blue', 'pink', 'green'] as const

/** One of the rules, and what lights up while it is said. */
export type Rule = { say: string; way: Way }

export type House = {
  /** What it practises, so that it comes back while it is shaky. */
  key: string
  /** The first one with this mark is done together. */
  guide: string
  /** In the bubble. */
  text: string
  /** Told to begin with, at the first house of a round. */
  rules: Rule[]
  /** The question. */
  say: string
  cols: number
  rows: number
  /** Four windows of one colour are a third thing to look at. */
  blocks: boolean
  /** Who can live here. */
  guests: Guest[]
  /** The places in the garden, and who waits at each: one of each kind, or everybody who is missing when all are different. */
  garden: number[]
  /** Who belongs where, by their place in the list of guests. */
  home: number[]
  /** The windows where the light is on to begin with. */
  free: number[]
}

/** Who is at home at each window by now. */
export type Lives = readonly (number | null)[]

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i)

// ------------------------------------------------------------------- looking

const blockOf = (window: number): number => Math.floor(window / 8) * 2 + Math.floor((window % 4) / 2)

type Plan = Pick<House, 'cols' | 'rows' | 'blocks'>

function findLines({ cols, rows, blocks }: Plan, window: number): Line[] {
  const all = range(cols * rows)
  const row = Math.floor(window / cols)
  const col = window % cols
  const lines: Line[] = [{ way: 'row', at: row, windows: all.filter((w) => Math.floor(w / cols) === row) }]
  if (rows > 1) lines.push({ way: 'column', at: col, windows: all.filter((w) => w % cols === col) })
  if (blocks) {
    const block = blockOf(window)
    lines.push({ way: 'block', at: block, windows: all.filter((w) => blockOf(w) === block) })
  }
  return lines
}

/** Worked out once for each kind of house: they are asked for thousands of times while one is made. */
const found = new Map<string, Line[][]>()

/** What a window is part of: its row, its column, and its block where there are some. */
export function linesAt(plan: Plan, window: number): Line[] {
  const mark = `${plan.cols} ${plan.rows} ${plan.blocks}`
  let lines = found.get(mark)
  if (!lines) {
    lines = range(plan.cols * plan.rows).map((w) => findLines(plan, w))
    found.set(mark, lines)
  }
  return lines[window]
}

export const startOf = ({ home, free }: House): Lives => home.map((guest, w) => (free.includes(w) ? null : guest))

/** What two of them have in common, so that they cannot live in the same row. Every penguin has a number, and only that counts. */
export type Shared = 'friend' | 'hat' | 'number'
export function sharedBy(a: Guest, b: Guest): Shared | null {
  if (a.number !== undefined) return a.number === b.number ? 'number' : null
  if (a.friend === b.friend) return 'friend'
  return a.hat !== undefined && a.hat === b.hat ? 'hat' : null
}

/** Somebody like this one who lives in the same row already, or in the same column or block. */
export type Twin = { window: number; line: Line; shared: Shared }
export function twinOf(house: House, lives: Lives, window: number, guest: number, lines = linesAt(house, window)) {
  for (const line of lines)
    for (const other of line.windows) {
      const there = other === window ? null : lives[other]
      const shared = there === null ? null : sharedBy(house.guests[guest], house.guests[there])
      if (shared) return { window: other, line, shared } satisfies Twin
    }
  return null
}

/**
 * Who is still waiting in the garden. With hats on there is only one of each, and of the others one for every floor.
 * At a house with one floor all of them stay, or nothing would be left to find out.
 */
export function waiting({ guests, rows }: House, lives: Lives): number[] {
  return range(guests.length).filter((guest) => {
    const there = lives.filter((one) => one === guest).length
    return rows === 1 || there < (guests[guest].hat ? 1 : rows)
  })
}

/** Who could live at a window, going by these lines. */
export const couldLive = (house: House, lives: Lives, window: number, lines = linesAt(house, window)): number[] =>
  waiting(house, lives).filter((guest) => !twinOf(house, lives, window, guest, lines))

/** The lines of a window where everybody else is at home: each of them tells who is missing. */
export const tellingLines = (house: House, lives: Lives, window: number): Line[] =>
  linesAt(house, window).filter((line) => line.windows.every((w) => w === window || lives[w] !== null))

/**
 * What to look at to find out who lives there: one line if that is enough, or else the row and the column together.
 * Null when it cannot be told yet.
 */
export function lookFor(house: House, lives: Lives, window: number): Line[] | null {
  const [one] = tellingLines(house, lives, window)
  if (one) return [one]
  const [row, column] = linesAt(house, window)
  return column && couldLive(house, lives, window, [row, column]).length === 1 ? [row, column] : null
}

/** The window that is easiest to find out about: along a row, then down a column, then a block, then two at once. */
export type Step = { window: number; look: Line[] }
export function easiest(house: House, lives: Lives): Step | null {
  const open = house.free.filter((window) => lives[window] === null)
  let best: { window: number; line: Line } | null = null
  for (const window of open)
    for (const line of tellingLines(house, lives, window)) {
      if (line.way === 'row') return { window, look: [line] }
      if (!best || (line.way === 'column' && best.line.way === 'block')) best = { window, line }
    }
  if (best) return { window: best.window, look: [best.line] }
  for (const window of open) {
    const look = lookFor(house, lives, window)
    if (look) return { window, look }
  }
  return null
}

/** One window after another, the easiest first, until everybody is at home. Null when something would have to be guessed. */
export function solve(house: House): Step[] | null {
  const lives = [...startOf(house)]
  const steps: Step[] = []
  while (steps.length < house.free.length) {
    const step = easiest(house, lives)
    if (!step) return null
    steps.push(step)
    lives[step.window] = house.home[step.window]
  }
  return steps
}

// ------------------------------------------------------------------- houses

/** What a house practises. */
type Kind = 'row' | 'three' | 'four' | 'column' | 'blocks' | 'numbers' | 'both' | 'cross' | 'six'

type Level = {
  /** What the houses of a round are about. Two things take turns. */
  kinds: Kind[]
  /** How many live in a row of each house, and how many windows are empty to begin with. */
  houses: { size: number; free: number }[]
}

const houses = (size: number, ...free: number[]) => free.map((n) => ({ size, free: n }))

const LEVELS: Level[] = [
  { kinds: ['row'], houses: [...houses(3, 1, 1, 1, 1), ...houses(4, 1, 1)] },
  { kinds: ['three', 'column'], houses: houses(3, 2, 2, 2, 2, 2) },
  { kinds: ['three', 'column'], houses: houses(3, 4, 4, 4, 5, 5) },
  { kinds: ['four', 'column'], houses: houses(4, 4, 4, 4, 4, 4) },
  { kinds: ['four', 'column'], houses: houses(4, 6, 6, 6, 6) },
  { kinds: ['blocks'], houses: houses(4, 5, 5, 6, 6) },
  { kinds: ['numbers'], houses: houses(4, 5, 6, 6, 7) },
  { kinds: ['both'], houses: houses(3, 3, 3, 4, 4, 5) },
  { kinds: ['cross'], houses: houses(4, 6, 7, 7, 8) },
  { kinds: ['six'], houses: houses(6, 4, 5, 6, 6) },
]
export const SQUARE_LEVELS = LEVELS.length
const levelOf = (level: number): Level => LEVELS[Math.max(1, Math.min(LEVELS.length, level)) - 1]

const keyOf = (kind: Kind): string => `squares:${kind}`
const withBlocks = (kind: Kind) => kind === 'blocks' || kind === 'numbers'

/** Whether the windows are left empty in the right way for what the house is about. */
function suits(kind: Kind, house: House, steps: Step[]): boolean {
  const start = startOf(house)
  /** What can be seen at once, before anybody has moved in. */
  const first = house.free.map((window) => tellingLines(house, start, window).map(({ way }) => way))
  const only = (way: Way) => first.filter((ways) => ways.length === 1 && ways[0] === way).length
  const atOnce = first.every((ways) => ways.length > 0)
  const twoAtOnce = steps.filter(({ look }) => look.length > 1).length
  if (kind === 'cross') return twoAtOnce >= 2
  if (twoAtOnce > 0) return false
  const few = house.free.length <= house.cols
  switch (kind) {
    case 'row':
      return true
    case 'column':
      // Looking along the rows is of no use to begin with.
      return first.every((ways) => !ways.includes('row')) && (house.cols === 3 || atOnce === few)
    case 'three':
      return first.some((ways) => ways.includes('row')) && (!few || first.every((ways) => ways.includes('row')))
    case 'four':
      return only('row') > 0 && only('column') > 0 && atOnce === few
    case 'blocks':
    case 'numbers':
      return only('block') >= 2
    case 'both':
      return first.some((ways) => !ways.includes('row'))
    case 'six':
      return atOnce && only('row') > 0 && only('column') > 0
  }
}

/** Everybody in their place, so that nobody is twice in a row, a column or a block. Goes back where it does not work out. */
function fill(cols: number, rows: number, blocks: boolean, rng: Rng): number[] {
  const home: number[] = []
  const next = (window: number): boolean => {
    if (window === cols * rows) return true
    const near = linesAt({ cols, rows, blocks }, window).flatMap((line) => line.windows.filter((w) => w < window))
    for (const guest of shuffle(rng, range(cols))) {
      if (near.some((w) => home[w] === guest)) continue
      home[window] = guest
      if (next(window + 1)) return true
    }
    return false
  }
  next(0)
  return home
}

/** Three friends and three hats, so that every row and every column has each friend and each hat: all nine are different. */
function fillBoth(rng: Rng): number[] {
  const [rows, cols, friends, hats] = [0, 1, 2, 3].map(() => shuffle(rng, range(3)))
  return range(9).map((window) => {
    const row = rows[Math.floor(window / 3)]
    const col = cols[window % 3]
    return friends[(row + col) % 3] * 3 + hats[(row + 2 * col) % 3]
  })
}

/** Two lists with the same things in them give the same mark. */
const marked = (list: Iterable<number | string>): string => [...new Set(list)].sort().join(' ')
const friendsIn = ({ guests }: Pick<House, 'guests'>): string => marked(guests.map(({ friend }) => friend))
/** Who is missing at the first empty window. */
const missing = ({ guests, home, free }: House): string => guests[home[free[0]]].friend

/** So many patterns of empty windows are tried, and everybody moves house after this many. */
const PATTERNS = 6000
const MOVE_AFTER = 30

function guestsFor(kind: Kind, size: number, before: readonly House[], rng: Rng): Guest[] {
  if (kind === 'numbers') return range(size).map((n) => ({ friend: 'penguin', number: n + 1 }))
  const from = kind === 'both' ? HATTED : FRIENDS
  const met = before.map(friendsIn)
  let guests: Guest[] = []
  // Others than in the houses before, as long as there are any.
  for (let i = 0; i < 20 && (i === 0 || met.includes(friendsIn({ guests }))); i++)
    guests = sample(rng, from, size).map((friend) => ({ friend }))
  return kind === 'both' ? guests.flatMap(({ friend }) => HATS.map((hat) => ({ friend, hat }))) : guests
}

function makeHouse(kind: Kind, size: number, free: number, before: readonly House[], rng: Rng): House {
  const rows = kind === 'row' ? 1 : size
  const blocks = withBlocks(kind)
  const last = before[before.length - 1]
  const plan = {
    key: keyOf(kind),
    guide: `squares-${kind}`,
    text: questionFor(kind),
    rules: kind === 'row' || !last ? rulesFor(kind, size) : [],
    say: questionFor(kind),
    cols: size,
    rows,
    blocks,
    guests: guestsFor(kind, size, before, rng),
  }
  let home: number[] = []
  let made: House | null = null
  for (let i = 0; i < PATTERNS; i++) {
    if (i % MOVE_AFTER === 0) home = kind === 'both' ? fillBoth(rng) : fill(size, rows, blocks, rng)
    const house: House = {
      ...plan,
      home,
      garden: range(size),
      free: sample(rng, range(size * rows), free).sort((a, b) => a - b),
    }
    const steps = solve(house)
    if (!steps || !suits(kind, house, steps)) continue
    if (kind === 'both')
      house.garden = shuffle(
        rng,
        house.free.map((window) => home[window]),
      )
    made = house
    // Not the same windows as before. Where there is only one, it is neither the last window nor the last friend again.
    const alike =
      free === 1
        ? last && (last.free[0] === house.free[0] || missing(last) === missing(house))
        : before.some((other) => marked(other.free) === marked(house.free))
    if (!alike) break
  }
  if (!made) throw new Error(`There is no house for ${kind} with ${free} empty windows.`)
  return made
}

/** The street of one round. */
export function makeSquaresRound(level: number, rng: Rng, weigh: Weigh = evenly): House[] {
  const { kinds, houses } = levelOf(level)
  const chosen = chooseRound(rng, kinds, (kind) => weigh(keyOf(kind)), houses.length)
  return houses.reduce<House[]>((street, { size, free }, i) => {
    // With five of nine windows empty, one of the rows always tells at once.
    const open = chosen[i] === 'column' && size === 3 ? Math.min(free, 4) : free
    return [...street, makeHouse(chosen[i], size, open, street, rng)]
  }, [])
}

/** A house gives its star when no more than this went wrong or was shown. */
export const slipsAllowed = (free: number): number => (free <= 2 ? 0 : free <= 5 ? 1 : 2)

// -------------------------------------------------------------------- words

/** Said by somebody who lives there already. */
export const HERE_ALREADY = 'I live here already!'
/** Said by somebody at whose own window another one is put. */
export const MY_WINDOW = 'This is my window!'
export const LOOK_ELSEWHERE = 'Look at another window first.'
export const ASLEEP = 'Shh! Everybody is asleep.'
export const GOOD_NIGHT = 'Good night!'

const COUNTED: Record<number, string> = { 3: 'Three', 4: 'Four', 6: 'Six' }

function rulesFor(kind: Kind, size: number): Rule[] {
  if (kind === 'row') return [{ say: `${COUNTED[size]} friends live here.`, way: 'row' }]
  const everybody =
    kind === 'numbers'
      ? 'In every row, each number lives only once.'
      : kind === 'both'
        ? 'In every row, each friend and each hat comes only once.'
        : 'In every row, each friend lives only once.'
  return [
    { say: everybody, way: 'row' },
    { say: 'In every column, too.', way: 'column' },
    ...(withBlocks(kind) ? [{ say: 'In every colour, too.', way: 'block' } as const] : []),
  ]
}

function questionFor(kind: Kind): string {
  if (kind === 'numbers') return 'Which numbers are missing?'
  return kind === 'both' ? 'Who is missing, and with which hat?' : 'Who is missing?'
}

/** All of it in one go, for when she wants to hear it again. */
export const wholeSay = ({ rules, say }: House): string => [...rules.map((rule) => rule.say), say].join(' ')

/** "the lion", "number 3", "the pig with the blue hat" */
function named({ friend, hat, number }: Guest): string {
  if (number !== undefined) return `number ${number}`
  return hat ? `the ${friend} with the ${hat} hat` : `the ${friend}`
}
const capital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1)

/** "in this row", "in the yellow windows" */
const inLine = ({ way, at }: Pick<Line, 'way' | 'at'>): string =>
  way === 'block' ? `in the ${COLOURS[at]} windows` : `in this ${way}`

const LOOK_ALONG = {
  row: 'Look along this row.',
  column: 'Look up and down this column.',
  both: 'Look along this row, and up and down this column.',
}

/** How to find out who lives there. */
export function lookSay(guest: Guest, look: readonly Pick<Line, 'way' | 'at'>[]): string {
  const [{ way, at }] = look
  const where =
    look.length > 1 ? LOOK_ALONG.both : way === 'block' ? `Look at the ${COLOURS[at]} windows.` : LOOK_ALONG[way]
  const who =
    guest.number !== undefined ? 'Which number is missing?' : guest.hat ? questionFor('both') : questionFor('four')
  return `${where} ${who}`
}
export const mustSay = (guest: Guest): string => `It must be ${named(guest)}.`

/** Somebody has come home: why it was them, or just a greeting. */
export const missingSay = (guest: Guest, look: readonly Pick<Line, 'way' | 'at'>[]): string =>
  look.length > 1 ? `Only ${named(guest)} can live here.` : `${capital(named(guest))} was missing ${inLine(look[0])}.`
export const helloSay = ({ friend, number }: Guest): string =>
  number === undefined ? `Hello, ${friend}!` : `Hello, number ${number}!`

/** Why this one cannot live there. */
export function twinSay(guest: Guest, { shared, line }: Pick<Twin, 'shared'> & { line: Pick<Line, 'way' | 'at'> }) {
  const what =
    shared === 'number' ? `a ${guest.number}` : shared === 'hat' ? `a ${guest.hat} hat` : withArticle(guest.friend)
  return `${HERE_ALREADY} There is ${what} ${inLine(line)}.`
}

/** It could have been, but it was only a guess. */
export function guessSay(could: readonly Guest[]): string {
  const place = ({ friend, number = 0 }: Guest) => number || FRIENDS.findIndex((one) => one === friend)
  const [a, b] = [...could].sort((one, other) => place(one) - place(other))
  const maybe =
    could.length === 2 && !a.hat ? `It could be ${named(a)} or ${named(b)}.` : 'We cannot know yet who lives here.'
  return `${maybe} ${LOOK_ELSEWHERE}`
}

/** She has tapped an empty window, or somebody in the garden. */
export const windowSay = ({ guests }: Pick<House, 'guests'>): string =>
  guests[0].number === undefined ? 'Who lives here?' : 'Which number lives here?'
export const whereSay = (guest: Guest): string => `Where does ${named(guest)} live?`
/** Somebody at a window is tapped. */
export const nameSay = (guest: Guest): string => `${capital(named(guest))}.`

/** The house is full. One of them is wished a good night: all of that kind, where there is one on every floor. */
export function homeSay({ rows, cols }: Pick<House, 'rows' | 'cols'>, guest: Guest): string {
  const all = rows === 1 ? `Now all ${COUNTED[cols].toLowerCase()} are at home.` : 'Everybody is at home.'
  const whom = rows === 1 || guest.hat ? guest.friend : emojiPlural(guest.friend)
  return `${all} Good night, ${whom}!`
}

/** Everybody who can live in the houses of a level, and all there is to look at in them: for the voice. */
export function castOf(level: number): { guests: Guest[]; looks: Pick<Line, 'way' | 'at'>[][] } {
  const { kinds } = levelOf(level)
  const guests: Guest[] = kinds.includes('numbers')
    ? range(4).map((n) => ({ friend: 'penguin', number: n + 1 }))
    : kinds.includes('both')
      ? HATTED.flatMap((friend) => HATS.map((hat) => ({ friend, hat })))
      : FRIENDS.map((friend) => ({ friend }))
  const line = (way: Way, at = 0) => [{ way, at }]
  const looks: Pick<Line, 'way' | 'at'>[][] = [line('row')]
  if (!kinds.includes('row')) looks.push(line('column'))
  if (kinds.some(withBlocks)) looks.push(...COLOURS.map((_, at) => line('block', at)))
  // Not asked for before the ninth level, but a window that she chooses herself may need it.
  if (level > 2) looks.push([...line('row'), ...line('column')])
  return { guests, looks }
}
