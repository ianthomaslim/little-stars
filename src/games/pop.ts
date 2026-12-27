/**
 * Bubble Pop: bubbles float up carrying colours, numbers, dots or letters,
 * and she pops the ones Twinkle asks for. This file decides what is asked
 * and what the other bubbles carry; the screen makes them float.
 */
import { LOWER, LOWER_LOOKALIKES, NUMBER_WORDS, UPPER, UPPER_LOOKALIKES } from '../data/letters'
import type { ColorId } from '../data/shapes'
import { pick, sample, shuffle, type Rng } from '../lib/random'

/** What a bubble carries. */
export type Face = { kind: 'colour'; color: ColorId } | { kind: 'text'; text: string } | { kind: 'dots'; count: number }

export type PopTarget = {
  /** Shown on screen. Does not give the answer away while it can be heard. */
  text: string
  /** Spoken: "Pop the number 3!" */
  say: string
  /** What the bubbles to pop carry. */
  face: Face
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

/** As said when the wrong one is popped: "That is the number 7." */
export function faceName(face: Face): string {
  switch (face.kind) {
    case 'colour':
      return face.color
    case 'dots':
      return `${NUMBER_WORDS[face.count]} ${face.count === 1 ? 'dot' : 'dots'}`
    case 'text':
      if (/^\d+$/.test(face.text)) return `the number ${face.text}`
      return /[a-z]/.test(face.text) ? `the small letter ${face.text}` : `the letter ${face.text}`
  }
}

const text = (value: string | number): Face => ({ kind: 'text', text: String(value) })

function colourTarget(color: ColorId, rng: Rng, voice: boolean): PopTarget {
  return {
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
    text: voice ? 'Pop the number you hear' : `Pop the number ${n}`,
    say: `Pop the number ${n}!`,
    face: text(n),
    others: [...near, ...rest].slice(0, 5).map(text),
  }
}

function dotsTarget(n: number, rng: Rng): PopTarget {
  return {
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
    text: `Pop the number that comes after ${n}`,
    say: `Pop the number that comes after ${n}!`,
    face: text(next),
    others: others.slice(0, 4).map(text),
  }
}

/** Different things to ask for, as many as wanted. */
function distinct<T>(rng: Rng, items: readonly T[], count: number): T[] {
  const out = sample(rng, items, count)
  while (out.length < count) out.push(pick(rng, items))
  return out
}

/** The things asked for in one round at this level. `voice` is false when nothing can be heard. */
export function makePopRound(level: number, rng: Rng, voice = true, count = POP_TARGETS): PopTarget[] {
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
  switch (level) {
    case 1:
      return distinct(rng, COLOURS.slice(0, 5), count).map((c) => colourTarget(c, rng, voice))
    case 2:
      return distinct(rng, range(1, 5), count).map((n) => numberTarget(n, 5, rng, voice))
    case 3:
      return distinct(rng, range(1, 10), count).map((n) => numberTarget(n, 10, rng, voice))
    case 4:
      return distinct(rng, range(1, 6), count).map((n) => dotsTarget(n, rng))
    case 5:
      return distinct(rng, UPPER, count).map((l) => letterTarget(l, false, rng, voice))
    case 6:
      return distinct(rng, LOWER, count).map((l) => letterTarget(l, true, rng, voice))
    default:
      return distinct(rng, range(1, 19), count).map((n) => nextTarget(n, rng))
  }
}

/**
 * What the next bubble carries: the one to pop about two times in five, and
 * never more than two others in a row. It does not depend on what has been
 * popped, so popping every bubble the moment it appears is no way to win.
 */
export function nextFace(target: PopTarget, othersInARow: number, rng: Rng): Face {
  return othersInARow >= 2 || rng() < 0.42 ? target.face : pick(rng, target.others)
}
