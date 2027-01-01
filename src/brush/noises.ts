/** What is heard when something comes to life, and again when it is touched. */
import type { Noise } from '../data/brush'
import { sfx } from '../lib/sfx'

export const NOISES: Record<Noise, () => void> = {
  splash: sfx.splash,
  quack: sfx.quack,
  hop: () => sfx.hop(4),
  flutter: sfx.flutter,
  cheep: sfx.cheep,
  ding: sfx.ding,
  toot: sfx.toot,
  squeak: () => sfx.squeak(0.9),
  giggle: sfx.giggle,
  baa: sfx.baa,
  trot: sfx.trot,
  honk: sfx.honk,
  zoom: sfx.zoom,
  whoosh: sfx.whoosh,
  rumble: sfx.rumble,
  crackle: sfx.crackle,
  knock: sfx.knock,
  boing: sfx.boing,
  chime: () => [1, 3, 5, 8].forEach((step, i) => setTimeout(() => sfx.chime(step), i * 110)),
  rain: sfx.rain,
}
