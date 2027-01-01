/**
 * Where everything in the garden is on this screen. The bed is seen from the front and a little from above: what is
 * further back stands higher up and is smaller. Plants are kept as shares of the bed, so they stand in the same places
 * on every screen.
 */
import { RIPE, type Gift, type Plant, type Seed, type Spot } from './garden'

/** All in pixels, from the upper left corner of the picture. */
export type Ground = {
  w: number
  h: number
  /** The back and the front edge of the soil that can be planted, and where the window sill begins. */
  back: number
  front: number
  sill: number
  /** A hundred units of a drawing, for a plant in the middle of the bed. */
  size: number
}

const FAR = 0.8
const NEAR = 1.1
/** The highest plant, in units. */
const HIGHEST = 168

export function groundOf(w: number, h: number): Ground {
  const sill = h - Math.min(130, Math.max(56, h * 0.18))
  const back = h * (h > w * 1.15 ? 0.45 : 0.5)
  const front = sill - Math.max(10, h * 0.035)
  // As big as leaves room for a full bed, and never higher than the picture.
  const size = Math.min(Math.sqrt((w * (front - back)) / 24) * 1.45, (back * 0.97) / ((HIGHEST / 100) * FAR), 170)
  return { w, h, back, front, sill, size }
}

/** How big something is there, next to one in the middle of the bed. */
export const scaleAt = (y: number) => FAR + (NEAR - FAR) * y

/** Left and right of the soil, where the bed is this deep. It is a little narrower further back. */
function sidesAt({ w, size }: Ground, y: number): { left: number; wide: number } {
  const left = Math.max(w * 0.045, size * 0.36) + (1 - y) * w * 0.045
  return { left, wide: w - 2 * left }
}

/** From a place in the bed to the picture. */
export function pointOf(ground: Ground, { x, y }: Spot): Spot {
  const { left, wide } = sidesAt(ground, y)
  return { x: left + x * wide, y: ground.back + y * (ground.front - ground.back) }
}

/** ...and from the picture to a place in the bed: it may lie outside, below 0 or over 1. */
export function spotOf(ground: Ground, { x, y }: Spot): Spot {
  const deep = (y - ground.back) / (ground.front - ground.back)
  const { left, wide } = sidesAt(ground, Math.min(1, Math.max(0, deep)))
  return { x: (x - left) / wide, y: deep }
}

/** On the bed, or so near to it that she means it. */
export const isOnSoil = ({ y }: Spot) => y > -0.35 && y < 1.4

// ------------------------------------------------------------------ how big the plants are

/** How wide and how high, in units, in the leaves, in the bud and ripe. Before that they are all alike. */
const SIZES: Record<Seed, readonly [w: number, h: number][]> = {
  sunflower: [
    [52, 62],
    [56, 124],
    [64, 150],
  ],
  tulip: [
    [46, 46],
    [46, 78],
    [48, 90],
  ],
  rose: [
    [64, 54],
    [70, 74],
    [80, 84],
  ],
  strawberry: [
    [62, 32],
    [72, 42],
    [78, 44],
  ],
  carrot: [
    [48, 46],
    [60, 60],
    [60, 72],
  ],
  tomato: [
    [52, 66],
    [62, 100],
    [66, 106],
  ],
  corn: [
    [56, 70],
    [68, 132],
    [70, 138],
  ],
  pumpkin: [
    [70, 36],
    [84, 46],
    [90, 58],
  ],
  apple: [
    [52, 74],
    [92, 142],
    [96, 150],
  ],
  magic: [
    [54, 60],
    [58, 98],
    [84, 124],
  ],
}

export function sizeOf({ seed, stage }: { seed: Seed; stage: number }): { w: number; h: number } {
  if (stage < 2) return { w: 44, h: stage === 0 ? 24 : 32 }
  const [w, h] = SIZES[seed][stage - 2]
  return { w, h }
}

