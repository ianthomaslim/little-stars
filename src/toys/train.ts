/**
 * The land of the Little Railway: a grid with rails, water, hills, and what stands on the meadow. Here is how rails join,
 * how they are drawn with a finger, and where things have room. How the train moves along them is in traindrive.ts.
 */

// ------------------------------------------------------------------ the grid

/** Up, right, down and left: the sides of a cell, and the ways a train can go. */
export const SIDES = [0, 1, 2, 3] as const
export type Side = (typeof SIDES)[number]
export const DX = [0, 1, 0, -1] as const
export const DY = [-1, 0, 1, 0] as const
export const opposite = (side: Side): Side => ((side + 2) % 4) as Side
/** A quarter further round, to the right. */
export const turnedBy = (side: Side, quarters: number): Side => ((side + quarters + 4) % 4) as Side

export type Spot = { x: number; y: number }
export type Size = { cols: number; rows: number }

export const PLACES = ['beach', 'forest', 'farm', 'school', 'zoo', 'market', 'mountain', 'home'] as const
export type Place = (typeof PLACES)[number]
/** What stands on the meadow. Only a gate may also stand where rails are: it is a road that crosses them. */
export const DECOR = ['tree', 'flowers', 'house', 'cow', 'sheep', 'gate'] as const
export type Decor = (typeof DECOR)[number]
export type ThingKind = Place | Decor
export type Thing = { id: number; kind: ThingKind } & Spot

export const isPlace = (kind: unknown): kind is Place => (PLACES as readonly unknown[]).includes(kind)
const isKind = (kind: unknown): kind is ThingKind =>
  isPlace(kind) || (DECOR as readonly unknown[]).includes(kind as Decor)

/** What a cell is made of. Rails over water become a bridge, and rails through a hill a tunnel. */
export const MEADOW = 0
export const WATER = 1
export const HILL = 2
export type Ground = typeof MEADOW | typeof WATER | typeof HILL

export type Land = Size & {
  /** For every cell, row by row, the sides to which its rails lead: 1 for up, 2 right, 4 down, 8 left, added up. */
  rails: readonly number[]
  ground: readonly Ground[]
  /** The cells with points that are turned away from the straight way. */
  turned: readonly number[]
  things: readonly Thing[]
}

export const MOST_THINGS = 60
const MOST_CELLS = 20

export const emptyLand = ({ cols, rows }: Size): Land => ({
  cols,
  rows,
  rails: Array<number>(cols * rows).fill(0),
  ground: Array<Ground>(cols * rows).fill(MEADOW),
  turned: [],
  things: [],
})

export const inside = ({ cols, rows }: Size, { x, y }: Spot) => x >= 0 && y >= 0 && x < cols && y < rows
export const cellOf = ({ cols }: Size, { x, y }: Spot) => y * cols + x
export const spotAt = ({ cols }: Size, cell: number): Spot => ({ x: cell % cols, y: Math.floor(cell / cols) })
export const beside = ({ x, y }: Spot, side: Side): Spot => ({ x: x + DX[side], y: y + DY[side] })
const same = (a: Spot, b: Spot) => a.x === b.x && a.y === b.y
/** On which side of `a` the cell `b` lies, if it lies right beside it. */
const sideTo = (a: Spot, b: Spot): Side | undefined => SIDES.find((side) => same(beside(a, side), b))

export const railsAt = (land: Land, spot: Spot) => (inside(land, spot) ? land.rails[cellOf(land, spot)] : 0)
export const groundAt = (land: Land, spot: Spot): Ground =>
  inside(land, spot) ? land.ground[cellOf(land, spot)] : MEADOW
export const thingAt = (land: Land, spot: Spot) => land.things.find((thing) => same(thing, spot))
export const leadsTo = (rails: number, side: Side) => (rails & (1 << side)) !== 0
export const sidesOf = (rails: number): Side[] => SIDES.filter((side) => leadsTo(rails, side))
const WAYS = Array.from({ length: 16 }, (_, rails) => sidesOf(rails).length)
/** How many ways there are out of a cell with these rails: one at the end of a line, three where there are points. */
export const waysOf = (rails: number) => WAYS[rails]
export const hasRails = ({ rails }: Land) => rails.some((one) => one > 0)

