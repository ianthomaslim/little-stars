/**
 * What lives in the box of Magic Sand: flowers that grow out of the seeds and need a drink, and friends who walk about
 * on whatever she has poured. They are not made of grains. Sand that falls on them does not bury them: they come out
 * on top.
 */
import { pick, type Rng } from '../lib/random'
import { EMPTY, firm, put, SAND, SEED, SNOW, STEAM, WATER, type Box } from './sand'
import { CAP, dot, LEAF, PETALS, TRUNK } from './sandpaint'

// ---------------------------------------------------------------- what grows

export const PLANTS = ['daisy', 'sunflower', 'tulip', 'mushroom', 'tree'] as const
export type PlantKind = (typeof PLANTS)[number]
export type Plant = {
  kind: PlantKind
  /** Where it stands: the square above the ground. */
  x: number
  y: number
  /** Which of the petals. */
  hue: number
  /** How high it is going to be, and how high it is, in squares. */
  tall: number
  grown: number
  /** How much there is left of its drink, and how far its flower is open: 0 to 3. */
  wet: number
  open: number
}

/** So high comes a sprout by itself. Then it is thirsty. */
export const SPROUT = 5
const A_DRINK = 7
const APART = 5
export const MOST_PLANTS = 26
/** So long lies a seed before it sprouts, in steps. */
const WAITS = 70

const TALL: Record<PlantKind, readonly [number, number]> = {
  daisy: [11, 17],
  sunflower: [18, 25],
  tulip: [10, 14],
  mushroom: [6, 8],
  tree: [20, 26],
}

const newPlant = (x: number, y: number, rng: Rng): Plant => {
  // A tree and a mushroom are something special.
  const kind = pick(rng, ['daisy', 'daisy', 'tulip', 'tulip', 'sunflower', 'mushroom', 'tree'] as const)
  const [from, to] = TALL[kind]
  return {
    kind,
    x,
    y,
    hue: kind === 'sunflower' ? 2 : Math.floor(rng() * PETALS.length),
    tall: from + Math.floor(rng() * (to - from + 1)),
    grown: 0,
    wet: 0,
    open: 0,
  }
}

const kindAt = ({ kind, w, h }: Box, x: number, y: number): number =>
  x < 0 || x >= w || y >= h ? SAND : y < 0 ? EMPTY : kind[y * w + x]

/** Stays on top of the ground, whatever is poured on it or taken from under it. A square in one step. */
function settle(box: Box, one: { x: number; y: number }, wide: number): boolean {
  const x = Math.round(one.x)
  let under = false
  let inside = 0
  for (let d = -wide; d <= wide; d++) {
    if (firm(kindAt(box, x + d, one.y + 1))) under = true
    if (firm(kindAt(box, x + d, one.y))) inside++
  }
  if (inside > wide && one.y > 1) {
    one.y--
    return false
  }
  if (!under && one.y < box.h - 1) {
    one.y++
    return false
  }
  return true
}

/** One step of everything that grows. `sunny` says whether the sun shines on a place. Gives back what has bloomed. */
export function grow(box: Box, plants: Plant[], sunny: (x: number, y: number) => boolean, rng: Rng): Plant[] {
  const bloomed: Plant[] = []
  const { kind, age, w, time } = box
  // A seed that has lain still long enough, and has room, is a plant now.
  if (time % 6 === 0) {
    for (let i = 0; i < kind.length; i++) {
      if (kind[i] !== SEED || age[i] < WAITS) continue
      const [x, y] = [i % w, Math.floor(i / w)]
      const near = plants.some((one) => Math.abs(one.x - x) < APART && Math.abs(one.y - y) < 12)
      if (near || plants.length >= MOST_PLANTS) {
        if (age[i] === 255 && rng() < 0.05) put(box, i, EMPTY, 0)
        continue
      }
      put(box, i, EMPTY, 0)
      plants.push(newPlant(x, y, rng))
    }
  }
  for (const one of plants) {
    settle(box, one, 0)
    const sun = sunny(one.x, one.y - one.grown / 2)
    if (time % 12 === 0 && one.wet <= 0 && one.grown < one.tall) drink(box, one, rng)
    if (time % (sun ? 2 : 5) !== 0) continue
    if (one.grown < SPROUT) one.grown++
    else if (one.grown < one.tall && one.wet > 0) {
      one.grown++
      one.wet--
    } else if (one.grown >= one.tall && one.open < 3 && time % 20 === 0) {
      one.open++
      if (one.open === 3) bloomed.push(one)
    }
  }
  return bloomed
}

