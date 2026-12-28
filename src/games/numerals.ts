/** Number choices shared by the counting, bonds and sums games. */
import { shuffle, type Rng } from '../lib/random'
import { glyph, type Choice } from './types'

export function range(min: number, max: number): number[] {
  return Array.from({ length: Math.max(0, max - min + 1) }, (_, i) => min + i)
}

/** The same two digits the other way round: 34 and 43. */
export const swapped = (n: number): number => (n % 10) * 10 + Math.floor(n / 10)

/** The first few of these that may stand beside the right number: inside the limits, and each one once. */
export function wrongFrom(right: number, count: number, min: number, max: number, candidates: number[]): number[] {
  const wrong: number[] = []
  for (const n of candidates) {
    if (wrong.length === count) break
    if (n !== right && n >= min && n <= max && !wrong.includes(n)) wrong.push(n)
  }
  return wrong
}

/**
 * The right number plus wrong ones, shuffled. Wrong answers come from `extra`
 * first (tempting mistakes), then numbers close by, then anything in range.
 */
export function numberChoices(
  rng: Rng,
  right: number,
  count: number,
  min: number,
  max: number,
  extra: number[] = [],
): { choices: Choice[]; answer: number } {
  const near = [right - 1, right + 1, right - 2, right + 2].filter((n) => n >= min && n <= max)
  const wide = range(min, max).filter((n) => n !== right && !near.includes(n))
  const candidates = [...shuffle(rng, extra), ...shuffle(rng, near), ...shuffle(rng, wide)]
  const wrong = wrongFrom(right, count - 1, min, max, candidates)
  return numeralChoices(rng, right, wrong)
}

/** The right number and exactly these wrong ones, shuffled. */
export function numeralChoices(rng: Rng, right: number, wrong: number[]): { choices: Choice[]; answer: number } {
  const numbers = shuffle(rng, [right, ...wrong])
  return {
    choices: numbers.map((n) => ({ key: String(n), visual: glyph(String(n)), wrongSay: `That is the number ${n}.` })),
    answer: numbers.indexOf(right),
  }
}

/** "1 is", "4 are": how many of the ones that were just talked about. */
export const areOf = (n: number): string => `${n} ${n === 1 ? 'is' : 'are'}`

/** "1 place is full", "4 places are full", in a ten frame. */
export const placesFull = (n: number): string => `${n} ${n === 1 ? 'place is' : 'places are'} full`
