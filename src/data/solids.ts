/** Solid shapes: what they are called, what is special about each, and things around us that look like them. */
import type { EmojiId } from './emoji'

export const SOLID_IDS = ['sphere', 'cube', 'cuboid', 'cylinder', 'cone', 'pyramid'] as const
export type SolidId = (typeof SOLID_IDS)[number]

/** One thing worth knowing about each, said as a hint. */
export const SOLID_FACTS: Record<SolidId, string> = {
  sphere: 'A sphere is round like a ball. It can roll any way it likes.',
  cube: 'A cube has six square faces, all of the same size.',
  cuboid: 'A cuboid is like a box. Some of its faces are longer than others.',
  cylinder: 'A cylinder is like a can. It has a circle at each end.',
  cone: 'A cone has a circle at the bottom and a point at the top.',
  pyramid: 'A pyramid has flat sides that meet in a point.',
}

/** Things that are nearly that shape. Nothing here is much like a pyramid. */
export const SOLID_THINGS: readonly { thing: EmojiId; solid: SolidId }[] = [
  { thing: 'ball', solid: 'sphere' },
  { thing: 'basketball', solid: 'sphere' },
  { thing: 'orange', solid: 'sphere' },
  { thing: 'dice', solid: 'cube' },
  { thing: 'ice', solid: 'cube' },
  { thing: 'brick', solid: 'cuboid' },
  { thing: 'book', solid: 'cuboid' },
  { thing: 'drum', solid: 'cylinder' },
  { thing: 'candle', solid: 'cylinder' },
  { thing: 'party', solid: 'cone' },
  { thing: 'pinetree', solid: 'cone' },
]
