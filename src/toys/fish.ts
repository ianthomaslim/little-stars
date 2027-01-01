/**
 * The fish of the Fish Tank: what there is to choose from when she makes one, and how each shape is put together.
 * A fish is a handful of choices, so it is drawn afresh wherever it is shown (see FishArt.tsx).
 */
import { pick, type Rng } from '../lib/random'

export const BODIES = ['round', 'slim', 'tall', 'puffer', 'heart', 'shark', 'whale', 'box'] as const
export const TAILS = ['fan', 'fork', 'veil', 'paddle', 'heart'] as const
export const PATTERNS = ['plain', 'stripes', 'spots', 'zigzag', 'scales', 'hearts', 'stars', 'half'] as const
export const EYES = ['round', 'lashes', 'sleepy', 'big'] as const
export const EXTRAS = ['none', 'crown', 'bow', 'partyhat', 'glasses', 'moustache', 'lamp', 'flower'] as const
export const PAINTS = [
  'red',
  'orange',
  'yellow',
  'green',
  'blue',
  'purple',
  'pink',
  'white',
  'black',
  'rainbow',
] as const

export type Body = (typeof BODIES)[number]
export type Tail = (typeof TAILS)[number]
export type Pattern = (typeof PATTERNS)[number]
export type Eyes = (typeof EYES)[number]
export type Extra = (typeof EXTRAS)[number]
export type Paint = (typeof PAINTS)[number]

export type Fish = {
  /** A number of its own, so that it stays the same fish when she changes it. */
  id: number
  name: string
  body: Body
  tail: Tail
  pattern: Pattern
  /** Of the body. */
  colour: Paint
  /** Of the fins, the tail and the pattern. */
  second: Paint
  eyes: Eyes
  extra: Extra
}

/** Names that are fun to say. Each has been recorded. */
export const NAMES = [
  'Bubbles',
  'Noodle',
  'Pickle',
  'Sunny',
  'Splash',
  'Biscuit',
  'Wiggles',
  'Pearl',
  'Mango',
  'Captain',
  'Jelly',
  'Pepper',
  'Dot',
  'Zippy',
  'Mochi',
  'Button',
  'Coral',
  'Peanut',
  'Ziggy',
  'Honey',
  'Turbo',
  'Cookie',
  'Snorkel',
  'Princess',
] as const

/** More would be in each other's way. */
export const MOST_FISH = 12

/** Light, and a deeper tone for the shading. */
export const PAINT: Record<Paint, { light: string; deep: string }> = {
  red: { light: '#ff6b63', deep: '#d93a3f' },
  orange: { light: '#ffa347', deep: '#ea7414' },
  yellow: { light: '#ffd94d', deep: '#eeac0c' },
  green: { light: '#63d17a', deep: '#2b9f52' },
  blue: { light: '#5aa2ff', deep: '#2c6ede' },
  purple: { light: '#a883ff', deep: '#7549db' },
  pink: { light: '#ff90c9', deep: '#e6559d' },
  white: { light: '#fbfcff', deep: '#c9d3ea' },
  black: { light: '#565b7c', deep: '#33364f' },
  rainbow: { light: '#ff90c9', deep: '#a883ff' },
}

type Point = readonly [x: number, y: number]

/** Everything about a shape, in a picture 120 wide and 104 high. All of them look to the right. */
export type Anatomy = {
  body: string
  /** Behind the body: the fins on its back and under it. */
  fins: string
  /** Where the tail grows. */
  joint: Point
  eye: readonly [x: number, y: number, r: number]
  mouth: Point
  /** Where a hat sits, and how the head leans there, in degrees. */
  top: readonly [x: number, y: number, lean: number]
  /** The little fin on its side. */
  side: Point
  /** How big it is beside the others, and how quick. */
  size: number
  quick: number
}

