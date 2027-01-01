/** What is heard in the lab: water, iron, glass, foam. All of it short and soft, like the other sounds. */
import { hiss, play, type Note } from '../lib/sfx'

const from = (low: number, high: number) => low + Math.random() * (high - low)

/** Bubbles coming up: little blips, each a bit higher than the one before. */
const blips = (count: number, seconds: number, gain = 0.06): Note[] =>
  Array.from({ length: count }, (_, i) => {
    const freq = 320 + i * 36 + from(0, 60)
    return { freq, to: freq * 1.9, at: (i / count) * seconds + from(0, 0.05), dur: 0.07, gain }
  })

/** Metal, glass and bells ring in several pitches at once, and these are not in step with each other. */
const ringing = (freq: number, ratios: number[], dur: number, gain: number): Note[] =>
  ratios.map((ratio, i) => ({ freq: freq * ratio, dur: dur / (1 + i * 0.7), gain: gain / (1 + i * 1.3) }))

export const noises = {
  /** Something flies from the tray to where it is tried out. */
  whoosh: () => hiss([{ freq: 700, to: 1600, dur: 0.24, gain: 0.035 }]),
  splash: () => {
    play([{ freq: 440, to: 130, dur: 0.16, gain: 0.15 }])
    hiss([
      { freq: 900, to: 320, dur: 0.4, gain: 0.13 },
      { at: 0.04, freq: 3000, to: 1100, dur: 0.3, gain: 0.05 },
    ])
  },
  bubbles: (count = 5, seconds = 0.8) => void play(blips(count, seconds)),
  /** Down on the sand. */
  thud: () => {
    play([{ freq: 135, to: 58, dur: 0.15, gain: 0.2 }])
    hiss([{ freq: 420, to: 180, dur: 0.16, gain: 0.05 }])
  },
  /** Up to the top it comes. */
  bob: () => void play([{ freq: 270, to: 560, dur: 0.16, gain: 0.11 }]),
  /** The magnet goes along its rail and down. */
  crane: () => hiss([{ freq: 260, to: 420, dur: 0.5, gain: 0.05, tight: 3 }]),
  /** Iron jumps to the magnet: clink! A nail is heard less than a hammer. */
  clink: (gain = 0.12) => void play(ringing(gain < 0.1 ? from(1900, 2500) : 1650, [1, 1.52, 2.4, 3.3], 0.22, gain)),
  /** The magnet touches something that does not care. */
  tock: () => void play([{ freq: 330, to: 210, dur: 0.07, wave: 'triangle', gain: 0.12 }]),
  rolling: (seconds: number) => {
    hiss([{ freq: 170, to: 330, dur: seconds, gain: 0.12, tight: 1.6 }])
    play(
      Array.from({ length: Math.round(seconds * 7) }, (_, i) => ({
        freq: from(120, 170),
        at: i / 7,
        dur: 0.04,
        gain: 0.035,
      })),
    )
  },
  /** Skittles fall over. */
  skittles: () =>
    void play(
      Array.from({ length: 6 }, (_, i) => ({
        freq: from(520, 900),
        to: 380,
        at: i * 0.06 + from(0, 0.04),
        dur: 0.07,
        wave: 'triangle' as const,
        gain: 0.13 - i * 0.014,
      })),
    ),
  /** It sits on the ramp and does nothing at all. */
  sits: () => {
    play([{ freq: 180, to: 120, dur: 0.09, wave: 'triangle', gain: 0.14 }])
    hiss([{ at: 0.16, freq: 900, to: 500, dur: 0.22, gain: 0.03 }])
  },
  pour: (seconds: number) => {
    hiss([{ freq: 900, to: 1900, dur: seconds, gain: 0.05, tight: 1.4 }])
    play(blips(Math.round(seconds * 8), seconds, 0.035))
  },
  /** The colours whirl and are one. */
  whirl: () =>
    void play([
      { freq: 330, to: 660, dur: 0.4, gain: 0.07 },
      { freq: 440, to: 880, at: 0.24, dur: 0.4, gain: 0.07 },
      { freq: 660, to: 1320, at: 0.48, dur: 0.36, gain: 0.06 },
    ]),
  /** Drip, drip: something is melting. */
  dripping: () => {
    hiss([{ freq: 5200, to: 3600, dur: 1.5, gain: 0.012 }])
    play([0.25, 0.62, 0.92, 1.18, 1.4].map((at) => ({ freq: from(900, 1200), to: 480, at, dur: 0.07, gain: 0.08 })))
  },
  /** Ice grows on the water. */
  freezing: () => {
    hiss(
      Array.from({ length: 9 }, (_, i) => ({
        at: i * 0.11 + from(0, 0.06),
        dur: 0.03,
        gain: 0.035,
        freq: from(3800, 7000),
        tight: 3,
      })),
    )
    play([2093, 2637, 3136].map((freq, i) => ({ freq, at: 0.5 + i * 0.12, dur: 0.5, gain: 0.03 })))
  },
  /** There it stands: a little bell at the finish. */
  ding: () => void play(ringing(1319, [1, 2.76], 0.7, 0.13)),
  /** The switch of the torch. */
  click: () =>
    void play([
      { freq: 1700, to: 800, dur: 0.03, wave: 'triangle', gain: 0.12 },
      { freq: 900, to: 600, at: 0.05, dur: 0.03, wave: 'triangle', gain: 0.09 },
    ]),
  /** A glass is tapped. */
  glass: (freq: number) => void play(ringing(freq, [1, 2.32, 4.25], 1.3, 0.16)),
  /** Something hard comes down on the metal tray. Loud for this lab, and still no fright. */
  bang: () => {
    play([{ freq: 190, to: 70, dur: 0.2, gain: 0.22 }, ...ringing(430, [1, 1.58, 2.46, 3.71], 0.7, 0.14)])
    hiss([{ freq: 1500, to: 600, dur: 0.14, gain: 0.08 }])
  },
  /** ...and something soft. */
  puff: () => hiss([{ freq: 520, to: 260, dur: 0.22, gain: 0.035 }]),
  squeak: () =>
    void play([
      { freq: 1700, to: 2600, dur: 0.09, gain: 0.07 },
      { freq: 2300, to: 1600, at: 0.13, dur: 0.1, gain: 0.06 },
    ]),
  /** The mouse is tapped, and sleeps on. */
  murmur: () =>
    void play([
      { freq: 620, to: 460, dur: 0.16, gain: 0.05 },
      { freq: 540, to: 400, at: 0.2, dur: 0.22, gain: 0.04 },
    ]),
  /** The bird, who is at home with the high sounds... */
  tweet: () =>
    void play([
      { freq: 2100, to: 2900, dur: 0.08, gain: 0.06 },
      { freq: 2400, to: 3200, at: 0.12, dur: 0.07, gain: 0.06 },
      { freq: 2300, to: 2800, at: 0.23, dur: 0.1, gain: 0.05 },
    ]),
  /** ...and the bear with the low ones. */
  hum: () =>
    void play([
      { freq: 175, to: 150, dur: 0.26, wave: 'triangle', gain: 0.16 },
      { freq: 150, to: 130, at: 0.3, dur: 0.34, wave: 'triangle', gain: 0.15 },
    ]),
  /** Leaves. */
  rustle: () =>
    hiss([
      { freq: 3200, to: 2400, dur: 0.14, gain: 0.03 },
      { at: 0.13, freq: 2600, to: 3400, dur: 0.16, gain: 0.025 },
    ]),
  /** Twinkle is tickled, or the sun, who has a deeper voice. */
  giggle: (voice = 1) =>
    void play([988, 1175, 1047, 1319].map((freq, i) => ({ freq: freq * voice, at: i * 0.07, dur: 0.07, gain: 0.08 }))),
  /** The tick of a day going by, up with the sun and down with the moon. */
  day: (up: boolean) => void play([{ freq: up ? 392 : 523, to: up ? 523 : 330, dur: 0.3, gain: 0.06 }]),
  growing: () =>
    void play(
      [392, 494, 587, 784, 988].map((freq, i) => ({ freq, at: i * 0.1, dur: 0.16, wave: 'triangle', gain: 0.09 })),
    ),
  /** The big flask at the end: it rumbles, and up comes the foam. */
  foam: () => {
    hiss([
      { freq: 200, to: 700, dur: 1.1, gain: 0.1, tight: 1.2 },
      { at: 1, freq: 1300, to: 500, dur: 2.2, gain: 0.07 },
    ])
    play([...blips(9, 1.1, 0.07), ...blips(16, 2.2, 0.05).map((note) => ({ ...note, at: (note.at ?? 0) + 1.1 }))])
  },
}
