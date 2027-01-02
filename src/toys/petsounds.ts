/** What the pet says, and its lullaby. */
import { hiss, play, sfx } from '../lib/sfx'
import type { Pet } from './petlook'

export const voiceOf: Record<Pet, () => void> = {
  /** Two small, high barks. */
  puppy: () => {
    for (const at of [0, 0.24]) {
      play([
        { freq: 380, to: 760, at, dur: 0.05, wave: 'triangle', gain: 0.13 },
        { freq: 760, to: 330, at: at + 0.045, dur: 0.1, wave: 'triangle', gain: 0.15 },
        { freq: 390, to: 190, at: at + 0.04, dur: 0.11, wave: 'sawtooth', gain: 0.03 },
      ])
      hiss([{ at: at + 0.02, dur: 0.09, freq: 1100, to: 600, gain: 0.05, tight: 1.2 }])
    }
  },
  kitten: () =>
    void play([
      { freq: 520, to: 930, dur: 0.17, wave: 'triangle', gain: 0.1 },
      { freq: 930, to: 860, at: 0.16, dur: 0.16, wave: 'triangle', gain: 0.1 },
      { freq: 860, to: 560, at: 0.31, dur: 0.24, wave: 'triangle', gain: 0.085 },
      { freq: 1560, to: 1720, at: 0.14, dur: 0.2, wave: 'sine', gain: 0.02 },
    ]),
  bunny: () =>
    void play([
      { freq: 1250, to: 1560, dur: 0.07, wave: 'sine', gain: 0.07 },
      { freq: 1390, to: 1710, at: 0.13, dur: 0.07, wave: 'sine', gain: 0.07 },
      { freq: 1310, to: 1600, at: 0.26, dur: 0.09, wave: 'sine', gain: 0.06 },
    ]),
}
/** When it is stroked: the cat purrs, and the others are glad in their own way. */
export const gladOf: Record<Pet, () => void> = {
  puppy: () => void hiss([0, 0.2, 0.4].map((at) => ({ at, dur: 0.12, freq: 900, to: 1500, gain: 0.03, tight: 0.8 }))),
  kitten: () => sfx.purr(),
  bunny: () =>
    void play([0, 0.09, 0.18].map((at) => ({ freq: 980, to: 1180, at, dur: 0.05, wave: 'sine' as const, gain: 0.05 }))),
}

/** "Twinkle, twinkle, little star": its first two lines, slowly. */
const SONG = [1, 1, 5, 5, 6, 6, 5, 0, 4, 4, 3, 3, 2, 2, 1, 0]
const BEAT_MS = 520
export const LULLABY_MS = SONG.length * BEAT_MS
export const lullaby = (): (() => void) =>
  sfx.marimba(SONG.flatMap((step, i) => (step ? [{ ms: i * BEAT_MS, step: step + 7 }] : [])))
