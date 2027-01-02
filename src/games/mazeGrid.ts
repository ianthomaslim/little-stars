/**
 * How a maze is made, and how a way is found in it.
 *
 * A maze is a grid of cells, and every cell is a place that is open to some
 * of its neighbours. There are no loops: between two places there is always
 * exactly one way. Where a bridge goes over another path, the cell holds two
 * places, one on the bridge and one under it, and they know nothing of each
 * other. The place under the bridge has its number beyond all the cells.
 *
 * Everything is measured in cells: the middle of the first one is at 0.5, 0.5.
 */
import { shuffle, type Rng } from '../lib/random'

export type Point = { x: number; y: number }

export type Maze = {
  cols: number
  rows: number
  /** For every place, the places it is open to. */
  open: number[][]
}

const AROUND = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
] as const

const cells = (maze: { cols: number; rows: number }) => maze.cols * maze.rows
export const isUnder = (maze: Maze, place: number): boolean => place >= cells(maze)
/** The cell of a place, as its column and its row. */
export function cellOf(maze: Maze, place: number): Point {
  const cell = place % cells(maze)
  return { x: cell % maze.cols, y: Math.floor(cell / maze.cols) }
}
export function middleOf(maze: Maze, place: number): Point {
  const { x, y } = cellOf(maze, place)
  return { x: x + 0.5, y: y + 0.5 }
}

/** All the places that a path leads to. */
export const placesOf = (maze: Maze): number[] => maze.open.flatMap((to, place) => (to.length > 0 ? [place] : []))
export const deadEnds = (maze: Maze): number[] => placesOf(maze).filter((place) => maze.open[place].length === 1)
/** Here she has to choose. */
export const isFork = (maze: Maze, place: number): boolean => maze.open[place].length > 2
/** The places under a bridge. */
export const bridgesOf = (maze: Maze): number[] => placesOf(maze).filter((place) => isUnder(maze, place))

/** The way from one place to another, with both of them in it. */
export function wayTo(maze: Maze, from: number, to: number): number[] {
  const before = new Map<number, number>([[from, from]])
  const queue = [from]
  for (let i = 0; i < queue.length && !before.has(to); i++) {
    for (const next of maze.open[queue[i]]) {
      if (before.has(next)) continue
      before.set(next, queue[i])
      queue.push(next)
    }
  }
  if (!before.has(to)) return []
  const way = [to]
  while (way[0] !== from) way.unshift(before.get(way[0])!)
  return way
}

/** How many steps it is from here to everywhere else. */
export function stepsFrom(maze: Maze, from: number): number[] {
  const steps = maze.open.map(() => -1)
  steps[from] = 0
  const queue = [from]
  for (let i = 0; i < queue.length; i++) {
    for (const next of maze.open[queue[i]]) {
      if (steps[next] >= 0) continue
      steps[next] = steps[queue[i]] + 1
      queue.push(next)
    }
  }
  return steps
}

/** Only these places stay, with the paths between them. */
export function keepOnly(maze: Maze, places: readonly number[]): Maze {
  const kept = new Set(places)
  return { ...maze, open: maze.open.map((to, place) => (kept.has(place) ? to.filter((one) => kept.has(one)) : [])) }
}

/**
 * Digs a maze into a solid field. It goes on from where it has just dug, so
 * that the paths are long and winding, and now and then (`branchy`, 0 to 1)
 * from somewhere else, which makes more of them and shorter ones. Where it
 * comes to a straight path and there is room behind it, it may go through
 * below: that path gets a bridge.
 */
