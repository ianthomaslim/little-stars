/**
 * Magic Sand: a box full of tiny grains that fall, flow and pile up by themselves. Sand sinks in water, water finds its
 * level, snow melts in the sun, and what the sun lifts into the clouds comes down again as rain. Nobody wins here:
 * whatever she pours does what it does in the world outside.
 *
 * The box is a grid of little squares, each with one thing in it. What grows and who walks about in it is not in the
 * grid: see `sandlife.ts`.
 */
import { SEEDS, SNOWS, STEAMS, STONES, tintOf, WATERS, type SandColour } from './sandpaint'
import type { Rng } from '../lib/random'

export const EMPTY = 0
export const SAND = 1
export const WATER = 2
export const STONE = 3
export const SEED = 4
export const SNOW = 5
export const STEAM = 6
/** What the box itself is made of: the bottle, the ledges. It is never swept away. */
export const WALL = 7

export const TOOLS = ['sand', 'water', 'seeds', 'snow', 'sun', 'stone', 'broom', 'friend'] as const
export type Tool = (typeof TOOLS)[number]

/** Something that has just happened for a voice to speak of, or a sound to be heard. */
export type Event = 'melts' | 'rises' | 'rains' | 'sinks'

export type Box = {
  w: number
  h: number
  /** What is in each square, its colour, and how long it has been lying or hanging there. */
  kind: Uint8Array
  tint: Uint8Array
  age: Uint8Array
  /** What has moved already in this step. */
  moved: Uint8Array
  /** How many steps there have been. */
  time: number
  /** Where water wells up, and where it runs away: squares. */
  spring: readonly number[]
  drain: readonly number[]
  /** In the neck of the hourglass the sand only trickles: in this row. */
  neck: number | null
  happened: Set<Event>
}

export function newBox(w: number, h: number): Box {
  const size = w * h
  return {
    w,
    h,
    kind: new Uint8Array(size),
    tint: new Uint8Array(size),
    age: new Uint8Array(size),
    moved: new Uint8Array(size),
    time: 0,
    spring: [],
    drain: [],
    neck: null,
    happened: new Set(),
  }
}

/** About so many squares: enough for fine grains, and not too much for a small tablet. */
const SQUARES = 24_000
const SMALLEST = 3.4

/** How many squares there are in a room of this size, in pixels. */
export function gridFor(width: number, height: number): { w: number; h: number } {
  const side = Math.max(SMALLEST, Math.sqrt((width * height) / SQUARES))
  return { w: Math.max(40, Math.round(width / side)), h: Math.max(40, Math.round(height / side)) }
}

/** The mark of this step: never 0, which means not moved yet. */
const markOf = ({ time }: Box) => (time % 255) + 1
const any = (rng: Rng, n: number) => Math.floor(rng() * n)

/** Puts one thing into a square. */
export function put(box: Box, i: number, kind: number, tint: number): void {
  box.kind[i] = kind
  box.tint[i] = tint
  box.age[i] = 0
}

const swap = (box: Box, a: number, b: number) => {
  const { kind, tint, age, moved } = box
  const [k, t, g] = [kind[a], tint[a], age[a]]
  kind[a] = kind[b]
  tint[a] = tint[b]
  age[a] = age[b]
  kind[b] = k
  tint[b] = t
  age[b] = g
  moved[a] = moved[b] = markOf(box)
}

// ---------------------------------------------------------------- one step

/** How slowly things sink in water, and snow falls. */
const SINKS = 0.45
const FLAKE = 0.34
const TRICKLE = 0.24
/** So many squares runs water sideways in a step. */
const RUNS = 7
/** In the age of a square: so long hangs a cloud before it rains. */
const CLOUD = 190

/** Falls or slides: sand, seeds and snow. True when it has moved. */
function falls(box: Box, i: number, x: number, rng: Rng): boolean {
  const { kind, w, h } = box
  const mine = kind[i]
  const below = i + w
  if (below >= w * h) return false
  const light = mine === SNOW
  if (light && rng() > FLAKE) return true
  if (box.neck !== null && mine === SAND && i - x === box.neck * w && rng() > TRICKLE) return true
  const into = (j: number): boolean => {
    const there = kind[j]
    if (there === EMPTY || there === STEAM) return true
    if (there !== WATER || light) return false
    if (rng() > SINKS) return false
    if (mine === SAND) box.happened.add('sinks')
    return true
  }
  // A snowflake does not come down straight.
  if (light && kind[below] === EMPTY && rng() < 0.4) {
    const to = below + (rng() < 0.5 ? -1 : 1)
    const at = x + (to - below)
    if (at >= 0 && at < w && kind[to] === EMPTY && kind[to - w] === EMPTY) {
      swap(box, i, to)
      return true
    }
  }
  if (into(below)) {
    swap(box, i, below)
    return true
  }
  // Snow lies on a steeper slope than sand.
  if (light && rng() > 0.12) return false
  const first = rng() < 0.5 ? -1 : 1
  for (const d of [first, -first]) {
    if (x + d < 0 || x + d >= w) continue
    const beside = kind[i + d]
    if ((beside === EMPTY || beside === STEAM || beside === WATER) && into(below + d)) {
      swap(box, i, below + d)
      return true
    }
  }
  return false
}

