/**
 * Batik: a white cloth, wax and dye. Where there is wax no dye gets in, so the cloth keeps the colour it has there.
 * Wax again, another dye, and in the end hot water, which melts all of the wax. What she draws is drawn all over the
 * cloth at once. Here are the rules, without a picture in them: what a cloth is, and what a dye does to a colour.
 */
import { simpler } from './pots'

export const PENS = ['fine', 'broad'] as const
/** A stamp of copper, dipped in wax: a "cap". The first is one of the oldest patterns of Java. */
export const STAMPS = ['kawung', 'flower', 'leaf', 'star', 'bird', 'butterfly'] as const
export const TOOLS = [...PENS, ...STAMPS] as const
export type Stamp = (typeof STAMPS)[number]
export type Tool = (typeof TOOLS)[number]
export const isStamp = (tool: Tool): tool is Stamp => (STAMPS as readonly string[]).includes(tool)
/** Half as wide as the wax is, in pieces of the pattern. */
export const REACH: Record<Tool, number> = {
  fine: 0.017,
  broad: 0.042,
  kawung: 0.17,
  flower: 0.16,
  leaf: 0.17,
  star: 0.16,
  bird: 0.17,
  butterfly: 0.17,
}

/** How much red, green and blue each dye lets through. */
export const DYES = {
  yellow: [0.99, 0.84, 0.24],
  red: [0.89, 0.27, 0.33],
  blue: [0.2, 0.55, 0.88],
  green: [0.36, 0.69, 0.38],
  purple: [0.56, 0.35, 0.74],
  brown: [0.61, 0.38, 0.22],
} as const
export type Dye = keyof typeof DYES
export const DYE_IDS = Object.keys(DYES) as Dye[]
export type Colour = readonly [number, number, number]
export const WHITE: Colour = [253, 249, 240]

/** What a colour becomes in a dye. Two dyes on top of each other mix, and the same one twice is darker. */
export function inDye([r, g, b]: Colour, dye: Dye): Colour {
  const lets = DYES[dye]
  // Only to multiply would soon make mud of it: a cloth that has a colour already keeps some of its light.
  const light = 0.3 * (1 - Math.min(r, g, b) / 255)
  const mix = (v: number, k: number) => v * lets[k] * (1 - light) + ((v + 255 * lets[k]) / 2) * light
  return [mix(r, 0), mix(g, 1), mix(b, 2)]
}
export const css = (colour: Colour) => `rgb(${colour.map(Math.round).join(' ')})`

/** How the pieces of the pattern lie: as in a mirror, side by side, or each row of them half a step lower. */
export const WAYS = ['mirror', 'side', 'step'] as const
export type Way = (typeof WAYS)[number]

/** What can be made of a cloth. */
export const THINGS = ['dress', 'kite', 'umbrella', 'sail', 'balloon', 'bag'] as const
export type Thing = (typeof THINGS)[number]

/** Wax, where a finger went: x and y by turns, in pieces of the pattern. */
export type Wax = { t: Tool; p: number[] }
export type Step = Wax | { d: Dye }
export type Cloth = { way: Way; steps: Step[]; as?: Thing }

export const fresh = (way: Way = 'mirror'): Cloth => ({ way, steps: [] })
export const isWax = (step: Step): step is Wax => 't' in step
export const dipsOf = (cloth: Cloth): Dye[] => cloth.steps.flatMap((step) => (isWax(step) ? [] : [step.d]))
export const pointsOf = (steps: readonly Step[]): number =>
  steps.reduce((sum, step) => sum + (isWax(step) ? step.p.length / 2 : 0), 0)

/** So many cloths hang on the line. */
export const PLACES = 9
/** More is not drawn on one cloth: a whole line of them has to be kept. */
export const MOST_POINTS = 1400
export const MOST_STEPS = 400

/** There and back: 1.2 is as far from the edge as 0.8. */
export const fold = (n: number): number => {
  const m = ((n % 2) + 2) % 2
  return m <= 1 ? m : 2 - m
}

/** Where a place on the cloth, counted in pieces from its middle, is in the piece that is drawn. */
export function inPiece(way: Way, u: number, v: number, from = { u, v }): [number, number] {
  if (way === 'mirror') return [fold(u), fold(v)]
  const column = Math.floor(from.u)
  const lower = way === 'step' ? column / 2 : 0
  return [u - column, v - lower - Math.floor(from.v - lower)]
}

/** Where else the same wax has to be, so that what leaves the piece on one side comes in again on the other. */
export function copies(way: Way, p: readonly number[], reach: number): [number, number][] {
  if (way === 'mirror') return [[0, 0]]
  const xs = p.filter((_, i) => i % 2 === 0)
  const ys = p.filter((_, i) => i % 2 === 1)
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const out: [number, number][] = []
  for (let i = Math.ceil(-right - reach) + 0; i <= Math.floor(1 - left + reach); i++) {
    const lower = way === 'step' ? i / 2 : 0
    for (let j = Math.ceil(-bottom - reach - lower) + 0; j <= Math.floor(1 - top + reach - lower); j++)
      out.push([i, j + lower])
  }
  return out
}

/** As it is kept: short numbers, and no more points than the line needs. */
export const lifted = (wax: Wax): Wax => ({
  t: wax.t,
  p: (isStamp(wax.t) ? wax.p : simpler(wax.p)).map((n) => Math.round(n * 1000) / 1000),
})

/** The dye that goes on now, and what is to be said about it. */
export function mixed(before: readonly Dye[], dye: Dye): 'green' | 'orange' | 'purple' | 'darker' | null {
  if (before.length !== 1) return null
  const both = [before[0], dye].sort().join('+')
  if (both === 'blue+yellow') return 'green'
  if (both === 'red+yellow') return 'orange'
  if (both === 'blue+red') return 'purple'
  return before[0] === dye ? 'darker' : null
}

/** What was kept, if it still makes sense. */
export function cleanCloth(found: unknown): Cloth | null {
  if (!found || typeof found !== 'object') return null
  const { way, steps, as } = found as Record<string, unknown>
  if (!WAYS.includes(way as Way) || !Array.isArray(steps)) return null
  const good: Step[] = []
  for (const step of steps.slice(0, MOST_STEPS) as (Partial<Wax> & { d?: unknown })[]) {
    if (!step || typeof step !== 'object') return null
    if (DYE_IDS.includes(step.d as Dye)) good.push({ d: step.d as Dye })
    else if (
      TOOLS.includes(step.t as Tool) &&
      Array.isArray(step.p) &&
      step.p.length >= 2 &&
      step.p.length % 2 === 0 &&
      step.p.every((n) => Number.isFinite(n) && Math.abs(n) < 20)
    )
      good.push({ t: step.t as Tool, p: step.p })
    else return null
  }
  if (pointsOf(good) > MOST_POINTS * 1.5) return null
  return { way: way as Way, steps: good, ...(THINGS.includes(as as Thing) ? { as: as as Thing } : {}) }
}
