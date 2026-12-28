/** What the Chinese games share: which characters come when, and what the voice says around them. */
import { CHARACTER_SETS, CHARACTERS, zhClip, zhPhrase, type Chinese } from '../data/chinese'
import type { Line } from '../lib/clips'
import { shuffle, type Rng } from '../lib/random'

/** A word she knows by ear, and a character she knows by sight. The two reading games share the characters. */
export const wordKey = (word: Chinese): string => `zh:${word.hanzi}`
export const characterKey = (character: Chinese): string => `zi:${character.hanzi}`

/** The characters of a level of the reading games: a new set, together with the one before it. */
export function charactersAt(level: number): Chinese[] {
  const sets = CHARACTER_SETS.map((set) => set.words)
  if (level > sets.length) return CHARACTERS
  return level === 1 ? sets[0] : [...sets[level - 2], ...sets[level - 1]]
}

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
