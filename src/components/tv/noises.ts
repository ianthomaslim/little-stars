/** What is heard in the studio: applause, a drum roll before the curtain opens, and the guests showing what they can do. */
import { hiss, play, sfx } from '../../lib/sfx'

/** What a guest does on the stage, named by the word for it. */
export type Act = 'sing' | 'dance' | 'paint' | 'run' | 'swim' | 'write' | 'sleep'
const ACTS: Record<string, Act> = {
  chang4ge1: 'sing',
  tiao4wu3: 'dance',
  hua4hua4: 'paint',
  pao3bu4: 'run',
  you2yong3: 'swim',
  xie3zi4: 'write',
  shui4jiao4: 'sleep',
}
export const actOf = (word: string): Act | null => ACTS[word] ?? null

const tune = (notes: readonly [freq: number, at: number][], dur: number) =>
  play(notes.map(([freq, at]) => ({ freq, at, dur, wave: 'triangle' as const, gain: 0.1 })))

const SHOW: Record<Act, () => unknown> = {
  sing: () =>
    tune(
      [
        [523, 0],
        [587, 0.22],
        [659, 0.44],
        [784, 0.66],
        [659, 0.98],
        [784, 1.2],
      ],
      0.34,
    ),
  dance: () =>
    tune(
      [
        [392, 0],
        [494, 0.18],
        [587, 0.36],
        [494, 0.54],
        [392, 0.72],
        [494, 0.9],
        [587, 1.08],
        [784, 1.26],
      ],
      0.16,
    ),
  paint: () => [0, 300, 620].forEach((ms) => setTimeout(() => sfx.brushing(0.5), ms)),
  run: () => sfx.trot(),
  swim: () => sfx.splash(),
  write: () => hiss([0, 0.13, 0.3, 0.44].map((at) => ({ at, dur: 0.09, freq: 3600, to: 2600, gain: 0.05 }))),
  sleep: () => sfx.snore(),
}

export const noises = {
  act: (act: Act) => void SHOW[act](),
  /** Many hands, none of them in time. */
  applause: () =>
    void hiss(
      Array.from({ length: 34 }, (_, i) => ({
        at: 0.045 * i + (i % 3) * 0.013,
        dur: 0.035,
        freq: 1500 + ((i * 617) % 1100),
        gain: 0.055 * (1 - i / 44),
        tight: 1.2,
      })),
    ),
  /** Something is going to happen. */
  roll: () =>
    void hiss(
      Array.from({ length: 16 }, (_, i) => ({ at: i * 0.05, dur: 0.045, freq: 420, gain: 0.03 + i * 0.006, tight: 1 })),
    ),
  /** One candle more. */
  candle: (n: number) => void sfx.chime(Math.min(n, 9)),
  blow: () => void sfx.puff(),
}
