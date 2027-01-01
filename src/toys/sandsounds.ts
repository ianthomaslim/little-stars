/** What is heard in Magic Sand: soft, and never the same for long. */
import { hiss, play, sfx } from '../lib/sfx'
import type { Tool } from './sand'
import type { FriendKind } from './sandlife'

/** So often something is heard while she pours, in milliseconds. */
export const EVERY: Record<Tool, number> = {
  sand: 85,
  water: 95,
  seeds: 150,
  snow: 260,
  sun: 420,
  stone: 110,
  broom: 190,
  friend: 9999,
}

const some = (from: number, to: number) => from + Math.random() * (to - from)

export const sounds = {
  /** One moment of pouring. */
  pouring: (tool: Tool): void => {
    switch (tool) {
      case 'sand':
        return hiss([{ dur: 0.16, freq: some(4200, 5600), gain: 0.028, tight: 0.7 }])
      case 'water':
        play([{ freq: some(420, 760), to: some(800, 1300), dur: 0.07, gain: 0.05 }])
        return hiss([{ dur: 0.14, freq: 1500, gain: 0.018, tight: 0.7 }])
      case 'seeds':
        return void play([{ freq: some(900, 1300), dur: 0.035, wave: 'triangle', gain: 0.05 }])
      case 'snow':
        return void play([{ freq: [1568, 1760, 2093, 2349][Math.floor(Math.random() * 4)], dur: 0.5, gain: 0.022 }])
      case 'sun':
        return void play([{ freq: [392, 494, 587, 784][Math.floor(Math.random() * 4)], dur: 0.9, gain: 0.03 }])
      case 'stone':
        return hiss([{ dur: 0.05, freq: some(700, 1100), gain: 0.06, tight: 1.4 }])
      case 'broom':
        return void sfx.brushing(0.4)
    }
  },
  /** A flower opens: each one has a note of its own. */
  bloom: (n: number) => void sfx.tinkle([1, 3, 5, 6, 8, 10][n % 6]),
  friend: (kind: FriendKind) => {
    if (kind === 'duck') sfx.quack()
    else if (kind === 'frog') sfx.ribbit()
    else if (kind === 'crab') sfx.clink(0.5)
    else sfx.squeak(0.3)
  },
}
