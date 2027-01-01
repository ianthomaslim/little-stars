/** The colours of Magic Sand: every square has a number, and this says what it looks like. */
import type { Rng } from '../lib/random'

/** What she can choose, in the order of the row. */
export const COLOUR_IDS = ['rainbow', 'sparkle', 'red', 'yellow', 'green', 'blue', 'purple', 'pink'] as const
export type SandColour = (typeof COLOUR_IDS)[number]

/** The plain colour, for the buttons. */
export const COLOURS: Record<Exclude<SandColour, 'rainbow'>, string> = {
  sparkle: '#f4b81e',
  red: '#e8484d',
  yellow: '#f6cf7a',
  green: '#4fb765',
  // Darker than the water.
  blue: '#3b62cf',
  purple: '#8f63dd',
  pink: '#f58bbb',
}

type Rgb = readonly [number, number, number]
const PALETTE: Rgb[] = []

const fromHex = (hex: string): Rgb => {
  const n = Number.parseInt(hex.slice(1), 16)
  return [n >> 16, (n >> 8) & 255, n & 255]
}
/** A little lighter (over 0) or darker. */
const shaded = ([r, g, b]: Rgb, by: number): Rgb => {
  const to = by > 0 ? 255 : 0
  const a = Math.abs(by)
  return [r, g, b].map((c) => Math.round(c + (to - c) * a)) as unknown as Rgb
}
const fromHue = (hue: number, light: number): Rgb => {
  const s = 0.82
  const a = s * Math.min(light, 1 - light)
  const f = (n: number) => {
    const k = (n + hue / 30) % 12
    return Math.round(255 * (light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
  }
  return [f(0), f(8), f(4)]
}
/** Takes the next numbers for these colours, and gives them back. */
const take = (colours: readonly Rgb[]): readonly number[] => {
  const from = PALETTE.length
  PALETTE.push(...colours)
  return colours.map((_, i) => from + i)
}
/** Grains are not all quite the same. */
const grains = (hex: string, by = 0.07): readonly Rgb[] =>
  [-by, -by / 3, by / 2, by * 1.5].map((n) => shaded(fromHex(hex), n))

// Number 0 is nothing.
take([[0, 0, 0]])
const PLAIN = Object.fromEntries(
  (Object.keys(COLOURS) as (keyof typeof COLOURS)[]).map((id) => [id, take(grains(COLOURS[id]))]),
) as Record<keyof typeof COLOURS, readonly number[]>
/** The rainbow: all round, in two lights. */
export const HUES = 36
const RAINBOW = take(Array.from({ length: HUES * 2 }, (_, i) => fromHue((i >> 1) * (360 / HUES), i & 1 ? 0.66 : 0.58)))
export const WATERS = take(['#4aa6ee', '#459fe8', '#4fadf2'].map(fromHex))
export const SNOWS = take(['#ffffff', '#f3f8ff', '#e8f1fd'].map(fromHex))
export const STEAMS = take(['#ffffff', '#f4f8fc', '#e9f0f7'].map(fromHex))
export const STONES = take(grains('#8d8fa3'))
export const SEEDS = take(['#7a4a22', '#63391a'].map(fromHex))
/** What the boxes are made of, and the earth in the flower boxes. */
export const GLASS_TINT = take(['#cfe9f5', '#bfe0f0'].map(fromHex))
export const ROCK = take(grains('#8a7466'))
export const WOOD = take(grains('#b5743c'))
export const EARTH = take(grains('#8a5a38', 0.09))

/** What grows: the numbers of its parts. */
export const LEAF = take(['#3f9d4d', '#54b862', '#2f8240'].map(fromHex))
export const TRUNK = take(['#8a5a33', '#734824'].map(fromHex))
export const PETALS = [
  ['#ff6b8d', '#ffe27a'],
  ['#ffffff', '#ffc62e'],
  ['#ffcf33', '#7a4a22'],
  ['#b07bf0', '#ffe27a'],
  ['#ff8a3c', '#8a3b1c'],
  ['#58b4ff', '#fff2b0'],
].map((pair) => take(pair.map(fromHex)))
export const CAP = take(['#e5484d', '#ffffff', '#f6e7cf'].map(fromHex))

const SPARKLES = new Set(PLAIN.sparkle)
export const paletteSize = PALETTE.length

/** The colour of the next grain. The rainbow goes round slowly, so that it comes out in bands. */
export function tintOf(colour: SandColour, time: number, rng: Rng): number {
  if (colour === 'rainbow') {
    const hue = Math.floor(time / 7 + rng() * 1.6) % HUES
    return RAINBOW[hue * 2 + (rng() < 0.5 ? 0 : 1)]
  }
  const of = PLAIN[colour]
  return of[Math.floor(rng() * of.length)]
}

/** What the painter needs to know about the box: see `sand.ts` for the kinds. */
type Look = { w: number; h: number; kind: Uint8Array; tint: Uint8Array; time: number }
const [WATER, STEAM, WALL] = [2, 6, 7]

const glassy = new Set(GLASS_TINT)

/** Paints the whole box, four bytes for each square. `still` is for a device that wants no glitter. */
export function paintBox({ w, h, kind, tint, time }: Look, to: Uint8ClampedArray, still: boolean): void {
  const beat = time >> 4
  for (let i = 0, p = 0; i < w * h; i++, p += 4) {
    const mine = kind[i]
    if (mine === 0) {
      to[p + 3] = 0
      continue
    }
    const [r, g, b] = PALETTE[tint[i]] ?? PALETTE[0]
    const open = i >= w && (kind[i - w] === 0 || kind[i - w] === STEAM)
    let light = 0
    let alpha = 255
    if (mine === WATER) {
      alpha = 214
      if (open) light = 0.5
    } else if (mine === STEAM) alpha = 190
    else if (mine === WALL && glassy.has(tint[i])) alpha = 235
    else if (open) light = 0.16
    if (SPARKLES.has(tint[i]) && !still) {
      // Now this grain glitters, now that one.
      const dice = (Math.imul(i + 1, 2654435761) ^ Math.imul(beat, 40503)) >>> 0
      if (dice % 61 === 0) light = 0.9
    }
    to[p] = r + (255 - r) * light
    to[p + 1] = g + (255 - g) * light
    to[p + 2] = b + (255 - b) * light
    to[p + 3] = alpha
  }
}

/** One square of something that grows, over what is there. */
export function dot(to: Uint8ClampedArray, w: number, h: number, x: number, y: number, tint: number): void {
  if (x < 0 || x >= w || y < 0 || y >= h) return
  const [r, g, b] = PALETTE[tint]
  const p = (y * w + x) * 4
  to[p] = r
  to[p + 1] = g
  to[p + 2] = b
  to[p + 3] = 255
}
