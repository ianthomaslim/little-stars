/**
 * Bubble Pop: bubbles float up carrying colours, numbers, dots or letters,
 * and she pops the ones Twinkle asks for. This file decides what is asked
 * and what the other bubbles carry; the screen makes them float.
 */
import { LOWER, LOWER_LOOKALIKES, NUMBER_WORDS, UPPER, UPPER_LOOKALIKES } from '../data/letters'
import type { ColorId } from '../data/shapes'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'
import { tensAndOnes } from './blocks'

/**
 * What a bubble carries. A sum also knows how it is read out ("3 plus 4 makes
 * 7"), and what to write under it once it has been popped by mistake ("= 7").
 */
export type Face =
  | { kind: 'colour'; color: ColorId }
  | { kind: 'text'; text: string; say?: string; told?: string }
  | { kind: 'dots'; count: number }
  /** Rods of ten and single cubes. */
  | { kind: 'blocks'; count: number }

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
  /** A new kind of thing to pop: the first time, the ones to pop glow. */
  guide?: string
  /** Shown when help is wanted: numbers in a row, with the one to find missing. */
  strip?: string[]
}

/** Bubbles to pop for each thing asked, and things asked in a round. */
export const POPS_EACH = 3
export const POP_TARGETS = 5

const COLOURS: ColorId[] = ['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'pink']

export function faceKey(face: Face): string {
  switch (face.kind) {
    case 'colour':
      return `c:${face.color}`
    case 'text':
      return `t:${face.text}`
    case 'dots':
      return `d:${face.count}`
    case 'blocks':
      return `b:${face.count}`
  }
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
    case 'blocks':
      return tensAndOnes(face.count)
    case 'text':
      if (face.say) return face.say
      if (/^\d+$/.test(face.text)) return `the number ${face.text}`
      return /[a-z]/.test(face.text) ? `the small letter ${face.text}` : `the letter ${face.text}`
  }
}

const rods = (n: number): number => Math.floor(n / 10)

/** Said when the wrong one is popped: "That is the number 7." or, for a sum, what it makes. */
export function wrongSay(face: Face): string {
  if (face.kind === 'blocks') return `That is ${face.count}.`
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
    strip: [...[n - 2, n - 1, n].filter((m) => m >= 1), null].map(tile),
  }
}

const range = (from: number, to: number, step = 1): number[] =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step)

/** The first few different ones that are not the answer and are inside the limits. */
const fewOf = (numbers: number[], not: number, from: number, to: number, most = 5): number[] =>
  [...new Set(numbers)].filter((n) => n !== not && n >= from && n <= to).slice(0, most)

const turned = (n: number): number => (n % 10) * 10 + rods(n)

/** Numbers easily mixed up with others: 34 and 43, 13 and 30. */
const TO_100 = range(13, 98).filter((n) => rods(n) !== n % 10 && (n % 10 !== 0 || n <= 90))

function hundredTarget(n: number, rng: Rng, voice: boolean): PopTarget {
  // Thirteen sounds like thirty.
  const heardLike = n < 20 ? (n % 10) * 10 : n % 10 === 0 ? 10 + rods(n) : turned(n)
  const near = shuffle(rng, [n + 10, n - 10, n + 1, n - 1])
  return {
    key: `num:${n}`,
    text: voice ? 'Pop the number you hear' : `Pop the number ${n}`,
    say: `Pop the number ${n}!`,
    face: text(n),
    others: fewOf([heardLike, ...near], n, 10, 99).map(text),
    guide: 'pop-hundred',
  }
}

/** Few enough rods and cubes to count at a glance. */
const drawn = (n: number): boolean => rods(n) >= 1 && rods(n) <= 4 && n % 10 >= 1 && n % 10 <= 5

function blocksTarget(n: number, rng: Rng): PopTarget {
  const near = shuffle(rng, [n + 10, n - 10, n + 1, n - 1, n + 11, n - 9, n + 2, n - 2])

  return {
    key: `blocks:${n}`,
    text: `Pop the bubbles that show ${n}`,
    say: `Pop the bubbles that show ${n}!`,
    face: { kind: 'blocks', count: n },
    others: fewOf([turned(n), ...near].filter(drawn), n, 11, 45, 4).map((count) => ({ kind: 'blocks', count })),
    guide: 'pop-blocks',
  }
}

