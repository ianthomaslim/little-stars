/**
 * Bubble Pop: bubbles float up carrying colours, numbers, dots or letters,
 * and she pops the ones Twinkle asks for. This file decides what is asked
 * and what the other bubbles carry; the screen makes them float.
 */
import { LOWER, LOWER_LOOKALIKES, NUMBER_WORDS, UPPER, UPPER_LOOKALIKES } from '../data/letters'
import type { ColorId } from '../data/shapes'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

/** What a bubble carries. A sum also knows how it is read out: "3 plus 4 makes 7". */
export type Face =
  { kind: 'colour'; color: ColorId } | { kind: 'text'; text: string; say?: string } | { kind: 'dots'; count: number }

export type PopTarget = {
  /** What it is about, so that it comes up more often while it is shaky. */
  key: string
  /** Shown on screen. Does not give the answer away while it can be heard. */
  text: string
  /** Spoken: "Pop the number 3!" */
  say: string
  /** What the bubbles to pop carry. */
  face: Face
  /** In Sum Pop there is more than one to pop: every sum that makes the number. */
  rights?: Face[]
  /** What the other bubbles carry: never the same as the face to pop. */
  others: Face[]
}

/** Bubbles to pop for each thing asked, and things asked in a round. */
export const POPS_EACH = 3
export const POP_TARGETS = 5

const COLOURS: ColorId[] = ['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'pink']

export function faceKey(face: Face): string {
  return face.kind === 'colour' ? `c:${face.color}` : face.kind === 'text' ? `t:${face.text}` : `d:${face.count}`
}

/** The faces to pop for this target. */
export function rightFaces(target: PopTarget): Face[] {
  return target.rights ?? [target.face]
}

export function isRight(target: PopTarget, face: Face): boolean {
  const key = faceKey(face)
  return rightFaces(target).some((right) => faceKey(right) === key)
}

/** What a bubble is, in words: "the number 7", "3 plus 4". */
export function faceName(face: Face): string {
  switch (face.kind) {
    case 'colour':
      return face.color
    case 'dots':
      return `${NUMBER_WORDS[face.count]} ${face.count === 1 ? 'dot' : 'dots'}`
    case 'text':
      if (face.say) return face.say
      if (/^\d+$/.test(face.text)) return `the number ${face.text}`
      return /[a-z]/.test(face.text) ? `the small letter ${face.text}` : `the letter ${face.text}`
  }
}

/** Said when the wrong one is popped: "That is the number 7." or, for a sum, what it makes. */
export function wrongSay(face: Face): string {
  return face.kind === 'text' && face.say ? `${face.say}.` : `That is ${faceName(face)}.`
}

const colourKey = (color: ColorId) => `c:${color}`
const numberKey = (n: number) => `n:${n}`
const letterKey = (letter: string) => `${letter === letter.toUpperCase() ? 'L' : 'l'}:${letter}`

const text = (value: string | number): Face => ({ kind: 'text', text: String(value) })

function colourTarget(color: ColorId, rng: Rng, voice: boolean): PopTarget {
  return {
    key: colourKey(color),
    text: voice ? 'Pop the colour you hear' : `Pop the ${color} bubbles`,
    say: `Pop the ${color} bubbles!`,
    face: { kind: 'colour', color },
    others: sample(
      rng,
      COLOURS.filter((c) => c !== color),
      4,
    ).map((c) => ({ kind: 'colour', color: c })),
  }
}

function numberTarget(n: number, max: number, rng: Rng, voice: boolean): PopTarget {
  const near = [n - 1, n + 1].filter((m) => m >= 1 && m <= max)
  const rest = shuffle(
    rng,
    Array.from({ length: max }, (_, i) => i + 1).filter((m) => m !== n && !near.includes(m)),
  )
  return {
    key: numberKey(n),
    text: voice ? 'Pop the number you hear' : `Pop the number ${n}`,
    say: `Pop the number ${n}!`,
    face: text(n),
    others: [...near, ...rest].slice(0, 5).map(text),
  }
}

function dotsTarget(n: number, rng: Rng): PopTarget {
  return {
    key: numberKey(n),
    text: `Pop the bubbles with ${n} ${n === 1 ? 'dot' : 'dots'}`,
    say: `Pop the bubbles with ${NUMBER_WORDS[n]} ${n === 1 ? 'dot' : 'dots'}!`,
    face: { kind: 'dots', count: n },
    others: shuffle(
      rng,
      [1, 2, 3, 4, 5, 6].filter((m) => m !== n),
    )
      .slice(0, 4)
      .map((count) => ({ kind: 'dots', count })),
  }
}

function letterTarget(letter: string, lower: boolean, rng: Rng, voice: boolean): PopTarget {
  const all = lower ? LOWER : UPPER
  // The letters most easily mixed up with this one always float by, with a few others.
  const alike = ((lower ? LOWER_LOOKALIKES : UPPER_LOOKALIKES)[letter] ?? '').split('').filter((l) => l !== letter)
  const rest = shuffle(
    rng,
    all.filter((l) => l !== letter && !alike.includes(l)),
  )
  const what = lower ? 'small letter' : 'letter'
  return {
    key: letterKey(letter),
    text: voice ? `Pop the ${what} you hear` : `Pop the ${what} ${letter}`,
    say: `Pop the ${what} ${letter.toUpperCase()}!`,
    face: text(letter),
    others: [...alike.slice(0, 3), ...rest].slice(0, 5).map(text),
  }
}

function nextTarget(n: number, rng: Rng): PopTarget {
  const next = n + 1
  const others = shuffle(
    rng,
    [n, n - 1, n + 2, n + 3, n - 2].filter((m) => m >= 1 && m <= 20),
  )
  return {
    key: numberKey(next),
    text: `Pop the number that comes after ${n}`,
    say: `Pop the number that comes after ${n}!`,
    face: text(next),
    others: others.slice(0, 4).map(text),
  }
}

/** The things asked for in one round at this level. `voice` is false when nothing can be heard. */
export function makePopRound(
  level: number,
  rng: Rng,
  voice = true,
  weigh: Weigh = evenly,
  count = POP_TARGETS,
): PopTarget[] {
  const ask = <T>(items: readonly T[], keyOf: (item: T) => string) =>
    chooseRound(rng, items, (item) => weigh(keyOf(item)), count, { again: true })
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
  switch (level) {
    case 1:
      return ask(COLOURS.slice(0, 5), colourKey).map((c) => colourTarget(c, rng, voice))
    case 2:
      return ask(range(1, 5), numberKey).map((n) => numberTarget(n, 5, rng, voice))
    case 3:
      return ask(range(1, 10), numberKey).map((n) => numberTarget(n, 10, rng, voice))
    case 4:
      return ask(range(1, 6), numberKey).map((n) => dotsTarget(n, rng))
    case 5:
      return ask(UPPER, letterKey).map((l) => letterTarget(l, false, rng, voice))
    case 6:
      return ask(LOWER, letterKey).map((l) => letterTarget(l, true, rng, voice))
    default:
      return ask(range(1, 19), (n) => numberKey(n + 1)).map((n) => nextTarget(n, rng))
  }
}

/**
 * What the next bubble carries: the one to pop about two times in five, and
 * never more than two others in a row. It does not depend on what has been
 * popped, so popping every bubble the moment it appears is no way to win.
 */
export function nextFace(target: PopTarget, othersInARow: number, rng: Rng): Face {
  return othersInARow >= 2 || rng() < 0.42 ? pick(rng, rightFaces(target)) : pick(rng, target.others)
}

// ------------------------------------------------------------------ Sum Pop

type Sum = { a: number; b: number; plus: boolean }

const made = (sum: Sum): number => (sum.plus ? sum.a + sum.b : sum.a - sum.b)

function sumFace(sum: Sum): Face {
  return {
    kind: 'text',
    text: `${sum.a} ${sum.plus ? '+' : '−'} ${sum.b}`,
    say: `${sum.a} ${sum.plus ? 'plus' : 'take away'} ${sum.b} makes ${made(sum)}`,
  }
}

/** Every sum of the kind a level uses, and the numbers it asks to be made. */
function sumsFor(level: number): { pool: Sum[]; targets: number[]; near: number } {
  const range = (from: number, to: number, step = 1) =>
    Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step)
  const adds = (parts: number[], most: number): Sum[] =>
    parts.flatMap((a) => parts.filter((b) => a + b <= most).map((b) => ({ a, b, plus: true })))
  const takes = (from: number[], away: number[]): Sum[] =>
    from.flatMap((a) => away.filter((b) => b < a).map((b) => ({ a, b, plus: false })))
  switch (level) {
    case 1:
      return { pool: adds(range(0, 5), 6), targets: range(2, 5), near: 1 }
    case 2:
      return { pool: adds(range(0, 10), 11), targets: range(6, 10), near: 1 }
    case 3:
      return { pool: takes(range(2, 10), range(1, 9)), targets: range(1, 7), near: 1 }
    case 4:
      return {
        pool: [...adds(range(1, 9), 10), ...takes(range(2, 10), range(1, 9))],
        targets: range(3, 8),
        near: 1,
      }
    case 5:
      return { pool: adds(range(2, 10), 20), targets: range(11, 18), near: 2 }
    case 6:
      return { pool: takes(range(11, 20), range(2, 10)), targets: range(4, 12), near: 2 }
    default:
      return {
        pool: [...adds(range(10, 90, 10), 100), ...takes(range(20, 90, 10), range(10, 80, 10))],
        targets: range(20, 80, 10),
        near: 20,
      }
  }
}

