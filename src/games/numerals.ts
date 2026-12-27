/** Number choices shared by the counting, bonds and sums games. */
import { shuffle, type Rng } from '../lib/random'
import { glyph, type Choice } from './types'

export function range(min: number, max: number): number[] {
  return Array.from({ length: Math.max(0, max - min + 1) }, (_, i) => min + i)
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
  const wrong: number[] = []
  for (const n of [...shuffle(rng, extra), ...shuffle(rng, near), ...shuffle(rng, wide)]) {
    if (wrong.length === count - 1) break
    if (n !== right && n >= min && n <= max && !wrong.includes(n)) wrong.push(n)
  }
  const numbers = shuffle(rng, [right, ...wrong])
  return {
    choices: numbers.map((n) => ({ key: String(n), visual: glyph(String(n)), wrongSay: `That is the number ${n}.` })),
    answer: numbers.indexOf(right),
  }
}
