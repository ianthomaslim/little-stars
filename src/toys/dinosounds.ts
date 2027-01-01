/** What a dinosaur sounded like nobody knows. These are guesses, big and friendly, a different one for each. */
import { hiss, play, sfx } from '../lib/sfx'
import type { DinoId } from './dinos'

const CALLS: Record<DinoId, () => void> = {
  rex: () => {
    play([
      { freq: 92, to: 150, dur: 0.22, wave: 'sawtooth', gain: 0.07 },
      { freq: 150, to: 58, at: 0.2, dur: 0.62, wave: 'sawtooth', gain: 0.075 },
      { freq: 210, to: 96, at: 0.16, dur: 0.6, wave: 'triangle', gain: 0.11 },
    ])
    hiss([{ at: 0.12, dur: 0.6, freq: 420, to: 180, gain: 0.05, tight: 0.9 }])
  },
  trike: () => {
    play([
      { freq: 150, to: 112, dur: 0.3, wave: 'sawtooth', gain: 0.055 },
      { freq: 132, to: 176, at: 0.34, dur: 0.34, wave: 'sawtooth', gain: 0.055 },
    ])
    hiss([{ at: 0.7, dur: 0.22, freq: 900, to: 500, gain: 0.05 }])
  },
  stego: () =>
    void play([
      { freq: 196, to: 131, dur: 0.44, wave: 'triangle', gain: 0.14 },
      { freq: 98, to: 82, at: 0.1, dur: 0.5, wave: 'sawtooth', gain: 0.03 },
    ]),
  long: () =>
    void play([
      { freq: 74, to: 104, dur: 0.6, wave: 'triangle', gain: 0.17 },
      { freq: 148, to: 208, dur: 0.6, wave: 'sine', gain: 0.1 },
      { freq: 104, to: 70, at: 0.58, dur: 0.7, wave: 'triangle', gain: 0.17 },
      { freq: 208, to: 140, at: 0.58, dur: 0.7, wave: 'sine', gain: 0.1 },
    ]),
  ankylo: () =>
    void play([
      { freq: 120, to: 95, dur: 0.2, wave: 'sawtooth', gain: 0.06 },
      { freq: 120, to: 88, at: 0.26, dur: 0.3, wave: 'sawtooth', gain: 0.06 },
      { freq: 70, to: 46, at: 0.62, dur: 0.16, wave: 'triangle', gain: 0.2 },
    ]),
  para: () =>
    void play([
      { freq: 233, to: 294, dur: 0.3, wave: 'triangle', gain: 0.13 },
      { freq: 466, to: 588, dur: 0.3, wave: 'sine', gain: 0.05 },
      { freq: 294, to: 220, at: 0.3, dur: 0.62, wave: 'triangle', gain: 0.13 },
      { freq: 588, to: 440, at: 0.3, dur: 0.62, wave: 'sine', gain: 0.05 },
    ]),
  ptero: () =>
    void play([
      { freq: 880, to: 1320, dur: 0.13, wave: 'triangle', gain: 0.07 },
      { freq: 1320, to: 760, at: 0.13, dur: 0.28, wave: 'triangle', gain: 0.07 },
      { freq: 980, to: 1400, at: 0.5, dur: 0.1, wave: 'triangle', gain: 0.055 },
      { freq: 1400, to: 820, at: 0.6, dur: 0.24, wave: 'triangle', gain: 0.055 },
    ]),
  raptor: () =>
    void play([
      { freq: 520, to: 740, dur: 0.09, wave: 'triangle', gain: 0.1 },
      { freq: 560, to: 800, at: 0.14, dur: 0.09, wave: 'triangle', gain: 0.1 },
      { freq: 600, to: 380, at: 0.28, dur: 0.22, wave: 'triangle', gain: 0.1 },
    ]),
}
export const call = (id: DinoId): void => CALLS[id]()

/** Three good bites. */
export const eat = (): void => {
  for (const at of [0, 0.32, 0.64]) hiss([{ at, dur: 0.11, freq: 1300, to: 700, gain: 0.06, tight: 1 }])
  sfx.munch()
}
/** Heavy feet. */
export const stamp = (): void =>
  void play([
    { freq: 78, to: 44, dur: 0.18, wave: 'triangle', gain: 0.22 },
    { freq: 72, to: 42, at: 0.34, dur: 0.18, wave: 'triangle', gain: 0.2 },
  ])
/** Bones that shake. */
export const rattle = (): void =>
  void play(
    [0, 0.07, 0.15, 0.22, 0.31].map((at, n) => ({
      freq: [820, 980, 740, 1060, 880][n],
      to: 520,
      at,
      dur: 0.05,
      wave: 'triangle' as const,
      gain: 0.07,
    })),
  )
