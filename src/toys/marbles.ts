/**
 * How marbles move on the wall of the Marble Run: they fall, roll, bounce, ring and land. All of it is measured in
 * cells of the wall, with y going down and the first row of pegs at 0. Small fixed steps, and nothing new is made
 * while it runs, so that it is the same on every device and smooth on a slow one.
 *
 * A marble can never be lost or stuck for good: whatever lands at the bottom, and whatever lies still or is under way
 * for too long, is fetched by a soap bubble and floats up to the cloud again.
 */
import type { Rng } from '../lib/random'

export const KINDS = [
  'long',
  'short',
  'curve',
  'bell',
  'drum',
  'trampoline',
  'windmill',
  'funnel',
  'tunnel',
  'seesaw',
  'basket',
  'cat',
] as const
export type Kind = (typeof KINDS)[number]

export type Part = {
  id: number
  kind: Kind
  /** The cell of its upper left corner. */
  x: number
  y: number
  /** 0: down to the right, 1: down to the left. */
  turn: 0 | 1
  /** The two ends of a tunnel have the same number. */
  pair?: number
}

/** From one point to another: x, y, x, y. */
type Line = readonly [number, number, number, number]

type Shape = {
  /** In cells. */
  w: number
  h: number
  /** The cells it covers, when it is not all of them. */
  cells?: readonly (readonly [number, number])[]
  /** Tapping it turns it the other way. */
  turns?: boolean
  lines: readonly Line[]
  /** How much of its speed a marble keeps when it bounces. */
  bounce: number
}

/** The marbles are this big from the middle, and boards this thick. */
export const RADIUS = 0.2
export const BOARD = 0.085
const BLADE = 0.05

/** All parts as they lie when they go down to the right. Nothing may stick out of its cells: marbles look only there. */
export const SHAPES: Record<Kind, Shape> = {
  long: { w: 3, h: 1, turns: true, lines: [[0.1, 0.13, 2.9, 0.88]], bounce: 0.28 },
  short: { w: 2, h: 1, turns: true, lines: [[0.1, 0.28, 1.9, 0.82]], bounce: 0.28 },
  // A quarter of a circle, which is no line: see CURVE.
  curve: {
    w: 2,
    h: 2,
    cells: [
      [0, 0],
      [0, 1],
      [1, 1],
    ],
    turns: true,
    lines: [],
    bounce: 0.1,
  },
  bell: { w: 1, h: 1, lines: [], bounce: 0 },
  // A little higher in the middle, so that nothing stays lying on it.
  drum: {
    w: 1,
    h: 1,
    lines: [
      [0.14, 0.35, 0.5, 0.31],
      [0.5, 0.31, 0.86, 0.35],
      [0.14, 0.35, 0.2, 0.88],
      [0.86, 0.35, 0.8, 0.88],
    ],
    bounce: 0.66,
  },
  trampoline: { w: 2, h: 1, turns: true, lines: [[0.2, 0.3, 1.8, 0.58]], bounce: 0.3 },
  windmill: { w: 2, h: 2, lines: [], bounce: 0.25 },
  funnel: {
    w: 3,
    h: 1,
    lines: [
      [0.1, 0.12, 1.14, 0.86],
      [2.9, 0.12, 1.86, 0.86],
    ],
    bounce: 0.2,
  },
  tunnel: { w: 1, h: 1, lines: [], bounce: 0 },
  seesaw: { w: 3, h: 1, lines: [], bounce: 0.12 },
  basket: {
    w: 2,
    h: 1,
    lines: [
      [0.16, 0.2, 0.34, 0.86],
      [0.34, 0.86, 1.66, 0.86],
      [1.66, 0.86, 1.84, 0.2],
    ],
    bounce: 0.15,
  },
  cat: {
    w: 2,
    h: 1,
    lines: [
      [0.14, 0.84, 0.3, 0.5],
      [0.3, 0.5, 0.66, 0.24],
      [0.66, 0.24, 1, 0.16],
      [1, 0.16, 1.34, 0.24],
      [1.34, 0.24, 1.7, 0.5],
      [1.7, 0.5, 1.86, 0.84],
    ],
    bounce: 0.4,
  },
}