/** Where flowers and fruits hang on it, in units from its foot: the first one is picked first. */
export function fruitsOf(seed: Seed, gift?: Gift): readonly Spot[] {
  switch (seed) {
    case 'sunflower':
      return [{ x: 0, y: -118 }]
    case 'tulip':
      return [{ x: 0, y: -70 }]
    case 'rose':
      return [
        { x: 0, y: -66 },
        { x: -23, y: -44 },
        { x: 22, y: -42 },
      ]
    case 'strawberry':
      return [
        { x: 1, y: -9 },
        { x: -25, y: -13 },
        { x: 26, y: -12 },
      ]
    case 'carrot':
      return [{ x: 0, y: -6 }]
    case 'tomato':
      return [
        { x: -12, y: -74 },
        { x: 15, y: -56 },
        { x: -13, y: -34 },
      ]
    case 'corn':
      return [
        { x: 13, y: -78 },
        { x: -13, y: -58 },
      ]
    case 'pumpkin':
      return [{ x: 0, y: -22 }]
    case 'apple':
      return [
        { x: 2, y: -122 },
        { x: -25, y: -104 },
        { x: 26, y: -98 },
        { x: -2, y: -84 },
      ]
    case 'magic':
      return gift === 'balloon'
        ? [
            { x: 0, y: -108 },
            { x: -27, y: -84 },
            { x: 27, y: -80 },
          ]
        : [
            { x: 0, y: -98 },
            { x: -25, y: -68 },
            { x: 25, y: -64 },
          ]
  }
}

// ------------------------------------------------------------------ which plant is under the finger

/** Nothing that can be tapped is smaller than this, in pixels. */
const FINGER = 46

/**
 * The plant at this point of the picture. They stand close and cover each other. Right at its foot, and at what hangs
 * on it if something is to be picked, a plant is always meant, so that in a full bed none is out of reach behind
 * another. Elsewhere it is the one whose middle is nearest; what stands in front, and what is ripe where that counts, is a little easier to hit.
 */
export function plantAt(ground: Ground, plants: readonly Plant[], at: Spot, ripeFirst: boolean): Plant | null {
  let best: Plant | null = null
  let least = Infinity
  for (const plant of plants) {
    const foot = pointOf(ground, plant)
    const unit = (ground.size / 100) * scaleAt(plant.y)
    const { w, h } = sizeOf(plant)
    const half = Math.max(FINGER, w * unit) / 2
    const high = Math.max(FINGER, (h + 8) * unit) / 2
    const middle = foot.y + 8 * unit - high
    const far = Math.max(Math.abs(at.x - foot.x) / half, Math.abs(at.y - middle) / high)
    if (far > 1) continue
    const hanging = ripeFirst && plant.left > 0 ? fruitsOf(plant.seed, plant.gift).slice(-plant.left) : []
    const near = Math.min(
      ...[{ x: 0, y: -6 }, ...hanging].map(({ x, y }) =>
        Math.hypot(at.x - foot.x - x * unit, at.y - foot.y - y * unit),
      ),
    )
    const ease = ripeFirst && plant.stage === RIPE ? 0.4 : 0
    const score = Math.min(far - plant.y * 0.3, near / (FINGER / 2) - 1) - ease
    if (score < least) {
      best = plant
      least = score
    }
  }
  return best
}

/** Everything that gets wet when water falls here: what stands there, and what is close by. */
export function wetAt(ground: Ground, plants: readonly Plant[], at: Spot): readonly Plant[] {
  const near = plants.filter((plant) => {
    const foot = pointOf(ground, plant)
    return Math.hypot((at.x - foot.x) / 30, (at.y - foot.y) / 24) < Math.max(1, ground.size / 90)
  })
  const hit = plantAt(ground, plants, at, false)
  return hit && !near.includes(hit) ? [...near, hit] : near
}

/** The same for a can that was moved on from there to here: what it came past gets wet too, however quick it was. */
export function wetFrom(ground: Ground, plants: readonly Plant[], from: Spot, at: Spot): readonly Plant[] {
  const steps = Math.max(1, Math.ceil(Math.hypot(at.x - from.x, at.y - from.y) / 24))
  const wet = new Set(wetAt(ground, plants, at))
  for (let i = 1; i < steps; i++) {
    const x = from.x + ((at.x - from.x) * i) / steps
    const y = from.y + ((at.y - from.y) * i) / steps
    for (const plant of wetAt(ground, plants, { x, y })) wet.add(plant)
  }
  return [...wet]
}

/** Everything that stands under the cloud. */
export const under = (ground: Ground, plants: readonly Plant[], x: number, half: number): readonly Plant[] =>
  plants.filter((plant) => Math.abs(pointOf(ground, plant).x - x) < half)
