/** What a room is like: its colours, what is heard when somebody comes in, and how they are in there. */
import type { Pose } from '../../books/people'
import type { RoomId } from '../../games/tour'
import { hiss, sfx } from '../../lib/sfx'

/** How they are in there, for as long as the school day lasts. */
export const POSE_IN: Record<RoomId, Pose> = {
  class: 'raise',
  library: 'sit',
  canteen: 'hold',
  toilet: 'stand',
  art: 'point',
  music: 'cheer',
  hall: 'run',
  nurse: 'sit',
  yard: 'cheer',
}
export const arrive: Record<RoomId, () => void> = {
  class: () => sfx.bell(3),
  library: () => sfx.flip(),
  canteen: () => sfx.munch(),
  toilet: () => hiss([{ freq: 1500, to: 400, dur: 1.1, gain: 0.16, tight: 0.5 }]),
  art: () => sfx.splash(),
  music: () => void sfx.marimba([1, 3, 5, 8].map((step, i) => ({ ms: i * 130, step }))),
  hall: () => sfx.boing(),
  nurse: () => sfx.chime(4),
  yard: () => sfx.whee(2),
}

/** The colour of the wall, and of the floor. */
export const WALLS: Record<RoomId, [wall: string, floor: string]> = {
  class: ['#fff0c9', '#d9a868'],
  library: ['#e4d5f5', '#b98a5e'],
  canteen: ['#ffdcc4', '#d8c3a5'],
  toilet: ['#d5f0f7', '#a9c9d6'],
  art: ['#fdf6ff', '#d8cfe2'],
  music: ['#ffd9e4', '#c98f7a'],
  hall: ['#d8efcf', '#e0b070'],
  nurse: ['#e8f7f3', '#b9d8d0'],
  yard: ['#bfe8fb', '#8fce73'],
}