/** The curve: a quarter of a circle round a point at its upper right, open towards it. */
export const CURVE = { x: 1.9, y: 0.1, r: 1.78 }
/** The bell hangs loosely and gives way: it rings when it is touched, and only slows a marble down. */
export const BELL = { x: 0.5, y: 0.52, r: 0.33 }
export const HOLE = { x: 0.5, y: 0.5, r: 0.38 }
export const MILL = { x: 1, y: 1, r: 0.9, blades: 4 }
/** A bar on a hinge with a post on top, always tipped to one side: how far, and how long its arms and its post are. */
export const SEESAW = { x: 1.5, y: 0.64, arm: 1.02, post: 0.5, tip: 0.27 }

export const MOST_PARTS = 40
export const MOST_MARBLES = 12

/** The same again every time: a step is so short that the fastest marble moves by less than a third of itself in it. */
export const STEP = 1 / 240
const GRAVITY = 18
const FASTEST = 15
/** Of the air, and of rolling: shares of the speed that are lost in a second. */
const AIR = 0.12
const ROLL = 0.3
const GRIP = 0.55
/** Softer than this nothing bounces: a marble comes to rest and does not tremble. */
const SOFT = 0.7
/** A landing harder than this is heard. */
const HEARD = 0.9
/** After a pause, no more than this is caught up with, in seconds. */
const MOST_AT_ONCE = 0.1

/** The line on which marbles wait, and where they begin to fall. */
export const CLOUD_Y = -0.36
/** Below the last row: the surface of the bath. */
export const BATH = 0.3

/** Lying still for so long it gets a soft nudge, and if that was no help, a bubble. In seconds. */
const STILL = 1.9
const IN_BASKET = 1.7
const UNDER_WATER = 0.55
const LONGEST = 40
/** How fast a bubble rises, in cells a second. */
const RISE = 3

/** On the cloud, on its way to where it shall fall, on the wall, in a tunnel, in the bath, in a bubble. */
export type MarbleState = 'wait' | 'go' | 'free' | 'tunnel' | 'bath' | 'bubble'

export type Marble = {
  readonly id: number
  is: MarbleState
  x: number
  y: number
  vx: number
  vy: number
  /** How far it has turned, in radians, and how fast it turns. */
  angle: number
  spin: number
  /** Seconds in this state, and how many there will be. */
  t: number
  until: number
  /** Where it comes from and where it is going, in states where it does not move by itself. */
  fromX: number
  fromY: number
  toX: number
  toY: number
  /** Where it was when it last got on, how long ago that is, and whether it has been nudged. */
  restX: number
  restY: number
  still: number
  nudged: boolean
  life: number
}

export type Happening =
  /** Something hard was hit: a board, a funnel, the side of a drum. */
  | 'knock'
  | 'ring'
  | 'drum'
  | 'boing'
  | 'whirl'
  | 'tip'
  | 'in'
  | 'out'
  | 'basket'
  | 'cat'
  /** Two marbles met. */
  | 'click'
  | 'plop'
  | 'bubble'
  | 'nudge'
  /** Back on the cloud. */
  | 'home'

export type RunEvent = { is: Happening; marble: number; part: number; force: number }
const MOST_EVENTS = 32

type Body = {
  readonly part: Part
  readonly kind: Kind
  /** Lines in place on the wall, four numbers each. */
  readonly lines: Float64Array
  readonly bounce: number
  /** The middle of what turns, rings or swallows. */
  readonly cx: number
  readonly cy: number
  /** The angle of a windmill or a seesaw, and how fast it turns. */
  angle: number
  spin: number
  /** To which side the seesaw is tipped: -1 or 1. */
  lean: number
  /** So long it makes no further sound. */
  hush: number
  /** For a tunnel: the other end. */
  other: Body | null
}

const MIDDLES: Partial<Record<Kind, { x: number; y: number }>> = {
  bell: BELL,
  tunnel: HOLE,
  windmill: MILL,
  seesaw: SEESAW,
  curve: CURVE,
}

