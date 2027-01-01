/** What is heard in the Post Office game: every present makes a sound of its own, also while it is still in the parcel. */
import type { Gift, Who } from '../../data/post'
import { hiss, play, sfx } from '../../lib/sfx'

const GIFT: Record<Gift, () => void> = {
  trumpet: () => void sfx.toot(),
  drum: () => {
    ;[0, 130, 260, 330, 400].forEach((ms) => setTimeout(() => sfx.tomtom(0.4), ms))
  },
  ball: () => void sfx.boing(),
  balloon: () => void sfx.squeak(0.3),
  teddy: () => void sfx.giggle(),
  kite: () => void sfx.whoosh(),
  robot: () => void sfx.beep(),
  cake: () => void sfx.munch(),
  umbrella: () => void sfx.pop(),
  bell: () => void sfx.ding(),
  guitar: () => {
    play(
      [196, 247, 294, 392].map((freq, i) => ({ freq, at: i * 0.05, dur: 0.9, wave: 'triangle' as const, gain: 0.1 })),
    )
  },
  crown: () => void sfx.chime(3),
  rocket: () => void sfx.zoom(),
  yoyo: () => void sfx.spring(),
}

const VOICE: Partial<Record<Who, () => void>> = {
  frog: () => void sfx.ribbit(),
  cat: () => void sfx.purr(),
  lion: () => void sfx.roar(),
  tiger: () => void sfx.roar(),
  pig: () => void sfx.oink(),
  monkey: () => void sfx.chatter(),
  mouse: () => void sfx.squeak(1),
}

export const noises = {
  gift: (gift: Gift) => GIFT[gift](),
  voice: (who: Who) => (VOICE[who] ?? (() => void sfx.giggle()))(),
  /** Two rings of the bicycle bell. */
  ring: () => {
    play(
      [0, 0.14].flatMap((at) => [
        { freq: 2100, at, dur: 0.35, gain: 0.07 },
        { freq: 2660, at: at + 0.03, dur: 0.3, gain: 0.05 },
      ]),
    )
  },
  /** Knuckles on a door. */
  knock: () => {
    play([0, 0.15].map((at) => ({ freq: 190, to: 120, at, dur: 0.07, wave: 'triangle' as const, gain: 0.3 })))
  },
  /** A stamp that is licked and stuck on. */
  stick: () => hiss([{ freq: 1500, to: 900, dur: 0.07, gain: 0.1 }]),
  /** The big rubber stamp comes down. */
  stamp: () => {
    play([{ freq: 120, to: 62, dur: 0.16, gain: 0.4 }])
    hiss([{ freq: 700, dur: 0.06, gain: 0.14 }])
  },
  /** A pen on paper. */
  write: () => hiss([0, 0.09, 0.2].map((at) => ({ at, dur: 0.07, freq: 3600, to: 2600, gain: 0.045 }))),
  /** An envelope is opened, or a letter unfolded. */
  paper: () => hiss([0, 0.08, 0.15, 0.24].map((at) => ({ at, dur: 0.06, freq: 2900 - at * 3000, gain: 0.06 }))),
}