/** Takes a little water from round its foot, or a drop that falls on its leaves. */
function drink(box: Box, one: Plant, rng: Rng): void {
  for (let n = 0; n < 24; n++) {
    const x = one.x + Math.floor(rng() * 9) - 4
    const y = one.y + 3 - Math.floor(rng() * (one.grown + 5))
    if (x < 0 || x >= box.w || y < 0 || y >= box.h) continue
    const i = y * box.w + x
    if (box.kind[i] !== WATER && box.kind[i] !== SNOW) continue
    put(box, i, EMPTY, 0)
    one.wet += A_DRINK
    return
  }
}

/** Where its flower is. */
export const headOf = ({ x, y, grown }: Plant) => ({ x, y: y - grown })

/** What is as round as this, in squares. */
function disc(r: number, each: (dx: number, dy: number, far: number) => void): void {
  for (let dy = -Math.ceil(r); dy <= r; dy++) {
    for (let dx = -Math.ceil(r); dx <= r; dx++) {
      const far = Math.hypot(dx, dy)
      if (far <= r) each(dx, dy, far)
    }
  }
}

/** Paints a plant square by square, over the sand. */
export function paintPlant(one: Plant, to: Uint8ClampedArray, w: number, h: number): void {
  const { x, y, kind, grown, open, tall } = one
  const at = (dx: number, dy: number, tint: number) => dot(to, w, h, x + dx, y + dy, tint)
  const [petal, heart] = PETALS[one.hue]
  const top = -grown
  if (kind === 'mushroom') {
    const high = Math.min(grown, tall)
    for (let n = 0; n < high; n++) for (const dx of [-1, 0, 1]) at(dx, -n, CAP[2])
    const r = grown < SPROUT ? 2 : 3 + open * 0.8
    disc(r, (dx, dy) => {
      if (dy > 0) return
      at(dx, top + dy, (dx * 3 + dy * 5 + 30) % 7 === 0 ? CAP[1] : CAP[0])
    })
    return
  }
  const trunk = kind === 'tree'
  for (let n = 0; n < grown; n++) {
    at(0, -n, trunk ? TRUNK[0] : LEAF[0])
    if (trunk) at(1, -n, TRUNK[1])
  }
  if (trunk) {
    const r = grown < SPROUT ? 1.5 : Math.min(7, 1.5 + grown * 0.18 + open)
    disc(r, (dx, dy) =>
      at(dx, top + dy, LEAF[(dx * 5 + dy * 3 + 60) % 7 < 2 ? 1 : (dx + dy * 2 + 60) % 5 === 0 ? 2 : 0]),
    )
    if (open === 3) {
      for (const [dx, dy] of [
        [-4, -1],
        [3, -3],
        [0, 3],
        [-1, -5],
        [5, 2],
      ]) {
        at(dx, top + dy, CAP[0])
        at(dx + 1, top + dy, CAP[0])
        at(dx, top + dy + 1, CAP[0])
        at(dx + 1, top + dy + 1, CAP[0])
      }
    }
    return
  }
  // Two leaves at first, and more on the way up.
  for (let n = 2; n < grown; n += 5) {
    const side = n % 2 === 0 ? 1 : -1
    for (let k = 1; k <= 3; k++) at(side * k, -n - Math.min(k, 2), LEAF[1])
    if (n === 2) for (let k = 1; k <= 3; k++) at(-side * k, -n - Math.min(k, 2), LEAF[1])
  }
  if (grown < tall) {
    if (grown > SPROUT) at(0, top, LEAF[1])
    return
  }
  if (kind === 'tulip') {
    const high = 2 + open * 1.4
    for (let dy = 0; dy < high; dy++) {
      const wide = dy === 0 ? 1 : 2
      for (let dx = -wide; dx <= wide; dx++) {
        if (dy >= high - 1 && Math.abs(dx) === 1) continue
        at(dx, top - dy, dx === 0 && dy > 1 ? heart : petal)
      }
    }
    return
  }
  const r = (kind === 'sunflower' ? 1.9 : 1.4) + open * (kind === 'sunflower' ? 1.1 : 0.9)
  disc(r, (dx, dy, far) => {
    // Between the petals one sees through.
    const turn = (Math.atan2(dy, dx) / Math.PI) * 4 + 8
    if (far > r - 1.1 && Math.abs(turn - Math.round(turn)) > 0.34) return
    at(dx, top + dy, far <= r * 0.42 ? heart : petal)
  })
}