const bodyOf = (part: Part): Body => {
  const { kind, x, y, turn } = part
  const { w, lines, bounce } = SHAPES[kind]
  const across = (n: number) => x + (turn ? w - n : n)
  const middle = MIDDLES[kind]
  return {
    part,
    kind,
    lines: Float64Array.from(lines.flatMap(([a, b, c, d]) => [across(a), y + b, across(c), y + d])),
    bounce,
    cx: across(middle?.x ?? w / 2),
    cy: y + (middle?.y ?? 0.5),
    angle: kind === 'windmill' ? 0.35 : kind === 'seesaw' ? SEESAW.tip : 0,
    spin: 0,
    lean: 1,
    hush: 0,
    other: null,
  }
}

/** The cells a part covers, as it lies. */
export function cellsOf(kind: Kind, turn: 0 | 1): readonly (readonly [number, number])[] {
  const { w, h, cells } = SHAPES[kind]
  if (!cells) return Array.from({ length: w * h }, (_, i) => [i % w, Math.floor(i / w)] as const)
  return turn ? cells.map(([x, y]) => [w - 1 - x, y] as const) : cells
}

const clamp = (value: number, least: number, most: number) => Math.min(most, Math.max(least, value))
const smooth = (s: number) => s * s * (3 - 2 * s)

export class Run {
  readonly cols: number
  readonly rows: number
  /** The space beside the first and the last column, where a marble falls down that rolls off the edge. */
  readonly side: number
  readonly marbles: readonly Marble[]
  /** What has happened in the last `advance`: the first `happened` of them. They are used again the next time. */
  readonly events: readonly RunEvent[]
  happened = 0
  bodies: readonly Body[] = []
  private readonly rng: Rng
  /** For every cell the number of the part that covers it, plus one. */
  private readonly grid: Uint8Array
  /** For every marble and part: it is at the bell, the hole or in the basket right now, which has been dealt with. */
  private readonly inside = new Uint8Array(MOST_MARBLES * MOST_PARTS)
  private late = 0
  // Where the last contact was. Kept here because nothing may be made while it runs.
  private px = 0
  private py = 0
  private nx = 0
  private ny = 0

  constructor(cols: number, rows: number, side: number, parts: readonly Part[], rng: Rng, many = MOST_MARBLES) {
    this.cols = cols
    this.rows = rows
    this.side = side
    this.rng = rng
    this.grid = new Uint8Array(cols * rows)
    this.events = Array.from({ length: MOST_EVENTS }, () => ({ is: 'home', marble: 0, part: 0, force: 0 }))
    this.marbles = Array.from({ length: many }, (_, id) => {
      const x = this.homeOf(id, many)
      return {
        id,
        is: 'wait',
        ...{ x, y: CLOUD_Y, vx: 0, vy: 0, angle: 0, spin: 0, t: 0, until: 0 },
        ...{ fromX: x, fromY: CLOUD_Y, toX: x, toY: CLOUD_Y, restX: 0, restY: 0, still: 0, nudged: false, life: 0 },
      }
    })
    this.build(parts)
  }

  /** Where a marble waits on the cloud. */
  homeOf(id: number, many = this.marbles.length): number {
    const wide = this.cols + 2 * this.side
    return -this.side + (wide * (id + 0.5)) / many
  }

  /** The wall has changed. Whatever is still there goes on turning as it did. */
  build(parts: readonly Part[]): void {
    const before = new Map(this.bodies.map((body) => [body.part.id, body]))
    this.bodies = parts.slice(0, MOST_PARTS).map((part) => {
      const old = before.get(part.id)
      const body = bodyOf(part)
      if (!old || old.kind !== part.kind) return body
      const { kind, x, y, turn, pair } = old.part
      if (kind === part.kind && x === part.x && y === part.y && turn === part.turn && pair === part.pair) return old
      body.angle = old.angle
      body.lean = old.lean
      return body
    })
    this.grid.fill(0)
    this.bodies.forEach((body, at) => {
      const { kind, x, y, turn, pair } = body.part
      for (const [dx, dy] of cellsOf(kind, turn))
        if (x + dx >= 0 && x + dx < this.cols && y + dy >= 0 && y + dy < this.rows)
          this.grid[(y + dy) * this.cols + x + dx] = at + 1
      body.other =
        kind === 'tunnel'
          ? (this.bodies.find((one) => one !== body && one.kind === 'tunnel' && one.part.pair === pair) ?? null)
          : null
    })
    // Nobody rings a bell or falls into a hole that has just been put where they are.
    this.inside.fill(0)
    for (const marble of this.marbles) if (marble.is === 'free') this.lookRound(marble)
  }