export function dig(rng: Rng, cols: number, rows: number, branchy = 0, bridges = 0): Maze {
  const count = cols * rows
  const open: number[][] = Array.from({ length: count * 2 }, () => [])
  const maze: Maze = { cols, rows, open }
  const bridged = new Set<number>()
  const join = (a: number, b: number) => {
    open[a].push(b)
    open[b].push(a)
  }
  const first = Math.floor(rng() * count)
  const reached = new Set([first])
  const active = [first]
  while (active.length > 0) {
    const at = rng() < branchy ? Math.floor(rng() * active.length) : active.length - 1
    const from = active[at]
    const { x, y } = cellOf(maze, from)
    const inside = (cx: number, cy: number) => cx >= 0 && cy >= 0 && cx < cols && cy < rows
    let went = false
    if (!bridged.has(from)) {
      for (const [dx, dy] of shuffle(rng, AROUND)) {
        if (!inside(x + dx, y + dy)) continue
        const next = (y + dy) * cols + x + dx
        if (!reached.has(next)) {
          join(from, next)
          reached.add(next)
          active.push(next)
          went = true
          break
        }
        const beyond = next + dy * cols + dx
        if (bridged.size >= bridges || bridged.has(next) || !inside(x + 2 * dx, y + 2 * dy) || reached.has(beyond))
          continue
        // Over the bridge it goes straight on, across the way that is dug below it.
        const across = [next + dx * cols + dy, next - dx * cols - dy]
        if (open[next].length !== 2 || !across.every((side) => open[next].includes(side))) continue
        bridged.add(next)
        join(from, next + count)
        join(next + count, beyond)
        reached.add(beyond)
        active.push(beyond)
        went = true
        break
      }
    }
    if (!went) active.splice(at, 1)
  }
  return maze
}

/** Room for the hedge around it, in cells. */
export const EDGE = 0.5
/** A path is 44 pixels wide at least, and there is a hedge beside it. */
export const SMALLEST = 50

/** How big a cell can be drawn when so many of them have to fit. */
export const cellSize = (cols: number, rows: number, width: number, height: number): number =>
  Math.min(width / (cols + EDGE), height / (rows + EDGE))

/**
 * How many columns and rows: about so many cells, in the shape of the
 * screen, and as big as they can be. On a small phone there are fewer, so
 * that no path is too narrow for a finger.
 */
export function shapeFor(wanted: number, width: number, height: number): { cols: number; rows: number } {
  let best = { cols: 3, rows: 3 }
  let most = -Infinity
  for (let cols = 3; cols <= 14; cols++) {
    for (let rows = 3; rows <= 14; rows++) {
      const share = (cols * rows) / wanted
      if (share > 1.4) continue
      const size = cellSize(cols, rows, width, height)
      // Too few cells count against it, and far more so does a path that is too narrow. A few more that cost no room are welcome.
      const fair = share < 1 ? share ** 3 : 1 + (share - 1) * 0.25
      const score = Math.min(size, 130) * fair + size / 100 - (size < SMALLEST ? 1000 - size : 0)
      if (score > most) {
        most = score
        best = { cols, rows }
      }
    }
  }
  return best
}

/** A piece of wall, one cell long. */
export type Wall = { x1: number; y1: number; x2: number; y2: number }

/** The walls between cells and around all of them, each one cell long. */
export function wallsOf(maze: Maze): Wall[] {
  const { cols, rows, open } = maze
  const count = cols * rows
  const used = (x: number, y: number) => x >= 0 && y >= 0 && x < cols && y < rows && open[y * cols + x].length > 0
  const joined = (a: number, b: number) =>
    [a, a + count].some((one) => open[one].some((other) => other === b || other === b + count))
  const walls: Wall[] = []
  for (let y = 0; y <= rows; y++) {
    for (let x = 0; x <= cols; x++) {
      const here = y * cols + x
      // Above this cell, and on its left.
      if ((used(x, y) || used(x, y - 1)) && !(used(x, y) && used(x, y - 1) && joined(here, here - cols)))
        walls.push({ x1: x, y1: y, x2: x + 1, y2: y })
      if ((used(x, y) || used(x - 1, y)) && !(used(x, y) && used(x - 1, y) && joined(here, here - 1)))
        walls.push({ x1: x, y1: y, x2: x, y2: y + 1 })
    }
  }
  return walls
}
