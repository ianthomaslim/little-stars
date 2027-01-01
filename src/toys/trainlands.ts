/** The railways that are there to begin with, the meadows that are all hers, and how what she has built is kept. */
import {
  cleanLand,
  emptyLand,
  fitted,
  hasRails,
  HILL,
  laid,
  painted,
  quarterTurned,
  WATER,
  withThing,
  type Land,
  type Size,
  type Spot,
  type ThingKind,
} from './train'
import type { Speed } from './traindrive'
import { isTongue, type Tongue } from './tongues'

/** Three railways that are ready, and three meadows with nothing on them. */
export const LAND_IDS = ['ring', 'eight', 'river', 'mine', 'more', 'third'] as const
export type LandId = (typeof LAND_IDS)[number]
const isLandId = (id: unknown): id is LandId => (LAND_IDS as readonly unknown[]).includes(id)

// ------------------------------------------------------------------ the wagons

export const WAGONS = ['coach', 'apples', 'logs', 'balloon', 'piano'] as const
export type Wagon = (typeof WAGONS)[number]
const isWagon = (id: unknown): id is Wagon => (WAGONS as readonly unknown[]).includes(id)
export const MOST_WAGONS = 5

// ------------------------------------------------------------------ building

/** Rails from corner to corner, one after the other. */
function line(land: Land, ...corners: readonly (readonly [x: number, y: number])[]): Land {
  let next = land
  let at: Spot = { x: corners[0][0], y: corners[0][1] }
  for (const [x, y] of corners.slice(1))
    while (at.x !== x || at.y !== y) {
      const to = { x: at.x + Math.sign(x - at.x), y: at.x === x ? at.y + Math.sign(y - at.y) : at.y }
      next = laid(next, at, to)
      at = to
    }
  return next
}

const fill = (land: Land, ground: typeof WATER | typeof HILL, ...spots: readonly (readonly [number, number])[]) =>
  spots.reduce((all, [x, y]) => painted(all, { x, y }, ground), land)

/** What does not fit on a small screen is left out. */
const put = (land: Land, ...things: readonly (readonly [ThingKind, number, number])[]) =>
  things.reduce((all, [kind, x, y]) => {
    if (x < 0 || y < 0 || x >= all.cols || y >= all.rows) return all
    return withThing(all, kind, { x, y })?.land ?? all
  }, land)

/** A ring with a station inside and one outside, for the very first time. */
function ring({ cols, rows }: Size): Land {
  const [wide, high] = [cols > 12 ? 9 : Math.min(6, cols - 2), Math.min(5, rows - 2)]
  const [l, t] = [Math.floor((cols - wide) / 2), Math.floor((rows - high) / 2)]
  const [r, b] = [l + wide - 1, t + high - 1]
  let land = line(emptyLand({ cols, rows }), [l, t], [r, t], [r, b], [l, b], [l, t])
  land = put(land, ['farm', l + 1, t + 1], ['beach', r + 1, b - 1], ['cow', r - 1, b - 1], ['flowers', l + 1, b - 1])
  land = put(land, ['tree', l - 1, t + 1], ['house', l, b + 1], ['tree', r, b + 1], ['flowers', r + 1, t])
  return put(land, ['tree', l + 2, t - 1], ['sheep', l - 2, b], ['tree', r + 3, t], ['flowers', l - 3, t + 1])
}

/** A figure of eight: one line that crosses itself in the middle. */
function eight({ cols, rows }: Size): Land {
  const [wide, high] = [Math.min(9, cols), Math.min(7, rows)]
  const [l, t] = [Math.floor((cols - wide) / 2), Math.floor((rows - high) / 2)]
  const [r, b] = [l + wide - 1, t + high - 1]
  const [x, y] = [l + Math.floor((wide - 1) / 2), t + Math.ceil((high - 1) / 2)]
  let land = line(emptyLand({ cols, rows }), [l, y], [r, y], [r, t], [x, t], [x, b], [l, b], [l, y])
  land = put(
    land,
    ['zoo', x + 1, y - 1],
    ['home', x - 1, y + 1],
    ['forest', x - 1, t],
    ['tree', l, t],
    ['sheep', l + 1, t],
  )
  land = put(
    land,
    ['school', x + 1, b - 1],
    ['flowers', r, b],
    ['tree', r - 1, b],
    ['cow', r - 2, t + 1],
    ['tree', l, y - 1],
  )
  return put(land, ['house', l - 1, t + 1], ['tree', r + 1, b - 1], ['flowers', r + 1, t + 2], ['tree', l - 2, b])
}