  /** What a marble is at already, before anything can happen there. */
  private lookRound(marble: Marble): void {
    this.bodies.forEach((body, at) => {
      if (body.kind !== 'bell' && body.kind !== 'tunnel') return
      const far = Math.hypot(marble.x - body.cx, marble.y - body.cy)
      if (far < HOLE.r + RADIUS + 0.05) this.inside[marble.id * MOST_PARTS + at] = 1
    })
  }

  /** The marble on the cloud that is nearest hops to this place and falls. Null when all of them are under way. */
  drop(x: number): Marble | null {
    const to = clamp(x, -this.side + RADIUS + 0.02, this.cols + this.side - RADIUS - 0.02)
    let best: Marble | null = null
    for (const marble of this.marbles)
      if (marble.is === 'wait' && (!best || Math.abs(marble.x - to) < Math.abs(best.x - to))) best = marble
    if (!best) return null
    this.send(best, 'go', to, CLOUD_Y, 0.07 + 0.02 * Math.abs(best.x - to))
    return best
  }

  /** The bubble bursts, and the marble falls from there. */
  burst(id: number): boolean {
    const marble = this.marbles[id]
    if (marble?.is !== 'bubble') return false
    this.letFall(marble, 0, 0)
    return true
  }

  /** A finger turns a windmill or tips a seesaw. */
  touch(id: number): void {
    const body = this.bodies.find(({ part }) => part.id === id)
    if (body?.kind === 'windmill') body.spin = clamp(body.spin + (body.spin < 0 ? -5 : 5), -11, 11)
    if (body?.kind === 'seesaw') body.lean = -body.lean
  }

  /** How many are on the wall. */
  get running(): number {
    let n = 0
    for (const { is } of this.marbles) if (is === 'free' || is === 'tunnel') n++
    return n
  }

  /** Lets so much time pass, in seconds. */
  advance(seconds: number): void {
    this.happened = 0
    this.late += Math.min(seconds, MOST_AT_ONCE)
    while (this.late >= STEP) {
      this.late -= STEP
      this.step()
    }
  }

  private tell(is: Happening, marble: number, part: number, force: number): void {
    if (this.happened === MOST_EVENTS) return
    const event = this.events[this.happened++]
    event.is = is
    event.marble = marble
    event.part = part
    event.force = force
  }

  /** Said by a part, which then keeps quiet for a moment. */
  private sound(body: Body, is: Happening, marble: Marble, force: number, hush = 0.09): void {
    if (body.hush > 0) return
    body.hush = hush
    this.tell(is, marble.id, body.part.id, force)
  }

  private send(marble: Marble, is: MarbleState, toX: number, toY: number, seconds: number): void {
    marble.is = is
    marble.t = 0
    marble.until = seconds
    marble.fromX = marble.x
    marble.fromY = marble.y
    marble.toX = toX
    marble.toY = toY
  }

  private letFall(marble: Marble, vx: number, vy: number): void {
    marble.is = 'free'
    marble.vx = vx
    marble.vy = vy
    marble.t = marble.life = marble.still = 0
    marble.restX = marble.x
    marble.restY = marble.y
    marble.nudged = false
    for (let at = 0; at < this.bodies.length; at++) this.inside[marble.id * MOST_PARTS + at] = 0
  }

  private fetch(marble: Marble): void {
    const x = this.homeOf(marble.id)
    this.send(marble, 'bubble', x, CLOUD_Y, 0.5 + Math.hypot(marble.y - CLOUD_Y, (marble.x - x) * 0.5) / RISE)
    this.tell('bubble', marble.id, -1, 0)
  }

