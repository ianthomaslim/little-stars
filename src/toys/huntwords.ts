/** What Twinkle says at Go and Find. */
import { SEEKS, WAYS, type Seek } from './hunt'

export const findSay = (seek: Seek): string => `Find ${seek.what}!`

export const HUNT_SAYS = {
  how: 'I am looking for treasures in your home. Tap the bag!',
  ask: 'If it is not yours, ask first.',
  wait: 'I will wait here. Tap the green button when you have it.',
  another: 'All right, something else!',
  show: 'You are back! Hold it up, and let me see.',
  tidy: 'Five treasures! Now everything goes back to its place. Tap the button when it is tidy.',
  five: 'All tidy! Give me five!',
  end: 'That was a lovely hunt. See you next time!',
} as const

/** What she is asked about it. There is no wrong answer: it is for talking. */
export const HUNT_ASKS = [
  'What is it called?',
  'Where did you find it?',
  'What can you do with it?',
  'What colours does it have?',
  'How does it feel in your hands?',
  'Who else likes it?',
  'Is it old or new?',
] as const

/** What follows when she has told it. */
export const HUNT_THANKS = [
  'Oh, how interesting!',
  'What a beautiful thing!',
  'I have never seen one like that!',
  'Thank you for showing me!',
  'What a good find!',
] as const

/** Everything that can be said here, for the recordings. */
export const HUNT_LINES: readonly string[] = [
  ...Object.values(HUNT_SAYS),
  ...HUNT_ASKS,
  ...HUNT_THANKS,
  ...SEEKS.map(findSay),
  ...WAYS.map(({ say }) => say),
]
