/** The friends: what they have on, and how each of them is spoken of. */
import type { Outfit, Pose } from '../books/people'
import type { Feeling } from './feelings'
import type { Friend } from './heads'

type Role = {
  /** "The bear has lost his ball." */
  he: boolean
  wears?: Outfit
  /** How high the voice is when somebody is tickled: 1 for the smallest. */
  voice: number
}

export const CAST: Record<Friend, Role> = {
  bear: { he: true, wears: 'overalls-blue', voice: 0.15 },
  rabbit: { he: false, wears: 'dress-pink', voice: 0.8 },
  cat: { he: false, wears: 'dress-blue', voice: 0.7 },
  dog: { he: true, wears: 'shirt-red', voice: 0.35 },
  fox: { he: false, wears: 'overalls-green', voice: 0.6 },
  panda: { he: true, wears: 'shirt-yellow', voice: 0.3 },
  tiger: { he: true, wears: 'shirt-blue', voice: 0.2 },
  monkey: { he: true, wears: 'overalls-red', voice: 0.55 },
  frog: { he: false, wears: 'dress-purple', voice: 0.65 },
  // The teacher.
  lion: { he: false, wears: 'shirt-white', voice: 0 },
}

/** How somebody holds themselves who feels like this. */
export const POSE_OF: Record<Feeling, Pose> = {
  happy: 'stand',
  glad: 'cheer',
  calm: 'stand',
  sad: 'droop',
  crying: 'cry',
  angry: 'hips',
  cross: 'hips',
  scared: 'gasp',
  tired: 'droop',
  surprised: 'gasp',
  proud: 'hips',
  shy: 'shy',
  sorry: 'droop',
  puzzled: 'stand',
  asleep: 'doze',
}