  private step(): void {
    const { marbles, bodies } = this
    for (let i = 0; i < bodies.length; i++) this.move(bodies[i])
    for (let i = 0; i < marbles.length; i++) {
      const marble = marbles[i]
      marble.t += STEP
      marble.life += STEP
      if (marble.is === 'free') this.fall(marble)
      else if (marble.is !== 'wait') this.carry(marble)
    }
    // What is hard and cannot give way comes last, so that nobody is ever pushed into it.
    for (let i = 1; i < marbles.length; i++)
      if (marbles[i].is === 'free')
        for (let j = 0; j < i; j++) if (marbles[j].is === 'free') this.meet(marbles[i], marbles[j])
    for (let i = 0; i < marbles.length; i++) if (marbles[i].is === 'free') this.touchParts(marbles[i])
    for (let i = 0; i < marbles.length; i++) if (marbles[i].is === 'free') this.look(marbles[i])
  }

  /** Windmills run down, and a seesaw tips over to its side. */
  private move(body: Body): void {
    if (body.hush > 0) body.hush -= STEP
    if (body.kind === 'windmill') {
      if (body.spin === 0) return
      body.angle += body.spin * STEP
      body.spin *= 1 - 0.5 * STEP
      if (Math.abs(body.spin) < 0.05) body.spin = 0
    } else if (body.kind === 'seesaw') {
      const to = body.lean * SEESAW.tip
      if (body.angle === to) {
        body.spin = 0
        return
      }
      body.spin = body.lean * 5
      body.angle += body.spin * STEP
      if (body.lean > 0 ? body.angle >= to : body.angle <= to) body.angle = to
    }
  }

  /** Falling and rolling, before anything is in the way. */
  private fall(marble: Marble): void {
    marble.vy += GRAVITY * STEP
    const slower = 1 - AIR * STEP
    marble.vx *= slower
    marble.vy *= slower
    const fast = Math.hypot(marble.vx, marble.vy)
    if (fast > FASTEST) {
      marble.vx *= FASTEST / fast
      marble.vy *= FASTEST / fast
    }
    marble.x += marble.vx * STEP
    marble.y += marble.vy * STEP
    marble.angle += marble.spin * STEP
  }

  /** On its way where nothing can stop it. */
  private carry(marble: Marble): void {
    const { is, fromX, fromY, toX, toY, until } = marble
    const s = Math.min(1, marble.t / until)
    if (is === 'go') {
      marble.x = fromX + (toX - fromX) * smooth(s)
      marble.y = fromY + (toY - fromY) * s - 0.12 * Math.sin(Math.PI * s)
      if (s < 1 || (!this.free(toX, toY, marble) && marble.t < until + 0.4)) return
      this.letFall(marble, 0, 0)
      marble.spin = 0
    } else if (is === 'tunnel') {
      // It is out of sight.
      if (s < 1) return
      marble.x = toX
      marble.y = toY
      // Round and round through the same tunnel it has no new life each time: see LONGEST.
      const { vx, life } = marble
      this.letFall(marble, clamp(vx * 0.15, -0.4, 0.4), 1.2)
      marble.life = life
      this.lookRound(marble)
      let part = -1
      for (let i = 0; i < this.bodies.length; i++) {
        const body = this.bodies[i]
        if (body.kind === 'tunnel' && Math.abs(body.cx - toX) + Math.abs(body.cy - toY) < 0.1) part = body.part.id
      }
      this.tell('out', marble.id, part, 1)
    } else if (is === 'bath') {
      // It dives, and comes up again.
      const edge = this.side - RADIUS
      marble.x = clamp(fromX + marble.vx * 0.08 * s, -edge, this.cols + edge)
      marble.y = fromY + 0.35 * Math.sin(Math.PI * Math.min(1, s * 1.15))
      if (s === 1) this.fetch(marble)
    } else {
      const ease = smooth(s)
      marble.x = fromX + (toX - fromX) * ease + Math.sin(marble.t * 2.6 + marble.id) * 0.16 * Math.sin(Math.PI * s)
      marble.y = fromY + (toY - fromY) * ease
      marble.angle += marble.spin * STEP
      marble.spin *= 1 - STEP
      if (s < 1) return
      marble.is = 'wait'
      marble.x = toX
      marble.y = toY
      marble.angle %= Math.PI * 2
      this.tell('home', marble.id, -1, 0)
    }
  }

