/**
 * How somebody walks through a maze after a finger.
 *
 * The finger leads and may go anywhere. What it points at is a spot on the
 * paths: the nearest one that is only a short walk from the last. So a finger
 * that cuts a corner or slips over a hedge is still followed, but a finger
 * that runs straight through all the hedges is not. The cub then walks to
 * that spot, always along the paths, however fast the finger was.
 */
import { middleOf, wayTo, type Maze, type Point } from './mazeGrid'

/** A spot on a path: in the middle of a place, or up to half a cell from there towards the next one. */
export type Spot = { place: number; to: number; off: number }

export const spotAt = (place: number): Spot => ({ place, to: place, off: 0 })

export function pointOf(maze: Maze, { place, to, off }: Spot): Point {
  const a = middleOf(maze, place)
  const b = middleOf(maze, to)
  return { x: a.x + (b.x - a.x) * off, y: a.y + (b.y - a.y) * off }
}

const between = (place: number, to: number, off: number): Spot =>
  off <= 0
    ? spotAt(place)
    : off >= 1
      ? spotAt(to)
      : off <= 0.5
        ? { place, to, off }
        : { place: to, to: place, off: 1 - off }

const far = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

/** How far it is from one spot to another along the paths. */
export function walkBetween(maze: Maze, from: Spot, to: Spot, way = wayTo(maze, from.place, to.place)): number {
  if (way.length === 1) return from.to === to.to ? Math.abs(from.off - to.off) : from.off + to.off
  const out = way[1] === from.to ? -from.off : from.off
  const back = way[way.length - 2] === to.to ? -to.off : to.off
  return way.length - 1 + out + back
}

/** So far along the paths the finger is followed from one moment to the next, whatever it does. */
const NEAR = 1.6
/** So long a walk is taken at once when the finger is clearly on another path: around the end of a hedge beside it. */
const AROUND = 3.2
/** So long a one only when the finger stays there. A finger that slips for a moment must not send the cub far away. */
const FURTHER = 6
/** The finger is clearly on another path when it is so near to its middle... */
const ON_PATH = 0.4
/** ...and so far from the one it was on. */
const OFF_PATH = 0.62
/** Beyond this the finger has lost the cub, and has to come back for it. */
const LOST = 2.2

type Near = { spot: Spot; point: Point; away: number; walk: number }

/** The spots nearest to the finger, one for every half of a path that is not too long a walk from here. */
function around(maze: Maze, from: Spot, finger: Point, most: number): Near[] {
  const found: Near[] = []
  const visit = (place: number, before: number, way: number[]) => {
    const middle = middleOf(maze, place)
    const sides = maze.open[place].map((to) => {
      const next = middleOf(maze, to)
      const along = (finger.x - middle.x) * (next.x - middle.x) + (finger.y - middle.y) * (next.y - middle.y)
      return { place, to, off: Math.min(0.5, Math.max(0, along)) }
    })
    for (const side of sides) {
      const spot = side.off === 0 ? spotAt(place) : side
      const point = pointOf(maze, spot)
      found.push({ spot, point, away: far(point, finger), walk: walkBetween(maze, from, spot, way) })
    }
    if (way.length > most + 1) return
    for (const next of maze.open[place]) if (next !== before) visit(next, place, [...way, next])
  }
  visit(from.place, -1, [from.place])
  return found.filter((one) => one.walk <= most)
}

const least = (found: readonly Near[], cost: (one: Near) => number): Near | undefined =>
  found.reduce<Near | undefined>((best, one) => (!best || cost(one) < cost(best) ? one : best), undefined)

/** Where the finger is pointing, when it was pointing at `from` a moment ago. */
export function aim(maze: Maze, from: Spot, finger: Point, stays = false): Spot {
  const found = around(maze, from, finger, stays ? FURTHER : AROUND)
  const close = least(
    found.filter((one) => one.walk <= NEAR),
    (one) => one.away + one.walk * 0.05,
  )
  if (!close || close.away > OFF_PATH) {
    const other = least(
      found.filter((one) => one.away <= ON_PATH),
      (one) => one.away + one.walk * 0.08,
    )
    if (other) return other.spot
  }
  return close && far(pointOf(maze, from), finger) <= LOST ? close.spot : from
}

