/** Everything about one maze that changes while she plays, faster than it is drawn: who is where, and what has been found. */
import { turnMaze, turnPlace, type Laid } from '../../games/maze'
import { middleOf, type Maze, type Point } from '../../games/mazeGrid'
import { aim, FASTEST, isAstray, trace, Trail, walkBetween, Walker, type Spot } from '../../games/mazeWalk'
import type { Print } from './paint'

/** A friend comes along this far behind. */
export const BEHIND = 0.86

type Finger = Point & { id: number; box: DOMRect; holding: boolean; since: number; from: Point; moved: boolean }

/** At her. */
export const AHEAD_OF_IT: Point = { x: 0, y: 0 }

/** Everything about a maze that changes faster than it is drawn. */
export class Run {
  laid: Laid
  cub: Walker
  trail = new Trail()
  /** The friend: where it is, and how far along the footsteps of the cub. */
  pal = { x: 0, y: 0, walked: 0, dx: 0, dy: 0, steps: 0, coming: false }
  fly: Walker | null = null
  /** Something lies where the firefly is going: it stays above that, so that it can be seen. */
  above = false
  finger: Finger | null = null
  /** Where the cub looks while it sits and waits. */
  look: Point = AHEAD_OF_IT
  frame = 0
  last = 0
  trot = 0
  palTrot = 0
  visited: Set<number>
  taken: boolean[]
  prints: Print[] = []
  printed = 0
  /** How near she has been to what comes next, and over how many places she has gone once more since then. */
  nearest = Infinity
  wander = 0
  guessed = 0
  leading = false
  /** The first words have been heard: from now on there is time for others. */
  opened: boolean
  over = false

  constructor(laid: Laid, opened: boolean) {
    this.laid = laid
    this.opened = opened
    this.cub = new Walker(laid.maze, laid.start)
    this.visited = new Set([laid.start])
    this.taken = laid.things.map(() => false)
    const friend = laid.things.find((thing) => thing.what === 'friend')
    if (friend) Object.assign(this.pal, middleOf(laid.maze, friend.place))
  }

  /** The finger has moved on. True while the cub goes with it. */
  drag(at: Point): boolean {
    const { finger, cub } = this
    if (!finger) return false
    if (finger.holding) cub.goal = trace(cub.maze, cub.goal, finger, at)
    else if (Math.hypot(at.x - cub.x, at.y - cub.y) < 1) {
      // It came down somewhere else, and now it has found the cub.
      finger.holding = true
      cub.goal = aim(cub.maze, cub.at, at)
    }
    Object.assign(finger, at)
    if (Math.hypot(at.x - finger.from.x, at.y - finger.from.y) > 0.16) {
      finger.moved = true
      cub.most = FASTEST
    }
    return finger.holding
  }

  /** The finger is on the other side of a hedge. */
  astray(): boolean {
    const { finger, cub } = this
    return !!finger?.holding && isAstray(cub.maze, cub.goal, finger)
  }

  /** It has stayed there for a while, so that is where she wants to go: around the hedge, if that is not too far. */
  goAround(): void {
    const { finger, cub } = this
    if (finger) cub.goal = aim(cub.maze, cub.goal, finger, true)
  }

  /** The tablet has been turned around, and the maze with it. */
  turn(): void {
    const before = this.laid.maze
    const spot = ({ place, to, off }: Spot): Spot => ({
      place: turnPlace(before, place),
      to: turnPlace(before, to),
      off,
    })
    const turned = (walker: Walker, maze: Maze) => {
      const after = new Walker(maze, 0)
      Object.assign(after, { at: spot(walker.at), goal: spot(walker.at), x: walker.y, y: walker.x })
      after.walked = walker.walked
      return after
    }
    this.laid = turnMaze(this.laid)
    this.cub = turned(this.cub, this.laid.maze)
    if (this.fly) this.fly = turned(this.fly, this.laid.maze)
    this.visited = new Set([...this.visited].map((place) => turnPlace(before, place)))
    this.prints = this.prints.map(({ x, y, dx, dy }) => ({ x: y, y: x, dx: dy, dy: dx }))
    this.trail.turn()
    Object.assign(this.pal, { x: this.pal.y, y: this.pal.x })
    this.finger = null
  }
}

/** The friend walks in the footsteps of the cub. True while it is still on its way. */
export function follow(s: Run, seconds: number): boolean {
  const { pal, cub, trail } = s
  const wanted = cub.walked - (s.over ? BEHIND * 0.8 : BEHIND)
  pal.walked += (wanted - pal.walked) * (1 - Math.exp(-10 * seconds))
  const at = trail.at(pal.walked)
  if (!at) return false
  const keep = Math.exp(-11 * seconds)
  const [x, y] = [at.x + (pal.x - at.x) * keep, at.y + (pal.y - at.y) * keep]
  const went = Math.hypot(x - pal.x, y - pal.y)
  const going = went > 0.0012
  const turn = 1 - Math.exp(-10 * seconds)
  pal.dx += ((going ? (x - pal.x) / went : 0) - pal.dx) * turn
  pal.dy += ((going ? (y - pal.y) / went : 0) - pal.dy) * turn
  pal.x = x
  pal.y = y
  pal.steps += went
  s.palTrot += ((going ? 1 : 0) - s.palTrot) * Math.min(1, seconds * 12)
  return going || s.palTrot > 0.03
}

/** The firefly hurries when the cub is quicker than it is. */
export function flies(fly: Walker, seconds: number): boolean {
  fly.pace = Math.max(2.8, walkBetween(fly.maze, fly.at, fly.goal) * 2.6)
  return fly.step(seconds)
}
