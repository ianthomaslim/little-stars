import { randInt, shuffle, type Rng } from '../lib/random'

/**
 * Two wrong numbers to go with the right one: both smaller, both bigger, or one of each, by chance. If it were always
 * one of each, the one in the middle would be right every time, and nobody would have to count. Those in `sure` are
 * always among them.
 */
export function twoWrong(rng: Rng, right: number, near: readonly number[], sure: readonly number[] = []): number[] {
  const good = (all: readonly number[]) => [...new Set(all)].filter((n) => n > 0 && n !== right)
  const first = good(sure).slice(0, 2)
  const rest = shuffle(
    rng,
    good(near).filter((n) => !first.includes(n)),
  )
  const below = rest.filter((n) => n < right)
  const above = rest.filter((n) => n > right)
  const need = 2 - first.length
  const wanted = randInt(rng, 0, 2) - first.filter((n) => n < right).length
  const few = Math.min(Math.max(wanted, need - above.length, 0), need, below.length)
  return [...first, ...below.slice(0, few), ...above.slice(0, need - few)]
}