  /** True when no other marble is at this place. */
  private free(x: number, y: number, but: Marble): boolean {
    for (let i = 0; i < this.marbles.length; i++) {
      const one = this.marbles[i]
      if (one !== but && one.is === 'free' && Math.hypot(one.x - x, one.y - y) < RADIUS * 2) return false
    }
    return true
  }

  /** Two marbles of the same weight knock against each other. */
  private meet(a: Marble, b: Marble): void {
    const dx = a.x - b.x
    const dy = a.y - b.y
    const square = dx * dx + dy * dy
    if (square >= 4 * RADIUS * RADIUS) return
    const far = Math.sqrt(square)
    const nx = far > 1e-6 ? dx / far : 1
    const ny = far > 1e-6 ? dy / far : 0
    const push = (2 * RADIUS - far) / 2
    a.x += nx * push
    a.y += ny * push
    b.x -= nx * push
    b.y -= ny * push
    const speed = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
    if (speed >= 0) return
    const force = (-speed * (speed < -SOFT ? 1.55 : 1)) / 2
    a.vx += nx * force
    a.vy += ny * force
    b.vx -= nx * force
    b.vy -= ny * force
    if (speed < -HEARD) this.tell('click', a.id, -1, -speed)
  }

  /** The parts in the cells a marble reaches into: never more than four. */
  private touchParts(marble: Marble): void {
    const left = Math.floor(marble.x - RADIUS)
    const right = Math.floor(marble.x + RADIUS)
    const top = Math.floor(marble.y - RADIUS)
    const bottom = Math.floor(marble.y + RADIUS)
    let a = 0
    let b = 0
    let c = 0
    for (let y = Math.max(0, top); y <= bottom && y < this.rows; y++)
      for (let x = Math.max(0, left); x <= right && x < this.cols; x++) {
        const at = this.grid[y * this.cols + x]
        if (at === 0 || at === a || at === b || at === c) continue
        c = b
        b = a
        a = at
        this.touchPart(marble, at - 1)
        // It may have gone down a hole.
        if (marble.is !== 'free') return
      }
    const edge = this.side - RADIUS
    if (marble.x < -edge) {
      marble.x = -edge
      if (marble.vx < 0) marble.vx *= -0.45
    } else if (marble.x > this.cols + edge) {
      marble.x = this.cols + edge
      if (marble.vx > 0) marble.vx *= -0.45
    }
    if (marble.y < CLOUD_Y - 0.4 && marble.vy < 0) marble.vy *= -0.3
  }

  private touchPart(marble: Marble, at: number): void {
    const body = this.bodies[at]
    switch (body.kind) {
      case 'bell':
        return this.ring(marble, body, at)
      case 'tunnel':
        return this.swallow(marble, body, at)
      case 'windmill':
        return this.whirl(marble, body)
      case 'seesaw':
        return this.tipOver(marble, body)
      case 'curve': {
        if (!this.nearCurve(marble, body)) return
        this.bounceOff(marble, body, 0, 0, body.bounce)
        return
      }
      case 'basket':
        this.inBasket(marble, body, at)
    }
    const { lines } = body
    for (let i = 0; i < lines.length; i += 4) {
      if (!this.nearLine(marble, lines[i], lines[i + 1], lines[i + 2], lines[i + 3], BOARD)) continue
      if (body.kind === 'trampoline' && this.ny < 0) this.jump(marble, body)
      else this.bounceOff(marble, body, 0, 0, body.bounce)
    }
  }

  /** The point of a board that is nearest to the marble. True when they touch: then the marble is moved out of it. */
  private nearLine(marble: Marble, x1: number, y1: number, x2: number, y2: number, thick: number): boolean {
    const ux = x2 - x1
    const uy = y2 - y1
    const along = clamp(((marble.x - x1) * ux + (marble.y - y1) * uy) / (ux * ux + uy * uy), 0, 1)
    return this.nearPoint(marble, x1 + ux * along, y1 + uy * along, thick)
  }

  private nearPoint(marble: Marble, x: number, y: number, thick: number): boolean {
    const dx = marble.x - x
    const dy = marble.y - y
    const reach = RADIUS + thick
    const square = dx * dx + dy * dy
    if (square >= reach * reach) return false
    const far = Math.sqrt(square)
    this.px = x
    this.py = y
    this.nx = far > 1e-6 ? dx / far : 0
    this.ny = far > 1e-6 ? dy / far : -1
    marble.x = x + this.nx * reach
    marble.y = y + this.ny * reach
    return true
  }