/** The first levels are the number bonds, tracked together with the game of that name. */
const sumKey = (level: number, n: number) => (level <= 2 ? `bond:${n}` : `make:${n}`)

function sumTarget(n: number, key: string, pool: Sum[], near: number, rng: Rng): PopTarget {
  const rights = pool.filter((sum) => made(sum) === n)
  // The bubbles not to pop are mostly near misses: sums that make one more or one less.
  const close = shuffle(
    rng,
    pool.filter((sum) => made(sum) !== n && Math.abs(made(sum) - n) <= near),
  )
  const far = shuffle(
    rng,
    pool.filter((sum) => Math.abs(made(sum) - n) > near),
  )
  return {
    key,
    text: `Pop the sums that make ${n}`,
    say: `Pop the sums that make ${n}!`,
    face: sumFace(rights[0]),
    rights: rights.map(sumFace),
    others: [...close.slice(0, 5), ...far.slice(0, 2)].map(sumFace),
  }
}

/** Numbers to make in one round of Sum Pop: no number twice running. */
export function makeSumRound(level: number, rng: Rng, weigh: Weigh = evenly, count = POP_TARGETS): PopTarget[] {
  const { pool, targets, near } = sumsFor(level)
  return chooseRound(rng, targets, (n) => weigh(sumKey(level, n)), count, { again: true }).map((n) =>
    sumTarget(n, sumKey(level, n), pool, near, rng),
  )
}