// ---------------------------------------------------------------- who walks about

export const FRIENDS = ['duck', 'frog', 'crab', 'turtle'] as const
export type FriendKind = (typeof FRIENDS)[number]
export type Friend = {
  kind: FriendKind
  x: number
  y: number
  /** The way it goes: 1 to the right. */
  way: 1 | -1
  /** For so many steps more it stands still, or is in the air. */
  rest: number
  hop: number
  /** It is swimming. */
  swims: boolean
}

type Nature = { speed: number; swims: boolean; rests: number }
export const NATURES: Record<FriendKind, Nature> = {
  duck: { speed: 0.13, swims: true, rests: 0.004 },
  frog: { speed: 0.16, swims: true, rests: 0.012 },
  crab: { speed: 0.15, swims: false, rests: 0.006 },
  turtle: { speed: 0.06, swims: true, rests: 0.004 },
}
/** Half as wide as it stands, in squares, and as high a step as it can take. */
const HALF = 3
const CLIMBS = 5
const HOP = 26

export const newFriend = (kind: FriendKind, x: number, y: number): Friend => ({
  kind,
  x,
  y,
  way: 1,
  rest: 0,
  hop: 0,
  swims: false,
})

/** How high it is above where it stands while it hops, in squares. */
export const hopOf = ({ hop }: Friend): number => (hop > 0 ? Math.sin((hop / HOP) * Math.PI) * 7 : 0)
export const jump = (one: Friend): void => {
  if (one.hop === 0) one.hop = HOP
}

/** One step of a friend. True when it has just come into the water. */
export function walk(box: Box, one: Friend, rng: Rng): boolean {
  const { speed, swims, rests } = NATURES[one.kind]
  if (one.hop > 0) one.hop--
  const x = Math.round(one.x)
  one.y = Math.round(one.y)
  // In the water it swims on top, or walks on the ground below.
  const wet = (y: number) => kindAt(box, x, y) === WATER
  let splash = false
  if (swims && (wet(one.y) || wet(one.y + 1))) {
    splash = !one.swims
    one.swims = true
    if (wet(one.y - 1)) one.y--
    else if (!wet(one.y) && !firm(kindAt(box, x, one.y + 1))) one.y++
  } else {
    if (!settle(box, one, HALF)) return false
    one.swims = false
  }
  if (one.rest > 0) {
    one.rest--
    return splash
  }
  if (rng() < rests) {
    one.rest = 40 + Math.floor(rng() * 90)
    if (rng() < 0.4) one.way = one.way === 1 ? -1 : 1
    if (one.kind === 'frog') jump(one)
  }
  // What comes next: a wall, or a step that is too high, turns it round.
  const to = x + one.way * (HALF + 1)
  let high = 0
  while (high <= CLIMBS + 1 && firm(kindAt(box, to, one.y - high))) high++
  if (to < 1 || to > box.w - 2 || high > CLIMBS) {
    one.way = one.way === 1 ? -1 : 1
    return splash
  }
  one.x += one.way * speed
  return splash
}

// ---------------------------------------------------------------- who comes to the flowers

export type Flier = { x: number; y: number; way: 1 | -1; at: Plant | null; wait: number }
/** From one open flower to the next, in a curve, and it sits down for a while on each. Nothing is as light as it is. */
export function flutter({ w, h, time }: Box, one: Flier, plants: readonly Plant[], rng: Rng): void {
  const open = plants.filter((plant) => plant.open === 3)
  if (one.at && !open.includes(one.at)) one.at = null
  if (one.wait > 0) one.wait--
  else if (!one.at || rng() < 0.02) {
    const others = open.filter((plant) => plant !== one.at)
    one.at = others.length > 0 ? pick(rng, others) : one.at
    one.wait = 260
  }
  const goal = one.at ? headOf(one.at) : { x: w * (0.5 + 0.4 * Math.sin(time / 260)), y: h * 0.22 }
  const [dx, dy] = [goal.x - one.x, goal.y - 6 - one.y]
  const far = Math.hypot(dx, dy)
  if (far < 1) return
  const speed = Math.min(0.42, far * 0.05)
  one.x += (dx / far) * speed
  one.y += (dy / far) * speed + Math.sin(time / 9) * 0.16 * Math.min(1, far / 8)
  if (Math.abs(dx) > 2) one.way = dx > 0 ? 1 : -1
}

export const inAir = (kind: number): boolean => kind === EMPTY || kind === STEAM
