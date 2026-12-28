/** What the Chinese games share: which characters come when, and what the voice says around them. */
import { CHARACTER_SETS, FIRST_CHARACTER_SETS, zhClip, zhPhrase, type Chinese } from '../data/chinese'
import type { Line } from '../lib/clips'
import { shuffle, type Rng } from '../lib/random'

/** A word she knows by ear, and a character she knows by sight. The two reading games share the characters. */
export const wordKey = (word: Chinese): string => `zh:${word.hanzi}`
export const characterKey = (character: Chinese): string => `zi:${character.hanzi}`

/**
 * Which set of characters a level of the reading games brings, counted from
 * 0. The first eight sets are the first eight levels. The others come after
 * the levels that put those forty together, the first of them at `second`.
 */
export function setAt(level: number, second: number): number | null {
  if (level <= FIRST_CHARACTER_SETS) return level - 1
  const set = FIRST_CHARACTER_SETS + level - second
  return level >= second && set < CHARACTER_SETS.length ? set : null
}

/** The characters asked for while a set is new: its own, and those of the set before it. */
export const withSet = (set: number): Chinese[] =>
  CHARACTER_SETS.slice(Math.max(0, set - 1), set + 1).flatMap(({ words }) => words)

const letters = (word: Chinese) => word.id.replace(/[1-5]/g, '')

/**
 * Whether one can stand beside another without being right as well. Fish and
 * rain are told apart by their tone alone (yú, yǔ), too fine a thing to be
 * caught out by, and some are said exactly the same: 木 and 目, 十 and 石.
 */
export const clearOf = (target: Chinese, other: Chinese): boolean =>
  other === target || letters(other) !== letters(target)

/** Other characters to put beside one: those of the same round first, so that they have to be told apart. */
export function othersOf(
  rng: Rng,
  target: Chinese,
  round: readonly Chinese[],
  pool: readonly Chinese[],
  count: number,
  close: (a: Chinese, b: Chinese) => boolean = () => false,
): Chinese[] {
  const different = [...new Set([...shuffle(rng, round), ...shuffle(rng, pool)])].filter((other) => other !== target)
  const near = different.filter((other) => close(other, target))
  return [...new Set([...near.slice(0, 2), ...different])].slice(0, count)
}

/** The word as it is said; twice over, with a breath in between; and by itself with the praise that follows it. */
export const said = (word: Chinese): Line => [zhClip(word.id)]
export const saidTwice = (line: Line): Line => [...line, 480, ...line]

/** "A new friend! māo... māo." */
export const meetWord = (line: Line): Line => [zhPhrase('friend'), 420, ...saidTwice(line)]

/** "This is gǒu." */
export const thisIsWord = (line: Line): Line => [zhPhrase('this'), 60, ...line]
