/** What can be heard on the road. */
import { SIRENS, type Sound } from '../../games/road'
import { driveBy, hiss, hold, play, sfx } from '../../lib/sfx'
import { voiceOf } from '../../toys/petsounds'

type Later = (fn: () => void, ms: number) => void

/** Something that drives takes so long until it has passed. */
const PASS = 2
export function hearIt(sound: Sound, later: Later): void {
  if ((SIRENS as readonly string[]).includes(sound)) return void siren()
  switch (sound) {
    case 'truck':
      driveBy(62, PASS, 0.24)
      return later(sfx.honk, 900)
    case 'bus':
      driveBy(76, PASS, 0.22)
      return later(sfx.beep, 1000)
    case 'motorbike':
      return driveBy(165, PASS, 0.15)
    case 'bicycle':
      return [0, 170, 800, 970].forEach((ms) => later(() => sfx.bell(6), ms))
    case 'birds':
      later(sfx.cheep, 800)
      return [0, 450, 1300, 1700].forEach((ms) => later(sfx.tweet, ms))
    case 'dog':
      return [0, 900].forEach((ms) => later(voiceOf.puppy, ms))
    case 'rain':
      hiss([{ freq: 3600, to: 3000, dur: 2, gain: 0.07, tight: 0.4 }])
      return [0, 600, 1200].forEach((ms) => later(sfx.rain, ms))
    default:
      driveBy(95, PASS, 0.2)
      return later(sfx.beep, 900)
  }
}
/** Two notes, one after the other and without a gap, as they drive in the streets. */
const siren = () =>
  hold(
    Array.from({ length: 8 }, (_, i) => ({
      freq: i % 2 ? 466 : 622,
      at: i * 0.27,
      dur: 0.28,
      wave: 'triangle' as const,
      gain: 0.07 + 0.03 * Math.min(i, 8 - i),
    })),
  )
/** As the light at a real crossing: it ticks slowly for the red man, and fast for the green one. */
export const tickGreen = () => play([{ freq: 980, dur: 0.05, wave: 'square', gain: 0.04 }])
export const tickRed = () => play([{ freq: 620, dur: 0.05, wave: 'square', gain: 0.025 }])