/** Straight on, from one side to the other, and nothing else. */
const isStraight = (rails: number) => rails === 0b0101 || rails === 0b1010

// ------------------------------------------------------------------ points

export const isPoints = (rails: number) => waysOf(rails) === 3
export const isTurned = (land: Land, cell: number) => land.turned.includes(cell)
export const switched = (land: Land, cell: number): Land => ({
  ...land,
  turned: isTurned(land, cell) ? land.turned.filter((one) => one !== cell) : [...land.turned, cell],
})

/**
 * Where a train leaves a cell that it has entered from one side: straight on if it can, unless the points are turned.
 * Undefined at the end of a line.
 */
export function wayOut(land: Land, cell: number, from: Side): Side | undefined {
  const rails = land.rails[cell] & ~(1 << from)
  const ahead = opposite(from)
  switch (waysOf(rails)) {
    case 0:
      return undefined
    case 1:
      return sidesOf(rails)[0]
    case 2: {
      const turns = isTurned(land, cell)
      // From the foot of a T there is no straight way: it is left or right.
      if (!leadsTo(rails, ahead)) return turnedBy(from, turns ? 1 : 3)
      return turns ? sidesOf(rails).find((side) => side !== ahead) : ahead
    }
    default:
      return ahead
  }
}

// ------------------------------------------------------------------ where there is room

export const isFree = (land: Land, spot: Spot) =>
  inside(land, spot) && railsAt(land, spot) === 0 && groundAt(land, spot) === MEADOW && !thingAt(land, spot)

/** True where a train comes by right beside this cell, and not in a tunnel. */
export const byTheRails = (land: Land, spot: Spot) =>
  SIDES.some((side) => railsAt(land, beside(spot, side)) > 0 && groundAt(land, beside(spot, side)) !== HILL)

/** The cell that costs least, among those that may be taken. `far` is measured between the middles of the cells. */
function cheapest(land: Land, { x, y }: Spot, most: number, cost: (spot: Spot, far: number) => number): Spot | null {
  let best: Spot | null = null
  let least = Infinity
  for (let cy = Math.max(0, Math.floor(y - most)); cy <= Math.min(land.rows - 1, y + most); cy++)
    for (let cx = Math.max(0, Math.floor(x - most)); cx <= Math.min(land.cols - 1, x + most); cx++) {
      const far = Math.hypot(cx - x, cy - y)
      const price = far > most ? Infinity : cost({ x: cx, y: cy }, far)
      if (price >= least) continue
      least = price
      best = { x: cx, y: cy }
    }
  return best
}

/** As far as this from where it was let go of, a thing finds its place by itself: in cells. */
const NEAR = 1.9
/** A place beside the rails is worth going so much further for. */
const WORTH = 1.2

/** Where a thing goes that is let go of at this place, which may lie between the cells. */
export function placeFor(land: Land, kind: ThingKind, at: Spot): Spot | null {
  if (kind === 'gate') {
    // A road likes to cross the rails where they are straight.
    const over = cheapest(land, at, 1.3, (spot, far) =>
      isStraight(railsAt(land, spot)) && groundAt(land, spot) === MEADOW && !thingAt(land, spot) ? far : Infinity,
    )
    if (over) return over
  }
  return cheapest(land, at, NEAR, (spot, far) => {
    if (!isFree(land, spot)) return Infinity
    return isPlace(kind) && !byTheRails(land, spot) ? far + WORTH : far
  })
}

const nextId = ({ things }: Land) => things.reduce((most, { id }) => Math.max(most, id), 0) + 1

