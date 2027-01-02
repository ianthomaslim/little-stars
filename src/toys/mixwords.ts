/** What is said at the Mix-Up Book. */
import { ALL_MIXES, nameSay, type Beast } from './mixups'

export const MIX_SAYS = {
  how: 'Turn the pages, and mix up the animals!',
  wish: 'Can you make this one?',
  made: 'You made it!',
  real: 'That is a real animal!',
  past: 'That was a real animal, long, long ago!',
  tale: 'That one comes from a fairy tale!',
  zoo: 'Welcome to the mixed-up zoo!',
} as const

/** What is said when all three strips belong together. */
export const realSay = (beast: Beast): string =>
  beast === 'unicorn' ? MIX_SAYS.tale : beast === 'dinosaur' ? MIX_SAYS.past : MIX_SAYS.real

/** Everything that can be said here, for the recordings. */
export const MIX_LINES: readonly string[] = [...Object.values(MIX_SAYS), ...ALL_MIXES.map(nameSay)]
