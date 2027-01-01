/**
 * The train of the Little Railway and how it moves: along the rails, over the points, in front of a station and at the
 * end of a line. It runs by itself and never gets stuck, whatever is drawn or rubbed out under it. Everything is measured
 * in cells and seconds; what it looks like is in trainshow.ts.
 */
import {
  beside,
  byTheRails,
  cellOf,
  DX,
  DY,
  groundAt,
  hasRails,
  HILL,
  inside,
  isPlace,
  isPoints,
  leadsTo,
  opposite,
  railsAt,
  SIDES,
  sidesOf,
  spotAt,
  turnedBy,
  waysOf,
  wayOut,
  type Land,
  type Side,
  type Spot,
} from './train'

/** One cell on the way: in from one side, and out on another. At the end of a line there is only one of them. */
export type Step = Spot & { from?: Side; to?: Side }

const CURVE = Math.PI / 4
/** So far into its last cell a train goes: there are the buffers. */
export const END = 0.62
export const lengthOf = ({ from, to }: Step): number =>
  from === undefined || to === undefined ? END : to === opposite(from) ? 1 : CURVE

/** Where the middle of the cell is on a step. */
const middleOf = (step: Step) =>
  step.to === undefined ? 0.5 : step.from === undefined ? END - 0.5 : lengthOf(step) / 2

export type Pose = { x: number; y: number; angle: number }

/** Where somebody is who has gone so far on a step, and which way they look: 0 is to the right, and then clockwise. */
export function poseOn({ x, y, from, to }: Step, far: number): Pose {
  if (from !== undefined && to !== undefined && to !== opposite(from)) {
    const corner = { x: from === 1 || to === 1 ? 1 : 0, y: from === 2 || to === 2 ? 1 : 0 }
    const begin = Math.atan2(0.5 + DY[from] / 2 - corner.y, 0.5 + DX[from] / 2 - corner.x)
    // Out on the next side to the right of where it came in, or to the left: round the corner one way or the other.
    const way = to === turnedBy(from, 1) ? -1 : 1
    const round = begin + way * (far / CURVE) * (Math.PI / 2)
    return {
      x: x + corner.x + Math.cos(round) / 2,
      y: y + corner.y + Math.sin(round) / 2,
      angle: round + (way * Math.PI) / 2,
    }
  }
  const way = to ?? opposite(from!)
  // From the edge where it comes in; or backwards from the edge where it goes out.
  const along = from === undefined ? 0.5 - END + far : far - 0.5
  return { x: x + 0.5 + DX[way] * along, y: y + 0.5 + DY[way] * along, angle: Math.atan2(DY[way], DX[way]) }
}

const backwards = ({ x, y, from, to }: Step): Step => ({ x, y, from: to, to: from })

/** From the middle of one car to the middle of the next, and from the middle to each pair of wheels. */
export const GAP = 0.8
const WHEELS = 0.2
export const SPEEDS = { slow: 0.85, fast: 1.75 } as const
export type Speed = keyof typeof SPEEDS
const BRAKES = 2.4
const STARTS = 1.1
/** However close it is to where it stops, it rolls on a little, and so always gets there. */
const ROLLS = 0.07
const LOOKS_AHEAD = 2.4
/** In seconds: at a station, at the buffers before the engine changes ends, and while it does so. */
export const STAND = 2.1
export const BOW = 0.9
export const TURN = 0.8

export type DriveEvent =
  /** It has come into another cell... */
  | { is: 'step'; x: number; y: number; from: Side }
  /** ...stands at a station, or is at the end of the line, next to these stations that somebody gets on or off at... */
  | { is: 'stop'; at: readonly number[] }
  | { is: 'end' }
  /** ...goes on, turns round... */
  | { is: 'go' }
  | { is: 'turn' }
  /** ...and comes by a station, whether it stops there or not. */
  | { is: 'by'; station: number }

const eased = (t: number) => t * t * (3 - 2 * t)

