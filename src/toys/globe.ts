/**
 * Round the World: a globe to spin with a finger, fourteen places to fly to, and an album for the photos.
 *
 * Where the places are, what is there, and how a ball is drawn on a flat screen.
 */
import land from '../data/land.json'
import { emojiUrl, type EmojiId } from '../data/emoji'

const own = import.meta.glob<string>('../assets/trip/*.svg', { eager: true, query: '?url', import: 'default' })
/** A picture of the app, or with a colon one of this toy's own. */
export type Pic = EmojiId | `:${string}`
export const tripUrl = (pic: Pic): string =>
  pic.startsWith(':') ? own[`../assets/trip/${pic.slice(1)}.svg`] : emojiUrl(pic as EmojiId)

/** Longitude and latitude, in degrees. */
export type Spot = readonly [lon: number, lat: number]
export const PLACE_IDS = [
  'indonesia',
  'china',
  'japan',
  'india',
  'australia',
  'egypt',
  'kenya',
  'italy',
  'france',
  'britain',
  'brazil',
  'usa',
  'mexico',
  'antarctica',
] as const
export type PlaceId = (typeof PLACE_IDS)[number]

export type GlobePlace = {
  /** At the top of the screen. */
  title: string
  /** As it is said: "Welcome to the United States!" */
  name: string
  at: Spot
  /** From the spot to the middle of its flag, in hundredths of the ball's radius. */
  flag: readonly [x: number, y: number]
  animal: Pic
  food: Pic
  friend: 'boy' | 'girl' | null
  shirt: string
  /** The colours of the land there. */
  sky: readonly [string, string]
  ground: readonly [string, string]
}

const UP = [0, -20] as const
const WARM = ['#8fd6fb', '#dff3fd'] as const
const GRASS = ['#a5d977', '#7fbf55'] as const
const SAND = ['#f6dc9b', '#e6bd6c'] as const

export const PLACES: Record<PlaceId, GlobePlace> = {
  indonesia: {
    title: 'Indonesia',
    name: 'Indonesia',
    at: [109, -7],
    flag: [0, 20],
    animal: ':tiger',
    food: 'rice',
    friend: 'girl',
    shirt: '#e0313c',
    sky: WARM,
    ground: GRASS,
  },
  china: {
    title: 'China',
    name: 'China',
    at: [110, 35],
    flag: UP,
    animal: 'panda',
    food: 'noodles',
    friend: 'boy',
    shirt: '#ffb52e',
    sky: WARM,
    ground: GRASS,
  },
  japan: {
    title: 'Japan',
    name: 'Japan',
    at: [138, 36],
    flag: [14, -16],
    animal: ':monkey',
    food: ':sushi',
    friend: 'girl',
    shirt: '#f48fb1',
    sky: ['#9bd3f8', '#fde4ee'],
    ground: GRASS,
  },
  india: {
    title: 'India',
    name: 'India',
    at: [78, 22],
    flag: [-4, -20],
    animal: 'peacock',
    food: 'mango',
    friend: 'boy',
    shirt: '#ff9a36',
    sky: ['#9fd8f6', '#fff0d2'],
    ground: GRASS,
  },
  australia: {
    title: 'Australia',
    name: 'Australia',
    at: [134, -25],
    flag: UP,
    animal: 'kangaroo',
    food: 'shrimp',
    friend: 'girl',
    shirt: '#2f5fc0',
    sky: WARM,
    ground: SAND,
  },
  egypt: {
    title: 'Egypt',
    name: 'Egypt',
    at: [30, 26],
    flag: [4, 20],
    animal: 'camel',
    food: ':flatbread',
    friend: 'boy',
    shirt: '#35a57c',
    sky: ['#8fcdf5', '#fdf0cf'],
    ground: SAND,
  },
  kenya: {
    title: 'Kenya',
    name: 'Kenya',
    at: [38, 0],
    flag: [2, 20],
    animal: 'giraffe',
    food: 'cup',
    friend: 'girl',
    shirt: '#1f8a4c',
    sky: ['#ffc98a', '#fff0c9'],
    ground: ['#e9cf7c', '#cfae55'],
  },
  italy: {
    title: 'Italy',
    name: 'Italy',
    at: [12.5, 42.5],
    flag: [20, -6],
    animal: ':cat',
    food: 'pizza',
    friend: 'boy',
    shirt: '#2e9e5b',
    sky: WARM,
    ground: GRASS,
  },
  france: {
    title: 'France',
    name: 'France',
    at: [2.5, 46.5],
    flag: [-20, 2],
    animal: 'snail',
    food: ':croissant',
    friend: 'girl',
    shirt: '#3a5cc4',
    sky: ['#8ba7ea', '#fbd9e4'],
    ground: GRASS,
  },
  britain: {
    title: 'Great Britain',
    name: 'Great Britain',
    at: [-1.5, 53],
    flag: [-6, -20],
    animal: 'fox',
    food: ':teapot',
    friend: 'boy',
    shirt: '#d8404c',
    sky: ['#a9c6dd', '#e6eff5'],
    ground: GRASS,
  },
  brazil: {
    title: 'Brazil',
    name: 'Brazil',
    at: [-50, -12],
    flag: UP,
    animal: 'parrot',
    food: 'coconut',
    friend: 'girl',
    shirt: '#f5c400',
    sky: WARM,
    ground: SAND,
  },
  usa: {
    title: 'United States',
    name: 'the United States',
    at: [-97, 40],
    flag: UP,
    animal: 'bear',
    food: 'burger',
    friend: 'boy',
    shirt: '#3a5cc4',
    sky: WARM,
    ground: GRASS,
  },
  mexico: {
    title: 'Mexico',
    name: 'Mexico',
    at: [-102, 22],
    flag: [-10, 17],
    animal: 'butterfly',
    food: ':taco',
    friend: 'girl',
    shirt: '#e6578a',
    sky: WARM,
    ground: ['#e8d58a', '#c9b15c'],
  },
  antarctica: {
    title: 'Antarctica',
    name: 'Antarctica',
    at: [60, -78],
    flag: UP,
    animal: 'penguin',
    food: 'fish',
    friend: null,
    shirt: '#ffffff',
    sky: ['#86bdf0', '#e4f3fd'],
    ground: ['#ffffff', '#d5e9f8'],
  },
}

