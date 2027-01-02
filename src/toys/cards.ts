/**
 * Greeting Cards: what a card is, for whom and what for, and how it is kept. All of it without a screen.
 * A card is measured in hundredths of its width; it is as high as a quarter of a sheet of paper.
 */
import type { EmojiId } from '../data/emoji'
import type { Paint } from './dressup'
import { isTongue, type Tongue } from './tongues'

export const WIDE = 100
export const HIGH = 141
/** Where her name goes, in units of its own: three times as wide as it is high. */
export const LINE = { width: 120, height: 40 }

export const KINDS = ['birthday', 'thanks', 'love', 'well', 'sorry', 'hello', 'imlek', 'lebaran', 'christmas'] as const
export type Kind = (typeof KINDS)[number]

/** For whom, in the order they are asked about. */
export const PEOPLE = ['mama', 'papa', 'grandma', 'grandpa', 'sister', 'brother', 'baby', 'teacher', 'friend'] as const
export type Person = (typeof PEOPLE)[number]
export const FACES: Record<Person, EmojiId> = {
  mama: 'woman',
  papa: 'man',
  grandma: 'grandma',
  grandpa: 'grandpa',
  sister: 'girl',
  brother: 'boy',
  baby: 'baby',
  teacher: 'teacher',
  friend: 'smile',
}

export const PAPERS = {
  sky: { colour: 'blue', pattern: 'dots' },
  candy: { colour: 'pink', pattern: 'hearts' },
  sun: { colour: 'yellow', pattern: 'stars' },
  leaf: { colour: 'green', pattern: 'checks' },
  plum: { colour: 'purple', pattern: 'flowers' },
  berry: { colour: 'red', pattern: 'stars' },
  orange: { colour: 'orange', pattern: 'stripes' },
  batik: { colour: 'brown', pattern: 'batik' },
  rainbow: { colour: 'white', pattern: 'rainbow' },
  snow: { colour: 'blue', pattern: 'stars' },
  grass: { colour: 'green', pattern: 'flowers' },
  cloud: { colour: 'white', pattern: 'hearts' },
} as const satisfies Record<string, Paint>
export type PaperId = keyof typeof PAPERS
export const PAPER_IDS = Object.keys(PAPERS) as PaperId[]

/** What a card begins with: its paper, and the picture in the middle. */
export const BEGINS: Record<Kind, { paper: PaperId; picture: EmojiId }> = {
  birthday: { paper: 'sky', picture: 'cake' },
  thanks: { paper: 'grass', picture: 'tulip' },
  love: { paper: 'candy', picture: 'heart' },
  well: { paper: 'sun', picture: 'teddy' },
  sorry: { paper: 'plum', picture: 'bear' },
  hello: { paper: 'rainbow', picture: 'sun' },
  imlek: { paper: 'berry', picture: 'lantern' },
  lebaran: { paper: 'batik', picture: 'moon' },
  christmas: { paper: 'leaf', picture: 'pinetree' },
}

/** Twelve pictures to stick on, those that go with the day first. */
export const PICTURES: Record<Kind, readonly EmojiId[]> = {
  birthday: [
    'cake',
    'balloon',
    'gift',
    'cupcake',
    'party',
    'candle',
    'icecream',
    'crown',
    'heart',
    'star',
    'blossom',
    'teddy',
  ],
  thanks: [
    'tulip',
    'blossom',
    'sunflower',
    'rose',
    'heart',
    'star',
    'butterfly',
    'bee',
    'ladybug',
    'cupcake',
    'sun',
    'rainbow',
  ],
  love: [
    'heart',
    'rose',
    'teddy',
    'blossom',
    'star',
    'sun',
    'butterfly',
    'cat',
    'dog',
    'rabbit',
    'chocolate',
    'rainbow',
  ],
  well: ['teddy', 'soup', 'orange', 'heart', 'tulip', 'sun', 'honey', 'books', 'rainbow', 'balloon', 'chick', 'star'],
  sorry: [
    'bear',
    'heart',
    'tulip',
    'cookie',
    'rainbow',
    'sun',
    'raincloud',
    'butterfly',
    'mouse',
    'blossom',
    'star',
    'chocolate',
  ],
  hello: ['sun', 'house', 'tree', 'bicycle', 'airplane', 'heart', 'rainbow', 'cat', 'dog', 'star', 'flag', 'sunflower'],
  imlek: [
    'lantern',
    'dragon',
    'orange',
    'blossom',
    'goat',
    'noodles',
    'coin',
    'drum',
    'heart',
    'star',
    'rabbit',
    'tiger',
  ],
  lebaran: [
    'moon',
    'star',
    'lantern',
    'cookie',
    'drum',
    'house',
    'rice',
    'palm',
    'heart',
    'blossom',
    'gift',
    'sparkles',
  ],
  christmas: [
    'pinetree',
    'gift',
    'snowman',
    'bell',
    'star',
    'candle',
    'deer',
    'snowflake',
    'candy',
    'sled',
    'heart',
    'cookie',
  ],
}