/** Written numbers easily mixed up: the same first letter, or nearly the same length and look. */
const WORDS_ALIKE: Record<number, number[]> = {
  1: [9, 2],
  2: [10, 3],
  3: [2, 10],
  4: [5, 1],
  5: [4, 9],
  6: [7, 10],
  7: [6, 9],
  8: [3, 7],
  9: [1, 5],
  10: [2, 3],
}

function wordTarget(n: number, rng: Rng, voice: boolean): PopTarget {
  const word = (m: number): Face => ({
    kind: 'text',
    text: NUMBER_WORDS[m],
    say: `That is the word ${NUMBER_WORDS[m]}`,
    told: String(m),
  })
  return {
    key: `numword:${n}`,
    text: voice ? 'Pop the word you hear' : `Pop the word for ${n}`,
    say: `Pop the word ${NUMBER_WORDS[n]}!`,
    face: word(n),
    others: fewOf([...WORDS_ALIKE[n], ...shuffle(rng, range(1, 10))], n, 1, 10).map(word),
    guide: 'pop-words',
  }
}

/** Where the number between is: up to 20, past a ten (39, 40, 41), or anywhere to 100. */
type Between = '20' | 'ten' | '100'

function betweenTarget(n: number, kind: Between, rng: Rng): PopTarget {
  const near = shuffle(rng, [n - 2, n + 2, n - 10, n + 10])
  return {
    key: `between:${kind}`,
    text: `Pop the number between ${n - 1} and ${n + 1}`,
    say: `Pop the number between ${n - 1} and ${n + 1}!`,
    face: text(n),
    others: fewOf([n - 1, n + 1, ...near], n, 1, 100).map(text),
    guide: 'pop-between',
    strip: [n - 2, n - 1, null, n + 1, n + 2].filter((m) => m === null || (m >= 1 && m <= 100)).map(tile),
  }
}

const tile = (n: number | null): string => (n === null ? '?' : String(n))

