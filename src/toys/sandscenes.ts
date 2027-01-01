/** What the box of Magic Sand can look like when she opens it, and how it is kept. */
import { seededRng, type Rng } from '../lib/random'
import { newBox, put, readInto, SAND, turnOver, WALL, WATER, EMPTY, written, type Box } from './sand'
import { FRIENDS, MOST_PLANTS, newFriend, PLANTS, type Friend, type Plant } from './sandlife'
import { EARTH, GLASS_TINT, paletteSize, PETALS, ROCK, tintOf, WATERS, WOOD, type SandColour } from './sandpaint'

export const SCENE_IDS = ['beach', 'bottle', 'heart', 'glass', 'falls', 'pots'] as const
export type SceneId = (typeof SCENE_IDS)[number]

/** Everything in the box. */
export type World = {
  scene: SceneId
  /** It stands on its head. */
  over: boolean
  box: Box
  plants: Plant[]
  friends: Friend[]
}

type Frame = { x: number; y: number; w: number; h: number }

const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t))
  return c * c * (3 - 2 * c)
}

/** The shapes, in a frame from 0 to 1: whether a place is inside. */
const SHAPES = {
  bottle: {
    aspect: 0.66,
    /** Sand can come in from above. */
    open: true,
    inside: (u: number, v: number) => {
      const round = v > 0.93 ? (1 - Math.sqrt(Math.max(0, 1 - ((v - 0.93) / 0.07) ** 2))) * 0.09 : 0
      const half = 0.17 + 0.32 * smooth((v - 0.17) / 0.2) - round
      return v >= 0 && v <= 1 && Math.abs(u - 0.5) <= half
    },
  },
  heart: {
    aspect: 1.02,
    open: false,
    inside: (u: number, v: number) => {
      const [x, y] = [(u * 2 - 1) * 1.16, 1.24 - v * 2.25]
      return (x * x + y * y - 1) ** 3 - x * x * y ** 3 <= 0
    },
  },
  glass: {
    aspect: 0.62,
    open: false,
    inside: (u: number, v: number) => {
      const away = Math.abs(v - 0.5) * 2
      const round = away > 0.94 ? (1 - Math.sqrt(Math.max(0, 1 - ((away - 0.94) / 0.06) ** 2))) * 0.08 : 0
      return v >= 0 && v <= 1 && Math.abs(u - 0.5) <= 0.035 + 0.45 * smooth(away * 1.15 - 0.06) - round
    },
  },
} as const
type ShapeId = keyof typeof SHAPES
const isShape = (id: SceneId): id is ShapeId => id in SHAPES

/** Where the shape stands in the box: as big as it can be, in the middle, near the ground. */
function frameOf(scene: SceneId, w: number, h: number): Frame {
  if (!isShape(scene)) return { x: 0, y: 0, w, h }
  const { aspect, open } = SHAPES[scene]
  const high = Math.min(h * (open ? 0.86 : 0.92) - 4, (w * 0.94 - 6) / aspect)
  const [fw, fh] = [Math.round(high * aspect), Math.round(high)]
  return { x: Math.round((w - fw) / 2), y: open ? h - fh - 4 : Math.round((h - fh) / 2), w: fw, h: fh }
}

/** Glass round a shape, two squares thick. */
function glaze(box: Box, scene: ShapeId, rng: Rng): void {
  const { w, h } = box
  const { inside, open } = SHAPES[scene]
  const frame = frameOf(scene, w, h)
  // A neck is never so narrow that nothing gets through.
  const least = (x: number, y: number) =>
    scene === 'glass' && Math.abs(x - frame.x - frame.w / 2) < 2.1 && y > frame.y + 2 && y < frame.y + frame.h - 2
  const within = (x: number, y: number) => inside((x - frame.x) / frame.w, (y - frame.y) / frame.h) || least(x, y)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (within(x, y)) continue
      // The mouth of the bottle.
      if (open && y <= frame.y && inside((x - frame.x) / frame.w, 0.01)) continue
      let near = false
      for (let dy = -2; dy <= 2 && !near; dy++) {
        for (let dx = -2; dx <= 2 && !near; dx++) if (dx * dx + dy * dy <= 5) near = within(x + dx, y + dy)
      }
      if (near) put(box, y * w + x, WALL, GLASS_TINT[Math.floor(rng() * GLASS_TINT.length)])
    }
  }
}

