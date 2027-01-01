/** What the things of Spot the Difference sound like when they do their trick, and the one picture they all share. */
import type { Noise } from '../../data/twinScenes'
import { sfx } from '../../lib/sfx'

export const NOISES: Record<Noise, () => void> = {
  boing: sfx.boing,
  ding: sfx.ding,
  pop: sfx.pop,
  quack: sfx.quack,
  honk: sfx.honk,
  baa: sfx.baa,
  tweet: sfx.tweet,
  squeak: () => sfx.squeak(0.5),
  bubbles: sfx.bubbles,
  whoosh: sfx.whoosh,
  toot: sfx.toot,
  knock: sfx.knock,
  purr: sfx.purr,
  splash: sfx.splash,
  rustle: sfx.rustle,
  cheep: sfx.cheep,
  zoom: sfx.zoom,
  tomtom: () => sfx.tomtom(0.7),
  giggle: sfx.giggle,
  puff: sfx.puff,
  tinkle: () => sfx.tinkle(4),
}

/** What a thing is doing: its trick, or a shake of the head. `n` counts, so that it can be done again. */
export type Busy = Readonly<Record<string, { does: 'trick' | 'no'; n: number }>>
