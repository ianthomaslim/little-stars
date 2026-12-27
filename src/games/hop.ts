/**
 * Frog Hop: a frog crosses a pond by hopping on the lily pad with the next
 * number in a pattern: counting on in twos, back in ones, on in tens.
 * This file decides the pattern and what the pads say; the screen does the hopping.
 */
import { pick, randInt, shuffle, type Rng } from '../lib/random'

export type Crossing = {
  /** Shown on screen: "Count on in twos from 4". */
  text: string
  /** Spoken at the start. */
  say: string
  /** The rule on its own, for a reminder: "Count on in twos". */
  rule: string
  /** A short sign for the corner of the pond: "+2", "−1". */
  sign: string
  step: number
  start: number
  /** The numbers on the pads of each row, nearest first. */
  rows: number[][]
  /** Which pad of each row is the one to hop on. */
  rights: number[]
  /** The numbers hopped on, from the start to the far side. */
  path: number[]
}

/** Hops across one pond, ponds in a round, and pads to choose from at each hop. */
export const HOPS = 5
export const CROSSINGS = 3
export const PADS = 3

const WORDS: Record<number, string> = { 1: 'ones', 2: 'twos', 5: 'fives', 10: 'tens' }

/** A slip or two is part of crossing a pond: this many still leaves the crossing counted as hers. */
export const SLIPS_ALLOWED = 1

/** Pads that look likely but are not next: one out, one hop too far, the wrong way, or counting in ones. */
function decoys(from: number, step: number, rng: Rng): number[] {
  const right = from + step
  const swapped =
    right >= 12 && right <= 98 && right % 11 !== 0 ? Number(String(right).split('').reverse().join('')) : -1
  const likely = [right + 1, right - 1, from + 2 * step, from - step, from + Math.sign(step), swapped]
  const usable = [...new Set(likely)].filter((n) => n >= 0 && n <= 120 && n !== right && n !== from)
  const chosen = shuffle(rng, usable).slice(0, PADS - 1)
  // Very near zero there may be too few: fill with numbers a little further on.
  for (let extra = right + 2; chosen.length < PADS - 1; extra++) {
    if (extra !== from && !chosen.includes(extra)) chosen.push(extra)
  }
  return chosen
}

export function makeCrossing(start: number, step: number, rng: Rng): Crossing {
  const size = Math.abs(step)
  const rule = `Count ${step > 0 ? 'on' : 'back'} in ${WORDS[size] ?? `${size}s`}`
  const rows: number[][] = []
  const rights: number[] = []
  const path = [start]
  for (let hop = 0; hop < HOPS; hop++) {
    const from = start + hop * step
    const right = from + step
    const row = shuffle(rng, [right, ...decoys(from, step, rng)])
    rows.push(row)
    rights.push(row.indexOf(right))
    path.push(right)
  }
  return {
    text: `${rule} from ${start}`,
    say: `Help the frog across the pond. ${rule} from ${start}.`,
    rule,
    sign: `${step > 0 ? '+' : '−'}${size}`,
    step,
    start,
    rows,
    rights,
    path,
  }
}

/** Where a crossing at this level starts and how it counts. */
function pattern(level: number, rng: Rng): { start: number; step: number } {
  switch (level) {
    case 1:
      return { start: randInt(rng, 1, 15), step: 1 }
    case 2:
      return { start: randInt(rng, 8, 20), step: -1 }
    case 3:
      return { start: 2 * randInt(rng, 0, 5), step: 2 }
    case 4:
      return { start: 10 * randInt(rng, 0, 5), step: 10 }
    case 5:
      return { start: 5 * randInt(rng, 0, 15), step: 5 }
    case 6:
      // Always past a ten: 37, 38, 39, 40, 41.
      return { start: 10 * randInt(rng, 2, 8) + randInt(rng, 6, 9), step: 1 }
    case 7:
      return rng() < 0.5 ? { start: 2 * randInt(rng, 6, 15), step: -2 } : { start: 10 * randInt(rng, 6, 10), step: -10 }
    default:
      return { start: 10 * randInt(rng, 0, 4) + randInt(rng, 1, 9), step: 10 }
  }
}

/** The ponds of one round at this level, each starting somewhere different. */
export function makeHopRound(level: number, rng: Rng, count = CROSSINGS): Crossing[] {
  const round: Crossing[] = []
  for (let tries = 0; round.length < count && tries < 200; tries++) {
    const { start, step } = pattern(level, rng)
    if (round.some((c) => c.start === start && c.step === step)) continue
    round.push(makeCrossing(start, step, rng))
  }
  while (round.length < count) {
    const { start, step } = pattern(level, rng)
    round.push(makeCrossing(start, step, rng))
  }
  return round
}

/** Said after a splash: the rule again and where she is, but not the answer. */
export function splashHint(crossing: Crossing, from: number, wrong: number): string {
  return `Splash! Not ${wrong}. ${crossing.rule}. What comes after ${from}?`
}

/** A short cheer for the far bank, with the whole pattern said aloud. */
export function crossedSay(crossing: Crossing, rng: Rng): string {
  return `${pick(rng, ['You made it!', 'Across the pond!', 'Hop, hop, hooray!'])} ${crossing.path.join(', ')}.`
}