const tintFrom = (of: readonly number[], rng: Rng) => of[Math.floor(rng() * of.length)]

/** A board or a ledge from one place to another, so many squares thick. */
function ledge(box: Box, from: [number, number], to: [number, number], thick: number, of: readonly number[], rng: Rng) {
  const { w, h } = box
  const [x0, x1] = [Math.round(from[0]), Math.round(to[0])]
  for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) {
    const y = Math.round(from[1] + ((to[1] - from[1]) * (x - x0)) / Math.max(1, x1 - x0))
    for (let n = 0; n < thick; n++) if (y + n >= 0 && y + n < h) put(box, (y + n) * w + x, WALL, tintFrom(of, rng))
  }
}

/** The box as it stands there before she has touched it: what is fixed, and with `filled` what is in it too. */
export function newWorld(scene: SceneId, w: number, h: number, filled = true): World {
  const rng = seededRng(7)
  const box = newBox(w, h)
  const world: World = { scene, over: false, box, plants: [], friends: [] }
  const fill = (x: number, y: number, colour: SandColour) => {
    const i = y * w + x
    if (box.kind[i] === EMPTY) put(box, i, SAND, tintOf(colour, 0, rng))
  }
  if (isShape(scene)) {
    glaze(box, scene, rng)
    const frame = frameOf(scene, w, h)
    if (scene === 'glass') box.neck = Math.round(frame.y + frame.h / 2)
    if (!filled) return world
    const inside = (x: number, y: number) =>
      SHAPES[scene].inside((x - frame.x) / frame.w, (y - frame.y) / frame.h) && box.kind[y * w + x] === EMPTY
    for (let y = frame.y; y < Math.min(h, frame.y + frame.h); y++) {
      const v = (y - frame.y) / frame.h
      for (let x = Math.max(0, frame.x); x < Math.min(w, frame.x + frame.w); x++) {
        if (!inside(x, y)) continue
        // The hourglass is full of sand, and starts to run at once. The others have a little at the bottom.
        if (scene === 'glass' && v > 0.16 && v < 0.49) fill(x, y, v < 0.27 ? 'pink' : v < 0.37 ? 'yellow' : 'blue')
        if (scene === 'bottle' && v > 0.88 + 0.03 * Math.sin(x / 5)) fill(x, y, 'blue')
        if (scene === 'heart' && v > 0.84 + 0.02 * Math.sin(x / 4)) fill(x, y, 'pink')
      }
    }
    return world
  }
  if (scene === 'falls') {
    const thick = Math.max(3, Math.round(h * 0.022))
    const at = (x: number, y: number): [number, number] => [x * w, y * h]
    ledge(box, at(0, 0.2), at(0.6, 0.28), thick, ROCK, rng)
    ledge(box, at(0.36, 0.5), at(1, 0.42), thick, ROCK, rng)
    ledge(box, at(0, 0.63), at(0.62, 0.71), thick, ROCK, rng)
    ledge(box, at(0, 0.97), at(1, 0.97), Math.ceil(h * 0.03) + 1, ROCK, rng)
    // The pond runs over at this side, so that it never fills the whole box.
    ledge(box, [w - 9, h * 0.87], [w - 7, h * 0.87], Math.ceil(h * 0.12), ROCK, rng)
    for (let y = Math.round(h * 0.9); y < h; y++) {
      for (let x = w - 6; x < w; x++) if (box.kind[y * w + x] === WALL) put(box, y * w + x, EMPTY, 0)
    }
    // A wooden pipe, and the water that comes out of it.
    const pipe = Math.round(h * 0.11)
    ledge(box, [0, pipe], [7, pipe], 2, WOOD, rng)
    ledge(box, [0, pipe + 5], [6, pipe + 5], 2, WOOD, rng)
    box.spring = [0, 1, 2].map((n) => (pipe + 2 + n) * w + 5)
    box.drain = Array.from({ length: 6 }, (_, n) => h * w - 1 - n)
    if (filled) world.friends.push(newFriend('duck', w * 0.3, Math.round(h * 0.9)))
    return world
  }
  if (scene === 'pots') {
    for (const [x, y, wide] of [
      [0.06, 0.4, 0.4],
      [0.56, 0.6, 0.38],
      [0.12, 0.85, 0.5],
    ]) {
      const [left, right, top] = [Math.round(x * w), Math.round((x + wide) * w), Math.round(y * h)]
      const deep = Math.max(6, Math.round(h * 0.05))
      ledge(box, [left, top + deep], [right, top + deep], 3, WOOD, rng)
      ledge(box, [left - 1, top - 2], [left + 1, top - 2], deep + 5, WOOD, rng)
      ledge(box, [right - 1, top - 2], [right + 1, top - 2], deep + 5, WOOD, rng)
      if (!filled) continue
      for (let cy = top; cy < top + deep; cy++) {
        for (let cx = left + 2; cx < right - 1; cx++) put(box, cy * w + cx, SAND, tintFrom(EARTH, rng))
      }
      for (const part of wide > 0.45 ? [0.25, 0.55, 0.8] : [0.3, 0.7]) {
        const kind = PLANTS[(world.plants.length * 2) % 3]
        world.plants.push({
          kind,
          x: Math.round(left + (right - left) * part),
          y: top - 1,
          hue: kind === 'sunflower' ? 2 : [0, 3, 1, 4, 5][world.plants.length % 5],
          tall: 14 + ((world.plants.length * 5) % 9),
          grown: 5,
          wet: 0,
          open: 0,
        })
      }
    }
    return world
  }
  if (!filled) return world
  // The beach: a hill, and a hollow with water in it.
  const line = (x: number) => h * (0.83 - 0.05 * Math.sin((x / w) * Math.PI * 1.9 + 0.5) + 0.012 * Math.sin(x / 7))
  const pool = Math.round(h * 0.86)
  for (let x = 0; x < w; x++) {
    for (let y = Math.round(line(x)); y < h; y++) fill(x, y, 'yellow')
    const top = Math.round(line(x))
    for (let y = pool; y < top; y++) put(box, y * w + x, WATER, tintFrom(WATERS, rng))
  }
  world.friends.push(newFriend('duck', w * 0.68, Math.round(h * 0.8)))
  return world
}

