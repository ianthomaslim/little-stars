/**
 * Frog Hop: a frog crosses a pond by hopping on the lily pad with the next
 * number in a pattern: counting on in twos, back in ones, on in tens.
 * This file decides the pattern and what the pads say; the screen does the hopping.
 */
import { chooseRound, evenly, isShaky, type Weigh } from '../lib/adapt'
import { pick, pickWeighted, randInt, shuffle, type Rng } from '../lib/random'

export type Crossing = {
  /** The kind of counting, so that it comes back while it is shaky. */
  key: string
  /** The first hop of a new kind of counting is made together. */
  guide: string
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

export function makeCrossing(start: number, step: number, rng: Rng, key = `hop:${step}`, guide = 'hop'): Crossing {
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
    key,
    guide,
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

type Counting = { key: string; step: number; from: (rng: Rng) => number; guide?: string }

const kind = (step: number, from: (rng: Rng) => number, key = `hop:${step}`, guide?: string): Counting => ({
  key,
  step,
  from,
  guide,
})

/** The kinds of counting each level asks for, and where they may start. */
const COUNTING: Counting[][] = [
  [kind(1, (rng) => randInt(rng, 1, 15))],
  [kind(-1, (rng) => randInt(rng, 8, 20))],
  [kind(2, (rng) => 2 * randInt(rng, 0, 5))],
  [kind(10, (rng) => 10 * randInt(rng, 0, 5))],
  [kind(5, (rng) => 5 * randInt(rng, 0, 15))],
  // Always past a ten: 37, 38, 39, 40, 41.
  [kind(1, (rng) => 10 * randInt(rng, 2, 8) + randInt(rng, 6, 9), 'hop:past-ten')],
  [kind(-2, (rng) => 2 * randInt(rng, 6, 15)), kind(-10, (rng) => 10 * randInt(rng, 6, 10))],
  [kind(10, (rng) => 10 * randInt(rng, 0, 4) + randInt(rng, 1, 9), 'hop:tens-from-any')],
  [kind(2, (rng) => 2 * randInt(rng, 0, 14) + 1, 'hop:odd-twos', 'hop-odd')],
  // Always back past a ten: 32, 31, 30, 29, 28.
  [kind(-1, (rng) => 10 * randInt(rng, 2, 9) + randInt(rng, 1, 4), 'hop:back-past-ten', 'hop-back')],
  [
    kind(-5, (rng) => 5 * randInt(rng, 6, 20), 'hop:-5', 'hop-back-fives'),
    kind(-10, (rng) => 10 * randInt(rng, 6, 9) + randInt(rng, 1, 9), 'hop:tens-back-from-any', 'hop-back-tens'),
  ],
  // Always over the hundred, and no further than 120.
  [
    kind(1, (rng) => randInt(rng, 96, 99), 'hop:hundred', 'hop-hundred'),
    kind(1, (rng) => randInt(rng, 105, 109), 'hop:hundred-ten', 'hop-hundred'),
    kind(5, (rng) => 5 * randInt(rng, 16, 19), 'hop:hundred-fives', 'hop-hundred'),
    kind(10, (rng) => 10 * randInt(rng, 6, 7), 'hop:hundred-tens', 'hop-hundred'),
  ],
]

/**
 * The ponds of one round at this level, each starting somewhere different.
 * When a kind of counting from an earlier level is still shaky, the middle
 * pond goes back to it.
 */
export function makeHopRound(level: number, rng: Rng, weigh: Weigh = evenly, count = CROSSINGS): Crossing[] {
  const at = Math.min(Math.max(level, 1), COUNTING.length) - 1
  const weight = (c: Counting) => weigh(c.key)
  const kinds = chooseRound(rng, COUNTING[at], weight, count, { again: true })
  const back = COUNTING.slice(0, at)
    .flat()
    .filter((c) => isShaky(weight(c)))
  if (back.length > 0) kinds[Math.floor(count / 2)] = pickWeighted(rng, back, weight)
  const round: Crossing[] = []
  for (const { key, step, from, guide } of kinds) {
    let start = from(rng)
    for (let tries = 0; tries < 60 && round.some((c) => c.start === start && c.step === step); tries++) {
      start = from(rng)
    }
    round.push(makeCrossing(start, step, rng, key, guide))
  }
  return round
}

/** Said at a pond with a new kind of counting: the first hop is shown. */
export function togetherSay({ rule, path }: Crossing): string {
  return `Help the frog across the pond. ${rule}: ${path[0]}, then ${path[1]}.`
}

/** The rule again and where she is, but not the answer. Going back, the next one is what comes before. */
export function nextAsk({ rule, step }: Crossing, from: number): string {
  if (step > 0) return `${rule}. What comes after ${from}?`
  return step === -1 ? `${rule}. What comes before ${from}?` : `${rule} from ${from}. What is next?`
}

/** The answer, when she asks for it. */
export function nextTold({ rule, step }: Crossing, from: number, to: number): string {
  if (step > 0) return `${rule}. After ${from} comes ${to}.`
  return step === -1 ? `${rule}. Before ${from} comes ${to}.` : `${rule}: ${from}, then ${to}.`
}

/** Said after a splash. */
export function splashHint(crossing: Crossing, from: number, wrong: number): string {
  return `Splash! Not ${wrong}. ${nextAsk(crossing, from)}`
}

/** A short cheer for the far bank, with the whole pattern said aloud. */
export function crossedSay(crossing: Crossing, rng: Rng): string {
  return `${pick(rng, ['You made it!', 'Across the pond!', 'Hop, hop, hooray!'])} ${crossing.path.join(', ')}.`
}