// ---------------------------------------------------------------- the ball

const RAD = Math.PI / 180
export type Vec = readonly [x: number, y: number, z: number]
export const toVec = ([lon, lat]: Spot): Vec => {
  const round = Math.cos(lat * RAD)
  return [round * Math.sin(lon * RAD), Math.sin(lat * RAD), round * Math.cos(lon * RAD)]
}
export const toSpot = ([x, y, z]: Vec): Spot => [Math.atan2(x, z) / RAD, Math.asin(Math.max(-1, Math.min(1, y))) / RAD]

/**
 * How everything is turned when somebody looks at the ball with `middle` in the middle: x to the right, y up, and z
 * towards the eye. What has a z below nothing is on the far side.
 */
export function turn([lon, lat]: Spot): (at: Vec) => Vec {
  const [sinA, cosA] = [Math.sin(lon * RAD), Math.cos(lon * RAD)]
  const [sinB, cosB] = [Math.sin(lat * RAD), Math.cos(lat * RAD)]
  return ([x, y, z]) => {
    const side = x * cosA - z * sinA
    const near = x * sinA + z * cosA
    return [side, y * cosB - near * sinB, y * sinB + near * cosB]
  }
}

const angle = (a: Vec, b: Vec): number => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])))
/** In degrees along the ground: a quarter of the way round is 90. */
export const wayBetween = (a: Spot, b: Spot): number => angle(toVec(a), toVec(b)) / RAD

/** The shortest way from one place to another, as a plane flies. */
export function onTheWay(from: Spot, to: Spot, part: number): Spot {
  const [a, b] = [toVec(from), toVec(to)]
  const all = angle(a, b)
  if (all < 0.001) return to
  const [p, q] = [Math.sin((1 - part) * all) / Math.sin(all), Math.sin(part * all) / Math.sin(all)]
  return toSpot([a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q])
}

