/** Short spoken phrases shared by the games. Kept warm, simple and varied. */
import { pick, type Rng } from '../lib/random'

const YES = ['Yes!', 'Well done!', 'Great job!', 'Super!', 'You got it!', 'Brilliant!', "That's right!"]
const TRY_AGAIN = ['Try again.', 'Have another go.', 'Not quite. Try again.', 'Nearly! Try again.']
const CHEERS = ['You did it!', 'Fantastic work!', 'What a star!', 'Amazing!', 'Wonderful!']

export const yes = (rng: Rng): string => pick(rng, YES)
export const tryAgain = (rng: Rng): string => pick(rng, TRY_AGAIN)
export const cheer = (rng: Rng): string => pick(rng, CHEERS)

/**
 * Picks from the items not yet used this round and not asked just before;
 * relaxes those rules only when it has to.
 */
export function freshPool<T>(
  items: readonly T[],
  topicOf: (item: T) => string,
  used: ReadonlySet<string>,
  last: string | null,
): readonly T[] {
  const unused = items.filter((item) => !used.has(topicOf(item)))
  if (unused.length > 0) return unused
  const notLast = items.filter((item) => topicOf(item) !== last)
  return notLast.length > 0 ? notLast : items
}