export class Drive {
  going = true
  speed: Speed = 'slow'
  phase: 'parked' | 'drive' | 'stand' | 'end' | 'turn' = 'parked'
  /** Which wagon comes after which, from the engine on. Each has its number in the train as she put it together. */
  order: number[] = []
  /** So many of them are out on the rails; where the line is too short, the others wait. */
  out = 0
  readonly events: DriveEvent[] = []
  /** How fast it goes this moment. */
  pace = 0

  private land: Land
  /** The cells it has come through and stands on; the front wheels of the engine are on the last of them. */
  private trail: Step[] = []
  private far = 0
  private clock = 0
  private stands = STAND
  /** The stations by the rails, for every cell. */
  private stops = new Map<number, number[]>()
  /** The station it has just stood at: it does not stop there again at once. */
  private served = new Set<number>()
  private near = new Set<number>()
  private looked = 0
  private wants: (station: number) => boolean = () => false

  constructor(land: Land, wagons: number) {
    this.land = land
    this.order = Array.from({ length: wagons }, (_, i) => i)
    this.build(land)
  }

  /** Whether somebody gets on or off at a station. */
  ask(wants: (station: number) => boolean): void {
    this.wants = wants
  }

  // ---------------------------------------------------------------- the land changes under it

  /** True if it had to be put somewhere else, for there are no rails any more where it was. */
  build(land: Land): boolean {
    const was = this.phase === 'parked' ? null : this.pose(0)
    this.land = land
    this.stops = new Map()
    for (const { id, kind, ...spot } of land.things)
      if (isPlace(kind) && byTheRails(land, spot))
        for (const side of SIDES) {
          const next = beside(spot, side)
          if (!inside(land, next) || railsAt(land, next) === 0 || groundAt(land, next) === HILL) continue
          const cell = cellOf(land, next)
          this.stops.set(cell, [...(this.stops.get(cell) ?? []), id])
        }
    if (!this.stillOn()) {
      this.place(was ?? { x: 0, y: 0 })
      return was !== null
    }
    return false
  }

  /** Looks whether the rails under it are still there, and lets go of what has been rubbed out behind it. */
  private stillOn(): boolean {
    const { land, trail } = this
    const head = trail[trail.length - 1]
    if (!head || this.phase === 'parked') return false
    const goes = (step: Step, side: Side | undefined) => side === undefined || leadsTo(railsAt(land, step), side)
    const rails = railsAt(land, head)
    if (!inside(land, head) || rails === 0 || !goes(head, head.from)) return false
    // At the end of a line that goes on now, or on rails that have come to an end.
    const ends = head.to === undefined
    if (ends ? waysOf(rails) > 1 : !goes(head, head.to)) {
      if (head.from === undefined) return false
      const to = wayOut(land, cellOf(land, head), head.from)
      const next: Step = { ...head, to }
      this.far = Math.min(this.far, lengthOf(next) - 0.001)
      trail[trail.length - 1] = next
      this.drive()
    }
    for (let i = trail.length - 2; i >= 0; i--) {
      if (goes(trail[i], trail[i].from) && goes(trail[i], trail[i].to) && railsAt(land, trail[i]) > 0) continue
      trail.splice(0, i + 1)
      if (this.phase === 'turn') this.drive()
      break
    }
    this.count()
    return true
  }

  private drive(): void {
    this.phase = 'drive'
    this.clock = 0
  }

