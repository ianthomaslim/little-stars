/** Engines, wind and storms. In space nobody would hear a thing, but that would be no fun. */
import { hiss, play, sfx } from '../lib/sfx'
import type { WorldId } from './space'

/** The engine: it starts low, and goes up with the rocket. */
export const liftOff = (): void => {
  hiss([
    { freq: 160, to: 420, dur: 2.4, gain: 0.2, tight: 0.6 },
    { at: 0.25, freq: 700, to: 2200, dur: 2, gain: 0.06, tight: 0.7 },
  ])
  void play([{ freq: 52, to: 120, dur: 2.2, wave: 'triangle', gain: 0.2 }])
}
/** A radio beep, higher with every number. */
export const count = (n: number): void =>
  void play([{ freq: 480 + (5 - n) * 60, dur: 0.12, wave: 'square', gain: 0.03 }])
export const arrive = (): void => {
  hiss([{ freq: 900, to: 200, dur: 0.9, gain: 0.08, tight: 0.8 }])
  void play([
    { freq: 523, at: 0.55, dur: 0.16, wave: 'triangle', gain: 0.1 },
    { freq: 784, at: 0.7, dur: 0.3, wave: 'triangle', gain: 0.1 },
  ])
}
export const bump = (): void => void sfx.boing()
/** Up, for as long as the jump takes: on the Moon it is a long, slow whistle. */
export const jump = (ms: number): void =>
  void play([
    { freq: 300, to: 760, dur: ms / 2000, wave: 'sine', gain: 0.07 },
    { freq: 760, to: 300, at: ms / 2000, dur: ms / 2000, wave: 'sine', gain: 0.05 },
  ])
export const land = (): void => {
  hiss([{ freq: 500, to: 180, dur: 0.16, gain: 0.07 }])
  void play([{ freq: 130, to: 70, dur: 0.1, wave: 'triangle', gain: 0.12 }])
}
export const float = (): void =>
  hiss([
    { freq: 380, to: 900, dur: 0.7, gain: 0.05, tight: 2.5 },
    { at: 0.6, freq: 900, to: 420, dur: 0.8, gain: 0.05, tight: 2.5 },
  ])

const THINGS: Record<WorldId, () => void> = {
  mercury: () => {
    hiss([{ freq: 2400, to: 500, dur: 0.55, gain: 0.05, tight: 1.6 }])
    void play([{ freq: 150, to: 44, at: 0.52, dur: 0.3, wave: 'triangle', gain: 0.24 }])
  },
  venus: () => {
    sfx.rumble()
    hiss([{ at: 0.35, freq: 300, to: 900, dur: 0.9, gain: 0.1, tight: 0.7 }])
  },
  earth: () => sfx.splash(),
  moon: () => sfx.chime(5),
  mars: () =>
    void play(
      [0, 0.16, 0.3, 0.52, 0.62, 0.9].map((at, n) => ({
        freq: [880, 1180, 980, 1320, 1040, 1480][n],
        at,
        dur: 0.09,
        wave: 'square' as const,
        gain: 0.025,
      })),
    ),
  jupiter: () =>
    hiss([
      { freq: 240, to: 620, dur: 1, gain: 0.14, tight: 1.4 },
      { at: 0.8, freq: 620, to: 200, dur: 1.1, gain: 0.12, tight: 1.4 },
    ]),
  saturn: () => {
    for (const [n, step] of [1, 5, 3, 8, 6, 10].entries()) setTimeout(() => sfx.tinkle(step), n * 110)
  },
  uranus: () =>
    void play([
      { freq: 220, to: 440, dur: 0.5, wave: 'sine', gain: 0.09 },
      { freq: 440, to: 220, at: 0.5, dur: 0.6, wave: 'sine', gain: 0.09 },
    ]),
  neptune: () =>
    hiss([
      { freq: 600, to: 1700, dur: 0.8, gain: 0.08, tight: 3 },
      { at: 0.7, freq: 1700, to: 700, dur: 1, gain: 0.08, tight: 3 },
    ]),
}
export const wake = (id: WorldId): void => THINGS[id]()