/** Water falls, and runs to where it can fall further: so it lies flat, and is quiet then. */
function flows(box: Box, i: number, x: number): void {
  const { kind, age, w, h } = box
  const open = (j: number) => kind[j] === EMPTY || kind[j] === STEAM
  const below = i + w
  const floor = below >= w * h
  if (!floor && open(below)) return swap(box, i, below)
  // It goes on the way it went, until something stops it: a drop that turned round all the time would get nowhere.
  const first = age[i] === 0 ? -1 : 1
  for (const d of [first, -first]) {
    for (let far = 1; x + d * far >= 0 && x + d * far < w; far++) {
      const j = i + d * far
      if (!open(j)) break
      if (floor || !open(j + w)) continue
      age[i] = d < 0 ? 0 : 1
      return swap(box, i, far > RUNS ? i + d * RUNS : j + w)
    }
  }
}

/** Up it goes, and hangs under the ceiling until it is rain. */
function rises(box: Box, i: number, x: number, y: number, rng: Rng): void {
  const { kind, age, w } = box
  if (age[i] >= CLOUD && rng() < 0.05) {
    put(box, i, WATER, WATERS[any(rng, WATERS.length)])
    box.happened.add('rains')
    return
  }
  if (rng() < 0.3) return
  const d = any(rng, 3) - 1
  const at = x + d >= 0 && x + d < w ? d : 0
  const free = (j: number) => kind[j] === EMPTY || kind[j] === WATER
  if (y > 0 && free(i - w + at) && (at === 0 || free(i + at))) return swap(box, i, i - w + at)
  if (y > 0 && free(i - w)) return swap(box, i, i - w)
  // Under the ceiling, or under another cloud: it stays, and spreads a little.
  if (age[i] < 255) age[i]++
  if (at !== 0 && kind[i + at] === EMPTY && rng() < 0.3) swap(box, i, i + at)
}

/** One step: everything falls, flows or rises by a square. */
export function step(box: Box, rng: Rng): void {
  const { kind, moved, w, h } = box
  box.time++
  const now = markOf(box)
  const right = (box.time & 1) === 0
  let clouds = false
  for (const i of box.spring) if (rng() < 0.45 && kind[i] === EMPTY) put(box, i, WATER, WATERS[any(rng, WATERS.length)])
  for (const i of box.drain) if (kind[i] === WATER) put(box, i, EMPTY, 0)
  for (let y = h - 1; y >= 0; y--) {
    for (let n = 0; n < w; n++) {
      const x = right ? n : w - 1 - n
      const i = y * w + x
      const mine = kind[i]
      if (mine === EMPTY || mine === WALL || mine === STONE) continue
      if (moved[i] === now) continue
      if (mine === WATER) flows(box, i, x)
      else if (mine === STEAM) clouds = true
      else {
        if (falls(box, i, x, rng)) continue
        if (mine === SNOW) {
          // In water a snowflake becomes water itself.
          const wet = (y > 0 && kind[i - w] === WATER) || (y < h - 1 && kind[i + w] === WATER)
          if (wet && rng() < 0.02) put(box, i, WATER, WATERS[any(rng, WATERS.length)])
        } else if (mine === SEED && box.age[i] < 255) box.age[i]++
      }
    }
  }
  if (!clouds) return
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      if (kind[i] === STEAM && moved[i] !== now) rises(box, i, x, y, rng)
    }
  }
}

// ---------------------------------------------------------------- what her finger does

/** What is in the way goes up to the first free square above. False where there is none. */
function lift(box: Box, i: number): boolean {
  const { kind, w } = box
  for (let j = i - w; j >= 0; j -= w) {
    if (kind[j] === WALL || kind[j] === STONE) return false
    if (kind[j] === EMPTY) {
      put(box, j, kind[i], box.tint[i])
      kind[i] = EMPTY
      return true
    }
  }
  return false
}

