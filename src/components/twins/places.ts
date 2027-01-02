/** Where things go that lie over a picture, in its own measures: 300 by 200. */
import type { CSSProperties } from 'react'
import { SCENES, thingOf, type Box } from '../../data/twinScenes'
import { placeIn, type Seen } from '../../games/twins'

export type At = readonly [x: number, y: number]

export const WIDE = 300
export const TALL = 200

/** So wide is the lens. */
export const LENS = 104

/** For the style of something that lies just there. */
export const spotAt = ([x, y, w, h]: Box): CSSProperties => ({
  left: `${(x / WIDE) * 100}%`,
  top: `${(y / TALL) * 100}%`,
  width: `${(w / WIDE) * 100}%`,
  height: `${(h / TALL) * 100}%`,
})

export const middleOf = ([x, y, w, h]: Box): At => [x + w / 2, y + h / 2]

/** The lens may hang over the edge a little, but what is under it is always in its middle. */
export const lensOver = (task: Seen, at: number): At => {
  const side = task.changes[at].kind === 'spot' ? 'there' : 'here'
  return middleOf(placeIn(task, at, side))
}

/** Near the edge the glass itself stays a little further in, so that all of what is under it can be seen. */
const IN = LENS / 2 - 10
const within = (at: number, size: number) => Math.min(Math.max(at, IN), size - IN)
export const glassAt = ([x, y]: At): At => [within(x, WIDE), within(y, TALL)]

/** The hand that points at the glass is so long. */
const HAND = 30

/**
 * Whatever is touched through the glass is what the glass is about, also where something else lies next to it. Small
 * children tap the hand itself as well.
 */
export const underGlass = (lens: At, x: number, y: number): boolean => {
  const [left, top] = glassAt(lens)
  return Math.hypot(x - left, y - top) <= LENS / 2 + HAND
}

/** The way it wanders: by two other parts of the picture, as somebody who is looking, and then to what is different. */
export function wander(task: Seen, at: number): At[] {
  const { parts } = SCENES[task.place]
  const end = lensOver(task, at)
  const far = ([x, y]: At) => Math.hypot(x - end[0], y - end[1])
  const others = Object.keys(parts)
    .filter((part) => part !== partOf(task, at))
    .map((part) => middleOf(parts[part].box))
    .sort((a, b) => far(b) - far(a))
  return [...others.slice(0, 2), end]
}

/** The part of the picture where a difference is. */
export const partOf = (task: Seen, at: number): string => thingOf(task.place, task.changes[at].thing).part
