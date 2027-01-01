import { describe, expect, it } from 'vitest'
import { seededRng, type Rng } from '../lib/random'
import { deadEnds, dig, middleOf, stepsFrom, wayTo, type Maze, type Point } from './mazeGrid'
import { aim, isAstray, pointOf, spotAt, touch, trace, Trail, walkBetween, Walker, walkOn, type Spot } from './mazeWalk'

const SEEDS = Array.from({ length: 30 }, (_, i) => i + 1)
const FRAME = 1 / 60

/** A maze, and the longest way through it from some dead end. */
function trip(seed: number, cols = 6, rows = 6, bridges = 0) {
  const rng = seededRng(seed)
  const maze = dig(rng, cols, rows, 0.2, bridges)
  const start = deadEnds(maze)[0]
  const steps = stepsFrom(maze, start)
  const goal = steps.indexOf(Math.max(...steps))
  return { rng, maze, start, goal, way: wayTo(maze, start, goal) }
}

/** The points of a finger that goes from one to the next of these in steps of about this length. */
function drawn(points: readonly Point[], length: number): Point[] {
  return points.slice(1).flatMap((to, i) => {
    const from = points[i]
    const steps = Math.max(1, Math.round(Math.hypot(to.x - from.x, to.y - from.y) / length))
    return Array.from({ length: steps }, (_, n) => ({
      x: from.x + ((to.x - from.x) * (n + 1)) / steps,
      y: from.y + ((to.y - from.y) * (n + 1)) / steps,
    }))
  })
}

/** Lets a cub follow the finger, and looks at every moment whether it is still on its path. */
function follow(maze: Maze, start: number, finger: readonly Point[], perFrame = 1): { cub: Walker; off: number } {
  const cub = new Walker(maze, start)
  let before = middleOf(maze, start)
  let off = 0
  let rail = cub.at
  const look = () => {
    const point = pointOf(maze, cub.at)
    off = Math.max(off, Math.hypot(cub.x - point.x, cub.y - point.y))
    // From one moment to the next it only ever goes along the paths.
    const went = walkBetween(maze, rail, cub.at)
    expect(went).toBeLessThan(0.3)
    rail = cub.at
  }
  finger.forEach((to, i) => {
    cub.goal = trace(maze, cub.goal, before, to)
    before = to
    if (i % perFrame === 0) {
      cub.step(FRAME, to)
      look()
    }
  })
  for (let i = 0; i < 600 && cub.step(FRAME); i++) look()
  return { cub, off }
}

const wobbly = (rng: Rng, points: readonly Point[], most: number) =>
  points.map(({ x, y }) => ({ x: x + (rng() * 2 - 1) * most, y: y + (rng() * 2 - 1) * most }))

describe('the cub behind the finger', () => {
  it('comes all the way when the finger stays on the path', () => {
    for (const seed of SEEDS) {
      const { maze, start, goal, way } = trip(seed)
      const finger = drawn(
        way.map((place) => middleOf(maze, place)),
        0.1,
      )
      const { cub, off } = follow(maze, start, finger)
      expect(cub.at.place).toBe(goal)
      expect(off).toBeLessThan(0.32)
    }
  })

  it('comes all the way behind an unsteady finger', () => {
    for (const seed of SEEDS) {
      const { rng, maze, start, goal, way } = trip(seed)
      const points = drawn(
        way.map((place) => middleOf(maze, place)),
        0.34,
      )
      expect(follow(maze, start, wobbly(rng, points, 0.33)).cub.at.place, `seed ${seed}`).toBe(goal)
    }
  })

  it('comes all the way when every corner is cut', () => {
    for (const seed of SEEDS) {
      const { maze, start, goal, way } = trip(seed)
      const middles = way.map((place) => middleOf(maze, place))
      // Straight from the middle of one stretch to the middle of the next, never through a corner.
      const points = [
        middles[0],
        ...middles.slice(1).map((to, i) => ({ x: (middles[i].x + to.x) / 2, y: (middles[i].y + to.y) / 2 })),
        middles[middles.length - 1],
      ]
      expect(follow(maze, start, drawn(points, 0.12)).cub.at.place, `seed ${seed}`).toBe(goal)
    }
  })

  it('comes all the way when the finger is so quick that it is only heard of once in a cell', () => {
    for (const seed of SEEDS) {
      const { maze, start, goal, way } = trip(seed)
      const middles = way.map((place) => middleOf(maze, place))
      expect(follow(maze, start, middles).cub.at.place, `seed ${seed}`).toBe(goal)
      // Several messages to one picture, and only the corners in them.
      const corners = middles.filter((at, i) => {
        const [a, b] = [middles[i - 1], middles[i + 1]]
        return !a || !b || (a.x !== b.x && a.y !== b.y) || at === a
      })
      expect(follow(maze, start, corners, 3).cub.at.place, `seed ${seed}`).toBe(goal)
    }
  })

  it('goes over bridges and under them', () => {
    let crossed = 0
    for (const seed of Array.from({ length: 80 }, (_, i) => i + 1)) {
      const { maze, start, goal, way } = trip(seed, 7, 7, 1)
      if (way.some((place) => place >= 49)) crossed++
      const points = drawn(
        way.map((place) => middleOf(maze, place)),
        0.15,
      )
      expect(follow(maze, start, points).cub.at.place, `seed ${seed}`).toBe(goal)
    }
    expect(crossed).toBeGreaterThan(10)
  })

  it('walks around the end of a hedge when the finger slips over it', () => {
    // Two cells to the right, one down, and back to the left: the finger goes straight down.
    const maze: Maze = { cols: 2, rows: 2, open: [[1], [0, 3], [3], [1, 2], [], [], [], []] }
    const { cub } = follow(maze, 0, drawn([middleOf(maze, 0), { x: 0.5, y: 1.55 }], 0.1))
    expect(cub.at.place).toBe(2)
  })

  it('does not go through a hedge, or find the way by itself, when the finger runs straight to the goal', () => {
    let alone = 0
    for (const seed of SEEDS) {
      const { maze, start, goal, way } = trip(seed)
      const finger = drawn([middleOf(maze, start), middleOf(maze, goal)], 0.1)
      const { cub } = follow(maze, start, finger)
      if (cub.at.place === goal && way.length > 12) alone++
    }
    expect(alone).toBeLessThanOrEqual(SEEDS.length * 0.1)
  })

  it('goes a longer way around only for a finger that stays there', () => {
    // Three to the right, one down, and three back to the left.
    const open = [[1], [0, 2], [1, 3], [2, 7], [5], [4, 6], [5, 7], [6, 3], ...Array.from({ length: 8 }, () => [])]
    const maze: Maze = { cols: 4, rows: 2, open }
    const over = { x: 1.5, y: 1.5 }
    const slipped = trace(maze, spotAt(1), middleOf(maze, 1), over)
    expect(slipped.place).toBe(1)
    expect(isAstray(maze, slipped, over)).toBe(true)
    expect(aim(maze, slipped, over, true).place).toBe(5)
  })

  it('only glides along when the finger leans into a hedge', () => {
    const maze: Maze = {
      cols: 4,
      rows: 2,
      open: [[1], [0, 2], [1, 3], [2], [], [], [], [], ...Array.from({ length: 8 }, () => [])],
    }
    const { cub } = follow(maze, 0, drawn([middleOf(maze, 0), { x: 1.2, y: 1.3 }, { x: 2.9, y: 1.4 }], 0.1))
    expect(pointOf(maze, cub.at).x).toBeCloseTo(2.9, 1)
    expect(cub.y).toBeLessThan(0.65)
  })
})