export const CRAYONS = {
  red: '#e8413f',
  orange: '#ff9530',
  yellow: '#ffcb2e',
  green: '#2fab55',
  blue: '#2f86e8',
  purple: '#9257d6',
  pink: '#ff7db4',
  brown: '#9a6238',
  black: '#2c2a45',
  white: '#ffffff',
} as const
export type Crayon = keyof typeof CRAYONS
export const CRAYON_IDS = Object.keys(CRAYONS) as Crayon[]
export const THICK = { thin: 1.5, thick: 4.5 } as const

/** A line of a crayon, x and y in turn, or a picture that is stuck on: its middle, and how big it is. */
export type Line = { k: 'line'; c: Crayon; w: number; p: readonly number[] }
export type Stuck = { k: 'pic'; is: EmojiId; x: number; y: number; s: number }
export type Thing = Line | Stuck

/** So many wishes fit into a card. */
export const MOST_WISHES = 2
export const WISHES = 4
export const MOST_CARDS = 8
export const MOST_THINGS = 160
/** Numbers in all the lines of a card: the eight of them have to fit into the storage. */
export const MOST_POINTS = 10_000
/** And in her name. */
export const MOST_IN_NAME = 1200
/** How big a picture can be. A tap makes it the next one. */
export const SIZES = [18, 30, 46] as const

export type Card = {
  kind: Kind
  who: Person
  tongue: Tongue
  paper: PaperId
  things: readonly Thing[]
  /** Which of the four wishes of its kind are in it, in the order she chose them. */
  wishes: readonly number[]
  /** Her name, as she wrote it. */
  name: readonly (readonly number[])[]
}

export const newCard = (kind: Kind, who: Person, tongue: Tongue): Card => ({
  kind,
  who,
  tongue,
  paper: BEGINS[kind].paper,
  things: [{ k: 'pic', is: BEGINS[kind].picture, x: 50, y: 84, s: SIZES[2] }],
  wishes: [0],
  name: [],
})

// ------------------------------------------------------------ what she does with it

const tenth = (n: number) => Math.round(n * 10) / 10
const between = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n))

/** A line without the points that are not needed: those that lie almost between their neighbours. */
export function simpler(p: readonly number[], off = 0.28): number[] {
  const n = p.length / 2
  if (n < 3) return p.map(tenth)
  const keep = new Uint8Array(n)
  keep[0] = keep[n - 1] = 1
  const open: [number, number][] = [[0, n - 1]]
  while (open.length > 0) {
    const [from, to] = open.pop()!
    const [ax, ay, bx, by] = [p[2 * from], p[2 * from + 1], p[2 * to], p[2 * to + 1]]
    const [dx, dy] = [bx - ax, by - ay]
    const long = Math.hypot(dx, dy)
    let [worst, at] = [off, -1]
    for (let i = from + 1; i < to; i++) {
      const [x, y] = [p[2 * i] - ax, p[2 * i + 1] - ay]
      const t = long > 0 ? between((x * dx + y * dy) / long ** 2, 0, 1) : 0
      const far = Math.hypot(x - t * dx, y - t * dy)
      if (far > worst) [worst, at] = [far, i]
    }
    if (at < 0) continue
    keep[at] = 1
    open.push([from, at], [at, to])
  }
  return p.filter((_, i) => keep[i >> 1]).map(tenth)
}

/** A line as a path, round through the middles of its parts. */
export function pathOf(p: readonly number[]): string {
  const at = (i: number) => `${tenth(p[i])} ${tenth(p[i + 1])}`
  // A tap is a dot.
  if (p.length < 4) return `M${at(0)}h0.01`
  let path = `M${at(0)}`
  for (let i = 2; i + 2 < p.length; i += 2)
    path += `Q${at(i)} ${tenth((p[i] + p[i + 2]) / 2)} ${tenth((p[i + 1] + p[i + 3]) / 2)}`
  return `${path}L${at(p.length - 2)}`
}

const pointsIn = (things: readonly Thing[]) =>
  things.reduce((sum, one) => sum + (one.k === 'line' ? one.p.length : 1), 0)