function tenTarget(n: number, more: boolean, rng: Rng): PopTarget {
  const by = more ? 10 : -10
  const near = shuffle(rng, [n + by / 10, n - by / 10, n + 2 * by, n + by + 1, n + by - 1])
  return {
    key: `tenmore:${more ? 'more' : 'less'}`,
    text: `Pop the number that is 10 ${more ? 'more' : 'less'} than ${n}`,
    say: `Pop the number that is 10 ${more ? 'more' : 'less'} than ${n}!`,
    face: text(n + by),
    // Going the wrong way is the likeliest slip.
    others: fewOf([n - by, ...near], n + by, 1, 109).map(text),
    guide: 'pop-ten',
    strip: [...[n - 2 * by, n - by, n].filter((m) => m >= 1 && m <= 100), null].map(tile),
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
    case 7:
      return ask(range(1, 19), (n) => numberKey(n + 1)).map((n) => nextTarget(n, rng))
    case 8:
      return ask(TO_100, (n) => `num:${n}`).map((n) => hundredTarget(n, rng, voice))
    case 9: {
      const shown = range(11, 45).filter((n) => drawn(n) && rods(n) !== n % 10)
      return ask(shown, (n) => `blocks:${n}`).map((n) => blocksTarget(n, rng))
    }
    case 10:
      return ask(range(1, 10), (n) => `numword:${n}`).map((n) => wordTarget(n, rng, voice))
    case 11: {
      const kinds: Between[] = ['20', 'ten', '100']
      const from = {
        '20': shuffle(rng, range(3, 18)),
        ten: shuffle(rng, range(30, 90, 10)),
        '100': shuffle(
          rng,
          range(22, 97).filter((n) => n % 10 > 1 && n % 10 < 9),
        ),
      }
      return ask(kinds, (kind) => `between:${kind}`).map((kind) => betweenTarget(from[kind].pop()!, kind, rng))
    }
    default: {
      const numbers = shuffle(rng, range(21, 79))
      const answers = new Set<number>()
      return ask([true, false], (more) => `tenmore:${more ? 'more' : 'less'}`).map((more) => {
        // Two questions with the same answer would look like the same one twice.
        const n = numbers.find((m) => !answers.has(m + (more ? 10 : -10)))!
        numbers.splice(numbers.indexOf(n), 1)
        answers.add(n + (more ? 10 : -10))
        return tenTarget(n, more, rng)
      })
    }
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

type Sum = { a: number; b: number; plus: boolean; /** A third number to add. */ c?: number }

const made = ({ a, b, c = 0, plus }: Sum): number => (plus ? a + b + c : a - b)

function sumFace(sum: Sum): Face {
  const { a, b, c, plus } = sum
  return {
    kind: 'text',
    text: `${a} ${plus ? '+' : '−'} ${b}${c === undefined ? '' : ` + ${c}`}`,
    say: `${a} ${plus ? 'plus' : 'take away'} ${b}${c === undefined ? '' : ` plus ${c}`} makes ${made(sum)}`,
    told: `= ${made(sum)}`,
  }
}

type SumLevel = {
  pool: Sum[]
  targets: number[]
  near: number
  /** How a number to make is followed; the first levels are the number bonds, tracked together with that game. */
  key: string
  guide?: string
}

const adds = (parts: number[], most: number): Sum[] =>
  parts.flatMap((a) => parts.filter((b) => a + b <= most).map((b) => ({ a, b, plus: true })))
const takes = (from: number[], away: number[]): Sum[] =>
  from.flatMap((a) => away.filter((b) => b < a).map((b) => ({ a, b, plus: false })))

/** Every sum of the kind a level uses, and the numbers it asks to be made. */
function sumsFor(level: number): SumLevel {
  switch (level) {
    case 1:
      return { pool: adds(range(0, 5), 6), targets: range(2, 5), near: 1, key: 'bond' }
    case 2:
      return { pool: adds(range(0, 10), 11), targets: range(6, 10), near: 1, key: 'bond' }
    case 3:
      return { pool: takes(range(2, 10), range(1, 9)), targets: range(1, 7), near: 1, key: 'make' }
    case 4:
      return {
        pool: [...adds(range(1, 9), 10), ...takes(range(2, 10), range(1, 9))],
        targets: range(3, 8),
        near: 1,
        key: 'make',
      }
    case 5:
      return { pool: adds(range(2, 10), 20), targets: range(11, 18), near: 2, key: 'make' }
    case 6:
      return { pool: takes(range(11, 20), range(2, 10)), targets: range(4, 12), near: 2, key: 'make' }
    case 7:
      return {
        pool: [...adds(range(10, 90, 10), 100), ...takes(range(20, 90, 10), range(10, 80, 10))],
        targets: range(20, 80, 10),
        near: 20,
        key: 'make',
      }
    case 8: {
      // Doubles, and one more than a double: 6 + 6, 6 + 7.
      const parts = range(2, 10)
      const pool = parts.flatMap((a) => parts.filter((b) => Math.abs(a - b) <= 1).map((b) => ({ a, b, plus: true })))
      return { pool, targets: range(6, 19), near: 2, key: 'double' }
    }
    default: {
      // Three numbers, the first two or the last two of which often make ten or a double.
      const parts = range(1, 6)
      const pool = parts.flatMap((a) => parts.flatMap((b) => parts.map((c) => ({ a, b, c, plus: true }))))
      return { pool, targets: range(6, 12), near: 1, key: 'three', guide: 'sumpop-three' }
    }
  }
}

function sumTarget(n: number, { pool, near, key, guide }: SumLevel, rng: Rng): PopTarget {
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
    key: `${key}:${n}`,
    text: `Pop the sums that make ${n}`,
    say: `Pop the sums that make ${n}!`,
    face: sumFace(rights[0]),
    rights: rights.map(sumFace),
    others: [...close.slice(0, 5), ...far.slice(0, 2)].map(sumFace),
    guide,
  }
}

/** ? + 4 = 9, or 4 + ? = 9. */
function gapFace(missing: number, other: number, first: boolean): Face {
  const whole = missing + other
  return {
    kind: 'text',
    text: first ? `? + ${other} = ${whole}` : `${other} + ? = ${whole}`,
    say: `${first ? missing : other} plus ${first ? other : missing} makes ${whole}, so that one is missing ${missing}`,
    told: `? = ${missing}`,
  }
}

function gapTarget(n: number, rng: Rng): PopTarget {
  const faces = (missing: number) =>
    range(1, 10 - missing).flatMap((other) => [gapFace(missing, other, true), gapFace(missing, other, false)])
  const close = [n - 1, n + 1, n + 2, n - 2].filter((m) => m >= 1 && m <= 9)
  return {
    key: `missing:${n}`,
    text: `Pop the sums that are missing ${n}`,
    say: `Pop the sums that are missing ${n}!`,
    face: faces(n)[0],
    rights: faces(n),
    others: shuffle(
      rng,
      close.flatMap((m) => sample(rng, faces(m), 2)),
    ),
    guide: 'sumpop-missing',
  }
}

/** 23 + 4 and 29 − 2 make 27: the tens stay as they are. */
function onesTarget(n: number, rng: Rng): PopTarget {
  const making = (m: number): Sum[] => [
    ...range(1, m % 10).map((b) => ({ a: m - b, b, plus: true })),
    ...range(1, 9 - (m % 10)).map((b) => ({ a: m + b, b, plus: false })),
  ]
  const close = [n - 1, n + 1, n - 10, n + 10].filter((m) => m > 10 && m % 10 !== 0)
  return bigTarget(n, making, close, 'sumpop-ones', rng)
}

/** 23 + 40 and 93 − 30 make 63: the ones stay as they are. */
function tensTarget(n: number, rng: Rng): PopTarget {
  const making = (m: number): Sum[] => [
    ...range(10, m - 1, 10)
      .filter((b) => m - b > 10)
      .map((b) => ({ a: m - b, b, plus: true })),
    ...range(10, 90, 10)
      .filter((b) => m + b < 100)
      .map((b) => ({ a: m + b, b, plus: false })),
  ]
  const close = [n - 10, n + 10, n + 1, n - 1].filter((m) => m > 20 && m < 100 && m % 10 !== 0)
  return bigTarget(n, making, close, 'sumpop-tens', rng)
}

function bigTarget(n: number, making: (m: number) => Sum[], close: number[], guide: string, rng: Rng): PopTarget {
  const rights = making(n)
  return {
    key: `make:${n}`,
    text: `Pop the sums that make ${n}`,
    say: `Pop the sums that make ${n}!`,
    face: sumFace(rights[0]),
    rights: rights.map(sumFace),
    others: shuffle(
      rng,
      close.flatMap((m) => sample(rng, making(m), 2)),
    ).map(sumFace),
    guide,
  }
}

/** Numbers to make in one round of Sum Pop: no number twice running. */
export function makeSumRound(level: number, rng: Rng, weigh: Weigh = evenly, count = POP_TARGETS): PopTarget[] {
  const ask = (targets: number[], key: string) =>
    chooseRound(rng, targets, (n) => weigh(`${key}:${n}`), count, { again: true })
  if (level === 10) return ask(range(2, 7), 'missing').map((n) => gapTarget(n, rng))
  if (level === 11) {
    const targets = range(23, 78).filter((n) => n % 10 >= 3 && n % 10 <= 8)
    return ask(targets, 'make').map((n) => onesTarget(n, rng))
  }
  if (level >= 12) {
    const targets = range(41, 89).filter((n) => n % 10 >= 1)
    return ask(targets, 'make').map((n) => tensTarget(n, rng))
  }
  const sums = sumsFor(level)
  return ask(sums.targets, sums.key).map((n) => sumTarget(n, sums, rng))
}