describe('a finger that comes down', () => {
  const maze: Maze = {
    cols: 4,
    rows: 3,
    // A straight path along the top, and then down the right side and back along the bottom.
    open: [[1], [0, 2], [1, 3], [2, 7], [], [], [], [3, 11], [9], [8, 10], [9, 11], [10, 7]].concat(
      Array.from({ length: 12 }, () => []),
    ),
  }
  const from = spotAt(0)

  it('takes the cub along from anywhere near it', () => {
    expect(touch(maze, from, { x: 0.9, y: 1.4 })).not.toBeNull()
    expect(touch(maze, from, { x: 0.1, y: 0.1 })).toEqual(from)
  })

  it('sends it along a straight path, and around a corner that is not far', () => {
    expect(touch(maze, from, { x: 3.4, y: 0.6 })?.place).toBe(3)
    expect(touch(maze, from, { x: 3.5, y: 1.5 })?.place).toBe(7)
  })

  it('does not send it where the way is long, or where there is none', () => {
    expect(touch(maze, from, { x: 1.5, y: 2.5 })).toBeNull()
    expect(touch(maze, from, { x: 2.5, y: 1.5 })).toBeNull()
    expect(touch(maze, from, { x: -3, y: 9 })).toBeNull()
  })

  it('stays where it is when a near finger is on the other side of a long hedge', () => {
    expect(touch(maze, spotAt(1), { x: 1.5, y: 1.9 })?.place).toBe(1)
  })
})

describe('walking along the paths', () => {
  it('gets from any spot to any other, and no further than it may', () => {
    for (const seed of SEEDS) {
      const { rng, maze } = trip(seed, 5, 5, 1)
      const any = (): Spot => {
        const place = Math.floor(rng() * 25)
        const to = maze.open[place][Math.floor(rng() * maze.open[place].length)]
        return rng() < 0.3 ? spotAt(place) : { place, to, off: 0.05 + rng() * 0.44 }
      }
      for (let i = 0; i < 20; i++) {
        const [from, to] = [any(), any()]
        const all = walkBetween(maze, from, to)
        const part = walkOn(maze, from, to, all * 0.4)
        expect(walkBetween(maze, from, part)).toBeCloseTo(all * 0.4, 4)
        expect(walkBetween(maze, part, to)).toBeCloseTo(all * 0.6, 4)
        const there = pointOf(maze, walkOn(maze, from, to, all + 1))
        expect(there.x).toBeCloseTo(pointOf(maze, to).x, 5)
        expect(there.y).toBeCloseTo(pointOf(maze, to).y, 5)
      }
    }
  })

  it('points to the same spot again when the finger has not moved', () => {
    const { maze, way } = trip(3)
    const finger = middleOf(maze, way[4])
    const spot = aim(maze, spotAt(way[4]), finger)
    expect(aim(maze, spot, finger)).toEqual(spot)
  })

  it('remembers the way for somebody who walks behind', () => {
    const trail = new Trail()
    for (let i = 0; i <= 20; i++) trail.add({ x: i / 10, y: 0, walked: i / 10 })
    expect(trail.at(1.25)?.x).toBeCloseTo(1.25, 5)
    expect(trail.at(-3)?.x).toBe(0)
    expect(trail.at(9)?.x).toBe(2)
  })
})