/** The land with one more thing, as near to this place as there is room. There is one station of each kind: it moves. */
export function withThing(land: Land, kind: ThingKind, at: Spot): { land: Land; thing: Thing } | null {
  const old = isPlace(kind) ? land.things.find((thing) => thing.kind === kind) : undefined
  const rest = old ? { ...land, things: land.things.filter((thing) => thing !== old) } : land
  const spot = placeFor(rest, kind, at)
  if (!spot || rest.things.length >= MOST_THINGS) return null
  const thing: Thing = { id: old?.id ?? nextId(land), kind, ...spot }
  return { land: { ...rest, things: [...rest.things, thing] }, thing }
}

export const withoutThing = (land: Land, id: number): Land => ({
  ...land,
  things: land.things.filter((thing) => thing.id !== id),
})

/** Somewhere else. Where there is no room it stays where it was. */
export function movedThing(land: Land, id: number, at: Spot): Land {
  const thing = land.things.find((one) => one.id === id)
  if (!thing) return land
  const rest = withoutThing(land, id)
  const spot = placeFor(rest, thing.kind, at)
  return spot ? { ...rest, things: [...rest.things, { ...thing, ...spot }] } : land
}

/** How far a thing hops when something else comes where it stands. */
const HOP = 2.9

/** Nothing is lost when rails or water come along: what stands in the way hops aside, and not further along the same way. */
function aside(land: Land, spot: Spot, along?: Side, rather: readonly Spot[] = []): Land {
  const thing = thingAt(land, spot)
  if (!thing) return land
  const rest = withoutThing(land, thing.id)
  const to = cheapest(rest, spot, HOP, (at, far) => {
    if (!isFree(rest, at) || same(at, spot) || rather.some((one) => same(one, at))) return Infinity
    const ahead = along === undefined ? 0 : (at.x - spot.x) * DX[along] + (at.y - spot.y) * DY[along]
    return far + (ahead > 0 ? 1 : 0) + (isPlace(thing.kind) && !byTheRails(rest, at) ? 0.5 : 0)
  })
  return to ? { ...rest, things: [...rest.things, { ...thing, ...to }] } : rest
}

// ------------------------------------------------------------------ laying rails and taking them away

/** With rails from one cell to the one beside it. */
export function laid(land: Land, a: Spot, b: Spot): Land {
  const side = sideTo(a, b)
  if (side === undefined || !inside(land, a) || !inside(land, b)) return land
  const [from, to] = [cellOf(land, a), cellOf(land, b)]
  if (leadsTo(land.rails[from], side)) return land
  let next = land
  for (const spot of [a, b]) if (thingAt(next, spot)?.kind !== 'gate') next = aside(next, spot, side, [a, b])
  const rails = [...next.rails]
  rails[from] |= 1 << side
  rails[to] |= 1 << opposite(side)
  // Where a fourth way comes in, the lines cross, and there is nothing to turn any more.
  return { ...next, rails, turned: next.turned.filter((cell) => isPoints(rails[cell])) }
}

/** Without the rails of this cell. A piece beside it that led nowhere else goes with it. */
export function unlaid(land: Land, spot: Spot): Land {
  if (railsAt(land, spot) === 0) return land
  const rails = [...land.rails]
  rails[cellOf(land, spot)] = 0
  for (const side of SIDES) {
    const next = beside(spot, side)
    if (inside(land, next)) rails[cellOf(land, next)] &= ~(1 << opposite(side))
  }
  return { ...land, rails, turned: land.turned.filter((cell) => isPoints(rails[cell])) }
}

/** What an eraser does to a cell: what stands on it goes first, then the rails, then the water or the hill. */
export function rubbed(land: Land, spot: Spot): Land {
  const thing = thingAt(land, spot)
  if (thing) return withoutThing(land, thing.id)
  if (railsAt(land, spot) > 0) return unlaid(land, spot)
  return groundAt(land, spot) === MEADOW ? land : painted(land, spot, MEADOW)
}

/** Water or a hill in this cell. Rails stay where they are. */
export function painted(land: Land, spot: Spot, ground: Ground): Land {
  if (!inside(land, spot) || groundAt(land, spot) === ground) return land
  const next = ground === MEADOW ? land : aside(land, spot)
  const cells = [...next.ground]
  cells[cellOf(land, spot)] = ground
  return { ...next, ground: cells }
}