/** One more, or the card as it was if there is no more room on it. */
export const added = (card: Card, thing: Thing): Card | null =>
  card.things.length >= MOST_THINGS || pointsIn(card.things) + (thing.k === 'line' ? thing.p.length : 1) > MOST_POINTS
    ? null
    : { ...card, things: [...card.things, thing] }

/** Where the next picture goes: not on top of the one before it. */
export function roomAt(things: readonly Thing[]): { x: number; y: number } {
  const taken = things.filter((one): one is Stuck => one.k === 'pic')
  const places = [
    [24, 52],
    [76, 52],
    [24, 112],
    [76, 112],
    [50, 50],
    [50, 116],
    [20, 82],
    [80, 82],
    [37, 68],
    [63, 98],
  ]
  const far = ([x, y]: number[]) => Math.min(...taken.map((one) => Math.hypot(one.x - x, one.y - y) - one.s / 2), 99)
  const best = places.toSorted((a, b) => Math.min(far(b), 12) - Math.min(far(a), 12))[0]
  return { x: best[0], y: best[1] }
}

/** The picture under a finger: the one on top. */
export const pictureAt = (things: readonly Thing[], x: number, y: number): number =>
  things.findLastIndex((one) => one.k === 'pic' && Math.hypot(one.x - x, one.y - y) < Math.max(10, one.s * 0.52))

/** It lies on top when it has been moved; pulled off the card, it is gone. */
export function movedTo(things: readonly Thing[], n: number, x: number, y: number): Thing[] {
  const one = things[n]
  const rest = things.filter((_, i) => i !== n)
  if (one.k !== 'pic') return [...things]
  if (x < -6 || x > WIDE + 6 || y < -6 || y > HIGH + 6) return rest
  return [...rest, { ...one, x: tenth(between(x, 4, WIDE - 4)), y: tenth(between(y, 4, HIGH - 4)) }]
}

/** The next size: the biggest is followed by the smallest. */
export const resized = (things: readonly Thing[], n: number): Thing[] =>
  things.map((one, i) =>
    i === n && one.k === 'pic'
      ? { ...one, s: SIZES[(SIZES.findIndex((size) => size >= one.s) + 1) % SIZES.length] }
      : one,
  )

/** Chosen, or taken out again. A third one takes the place of the second. */
export const withWish = (wishes: readonly number[], n: number): number[] =>
  wishes.includes(n) ? wishes.filter((one) => one !== n) : [...wishes.slice(0, MOST_WISHES - 1), n]

/** One more stroke of her name, or the card as it was when the line is full of them. */
export const signed = (card: Card, p: readonly number[]): Card | null =>
  card.name.flat().length + p.length > MOST_IN_NAME ? null : { ...card, name: [...card.name, p] }

// ------------------------------------------------------------ what was kept

/** Two signs for each number: a card full of scribbles has to fit into the storage with seven others. */
const SIGNS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const packed = (p: readonly number[]): string =>
  p
    .map((n) => {
      const whole = between(Math.round(n * 10) + 100, 0, SIGNS.length ** 2 - 1)
      return SIGNS[Math.floor(whole / SIGNS.length)] + SIGNS[whole % SIGNS.length]
    })
    .join('')
const unpacked = (text: string): number[] =>
  Array.from({ length: Math.floor(text.length / 2) }, (_, i) => {
    const [high, low] = [SIGNS.indexOf(text[2 * i]), SIGNS.indexOf(text[2 * i + 1])]
    return high < 0 || low < 0 ? NaN : (high * SIGNS.length + low - 100) / 10
  })
/** As a card is kept. */
export const keptOf = (card: Card) => ({
  ...card,
  things: card.things.map((one) => (one.k === 'line' ? { ...one, p: packed(one.p) } : one)),
  name: card.name.map(packed),
})

const isOne = <T extends string>(list: readonly T[], id: unknown): id is T => (list as readonly unknown[]).includes(id)
const isNumber = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n)
function points(raw: unknown, wide: number, high: number): number[] | null {
  const p = typeof raw === 'string' ? unpacked(raw) : raw
  return Array.isArray(p) && p.length >= 2 && p.length % 2 === 0 && p.every(isNumber)
    ? p.map((n, i) => between(n, -10, (i % 2 ? high : wide) + 10))
    : null
}

const ALL_PICTURES: readonly EmojiId[] = [
  ...new Set([...Object.values(PICTURES).flat(), ...Object.values(BEGINS).map(({ picture }) => picture)]),
]