  private nearCurve(marble: Marble, { cx, cy, part }: Body): boolean {
    const out = part.turn ? 1 : -1
    const dx = (marble.x - cx) * out
    const dy = marble.y - cy
    // Beyond its ends there is only the end itself.
    if (dx < 0) return this.nearPoint(marble, cx, cy + CURVE.r, BOARD)
    if (dy < 0) return this.nearPoint(marble, cx + out * CURVE.r, cy, BOARD)
    const far = Math.sqrt(dx * dx + dy * dy)
    if (far < 0.1) return false
    return this.nearPoint(marble, cx + ((out * dx) / far) * CURVE.r, cy + (dy / far) * CURVE.r, BOARD)
  }

  /**
   * A marble meets something hard that moves at this speed. It bounces a little, and the friction makes it roll: it
   * turns just as fast as it gets on. Returns how hard it was.
   */
  private bounceOff(marble: Marble, body: Body, sx: number, sy: number, bounce: number): number {
    const { nx, ny } = this
    const speed = (marble.vx - sx) * nx + (marble.vy - sy) * ny
    if (speed >= 0) return 0
    const push = -speed * (speed < -SOFT ? 1 + bounce : 1)
    marble.vx += nx * push
    marble.vy += ny * push
    // Along the board: what is missing to roll without sliding.
    const slide = (marble.vx - sx) * -ny + (marble.vy - sy) * nx - marble.spin * RADIUS
    const grip = clamp(-slide / 3.5, -GRIP * push, GRIP * push)
    marble.vx += -ny * grip
    marble.vy += nx * grip
    marble.spin -= (2.5 * grip) / RADIUS
    const slower = 1 - ROLL * STEP
    marble.vx *= slower
    marble.vy *= slower
    if (speed < -HEARD) {
      const is = body.kind === 'drum' && ny < -0.5 ? 'drum' : body.kind === 'cat' ? 'cat' : 'knock'
      this.sound(body, is, marble, -speed)
    }
    return -speed
  }

  /** Always a good jump, however softly it came down. */
  private jump(marble: Marble, body: Body): void {
    const { nx, ny } = this
    const speed = marble.vx * nx + marble.vy * ny
    if (speed >= 0) return
    const up = clamp(2.4 - speed * 0.85, 7.4, 10.2)
    marble.vx += nx * (up - speed)
    marble.vy += ny * (up - speed)
    marble.spin += nx * 9
    this.sound(body, 'boing', marble, up)
  }

  private ring(marble: Marble, body: Body, at: number): void {
    const key = marble.id * MOST_PARTS + at
    const far = Math.hypot(marble.x - body.cx, marble.y - body.cy)
    if (far >= BELL.r + RADIUS) {
      if (far > BELL.r + RADIUS + 0.04) this.inside[key] = 0
      return
    }
    if (this.inside[key]) return
    this.inside[key] = 1
    const fast = Math.hypot(marble.vx, marble.vy)
    this.tell('ring', marble.id, body.part.id, marble.vx)
    if (fast < 2) return
    const slower = (2 + (fast - 2) * 0.45) / fast
    marble.vx *= slower
    marble.vy *= slower
  }

  private swallow(marble: Marble, body: Body, at: number): void {
    const key = marble.id * MOST_PARTS + at
    const far = Math.hypot(marble.x - body.cx, marble.y - body.cy)
    if (far >= HOLE.r) {
      if (far > HOLE.r + RADIUS) this.inside[key] = 0
      return
    }
    if (this.inside[key] || !body.other) return
    this.tell('in', marble.id, body.part.id, 1)
    const { cx, cy } = body.other
    this.send(marble, 'tunnel', cx, cy, 0.4 + 0.06 * Math.hypot(cx - body.cx, cy - body.cy))
  }