/**
 * The end of a line finds its way to the rails right beside it: straight on, or to another end that lies there. So a ring
 * closes although the finger stopped a little early.
 */
export function joinedUp(land: Land, spot: Spot): Land {
  const rails = railsAt(land, spot)
  if (waysOf(rails) !== 1) return land
  const ahead = opposite(sidesOf(rails)[0])
  const next = beside(spot, ahead)
  if (railsAt(land, next) > 0) return laid(land, spot, next)
  const other = ([1, 3] as const)
    .map((quarters) => beside(spot, turnedBy(ahead, quarters)))
    .find((at) => waysOf(railsAt(land, at)) === 1)
  return other ? laid(land, spot, other) : land
}

// ------------------------------------------------------------------ drawing rails with a finger

/** A cell that the finger has been in, and how far it went to each side of it. */
type Trace = Spot & { left: number; right: number; top: number; bottom: number }
/** One line drawn with a finger: the cells it went through, and the land as it was before each of its steps. */
export type Stroke = { path: readonly Trace[]; before: readonly Land[] }

const trace = ({ x, y }: Spot, at: Spot): Trace => ({ x, y, left: at.x, right: at.x, top: at.y, bottom: at.y })
const widened = (one: Trace, { x, y }: Spot): Trace => ({
  ...one,
  left: Math.min(one.left, x),
  right: Math.max(one.right, x),
  top: Math.min(one.top, y),
  bottom: Math.max(one.bottom, y),
})
/** How deep the finger has gone into a cell that lies on this side of another. */
const depth = (one: Trace, side: Side) =>
  [one.y + 1 - one.top, one.right - one.x, one.bottom - one.y, one.x + 1 - one.left][side]

/** A finger has to go this far out of its cell before the next one counts: in cells. Along an edge it may wobble. */
const GRIP = 0.2
/** Less deep than this, a detour through two cells was only a wobble... */
const SHALLOW = 0.42
/** ...and so was a piece at the end that sticks out over other rails. */
const STICKS_OUT = 0.5

/** The cell at a place on the land. Beside the land it is the one at its edge. */
const cellNear = (land: Size, { x, y }: Spot): Spot => ({
  x: Math.min(land.cols - 1, Math.max(0, Math.floor(x))),
  y: Math.min(land.rows - 1, Math.max(0, Math.floor(y))),
})

/** The finger comes down here. Places are in cells: 2.5 is the middle of the third. */
export const strokeFrom = (land: Size, at: Spot): Stroke => ({ path: [trace(cellNear(land, at), at)], before: [] })

/** One cell further, or back again. */
function stepped(land: Land, { path, before }: Stroke, side: Side, at: Spot): { land: Land; stroke: Stroke } {
  const here = path[path.length - 1]
  const next = beside(here, side)
  const last = path[path.length - 2]
  // Back over the last piece: it goes away again, unless it was there before.
  if (last && same(last, next))
    return {
      land: before[before.length - 1],
      stroke: { path: [...path.slice(0, -2), widened(last, at)], before: before.slice(0, -1) },
    }
  // Up, along and down again, and hardly any way up: she meant to go straight on.
  const first = path[path.length - 3]
  const along = first && sideTo(first, next)
  const up = first && last && sideTo(first, last)
  if (first && along !== undefined && up !== undefined && Math.max(depth(last, up), depth(here, up)) < SHALLOW) {
    const was = before[before.length - 2]
    return {
      land: laid(was, first, next),
      stroke: { path: [...path.slice(0, -2), trace(next, at)], before: [...before.slice(0, -2), was] },
    }
  }
  return {
    land: laid(land, here, next),
    stroke: { path: [...path, trace(next, at)], before: [...before, land] },
  }
}