/** On a screen that has been turned round, or a bigger one: the same box, and what was in it goes along. */
export function resized(old: World, w: number, h: number): World {
  const { box, scene, over } = old
  if (box.w === w && box.h === h) return old
  const next = newWorld(scene, w, h, false)
  next.over = over
  if (over) turnOver(next.box)
  const turned = ({ x, y, w: fw, h: fh }: Frame, bw: number, bh: number): Frame =>
    over ? { x: bw - x - fw, y: bh - y - fh, w: fw, h: fh } : { x, y, w: fw, h: fh }
  const [a, b] = [turned(frameOf(scene, box.w, box.h), box.w, box.h), turned(frameOf(scene, w, h), w, h)]
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      if (next.box.kind[i] !== EMPTY) continue
      const [u, v] = [(x + 0.5 - b.x) / b.w, (y + 0.5 - b.y) / b.h]
      const [ox, oy] = [Math.floor(a.x + u * a.w), Math.floor(a.y + v * a.h)]
      if (ox < 0 || ox >= box.w || oy < 0 || oy >= box.h) continue
      const from = oy * box.w + ox
      if (box.kind[from] !== WALL) put(next.box, i, box.kind[from], box.tint[from])
    }
  }
  const moved = <T extends { x: number; y: number }>(one: T): T => ({
    ...one,
    x: Math.min(w - 2, Math.max(1, Math.round(b.x + ((one.x - a.x) / a.w) * b.w))),
    y: Math.min(h - 1, Math.max(0, Math.round(b.y + ((one.y - a.y) / a.h) * b.h))),
  })
  next.plants = old.plants.map(moved)
  next.friends = old.friends.map(moved)
  return next
}