  /** On the rails that are nearest to this place, with as many wagons behind it as there is room for. */
  place({ x, y }: Spot): void {
    const { land } = this
    this.pace = 0
    this.clock = 0
    this.served.clear()
    this.near.clear()
    this.trail = []
    if (!hasRails(land)) {
      this.phase = 'parked'
      this.out = 0
      return
    }
    let best = 0
    let least = Infinity
    land.rails.forEach((rails, cell) => {
      const at = spotAt(land, cell)
      // Rather not into a tunnel, where nobody sees it.
      const far = Math.hypot(at.x + 0.5 - x, at.y + 0.5 - y) + (land.ground[cell] === HILL ? 2 : 0)
      if (rails === 0 || far >= least) return
      best = cell
      least = far
    })
    const rails = land.rails[best]
    const spot = spotAt(land, best)
    this.phase = 'drive'
    // At the end of a line it looks towards the rails; otherwise to the right or downwards, if it can.
    const sides = sidesOf(rails)
    if (sides.length === 1) {
      this.trail = [{ ...spot, to: sides[0] }]
      this.far = END - 0.01
    } else {
      const from = ([3, 0, 1, 2] as const).find((side) => leadsTo(rails, side))!
      const head: Step = { ...spot, from, to: wayOut(land, best, from) }
      this.trail = [head]
      this.far = lengthOf(head) * 0.8
      this.fillBack()
    }
    this.count()
  }

  /** The way it might have come: so there is room behind the engine for the wagons. */
  private fillBack(): void {
    const { land, trail } = this
    let room = this.far
    while (room < this.long() + 0.4) {
      const { from, ...spot } = trail[0]
      if (from === undefined) return
      const at = beside(spot, from)
      const step: Step = { ...at, from: wayOut(land, cellOf(land, at), opposite(from)), to: opposite(from) }
      trail.unshift(step)
      room += lengthOf(step)
    }
  }

  private long = () => this.order.length * GAP + 2 * WHEELS

  /** Another number of wagons. New ones come last, and wait until there is room for them. */
  hang(wagons: number): void {
    const { order } = this
    this.order = order.filter((wagon) => wagon < wagons)
    for (let n = 0; n < wagons; n++) if (!this.order.includes(n)) this.order.push(n)
    this.count()
  }
  /** One of them is taken off, and the numbers of the others move up. */
  unhook(wagon: number): void {
    this.order = this.order.filter((one) => one !== wagon).map((one) => (one > wagon ? one - 1 : one))
    if (this.phase === 'turn') this.drive()
    this.count()
  }

  /** How many wagons have room on the rails behind the engine, also where it runs round in a small ring. */
  private count(): void {
    const { trail } = this
    const head = trail[trail.length - 1]
    if (!head) return
    let room = this.far
    for (let i = trail.length - 2; i >= 0; i--) {
      const { x, y, from, to } = trail[i]
      if (x === head.x && y === head.y && from === head.from && to === head.to) {
        // Its own tail is there already.
        room += lengthOf(trail[i]) - this.far - GAP
        break
      }
      room += lengthOf(trail[i])
    }
    this.out = Math.max(0, Math.min(this.order.length, Math.floor((room - 2 * WHEELS + 1e-6) / GAP)))
  }

  // ---------------------------------------------------------------- where everything is

  /** So far behind the front wheels of the engine. */
  private behind(back: number): Pose {
    const { trail } = this
    let far = this.far - back
    let i = trail.length - 1
    while (far < 0 && i > 0) far += lengthOf(trail[--i])
    return poseOn(trail[i], Math.max(0, far))
  }

  /** The middle of a car, over its wheels: the engine is 0, and behind it may be places between the cars. */
  private car(slot: number): Pose {
    const [front, rear] = [this.behind(slot * GAP), this.behind(slot * GAP + 2 * WHEELS)]
    const [dx, dy] = [front.x - rear.x, front.y - rear.y]
    return {
      x: (front.x + rear.x) / 2,
      y: (front.y + rear.y) / 2,
      angle: Math.abs(dx) + Math.abs(dy) < 1e-6 ? front.angle : Math.atan2(dy, dx),
    }
  }

  /** How far it has turned round at the end of a line: 0 before, and 1 when it is done. */
  get turning(): number {
    return this.phase === 'turn' ? eased(Math.min(1, this.clock / TURN)) : 0
  }