function thingOf(raw: unknown): Thing | null {
  const one = raw as Partial<Record<string, unknown>> | null
  if (one?.k === 'line') {
    const p = points(one.p, WIDE, HIGH)
    if (!p || !isOne(CRAYON_IDS, one.c)) return null
    return { k: 'line', c: one.c, w: isNumber(one.w) ? between(one.w, 1, 8) : THICK.thin, p }
  }
  if (one?.k !== 'pic' || !isOne(ALL_PICTURES, one.is) || !isNumber(one.x) || !isNumber(one.y) || !isNumber(one.s))
    return null
  return {
    k: 'pic',
    is: one.is,
    x: between(one.x, 0, WIDE),
    y: between(one.y, 0, HIGH),
    s: between(one.s, SIZES[0], SIZES[2]),
  }
}

/** A card as it was kept, or nothing if it makes no sense. */
export function cardOf(raw: unknown): Card | null {
  const one = raw as Partial<Record<keyof Card, unknown>> | null
  if (!one || !isOne(KINDS, one.kind) || !isOne(PEOPLE, one.who)) return null
  const list = (of: unknown): unknown[] => (Array.isArray(of) ? of : [])
  return {
    kind: one.kind,
    who: one.who,
    tongue: isTongue(one.tongue) ? one.tongue : 'en',
    paper: isOne(PAPER_IDS, one.paper) ? one.paper : BEGINS[one.kind].paper,
    things: list(one.things)
      .map(thingOf)
      .filter((thing) => thing !== null)
      .slice(0, MOST_THINGS),
    wishes: [...new Set(list(one.wishes))]
      .filter((n): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) < WISHES)
      .slice(0, MOST_WISHES),
    name: list(one.name)
      .map((p) => points(p, LINE.width, LINE.height))
      .filter((p) => p !== null),
  }
}

/** All the cards on the shelf, and the language that the last one spoke. */
export function keptCards(raw: unknown): { cards: Card[]; tongue: Tongue } {
  const kept = raw as { tongue?: unknown; cards?: unknown } | null
  return {
    cards: (Array.isArray(kept?.cards) ? kept.cards : [])
      .map(cardOf)
      .filter((one) => one !== null)
      .slice(0, MOST_CARDS),
    tongue: isTongue(kept?.tongue) ? kept.tongue : 'en',
  }
}

// ------------------------------------------------------------ the tunes

/** A tune for each kind, as steps of the scale and how many beats each of them lasts. */
type Notes = { beat: number; notes: readonly (readonly [step: number, beats: number])[] }
const tune = (beat: number, text: string): Notes => ({
  beat,
  notes: text.split(' ').map((one) => {
    const [step, beats] = one.split('/')
    return [Number(step), Number(beats ?? 1)] as const
  }),
})
/** The old ones belong to everybody: the one everybody sings at the cake, and the bells on the sleigh. */
const TUNES: Record<Kind, Notes> = {
  birthday: tune(430, '5/.75 5/.25 6 5 8 7/2 5/.75 5/.25 6 5 9 8/2 5/.75 5/.25 12 10 8 7 6/2 11/.75 11/.25 10 8 9 8/2'),
  thanks: tune(330, '1 3 5 3 4 6 5/2 4 2 3 1 2 5 1/2'),
  love: tune(420, '5/2 3 5 4/2 2 4 3/2 5 8 7 6 5/3'),
  well: tune(400, '3 5 5 6 5 3 1/2 2 4 4 5 4 2 3/2 5 1/2'),
  sorry: tune(460, '3/2 2 1 2/2 5/2 3/2 2 3 1/3'),
  hello: tune(300, '5 5 8/2 5 5 8/2 6 7 8 6 5/2 3 1/2'),
  imlek: tune(290, '5 6 8/2 6 5 3/2 5 6 5 3 2/2 3 5 2 1 1/2'),
  lebaran: tune(340, '1 2 3 5/2 6 5 3 4/2 3 2 1 2/2 3 4 3 2 1/3'),
  christmas: tune(270, '3 3 3/2 3 3 3/2 3 5 1/1.5 2/.5 3/4'),
}
export function tuneOf(kind: Kind): { notes: { ms: number; step: number }[]; ms: number } {
  const { beat, notes } = TUNES[kind]
  let ms = 0
  const played = notes.map(([step, beats]) => {
    const note = { ms: Math.round(ms), step }
    ms += beat * beats
    return note
  })
  return { notes: played, ms: Math.round(ms) + 300 }
}