/** Over goes the box. Flowers are seeds again, and the friends land on their feet. */
export function tipped(world: World): void {
  const { box } = world
  turnOver(box)
  world.over = !world.over
  const { w, h } = box
  if (box.neck !== null) box.neck = h - 1 - box.neck
  const spots = world.plants.map(({ x, y }) => (h - 1 - y) * w + (w - 1 - x))
  world.plants.length = 0
  for (const i of spots) if (box.kind[i] === EMPTY) put(box, i, 4, SEED_TINT)
  for (const one of world.friends) {
    one.x = w - 1 - one.x
    one.y = Math.max(0, h - 1 - one.y)
    one.swims = false
  }
  if (world.scene === 'falls') {
    // The spring stays at the top, and the water runs off at the bottom.
    box.spring = [0, 1, 2].map((n) => (Math.round(h * 0.03) + n) * w + 5)
    box.drain = Array.from({ length: 6 }, (_, n) => h * w - 1 - n)
  }
}
const SEED_TINT = 1

// ---------------------------------------------------------------- kept

export type Kept = {
  scene: SceneId
  over: boolean
  w: number
  h: number
  grains: string
  plants: Plant[]
  friends: Friend[]
}

export const keptOf = ({ scene, over, box, plants, friends }: World): Kept => ({
  scene,
  over,
  w: box.w,
  h: box.h,
  grains: written(box),
  plants,
  friends,
})

const isNum = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n)

/** What was kept, if it makes sense. */
export function worldOf(raw: unknown): World | null {
  const kept = raw as Partial<Kept> | null
  if (!kept || !SCENE_IDS.includes(kept.scene as SceneId)) return null
  const { w, h } = kept
  if (!Number.isInteger(w) || !Number.isInteger(h) || w! < 40 || h! < 40 || w! * h! > 60_000) return null
  const world = newWorld(kept.scene as SceneId, w!, h!, false)
  if (!readInto(world.box, kept.grains) || world.box.tint.some((tint) => tint >= paletteSize)) return null
  world.over = kept.over === true
  const here = (one: { x?: unknown; y?: unknown }) =>
    isNum(one?.x) && isNum(one?.y) && one.x >= 0 && one.x < w! && one.y >= 0 && one.y < h!
  if (Array.isArray(kept.plants)) {
    world.plants = (kept.plants as Plant[])
      .filter(
        (one) =>
          here(one) &&
          PLANTS.includes(one.kind) &&
          Number.isInteger(one.hue) &&
          one.hue in PETALS &&
          [one.tall, one.grown, one.wet, one.open].every(isNum),
      )
      .slice(0, MOST_PLANTS)
      .map((one) => ({ ...one }))
  }
  if (Array.isArray(kept.friends)) {
    world.friends = (kept.friends as Friend[])
      .filter((one) => here(one) && FRIENDS.includes(one.kind))
      .slice(0, FRIENDS.length)
      .map(({ kind, x, y, way }) => ({ ...newFriend(kind, x, y), way: way === -1 ? -1 : 1 }))
  }
  return world
}

/** What she has made, for undo. */
export type Shot = { scene: SceneId; over: boolean; box: Box; plants: Plant[]; friends: Friend[] }
export const shotOf = ({ scene, over, box, plants, friends }: World): Shot => ({
  scene,
  over,
  box: {
    ...box,
    kind: box.kind.slice(),
    tint: box.tint.slice(),
    age: box.age.slice(),
    moved: new Uint8Array(box.moved.length),
    happened: new Set(),
  },
  plants: plants.map((one) => ({ ...one })),
  friends: friends.map((one) => ({ ...one })),
})