/** Calls `each` for squares in a circle: all of them, or `some` at random. */
function within(box: Box, x: number, y: number, r: number, each: (i: number) => void, some = 0, rng?: Rng): void {
  const { w, h } = box
  if (some && rng) {
    for (let n = 0; n < some; n++) {
      const a = rng() * Math.PI * 2
      const d = Math.sqrt(rng()) * r
      const [cx, cy] = [Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d)]
      if (cx >= 0 && cx < w && cy >= 0 && cy < h) each(cy * w + cx)
    }
    return
  }
  for (let cy = Math.max(0, Math.ceil(y - r)); cy <= Math.min(h - 1, y + r); cy++) {
    for (let cx = Math.max(0, Math.ceil(x - r)); cx <= Math.min(w - 1, x + r); cx++) {
      if ((cx - x) ** 2 + (cy - y) ** 2 <= r * r) each(cy * w + cx)
    }
  }
}

/** How far the sun reaches, in squares. */
export const SUNNY = 11
export const SWEEPS = 6

/** What one step of holding a finger somewhere does. How much came out, or was swept away. */
export function pour(box: Box, tool: Tool, colour: SandColour, x: number, y: number, rng: Rng): number {
  const { kind, time } = box
  let much = 0
  const drop = (what: number, tint: () => number) => (i: number) => {
    if (kind[i] === WATER && what !== WATER && !lift(box, i)) return
    if (kind[i] !== EMPTY && kind[i] !== STEAM) return
    put(box, i, what, tint())
    much++
  }
  const one = (of: readonly number[]) => () => of[any(rng, of.length)]
  switch (tool) {
    case 'sand':
      within(
        box,
        x,
        y,
        3.2,
        drop(SAND, () => tintOf(colour, time, rng)),
        7,
        rng,
      )
      break
    case 'water':
      within(box, x, y, 3, drop(WATER, one(WATERS)), 8, rng)
      break
    case 'snow':
      within(box, x, y, 9, drop(SNOW, one(SNOWS)), 2, rng)
      break
    case 'seeds':
      if (time % 9 === 0) within(box, x, y, 2.5, drop(SEED, one(SEEDS)), 1, rng)
      break
    case 'stone':
      within(box, x, y, 1.9, (i) => {
        if (kind[i] === WALL || kind[i] === STONE) return
        put(box, i, STONE, STONES[any(rng, STONES.length)])
        much++
      })
      break
    case 'broom':
      within(box, x, y, SWEEPS, (i) => {
        if (kind[i] === WALL || kind[i] === EMPTY) return
        put(box, i, EMPTY, 0)
        much++
      })
      break
    case 'sun':
      within(
        box,
        x,
        y,
        SUNNY,
        (i) => {
          const above = i - box.w
          if (kind[i] === SNOW) {
            put(box, i, WATER, WATERS[any(rng, WATERS.length)])
            box.happened.add('melts')
            much++
          } else if (kind[i] === WATER) {
            // Most of it on top, and a few bubbles from further down.
            const top = above < 0 || kind[above] === EMPTY || kind[above] === STEAM
            if (rng() > (top ? 0.3 : 0.035)) return
            put(box, i, STEAM, STEAMS[any(rng, STEAMS.length)])
            box.happened.add('rises')
            much++
          }
        },
        26,
        rng,
      )
      break
  }
  return much
}

/** The whole box is turned over, and everything in it starts to fall the other way. */
export function turnOver(box: Box): void {
  box.kind.reverse()
  box.tint.reverse()
  box.age.reverse()
  box.moved.fill(0)
}

/** Every square that holds this. */
export const countOf = (box: Box, kind: number): number => box.kind.reduce((n, k) => (k === kind ? n + 1 : n), 0)

/** True where somebody can stand: not in the air, and not in the water. */
export const firm = (kind: number): boolean =>
  kind === SAND || kind === STONE || kind === SNOW || kind === WALL || kind === SEED

// ---------------------------------------------------------------- kept, and brought back

/** As letters: each run of equal squares is two of them, what it is and how long it goes on. */
const FIRST = 0x100
const LONGEST = 9000
export function written({ kind, tint }: Box): string {
  let text = ''
  for (let i = 0; i < kind.length;) {
    let n = 1
    while (i + n < kind.length && n < LONGEST && kind[i + n] === kind[i] && tint[i + n] === tint[i]) n++
    text += String.fromCharCode(FIRST + kind[i] * 256 + tint[i], FIRST + n)
    i += n
  }
  return text
}

/** False when that is no box of this size: a damaged one must not break the toy. */
export function readInto(box: Box, text: unknown): boolean {
  if (typeof text !== 'string' || text.length % 2 !== 0) return false
  const { kind, tint } = box
  let i = 0
  for (let at = 0; at < text.length; at += 2) {
    const what = text.charCodeAt(at) - FIRST
    const n = text.charCodeAt(at + 1) - FIRST
    if (what < 0 || what >> 8 > WALL || n < 1 || i + n > kind.length) return false
    kind.fill(what >> 8, i, i + n)
    tint.fill(what & 255, i, i + n)
    i += n
  }
  return i === kind.length
}