  private inBasket(marble: Marble, body: Body, at: number): void {
    const key = marble.id * MOST_PARTS + at
    const dx = marble.x - body.cx
    const dy = marble.y - body.part.y
    if (Math.abs(dx) > 0.72 || dy < 0.25 || dy > 0.86) {
      this.inside[key] = 0
      return
    }
    if (!this.inside[key]) {
      this.inside[key] = 1
      marble.t = 0
      this.tell('basket', marble.id, body.part.id, 1)
    }
    marble.vx *= 1 - 2.5 * STEP
    if (marble.t > IN_BASKET) this.fetch(marble)
  }

  /** A light wheel on its axle: the marble pushes it, and it pushes the marble. */
  private whirl(marble: Marble, body: Body): void {
    const { cx, cy } = body
    const reach = MILL.r + BLADE + RADIUS
    if ((marble.x - cx) ** 2 + (marble.y - cy) ** 2 > reach * reach) return
    for (let i = 0; i < MILL.blades; i++) {
      const turn = body.angle + (i * Math.PI * 2) / MILL.blades
      const x = marble.x
      const y = marble.y
      if (!this.nearLine(marble, cx, cy, cx + Math.cos(turn) * MILL.r, cy + Math.sin(turn) * MILL.r, BLADE)) continue
      const { nx, ny } = this
      const ax = this.px - cx
      const ay = this.py - cy
      const lever = ax * ny - ay * nx
      const weight = 0.8
      const shared = 1 + (lever * lever) / weight
      // The wheel gives way as well, and the marble is moved only its share of the way.
      const deep = (marble.x - x) * nx + (marble.y - y) * ny
      marble.x = x + (nx * deep) / shared
      marble.y = y + (ny * deep) / shared
      body.angle -= (deep * lever) / weight / shared
      const speed = (marble.vx + body.spin * ay) * nx + (marble.vy - body.spin * ax) * ny
      if (speed >= 0) continue
      const push = (-speed * (speed < -SOFT ? 1 + SHAPES.windmill.bounce : 1)) / shared
      marble.vx += nx * push
      marble.vy += ny * push
      marble.spin += nx * push * 3
      body.spin = clamp(body.spin - (push * lever) / weight, -12, 12)
      if (speed < -HEARD) this.sound(body, 'whirl', marble, Math.abs(body.spin), 0.12)
    }
  }

  /** The marble falls beside the post onto the arm that is up. That goes down under it, and the other one comes up. */
  private tipOver(marble: Marble, body: Body): void {
    const { cx, cy } = body
    const c = Math.cos(body.angle)
    const s = Math.sin(body.angle)
    const { arm, post } = SEESAW
    if (this.nearLine(marble, cx, cy, cx + s * post, cy - c * post, BLADE)) this.offSeesaw(marble, body)
    if (!this.nearLine(marble, cx - c * arm, cy - s * arm, cx + c * arm, cy + s * arm, BLADE)) return
    this.offSeesaw(marble, body)
    const beside = this.px - cx
    if (this.ny > 0 || Math.abs(beside) < 0.1 || beside * body.lean > 0) return
    body.lean = -body.lean
    this.tell('tip', marble.id, body.part.id, 1)
  }

  private offSeesaw(marble: Marble, body: Body): void {
    const sx = -body.spin * (this.py - body.cy)
    const sy = body.spin * (this.px - body.cx)
    this.bounceOff(marble, body, sx, sy, body.bounce)
  }

  /** Has it arrived, or does it need help? */
  private look(marble: Marble): void {
    if (marble.y > this.rows + BATH) {
      this.tell('plop', marble.id, -1, marble.vy)
      this.send(marble, 'bath', marble.x, marble.y, UNDER_WATER)
      return
    }
    if (marble.life > LONGEST) return this.fetch(marble)
    if (Math.abs(marble.x - marble.restX) + Math.abs(marble.y - marble.restY) > 0.3) {
      marble.restX = marble.x
      marble.restY = marble.y
      marble.still = 0
      return
    }
    marble.still += STEP
    if (marble.still < STILL) return
    if (marble.nudged) return this.fetch(marble)
    marble.nudged = true
    marble.still = 0
    marble.vx += this.rng() < 0.5 ? -1.5 : 1.5
    marble.vy -= 2.9
    this.tell('nudge', marble.id, -1, 0)
  }
}