/** The finger is not where the cub is going: there is a hedge between them. */
export const isAstray = (maze: Maze, goal: Spot, finger: Point): boolean => far(pointOf(maze, goal), finger) > OFF_PATH

/** How closely the way of the finger is looked at between two of its messages. */
const STRIDE = 0.2

/** Follows the finger from one point to the next: a fast one jumps, and everything in between counts as well. */
export function trace(maze: Maze, from: Spot, before: Point, finger: Point): Spot {
  const steps = Math.max(1, Math.ceil(far(before, finger) / STRIDE))
  let spot = from
  for (let i = 1; i <= steps; i++) {
    const part = i / steps
    spot = aim(maze, spot, {
      x: before.x + (finger.x - before.x) * part,
      y: before.y + (finger.y - before.y) * part,
    })
  }
  return spot
}

/** A finger comes down so near to the cub, in cells: that is as good as on it. */
const GRAB = 1.5
/** So far around the corner she can send it with a tap. */
const SEND = 4

/** Whether two places can see each other: a straight path, without a corner. */
function inSight(maze: Maze, way: readonly number[]): boolean {
  const spots = way.map((place) => middleOf(maze, place))
  return spots.every(({ x }) => x === spots[0].x) || spots.every(({ y }) => y === spots[0].y)
}

/**
 * Where the finger comes down: near the cub, which then goes with it, or on a
 * place in sight, which sends it there. Null where there is no way, or too
 * long a one.
 */
export function touch(maze: Maze, from: Spot, finger: Point): Spot | null {
  const cell = { x: Math.floor(finger.x), y: Math.floor(finger.y) }
  const inside = cell.x >= 0 && cell.y >= 0 && cell.x < maze.cols && cell.y < maze.rows
  const on = cell.y * maze.cols + cell.x
  const here = inside ? [on, on + maze.cols * maze.rows].filter((place) => maze.open[place].length > 0) : []
  const ways = here
    .map((place) => wayTo(maze, from.place, place))
    .filter((way) => way.length - 1 <= SEND || inSight(maze, way))
    .sort((a, b) => a.length - b.length)
  const near = far(pointOf(maze, from), finger)
  if (ways.length > 0 && !(near <= GRAB && ways[0].length > 3)) return spotAt(ways[0][ways[0].length - 1])
  return near <= GRAB ? aim(maze, from, finger) : null
}

/** One step of the way from a spot to another, so far at most. Tells what is left of it, and the places it came to. */
function stride(maze: Maze, from: Spot, goal: Spot, most: number): { spot: Spot; left: number } {
  const way = wayTo(maze, from.place, goal.place)
  const sameHalf = way.length === 1 && (from.to === goal.to || from.off === 0 || goal.off === 0)
  if (sameHalf) {
    const to = from.off === 0 ? goal.to : from.to
    const end = goal.off
    const go = Math.sign(end - from.off) * Math.min(most, Math.abs(end - from.off))
    return { spot: between(from.place, to, from.off + go), left: most - Math.abs(go) }
  }
  if (from.off > 0 && way[1] !== from.to) {
    // Back to the middle of the place first.
    const go = Math.min(most, from.off)
    return { spot: between(from.place, from.to, from.off - go), left: most - go }
  }
  const next = way[1]
  // The goal lies on this stretch already, seen from its other end.
  const end = way.length === 2 && goal.to === from.place ? 1 - goal.off : 1
  const go = Math.min(most, end - from.off)
  return { spot: between(from.place, next, from.off + go), left: most - go }
}