  /**
   * Where the car at this place in the train is: 0 is the engine. At the end of a line the engine hops over the wagons to
   * the other end, and they move up to where it was; `high` is how high it is in the air.
   */
  pose(slot: number): Pose & { high: number } {
    if (this.trail.length === 0) return { x: 0, y: 0, angle: 0, high: 0 }
    const t = this.turning
    if (t === 0) return { ...this.car(slot), high: 0 }
    if (slot > 0) return { ...this.car(slot - t), high: 0 }
    const [a, b] = [this.car(0), this.car(this.out)]
    let round = b.angle + Math.PI - a.angle
    round -= Math.round(round / (2 * Math.PI)) * 2 * Math.PI
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      angle: a.angle + round * t,
      high: Math.sin(Math.PI * t) * (0.5 + 0.12 * this.out),
    }
  }

  /** The cells that the engine and its wagons are on. */
  cells(): number[] {
    if (this.trail.length === 0) return []
    return Array.from({ length: this.out + 1 }, (_, slot) => {
      const { x, y } = this.car(slot)
      return cellOf(this.land, { x: Math.floor(x), y: Math.floor(y) })
    })
  }

  /** The stations that a car stands right beside. */
  stationsHere(): number[] {
    return [...new Set(this.cells().flatMap((cell) => this.stops.get(cell) ?? []))]
  }

  // ---------------------------------------------------------------- what comes next

  private after({ x, y, to }: Step): (Step & { from: Side }) | null {
    if (to === undefined) return null
    const at = beside({ x, y }, to)
    const from = opposite(to)
    return { ...at, from, to: wayOut(this.land, cellOf(this.land, at), from) }
  }

  /** How far it is to where it stops next, if that is near. The first wagon comes to stand at the platform. */
  private ahead(): { far: number; at?: readonly number[] } | null {
    const { trail, far } = this
    const head = trail[trail.length - 1]
    const anchor = WHEELS + (this.out > 0 ? GAP : 0)
    const stopAt = (step: Step, begins: number) => {
      const here = this.stops.get(cellOf(this.land, step))
      const way = begins + middleOf(step) + anchor
      if (!here || way < 0.005) return null
      const at = here.filter((station) => !this.served.has(station) && this.wants(station))
      return at.length > 0 ? { far: way, at } : null
    }
    let first: ReturnType<typeof stopAt> = null
    // From the last wagon that matters forwards: what is behind the front wheels may still be ahead of the first wagon.
    let begins = -far
    const passed: [Step, number][] = [[head, begins]]
    for (let i = trail.length - 2; i >= 0 && begins > -anchor - 1; i--) {
      begins -= lengthOf(trail[i])
      passed.push([trail[i], begins])
    }
    for (const [step, at] of passed.reverse()) first ??= stopAt(step, at)
    let step: Step | null = head
    let end = lengthOf(head) - far
    while (step) {
      if (step.to === undefined) return first && first.far < end ? first : { far: end }
      if (end > LOOKS_AHEAD) return first
      step = this.after(step)
      if (!step) return first
      first ??= stopAt(step, end)
      end += lengthOf(step)
    }
    return first
  }

  /**
   * From which side it will come to each of the points on its way, so that an arrow can show where it will go: as far
   * as it knows now.
   */
  entries(): Map<number, Side> {
    const found = new Map<number, Side>()
    const { land } = this
    let way = this.trail.map((step) => ({ ...step }))
    if (way.length === 0) return found
    const note = (step: Step) => {
      const cell = cellOf(land, step)
      if (step.from !== undefined && !found.has(cell) && isPoints(land.rails[cell])) found.set(cell, step.from)
    }
    const all = land.rails.filter(isPoints).length
    note(way[way.length - 1])
    for (let i = land.cols * land.rows * 3; i > 0 && found.size < all; i--) {
      const next = this.after(way[way.length - 1])
      if (next) {
        way.push(next)
        note(next)
        continue
      }
      // Here it turns round: what its last wagon stands on is then ahead of it.
      let back = this.out * GAP + 2 * WHEELS
      let at = way.length - 1
      while (at > 0 && back > lengthOf(way[at])) back -= lengthOf(way[at--])
      way = way.slice(at).reverse().map(backwards)
    }
    return found
  }

  // ---------------------------------------------------------------- and off it goes

  /** So much time has gone by. What has happened meanwhile is in `events`. */
  advance(seconds: number): void {
    this.events.length = 0
    let left = Math.min(0.12, Math.max(0, seconds))
    while (left > 1e-6) {
      const now = Math.min(left, 1 / 50)
      this.tick(now)
      left -= now
    }
  }

  /** It stands so much longer: somebody is still getting on. */
  hold(seconds: number): void {
    this.stands = Math.max(this.stands, this.clock + seconds)
  }

  private tick(seconds: number): void {
    this.clock += seconds
    switch (this.phase) {
      case 'parked':
        return
      case 'stand':
        this.pace = 0
        if (this.clock < this.stands || !this.going) return
        this.events.push({ is: 'go' })
        return this.drive()
      case 'end':
        this.pace = 0
        if (this.clock < this.stands || !this.going) return
        this.phase = 'turn'
        this.clock = 0
        this.events.push({ is: 'turn' })
        return
      case 'turn':
        if (this.clock < TURN) return
        this.turnRound()
        this.events.push({ is: 'go' })
        return this.drive()
      case 'drive':
        return this.roll(seconds)
    }
  }

  private roll(seconds: number): void {
    const stop = this.ahead()
    const wanted = this.going ? SPEEDS[this.speed] : 0
    this.pace += Math.min(STARTS * seconds, Math.max(-BRAKES * seconds, wanted - this.pace))
    if (stop && this.going) this.pace = Math.min(this.pace, Math.sqrt(2 * BRAKES * 0.7 * stop.far) + ROLLS)
    const way = Math.min(this.pace * seconds, stop?.far ?? Infinity)
    this.far += way
    let { trail } = this
    for (;;) {
      const head = trail[trail.length - 1]
      const long = lengthOf(head)
      if (this.far < long || head.to === undefined) break
      this.far -= long
      const next = this.after(head)!
      trail.push(next)
      this.events.push({ is: 'step', x: next.x, y: next.y, from: next.from })
      // No longer than the train needs it, with a little to spare for a wagon that is still to come.
      let keep = this.long() + 1.6
      let i = trail.length - 1
      while (i > 0 && keep > 0) keep -= lengthOf(trail[i--])
      if (i > 0) trail = this.trail = trail.slice(i)
    }
    this.count()
    this.looked += seconds
    if (this.looked > 0.12) this.passBy()
    if (!stop || stop.far - way > 0.004) return
    this.pace = 0
    this.clock = 0
    if (stop.at) {
      this.phase = 'stand'
      this.stands = STAND
      for (const station of stop.at) this.served.add(station)
      this.events.push({ is: 'stop', at: stop.at })
    } else {
      this.phase = 'end'
      this.stands = BOW
      this.events.push({ is: 'end' })
    }
  }

  /** Which stations are beside it now. Once it has left one behind, it may stop there again. */
  private passBy(): void {
    this.looked = 0
    const here = new Set(this.stationsHere())
    for (const station of here) if (!this.near.has(station)) this.events.push({ is: 'by', station })
    for (const station of this.served) if (!here.has(station)) this.served.delete(station)
    this.near = here
  }

  /** The engine is at the other end now, and what was last comes first. */
  private turnRound(): void {
    const { trail, out } = this
    let back = out * GAP + 2 * WHEELS - this.far
    let i = trail.length - 1
    while (back > 0 && i > 0) back -= lengthOf(trail[--i])
    // So far into that step, seen from where it began, are the last wheels.
    const into = Math.max(0, -back)
    const tail = trail[i]
    this.trail = trail.slice(i).reverse().map(backwards)
    this.far = lengthOf(tail) - into
    this.order = [...this.order.slice(0, out).reverse(), ...this.order.slice(out)]
    this.count()
  }
}
