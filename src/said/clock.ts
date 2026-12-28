/** What is said while she sets the clock, and about a time that is not the one asked for. */
import { FACE, LONGS, LONG_WORDS, makeClockRound, readOut, wrongTimeSay } from '../games/clock'
import { evenly } from '../lib/adapt'
import { randInt, type Rng } from '../lib/random'

export function clockSays(level: number, rng: Rng): string[] {
  return makeClockRound(level, rng, evenly).flatMap((task) => {
    if (task.kind === 'long')
      return [
        'Watch the long hand. Half way round is half an hour, and all the way round is one hour.',
        ...LONGS.flatMap((long) => {
          const words = LONG_WORDS[long]
          return [`${words}?`, `or ${words}?`, `That is ${words}. Tap ${words}.`, `Not ${words}. ${task.hint}`]
        }),
      ]
    const goal = readOut(task, task.target)
    const look = task.inNumbers ? 'The long hand counts in fives.' : 'The short hand shows the hour.'
    const times = Array.from({ length: 4 }, () => task.target + randInt(rng, 1, 11) * task.step)
    return [
      `${goal}. Now tap the green button.`,
      "Let's set it together. Watch the sky, and tap the arrow the hand shows.",
      `Let's set it together. ${look} Tap the arrow the hand shows, up to ${goal}.`,
      ...times.flatMap((time) => {
        const at = task.kind === 'day' ? time : time % FACE
        return [`${readOut(task, at)}.`, wrongTimeSay(task, at)]
      }),
    ]
  })
}