/** How much of the ball lies inside a closed line, and less than nothing if the line goes round with the clock. */
function areaOf(line: readonly Vec[]): number {
  const sum = line.reduce<Vec>((at, v) => [at[0] + v[0], at[1] + v[1], at[2] + v[2]], [0, 0, 0])
  const long = Math.hypot(...sum) || 1
  const m: Vec = [sum[0] / long, sum[1] / long, sum[2] / long]
  const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  let area = 0
  line.forEach((a, i) => {
    const b = line[(i + 1) % line.length]
    const spat =
      m[0] * (a[1] * b[2] - a[2] * b[1]) + m[1] * (a[2] * b[0] - a[0] * b[2]) + m[2] * (a[0] * b[1] - a[1] * b[0])
    area += 2 * Math.atan2(spat, 1 + dot(m, a) + dot(a, b) + dot(b, m))
  })
  return area
}
/** The same line, with what is inside always on its left. */
export const leftInside = (line: readonly Vec[]): readonly Vec[] => (areaOf(line) < 0 ? line.toReversed() : line)

type Point = readonly [x: number, y: number]
/**
 * What can be seen of a piece of land, with the globe turned: where it goes round to the far side, it ends at the rim of
 * the ball. In flat points, one step long from the middle to the rim; it may be in more than one part.
 */
export function inSight(line: readonly Vec[]): Point[][] {
  const first = line.findIndex((at, i) => at[2] < 0 && line[(i + 1) % line.length][2] >= 0)
  if (first < 0) return line[0][2] < 0 ? [] : [line.map(([x, y]) => [x, y] as const)]
  const rim = (a: Vec, b: Vec): Point => {
    const part = a[2] / (a[2] - b[2])
    const [x, y] = [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part]
    const long = Math.hypot(x, y) || 1
    return [x / long, y / long]
  }
  // Every stretch of coast that is in front, from rim to rim.
  const parts: Point[][] = []
  for (let i = 0; i < line.length; i++) {
    const [a, b] = [line[(first + i) % line.length], line[(first + i + 1) % line.length]]
    if (a[2] < 0 && b[2] >= 0) parts.push([rim(a, b)])
    if (b[2] >= 0) parts.at(-1)!.push([b[0], b[1]])
    else if (a[2] >= 0) parts.at(-1)!.push(rim(a, b))
  }
  // They are joined along the rim, always the way round that keeps the land on the left.
  const round = (from: Point, to: Point) => {
    const turn = Math.atan2(to[1], to[0]) - Math.atan2(from[1], from[0])
    return turn < 0 ? turn + Math.PI * 2 : turn
  }
  const shapes: Point[][] = []
  const left = new Set(parts)
  for (const start of parts) {
    if (!left.delete(start)) continue
    const shape = [...start]
    for (let on = true; on;) {
      const end = shape.at(-1)!
      const next = [start, ...left].reduce((a, b) => (round(end, b[0]) < round(end, a[0]) ? b : a))
      const way = round(end, next[0])
      const from = Math.atan2(end[1], end[0])
      for (let at = 0.1; at < way; at += 0.1) shape.push([Math.cos(from + at), Math.sin(from + at)])
      if (next === start) on = false
      else {
        left.delete(next)
        shape.push(...next)
      }
    }
    shapes.push(shape)
  }
  return shapes
}

/** All land, each piece as the points of its coast; and what is always white. */
export const LAND: readonly { ice: boolean; coast: readonly Vec[] }[] = land.map((flat) => {
  const spots: Spot[] = []
  for (let i = 0; i < flat.length; i += 2) spots.push([flat[i] / 10, flat[i + 1] / 10])
  const lats = spots.map(([, lat]) => lat)
  const lons = spots.map(([lon]) => lon)
  const greenland = Math.max(...lats) > 82 && Math.max(...lons) > -25 && Math.min(...lons) > -75
  return { ice: Math.max(...lats) < -60 || greenland, coast: leftInside(spots.map(toVec)) }
})

// ---------------------------------------------------------------- the album

export type Album = { photos: PlaceId[] }
/** What was kept, if it can still be read. */
export function albumOf(kept: unknown): Album {
  const photos = (kept as Album | null)?.photos
  if (!Array.isArray(photos)) return { photos: [] }
  return { photos: [...new Set(photos)].filter((id) => PLACE_IDS.includes(id)) }
}

/** Where to go next, when she would like an idea: first where she has no photo of. */
export function nextWish(rng: () => number, here: PlaceId, photos: readonly PlaceId[], last: PlaceId | null): PlaceId {
  const others = PLACE_IDS.filter((id) => id !== here && id !== last)
  const fresh = others.filter((id) => !photos.includes(id))
  const from = fresh.length ? fresh : others
  return from[Math.floor(rng() * from.length)]
}