/** Walks along the paths towards a spot, so far at most. `came` is told every place on the way. */
export function walkOn(maze: Maze, from: Spot, goal: Spot, most: number, came?: (place: number) => void): Spot {
  let spot = from
  let left = most
  // Every round comes to a middle, to the goal, or to the end of its strength.
  for (let i = 0; i < 200 && left > 1e-6; i++) {
    const before = spot.place
    const step = stride(maze, spot, goal, left)
    spot = step.spot
    left = step.left
    if (spot.place !== before) came?.(spot.place)
    if (spot.place === goal.place && spot.to === goal.to && Math.abs(spot.off - goal.off) < 1e-6) break
  }
  return spot
}

/** The faster, the further behind it is: in cells a second for every cell. */
const EAGER = 9
const SLOWEST = 1.1
export const FASTEST = 16
/** How far it may cut the corners. */
const SLACK = 0.26
const SUPPLE = 15
/** How far it leans over to the finger, within the path. */
const LEAN = 0.1

/** Somebody on the way: where it is on the paths, where it is going, and where it is seen, which is a little rounder. */
export class Walker {
  readonly maze: Maze
  at: Spot
  goal: Spot
  /** Where it is seen. */
  x: number
  y: number
  /** How far it has walked so far, for the feet. */
  walked = 0
  /** The direction it is going in, from -1 to 1, or 0, 0 when it sits. */
  dx = 0
  dy = 0
  /** Set for somebody who goes at their own pace, in cells a second. */
  pace: number | null = null
  /** It never goes faster than this. */
  most = FASTEST

  constructor(maze: Maze, place: number) {
    this.maze = maze
    this.at = spotAt(place)
    this.goal = this.at
    const { x, y } = middleOf(maze, place)
    this.x = x
    this.y = y
  }

  /** Goes on by a moment. False when it has come to where it was going. */
  step(seconds: number, finger: Point | null = null, came?: (place: number) => void): boolean {
    const rest = walkBetween(this.maze, this.at, this.goal)
    if (rest > 0) {
      const speed = this.pace ?? Math.min(this.most, Math.max(SLOWEST, rest * EAGER))
      this.at = walkOn(this.maze, this.at, this.goal, speed * seconds, came)
    }
    const rail = pointOf(this.maze, this.at)
    const seen = finger
      ? { x: rail.x + within(finger.x - rail.x, LEAN), y: rail.y + within(finger.y - rail.y, LEAN) }
      : rail
    const keep = Math.exp(-SUPPLE * seconds)
    let x = seen.x + (this.x - seen.x) * keep
    let y = seen.y + (this.y - seen.y) * keep
    const off = Math.hypot(x - seen.x, y - seen.y)
    if (off > SLACK) {
      x = seen.x + ((x - seen.x) * SLACK) / off
      y = seen.y + ((y - seen.y) * SLACK) / off
    }
    const went = Math.hypot(x - this.x, y - this.y)
    const moving = went > 0.0008
    if (moving) {
      // The head turns a moment later than the feet.
      const turn = 1 - Math.exp(-12 * seconds)
      this.dx += ((x - this.x) / went - this.dx) * turn
      this.dy += ((y - this.y) / went - this.dy) * turn
      this.walked += went
    }
    this.x = x
    this.y = y
    return moving || rest > 1e-6
  }
}

const within = (value: number, most: number) => Math.max(-most, Math.min(most, value))

/** Where the cub has been, so that somebody can walk in its footsteps, some way behind. */
export class Trail {
  private points: (Point & { walked: number })[] = []

  add({ x, y, walked }: { x: number; y: number; walked: number }): void {
    const last = this.points[this.points.length - 1]
    if (last && walked - last.walked < 0.04) return
    this.points.push({ x, y, walked })
  }

  /** The maze has been turned on its side. */
  turn(): void {
    this.points = this.points.map(({ x, y, walked }) => ({ x: y, y: x, walked }))
  }

  /** The point that it came past at this distance. */
  at(walked: number): Point | null {
    const points = this.points
    for (let i = points.length - 1; i > 0; i--) {
      const [a, b] = [points[i - 1], points[i]]
      if (a.walked > walked) continue
      const part = Math.min(1, Math.max(0, (walked - a.walked) / (b.walked - a.walked)))
      return { x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part }
    }
    return points[0] ?? null
  }
}
