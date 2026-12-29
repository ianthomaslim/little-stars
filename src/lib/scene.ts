/** The scenes she makes with her stickers: what is stuck where. */
import { homeOf, roleOf, sizeClass } from '../data/cast'
import type { EmojiId } from '../data/emoji'
import { PLACES, isPlace, type PlaceId } from '../data/places'
import type { Rng } from './random'

export type Placed = {
  id: EmojiId
  /** Its middle, as a fraction of the width and height of the scene. */
  x: number
  y: number
  /** An index into SIZES. */
  size: number
  /** Turned round to look the other way. */
  flip: boolean
}

/** In the order they were put down, so the last one lies on top. */
export type Scenes = Partial<Record<PlaceId, Placed[]>>

export const SIZES = [0.55, 0.75, 1, 1.35, 1.8, 2.4]
/** How wide a sticker of size 1 is, as a part of the shorter side of the scene. */
export const UNIT = 0.2
/** More than this and nothing can be found any more. */
export const MOST = 40

/** The middle of a sticker stays inside, so there is always enough of it left to hold on to. */
export const inside = (n: number): number => Math.round(Math.min(0.97, Math.max(0.03, n)) * 1000) / 1000

export const firstSize = (id: EmojiId): number => ({ small: 1, usual: 2, large: 3 })[sizeClass(id)]

/** Where a sticker is and how big, as styles: the scene is its container, so it grows with it. */
export const stuckAt = ({ x, y, size }: Pick<Placed, 'x' | 'y' | 'size'>) => ({
  left: `${x * 100}%`,
  top: `${y * 100}%`,
  width: `${SIZES[size] * UNIT * 100}cqmin`,
})

/**
 * How far a sticker has walked from its own place in a story. Not with left and top: then the whole picture would be
 * drawn again for every step, and this way it only has to be moved.
 */
export const walkedTo = (own: Pick<Placed, 'x' | 'y'>, spot: Pick<Placed, 'x' | 'y'>) => ({
  '--dx': `${(spot.x - own.x) * 100}cqw`,
  '--dy': `${(spot.y - own.y) * 100}cqh`,
})

/** Half as wide as a sticker is, in the measure of the width and height given. */
export const halfOf = (size: number, w: number, h: number): number => (SIZES[size] * UNIT * Math.min(w, h)) / 2

/** What someone has on: the clothes that lie on top of them. Where they go, it goes too. */
export function wornBy(id: EmojiId, there: readonly Placed[], w: number, h: number): EmojiId[] {
  const at = there.findIndex((p) => p.id === id)
  if (at < 0 || roleOf(id) !== 'who') return []
  const who = there[at]
  return there
    .slice(at + 1)
    .filter((p) => {
      if (roleOf(p.id) !== 'wear') return false
      const reach = halfOf(who.size, w, h) + halfOf(p.size, w, h) * 0.6
      return Math.hypot((p.x - who.x) * w, (p.y - who.y) * h) < reach
    })
    .map((p) => p.id)
}

/** A good place for a sticker she tapped rather than dragged: where such a thing belongs, away from the others. */
export function spotFor(place: PlaceId, id: EmojiId, there: readonly Placed[], rng: Rng): { x: number; y: number } {
  const { [homeOf(id)]: band = PLACES[place].ground } = PLACES[place]
  let best = { x: 0.5, y: band[0] }
  let room = -1
  for (let i = 0; i < 16; i++) {
    const spot = { x: 0.12 + rng() * 0.76, y: band[0] + rng() * (band[1] - band[0]) }
    const nearest = Math.min(1, ...there.map((other) => Math.hypot(other.x - spot.x, other.y - spot.y)))
    if (nearest > room) {
      room = nearest
      best = spot
    }
  }
  return { x: inside(best.x), y: inside(best.y) }
}

const isFraction = (n: unknown): n is number => typeof n === 'number' && n >= 0 && n <= 1

/** The scenes of a save. Only stickers she has won, each one once in a scene; anything else is left out. */
export function readScenes(raw: unknown, won: readonly EmojiId[]): Scenes {
  const scenes: Scenes = {}
  if (!raw || typeof raw !== 'object') return scenes
  for (const [place, stickers] of Object.entries(raw)) {
    if (!isPlace(place) || !Array.isArray(stickers)) continue
    const left = new Set<unknown>(won)
    const placed: Placed[] = []
    for (const s of stickers as (Partial<Placed> | null)[]) {
      if (!s || !isFraction(s.x) || !isFraction(s.y) || !left.delete(s.id) || placed.length >= MOST) continue
      const id = s.id as EmojiId
      const size = typeof s.size === 'number' && s.size in SIZES ? s.size : firstSize(id)
      placed.push({ id, x: inside(s.x), y: inside(s.y), size, flip: s.flip === true })
    }
    if (placed.length > 0) scenes[place] = placed
  }
  return scenes
}
