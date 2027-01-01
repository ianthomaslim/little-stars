/** How big the things on the floor of the Fish Tank are, and what each of them does when it is tapped. */
import { sfx } from '../lib/sfx'
import type { Thing } from './tank'

/** How wide each is, in hundredths of the shorter side of the tank. */
export const WIDTH: Record<Thing, number> = {
  weed: 20,
  castle: 34,
  chest: 21,
  coral: 23,
  clam: 18,
  starfish: 12,
  crab: 16,
  octopus: 20,
  mermaid: 25,
  volcano: 30,
  wreck: 33,
  snail: 13,
}

type Trick = { frames: Keyframe[]; ms: number; bubbles: number; sound: () => void }
const still = { transform: 'none' }
const wiggle: Keyframe[] = [
  still,
  { transform: 'skewX(9deg)' },
  { transform: 'skewX(-8deg)' },
  { transform: 'skewX(5deg)' },
  still,
]

/** The chest and the clam open instead of moving much: see `opens`. */
export const TRICKS: Record<Thing, Trick> = {
  weed: { frames: wiggle, ms: 1100, bubbles: 2, sound: sfx.flip },
  coral: { frames: wiggle, ms: 800, bubbles: 3, sound: () => [5, 7, 8].forEach((step) => sfx.chime(step)) },
  castle: {
    frames: [
      still,
      { transform: 'scale(1.06, 0.94)' },
      { transform: 'scale(0.96, 1.07)' },
      { transform: 'scale(1.02, 0.98)' },
      still,
    ],
    ms: 620,
    bubbles: 4,
    sound: () => sfx.bell(5),
  },
  chest: { frames: [still, { transform: 'scale(1.08)' }, still], ms: 320, bubbles: 7, sound: () => sfx.bell(8) },
  clam: { frames: [still, { transform: 'scale(1.06)' }, still], ms: 320, bubbles: 3, sound: () => sfx.bell(10) },
  starfish: {
    frames: [still, { transform: 'translateY(-60%) rotate(180deg)' }, { transform: 'rotate(360deg)' }],
    ms: 900,
    bubbles: 1,
    sound: sfx.star,
  },
  crab: {
    frames: [
      still,
      { transform: 'translateX(-45%) rotate(-5deg)' },
      { transform: 'translateX(-45%) rotate(5deg)' },
      { transform: 'translateX(40%) rotate(-5deg)' },
      { transform: 'translateX(40%) rotate(5deg)' },
      still,
    ],
    ms: 1500,
    bubbles: 1,
    sound: sfx.knock,
  },
  octopus: {
    frames: [
      still,
      { transform: 'scale(1.16, 0.8)' },
      { transform: 'translateY(-70%) scale(0.88, 1.14)' },
      { transform: 'translateY(-55%)' },
      still,
    ],
    ms: 1500,
    bubbles: 5,
    sound: () => sfx.hop(4),
  },
  mermaid: {
    frames: [
      still,
      { transform: 'translateY(-30%) rotate(-14deg)' },
      { transform: 'translateY(-38%) rotate(14deg)' },
      { transform: 'translateY(-22%) rotate(-8deg)' },
      still,
    ],
    ms: 1700,
    bubbles: 5,
    sound: () => sfx.bell(12),
  },
  volcano: {
    frames: Array.from({ length: 13 }, (_, i) =>
      i === 0 || i === 12 ? still : { transform: `translateX(${i % 2 ? 1.6 : -1.6}%)` },
    ),
    ms: 900,
    bubbles: 12,
    sound: sfx.boom,
  },
  wreck: {
    frames: [still, { transform: 'rotate(5deg)' }, { transform: 'rotate(-4deg)' }, still],
    ms: 1400,
    bubbles: 6,
    sound: sfx.dig,
  },
  snail: {
    frames: [
      still,
      { transform: 'translateX(-14%) scaleX(1.14)' },
      { transform: 'translateX(-28%)' },
      { transform: 'translateX(-14%) scaleX(1.14)' },
      still,
    ],
    ms: 2200,
    bubbles: 0,
    sound: sfx.tap,
  },
}

/** These open when they are tapped, and close again after a while. */
export const opens = (id: Thing): boolean => id === 'chest' || id === 'clam'