/** A river, a hill and points: for a land that is at least as wide as high. */
function wideRiver({ cols, rows }: Size): Land {
  const wide = Math.min(11, cols)
  const l = Math.floor((cols - wide) / 2)
  const r = l + wide - 1
  const [t, b] = [0, rows - 1]
  const cut = l + (wide < 9 ? 2 : 3)
  const water = l + (wide < 7 ? 3 : wide < 9 ? 4 : 6)
  const hills = Array.from({ length: Math.min(2, r - water - 1) }, (_, i) => [water + 1 + i, t] as const)
  let land = line(emptyLand({ cols, rows }), [l, t], [r, t], [r, b], [l, b], [l, t])
  land = line(land, [cut, t], [cut, b])
  land = fill(land, WATER, ...Array.from({ length: rows }, (_, y) => [water, y] as const))
  land = fill(land, HILL, ...hills)
  land = put(land, ['market', l + 1, t + 2], ['beach', r - 1, t + 3], ['gate', cut, t + 2], ['tree', cut + 1, t + 1])
  land = put(
    land,
    ['cow', cut + 1, t + 3],
    ['house', l + 1, b - 1],
    ['flowers', r - 1, t + 1],
    ['sheep', cut + 1, b - 1],
  )
  land = put(land, ['mountain', r - 2, b - 1], ['tree', water + 1, t + 2], ['flowers', cut + 2, t + 2])
  return put(land, ['tree', l - 1, t + 1], ['tree', r + 1, b - 1], ['flowers', r + 1, t + 2])
}

const river = ({ cols, rows }: Size): Land =>
  cols >= rows ? wideRiver({ cols, rows }) : quarterTurned(wideRiver({ cols: rows, rows: cols }), true)

const READY: Partial<Record<LandId, (size: Size) => Land>> = { ring, eight, river }
export const isReady = (id: LandId) => READY[id] !== undefined

// ------------------------------------------------------------------ what is kept

export type Kept = {
  at: LandId
  /** What she has changed, in the size of the screen where she did. */
  lands: Partial<Record<LandId, Land>>
  wagons: Wagon[]
  speed: Speed
  night: boolean
  tongue: Tongue
}

/** Whatever is found in the storage: what makes no sense is left out. */
export function cleanKept(found: unknown): Kept {
  const { at, lands, wagons, speed, night, tongue } = (found ?? {}) as Record<string, unknown>
  const all = (lands ?? {}) as Record<string, unknown>
  return {
    at: isLandId(at) ? at : 'ring',
    lands: Object.fromEntries(
      LAND_IDS.flatMap((id) => {
        const land = Object.hasOwn(all, id) ? cleanLand(all[id]) : null
        return land ? [[id, land]] : []
      }),
    ),
    wagons: Array.isArray(wagons) ? wagons.filter(isWagon).slice(0, MOST_WAGONS) : ['coach', 'apples'],
    speed: speed === 'fast' ? 'fast' : 'slow',
    night: night === true,
    tongue: isTongue(tongue) ? tongue : 'en',
  }
}

/** One of the lands as it is shown on this screen. A railway that she has rubbed out is there again as it was. */
export function landOf({ lands }: Kept, id: LandId, size: Size): Land {
  const kept = lands[id]
  const ready = READY[id]
  if (kept && (hasRails(kept) || !ready)) return fitted(kept, size)
  return ready ? ready(size) : emptyLand(size)
}