/** The finger has moved on to here. However fast it goes, the line has no holes. */
export function drawn(land: Land, stroke: Stroke, from: Spot, to: Spot): { land: Land; stroke: Stroke } {
  let now = { land, stroke }
  const parts = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 0.2))
  for (let i = 1; i <= parts; i++) {
    const at = {
      x: Math.min(land.cols - 0.01, Math.max(0.01, from.x + ((to.x - from.x) * i) / parts)),
      y: Math.min(land.rows - 0.01, Math.max(0.01, from.y + ((to.y - from.y) * i) / parts)),
    }
    for (;;) {
      const { path, before } = now.stroke
      const here = path[path.length - 1]
      const [dx, dy] = [at.x - here.x - 0.5, at.y - here.y - 0.5]
      const [wide, high] = [Math.abs(dx) - 0.5, Math.abs(dy) - 0.5]
      if (Math.max(wide, high) <= GRIP) {
        now = { land: now.land, stroke: { path: [...path.slice(0, -1), widened(here, at)], before } }
        break
      }
      const side: Side = wide >= high ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0
      now = stepped(now.land, now.stroke, side, at)
    }
  }
  return now
}

/** The finger is lifted: both ends find the rails beside them, and a little bit that sticks out is taken back. */
export function finished(land: Land, { path, before }: Stroke): Land {
  if (path.length < 2) return land
  const end = path[path.length - 1]
  const last = path[path.length - 2]
  const was = before[before.length - 1]
  const side = sideTo(last, end)!
  if (
    railsAt(was, end) === 0 &&
    waysOf(railsAt(before[0], last)) > 1 &&
    path.length > 2 &&
    depth(end, side) < STICKS_OUT
  )
    return joinedUp(was, path[0])
  return joinedUp(joinedUp(land, end), path[0])
}

// ------------------------------------------------------------------ on another screen

/** In cells: what stands up needs a little room above the first row. */
export const ABOVE = 0.42
export const BELOW = 0.12
const LEAST = 6
const MOST: Size = { cols: 15, rows: 12 }

/** How many cells there are on a space of so many pixels: a small screen has fewer, and not tiny ones. */
export function sizeFor(wide: number, high: number): Size {
  const cell = Math.min(
    Math.min(100, Math.max(46, 16 + 0.093 * Math.sqrt(wide * high))),
    wide / LEAST,
    high / (LEAST + ABOVE + BELOW),
  )
  const count = (room: number, most: number) => Math.min(most, Math.max(LEAST, Math.floor(room / cell + 0.02)))
  return { cols: count(wide, MOST.cols), rows: count(high - (ABOVE + BELOW) * cell, MOST.rows) }
}

/** The whole land turned by a quarter, to the right or to the left. It is the same railway. */
export function quarterTurned(land: Land, right: boolean): Land {
  const size = { cols: land.rows, rows: land.cols }
  const to = ({ x, y }: Spot): Spot => (right ? { x: size.cols - 1 - y, y: x } : { x: y, y: size.rows - 1 - x })
  const out = { ...emptyLand(size), rails: [...land.rails], ground: [...land.ground] }
  land.rails.forEach((rails, cell) => {
    const at = cellOf(size, to(spotAt(land, cell)))
    out.rails[at] = sidesOf(rails).reduce<number>((all, side) => all | (1 << turnedBy(side, right ? 1 : 3)), 0)
    out.ground[at] = land.ground[cell]
  })
  return {
    ...out,
    turned: land.turned.map((cell) => cellOf(size, to(spotAt(land, cell)))),
    things: land.things.map((thing) => ({ ...thing, ...to(thing) })),
  }
}

/** The part of a land that has something on it. */
function usedPart(land: Land) {
  const spots = [
    ...land.things,
    ...land.rails.flatMap((rails, cell) => (rails || land.ground[cell] ? [spotAt(land, cell)] : [])),
  ]
  if (spots.length === 0) return null
  const across = spots.map(({ x }) => x)
  const down = spots.map(({ y }) => y)
  const [left, top] = [Math.min(...across), Math.min(...down)]
  return { left, top, cols: Math.max(...across) - left + 1, rows: Math.max(...down) - top + 1 }
}

