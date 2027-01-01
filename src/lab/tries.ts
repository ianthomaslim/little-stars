/** For each set: how long it takes to try something out there, with a moment to look, and what is heard on the way. */
import type { SetName } from '../games/lab'
import { noises } from './noises'

export type Later = (fn: () => void, ms: number) => void

type Try = {
  /** In milliseconds, for one that does it and for one that does not. */
  takes: [does: number, not: number]
  heard: (does: boolean, later: Later) => void
  /** ...and what is heard once it has come true. */
  cheer?: (does: boolean, later: Later) => void
  /** What has been tried stays there, as in the tank. Otherwise there is only room for one, and it goes back to the tray. */
  keeps: boolean
  /** How long there is to enjoy it once it has come true. */
  joy: number
}

export const TRIES: Record<SetName, Try> = {
  tank: {
    keeps: true,
    takes: [2300, 2250],
    joy: 3400,
    heard: (floats, later) => {
      later(noises.splash, 200)
      if (floats) later(noises.bob, 720)
      else {
        later(() => noises.bubbles(7, 0.9), 480)
        later(noises.thud, 1330)
      }
    },
  },
  magnet: {
    keeps: true,
    takes: [2200, 2300],
    joy: 3000,
    heard: (iron, later) => {
      noises.crane()
      if (iron) later(noises.clink, 960)
      else {
        later(noises.tock, 720)
        later(noises.tock, 1080)
      }
      later(noises.crane, iron ? 1250 : 1500)
    },
    // Bits of iron come flying from all over the room.
    cheer: (_, later) => {
      for (let n = 0; n < 6; n++) later(() => noises.clink(0.045), 830 + n * 130)
    },
  },
  ramp: {
    keeps: false,
    takes: [2900, 1900],
    joy: 3500,
    heard: (rolls, later) => {
      if (rolls) {
        later(() => noises.rolling(1.8), 220)
        later(noises.tock, 1170)
        later(noises.skittles, 2050)
      } else later(noises.sits, 100)
    },
    // A few marbles follow.
    cheer: (rolls, later) => {
      if (rolls) later(() => noises.rolling(2.6), 300)
    },
  },
  sun: {
    keeps: true,
    takes: [2900, 2300],
    joy: 3000,
    heard: (melts, later) => {
      if (melts) later(noises.dripping, 500)
      else later(noises.tock, 60)
    },
  },
  snow: {
    keeps: true,
    takes: [2700, 2300],
    joy: 3000,
    heard: (freezes, later) => {
      if (freezes) later(noises.freezing, 500)
      else later(noises.tock, 60)
    },
    // Somebody skates by.
    cheer: (_, later) => {
      later(noises.whoosh, 700)
      later(noises.whoosh, 1500)
    },
  },
  mouse: {
    keeps: false,
    takes: [2000, 2200],
    joy: 2800,
    heard: (loud, later) => {
      if (loud) {
        later(noises.bang, 330)
        later(noises.squeak, 620)
      } else later(noises.puff, 1150)
    },
  },
}
