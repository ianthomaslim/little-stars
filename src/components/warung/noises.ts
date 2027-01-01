/** What is heard in the shop: notes and coins on the counter, a packet that rustles, a bite of a cracker. */
import { hiss, play } from '../../lib/sfx'

const from = (low: number, high: number) => low + Math.random() * (high - low)

/** So many short, dry cracks, close together. */
const cracks = (count: number, seconds: number, gain: number, freq: number) =>
  Array.from({ length: count }, (_, i) => ({
    at: (i / count) * seconds + from(0, 0.02),
    dur: from(0.02, 0.045),
    freq: freq * from(0.7, 1.3),
    gain: gain * from(0.6, 1),
    tight: 1.4,
  }))

export const noises = {
  /** A note slides over the wood. */
  paper: () => hiss([{ freq: 2600, to: 1500, dur: 0.13, gain: 0.07 }]),
  /** A coin lands and comes to rest. */
  coin: () => {
    play(
      [0, 0.09, 0.15, 0.19].flatMap((at, i) => [
        { freq: 2350, at, dur: 0.12, gain: 0.07 / (i + 1) },
        { freq: 3720, at, dur: 0.08, gain: 0.04 / (i + 1) },
      ]),
    )
  },
  money: (coin: boolean) => (coin ? noises.coin() : noises.paper()),
  /** Counted again: each one a little higher. */
  tick: (n: number) => void play([{ freq: 520 + n * 55, dur: 0.08, wave: 'triangle', gain: 0.1 }]),
  bell: () => {
    play([
      { freq: 1760, dur: 0.9, gain: 0.13 },
      { freq: 3520, dur: 0.5, gain: 0.045 },
      { freq: 5270, dur: 0.25, gain: 0.02 },
    ])
  },
  /** Kriuk! */
  crunch: () =>
    hiss([...cracks(9, 0.2, 0.17, 2300), ...cracks(5, 0.12, 0.1, 1200).map((c) => ({ ...c, at: c.at + 0.24 }))]),
  /** The strings of packets swing against each other. */
  rustle: () => hiss(cracks(12, 0.42, 0.055, 4200)),
  /** Sweets roll in the jar. */
  sweets: () => {
    play(
      Array.from({ length: 6 }, (_, i) => ({
        freq: from(1300, 2100),
        at: i * 0.05 + from(0, 0.02),
        dur: 0.05,
        wave: 'triangle' as const,
        gain: 0.05,
      })),
    )
  },
  /** The little lizard: ck, ck, ck! */
  gecko: () => {
    play(
      Array.from({ length: 5 }, (_, i) => ({
        freq: 1500 - i * 40,
        to: 820,
        at: i * 0.11,
        dur: 0.045,
        wave: 'triangle' as const,
        gain: 0.1,
      })),
    )
  },
  /** The lid of the tin. */
  lid: () => {
    play([
      { freq: 620, to: 540, dur: 0.16, wave: 'triangle', gain: 0.1 },
      { freq: 1490, dur: 0.12, gain: 0.05 },
    ])
  },
  /** The iron shutter comes down. */
  shutter: () =>
    hiss(
      Array.from({ length: 14 }, (_, i) => ({ at: i * 0.075, dur: 0.05, freq: 900 - i * 22, gain: 0.07, tight: 1.1 })),
    ),
}