export const ANATOMY: Record<Body, Anatomy> = {
  round: {
    body: 'M22 52C27 26 55 13 80 21 99 28 109 41 109 52 109 64 99 77 80 83 55 91 27 78 22 52z',
    fins: 'M40 30C46 6 76 0 90 20L84 30zM50 80C50 98 72 103 82 86L78 78z',
    joint: [27, 52],
    eye: [87, 42, 9],
    mouth: [105, 58],
    top: [74, 19, 8],
    side: [64, 58],
    size: 1,
    quick: 1,
  },
  slim: {
    body: 'M18 52C36 32 68 28 91 36 106 41 114 48 114 53 114 58 105 65 91 70 68 77 36 72 18 52z',
    fins: 'M42 38C50 16 76 18 88 36zM52 72C52 88 72 90 80 72z',
    joint: [23, 52],
    eye: [94, 46, 7.5],
    mouth: [110, 58],
    top: [80, 32, 9],
    side: [66, 56],
    size: 0.92,
    quick: 1.5,
  },
  tall: {
    body: 'M26 52C42 38 50 13 74 11 92 20 107 39 110 52 107 65 92 84 74 93 50 91 42 66 26 52z',
    fins: 'M66 13C58 -6 38 -10 22 -8 38 0 42 18 48 36zM66 91C58 110 38 114 22 112 38 104 42 86 48 68z',
    joint: [32, 52],
    eye: [90, 43, 8.5],
    mouth: [106, 57],
    top: [78, 12, 22],
    side: [66, 56],
    size: 1.02,
    quick: 0.8,
  },
  puffer: {
    body: 'M66 18a34 34 0 1 1 0 68a34 34 0 1 1 0 -68z',
    fins: 'M50 24C52 8 72 6 80 22zM50 80C52 96 72 98 80 82z',
    joint: [35, 52],
    eye: [84, 41, 9.5],
    mouth: [98, 59],
    top: [66, 18, 0],
    side: [60, 58],
    size: 0.98,
    quick: 0.65,
  },
  heart: {
    body: 'M20 52C42 36 50 11 80 12 103 13 114 34 103 52 114 70 103 91 80 92 50 93 42 68 20 52z',
    fins: 'M38 38C36 18 50 8 62 10L66 24zM38 66C36 86 50 96 62 94L66 80z',
    joint: [27, 52],
    eye: [88, 37, 9],
    mouth: [100, 56],
    top: [80, 12, 6],
    side: [66, 56],
    size: 1,
    quick: 0.9,
  },
  shark: {
    body: 'M16 50C40 35 62 28 86 30 105 32 118 43 117 50 113 57 107 61 101 64 86 77 56 76 16 50z',
    fins: 'M50 36C54 18 62 7 74 3 72 14 76 24 84 32zM44 66C44 78 38 84 30 88 32 78 32 70 34 62z',
    joint: [22, 51],
    eye: [96, 43, 7],
    mouth: [106, 57],
    top: [88, 30, 8],
    side: [70, 60],
    size: 1.18,
    quick: 1.25,
  },
  whale: {
    body: 'M20 44C34 45 38 38 45 32 58 18 86 17 101 32 114 46 112 68 96 78 77 88 49 86 37 71 30 62 27 52 20 44z',
    fins: 'M52 78C50 92 42 98 32 100 36 90 36 82 38 72z',
    joint: [25, 46],
    eye: [93, 50, 6],
    mouth: [106, 63],
    top: [74, 20, 2],
    side: [70, 72],
    size: 1.25,
    quick: 0.6,
  },
  box: {
    body: 'M32 34Q32 23 44 23H86Q108 31 110 52 108 74 86 82H44Q32 82 32 71z',
    fins: 'M48 25C50 8 70 6 78 25zM48 80C50 96 70 98 78 80z',
    joint: [35, 52],
    eye: [89, 43, 9],
    mouth: [106, 60],
    top: [66, 23, 0],
    side: [64, 58],
    size: 0.92,
    quick: 0.9,
  },
}

/** The tails, each drawn with its joint at 0, 0 and reaching to the left. */
export const TAIL_PATHS: Record<Tail, string> = {
  fan: 'M4 0C-8 -5 -18 -22 -34 -27 -29 -16 -27 -8 -28 0 -27 8 -29 16 -34 27 -18 22 -8 5 4 0z',
  fork: 'M4 0C-8 -4 -14 -20 -38 -30 -28 -14 -20 -6 -20 0 -20 6 -28 14 -38 30 -14 20 -8 4 4 0z',
  veil: 'M4 0C-8 -13 -24 -24 -40 -18 -33 -15 -37 -9 -42 -4 -36 -1 -39 6 -40 12 -33 11 -32 18 -29 25 -15 22 -5 12 4 0z',
  paddle: 'M4 0C-4 -17 -24 -22 -33 -10 -37 -4 -37 4 -33 10 -24 22 -4 17 4 0z',
  heart: 'M4 0C-5 -18 -21 -28 -30 -21 -37 -14 -33 -5 -25 0 -33 5 -37 14 -30 21 -21 28 -5 18 4 0z',
}

/** A name that nobody in the tank has yet, or any name when all are taken. */
export function freeName(rng: Rng, taken: readonly string[]): string {
  const free = NAMES.filter((name) => !taken.includes(name))
  return pick(rng, free.length > 0 ? free : NAMES)
}

/** The next name in the list, for a tap on the name tag. */
export function nextName(name: string, taken: readonly string[]): string {
  const from = (NAMES as readonly string[]).indexOf(name)
  for (let i = 1; i <= NAMES.length; i++) {
    const next = NAMES[(from + i) % NAMES.length]
    if (!taken.includes(next)) return next
  }
  return name
}

/** Any fish at all. Its two colours are never the same, or its pattern could not be seen. */
export function surpriseFish(rng: Rng, id: number, taken: readonly string[]): Fish {
  const colour = pick(rng, PAINTS)
  return {
    id,
    name: freeName(rng, taken),
    body: pick(rng, BODIES),
    tail: pick(rng, TAILS),
    pattern: pick(rng, PATTERNS),
    colour,
    second: pick(
      rng,
      PAINTS.filter((paint) => paint !== colour),
    ),
    eyes: pick(rng, EYES),
    // Mostly without: something on every head would be nothing special.
    extra: rng() < 0.55 ? 'none' : pick(rng, EXTRAS),
  }
}

const among =
  <T extends string>(list: readonly T[]) =>
  (value: unknown): value is T =>
    (list as readonly unknown[]).includes(value)
const isBody = among(BODIES)
const isTail = among(TAILS)
const isPattern = among(PATTERNS)
const isPaint = among(PAINTS)
const isEyes = among(EYES)
const isExtra = among(EXTRAS)
const isName = among(NAMES)

/** A fish as it was stored, or null when it is none. */
export function cleanFish(raw: unknown): Fish | null {
  if (!raw || typeof raw !== 'object') return null
  const { id, name, body, tail, pattern, colour, second, eyes, extra } = raw as Record<string, unknown>
  if (typeof id !== 'number' || !Number.isInteger(id) || id < 0) return null
  if (!isBody(body) || !isTail(tail) || !isPattern(pattern) || !isPaint(colour) || !isPaint(second)) return null
  return {
    id,
    name: isName(name) ? name : NAMES[id % NAMES.length],
    body,
    tail,
    pattern,
    colour,
    second,
    eyes: isEyes(eyes) ? eyes : 'round',
    extra: isExtra(extra) ? extra : 'none',
  }
}