/** In a land of another size, with everything as it was to each other, and in the middle. */
function resized(land: Land, size: Size): Land {
  const used = usedPart(land)
  const out = emptyLand(size)
  if (!used) return out
  const shift = (room: number, was: number, from: number, long: number) =>
    Math.min(room - long - from, Math.max(-from, Math.round((room - was) / 2)))
  const dx = shift(size.cols, land.cols, used.left, used.cols)
  const dy = shift(size.rows, land.rows, used.top, used.rows)
  const to = ({ x, y }: Spot): Spot => ({ x: x + dx, y: y + dy })
  const [rails, ground] = [[...out.rails], [...out.ground]]
  land.rails.forEach((one, cell) => {
    if (!one && !land.ground[cell]) return
    const at = cellOf(size, to(spotAt(land, cell)))
    rails[at] = one
    ground[at] = land.ground[cell]
  })
  return {
    ...out,
    rails,
    ground,
    turned: land.turned.map((cell) => cellOf(size, to(spotAt(land, cell)))),
    things: land.things.map((thing) => ({ ...thing, ...to(thing) })),
  }
}

/**
 * A land that was made on another screen. Where there is not enough room for it as it is, it is turned by a quarter, as
 * if the tablet had been turned; and if it is still too big it gets more cells, which are smaller then.
 */
export function fitted(land: Land, size: Size): Land {
  if (land.cols === size.cols && land.rows === size.rows) return land
  const shownIn = (one: Land) => {
    const used = usedPart(one) ?? { cols: 1, rows: 1 }
    const room = { cols: Math.max(size.cols, used.cols), rows: Math.max(size.rows, used.rows) }
    return { one, room, big: Math.min(size.cols / room.cols, size.rows / room.rows) }
  }
  const plain = shownIn(land)
  const turned = shownIn(quarterTurned(land, land.cols > land.rows))
  const { one, room } = turned.big > plain.big + 0.04 ? turned : plain
  return resized(one, room)
}

// ------------------------------------------------------------------ what was kept

const isNumber = (n: unknown): n is number => Number.isInteger(n)

/** Whatever is found in the storage becomes a land that makes sense, or none at all. */
export function cleanLand(found: unknown): Land | null {
  const { cols, rows, rails, ground, turned, things } = (found ?? {}) as Record<string, unknown>
  if (!isNumber(cols) || !isNumber(rows) || Math.min(cols, rows) < 2 || Math.max(cols, rows) > MOST_CELLS) return null
  let land = emptyLand({ cols, rows })
  const read = (list: unknown, cell: number, most: number) => {
    const one: unknown = Array.isArray(list) ? list[cell] : 0
    return isNumber(one) && one >= 0 && one <= most ? one : 0
  }
  const cells = land.rails.map((_, cell) => cell)
  const raw = cells.map((cell) => read(rails, cell, 15))
  // Rails lead from one cell to the next only if both say so.
  const joined = cells.map((cell) =>
    sidesOf(raw[cell]).reduce<number>((all, side) => {
      const next = beside(spotAt(land, cell), side)
      return inside(land, next) && leadsTo(raw[cellOf(land, next)], opposite(side)) ? all | (1 << side) : all
    }, 0),
  )
  land = {
    ...land,
    rails: joined,
    ground: cells.map((cell) => read(ground, cell, 2) as Ground),
    turned: Array.isArray(turned)
      ? cells.filter((cell) => (turned as unknown[]).includes(cell) && isPoints(joined[cell]))
      : [],
  }
  for (const one of Array.isArray(things) ? (things as unknown[]).slice(0, MOST_THINGS * 2) : []) {
    const { kind, x, y } = (one ?? {}) as Record<string, unknown>
    if (!isKind(kind) || !isNumber(x) || !isNumber(y) || land.things.length >= MOST_THINGS) continue
    const spot = { x, y }
    const room =
      kind === 'gate' ? inside(land, spot) && !thingAt(land, spot) && !groundAt(land, spot) : isFree(land, spot)
    if (!room || (isPlace(kind) && land.things.some((thing) => thing.kind === kind))) continue
    land = { ...land, things: [...land.things, { id: nextId(land), kind, x, y }] }
  }
  return land
}
