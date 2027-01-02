/** What is said at the Mix-Up Book. */
import { ALL_MIXES, nameSay } from './mixups'

export const MIX_SAYS = {
  how: 'Turn the pages, and mix up the animals!',
  wish: 'Can you make this one?',
  made: 'You made it!',
  real: 'That is a real animal!',
  zoo: 'Welcome to the mixed-up zoo!',
} as const

/** Everything that can be said here, for the recordings. */
export const MIX_LINES: readonly string[] = [...Object.values(MIX_SAYS), ...ALL_MIXES.map(nameSay)]
