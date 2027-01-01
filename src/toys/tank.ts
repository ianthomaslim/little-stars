/**
 * How the fish of the Fish Tank move. Each swims from place to place at its own pace, keeps a little away from the
 * others, comes for food and looks at a finger on the glass. Lengths are in shares of the shorter side of the tank,
 * so that it is the same on a phone and on a tablet. Nothing here is drawn; the toy shows what this says.
 */
import type { Rng } from '../lib/random'
import { ANATOMY, cleanFish, MOST_FISH, type Body, type Fish } from './fish'

// ---------------------------------------------------------------- what is kept

export const THINGS = [
  'weed',
  'castle',
  'chest',
  'coral',
  'clam',
  'starfish',
  'crab',
  'octopus',
  'mermaid',
  'volcano',
  'wreck',
  'snail',
] as const
export type Thing = (typeof THINGS)[number]

/** Something on the floor of the tank: how far along (0 to 1), and how far to the front (0 to 1). */
export type Placed = { id: Thing; x: number; y: number }
export type Tank = {
  fish: Fish[]
  things: Placed[]
  night: boolean
  /** The number for the next fish. */
  next: number
  /** The fish she is just making, or changing. */
  draft: Fish | null
}

/** Where a thing stands when it is first put in: spread over the floor, the tall ones at the back. */
export const FIRST_PLACE: Record<Thing, { x: number; y: number }> = {
  weed: { x: 0.12, y: 0.3 },
  castle: { x: 0.74, y: 0.05 },
  chest: { x: 0.42, y: 0.7 },
  coral: { x: 0.92, y: 0.45 },
  clam: { x: 0.24, y: 0.9 },
  starfish: { x: 0.56, y: 1 },
  crab: { x: 0.65, y: 0.72 },
  octopus: { x: 0.33, y: 0.2 },
  mermaid: { x: 0.56, y: 0.15 },
  volcano: { x: 0.9, y: 0 },
  wreck: { x: 0.2, y: 0 },
  snail: { x: 0.07, y: 1 },
}

export const newTank = (): Tank => ({
  fish: [],
  things: (['weed', 'chest'] as const).map((id) => ({ id, ...FIRST_PLACE[id] })),
  night: false,
  next: 1,
  draft: null,
})

const share = (n: unknown): n is number => typeof n === 'number' && n >= 0 && n <= 1

/** The tank as it was stored. What makes no sense in it is left out. */
export function cleanTank(raw: unknown): Tank {
  const base = newTank()
  if (!raw || typeof raw !== 'object') return base
  const { fish, things, night, next, draft } = raw as Record<string, unknown>
  const swimming: Fish[] = []
  for (const one of Array.isArray(fish) ? fish : []) {
    const clean = cleanFish(one)
    if (clean && swimming.length < MOST_FISH && !swimming.some(({ id }) => id === clean.id)) swimming.push(clean)
  }
  const placed: Placed[] = []
  for (const one of Array.isArray(things) ? things : []) {
    const { id, x, y } = (one ?? {}) as Partial<Placed>
    if (!THINGS.includes(id as Thing) || !share(x) || !share(y) || placed.some((other) => other.id === id)) continue
    placed.push({ id: id as Thing, x, y })
  }
  const highest = Math.max(0, ...swimming.map(({ id }) => id))
  return {
    fish: swimming,
    things: Array.isArray(things) ? placed : base.things,
    night: night === true,
    next: typeof next === 'number' && Number.isInteger(next) && next > highest ? next : highest + 1,
    draft: cleanFish(draft),
  }
}

// ---------------------------------------------------------------- how they swim

/** Fish swim between here and here, from the top of the water to just above the floor. */
const TOP = 0.13
const FLOOR = 0.7
/** Shares of the shorter side in a second. */
const CRUISE = 0.13
const HURRY = 0.42
/** How soon a fish has the speed and the direction it wants. */
const NIMBLE = 2.2
const FLAKE_SINKS = 0.055
const MOST_FLAKES = 18
/** How far away a fish still notices food or a finger. */
const NOTICES = 3

export type Swimmer = {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  /** Where it wants to go, and for how many more seconds. */
  toX: number
  toY: number
  left: number
  /** From -1 (looks to the left) to 1 (to the right), and what is in between while it turns round. */
  turn: number
  /** How far its tail is in its wagging. */
  wag: number
  /** Its length. */
  long: number
  quick: number
  /** In front of everybody while she looks at it. */
  held: boolean
  /** On its way out to the sea. */
  leaving: boolean
}
export type Flake = { id: number; x: number; y: number; sway: number }
export type TankEvent = { is: 'eaten'; fish: number; flake: number } | { is: 'gone'; fish: number }

/** The more there are, the smaller they are, so that a full tank on a phone still has water in it. */
export const longOf = (body: Body, many: number): number =>
  (0.36 - 0.011 * Math.min(MOST_FISH, many)) * ANATOMY[body].size

export class Shoal {
  swimmers: Swimmer[] = []
  flakes: Flake[] = []
  /** A finger on the glass. */
  finger: { x: number; y: number } | null = null
  /** At night they are slow. */
  pace = 1
  private count = 0

  /** Sides of the tank in shares of the shorter one. */
  wide: number
  high: number
  private rng: Rng

  constructor(wide: number, high: number, rng: Rng) {
    this.wide = wide
    this.high = high
    this.rng = rng
  }

  resize(wide: number, high: number): void {
    const [byX, byY] = [wide / this.wide, high / this.high]
    for (const one of [...this.swimmers, ...this.flakes]) {
      one.x *= byX
      one.y *= byY
    }
    this.wide = wide
    this.high = high
    for (const one of this.swimmers) this.wander(one)
  }

  /** Brings the swimmers in step with the fish there are. A new one drops in from above, or is simply there. */
  keep(fish: readonly Fish[], dropIn = false): void {
    const known = new Map(this.swimmers.map((one) => [one.id, one]))
    const leaving = this.swimmers.filter((one) => one.leaving && !fish.some(({ id }) => id === one.id))
    this.swimmers = fish.map(({ id, body }) => {
      const long = longOf(body, fish.length)
      const quick = ANATOMY[body].quick
      const was = known.get(id)
      if (was) return Object.assign(was, { long, quick })
      const right = this.rng() < 0.5
      const one: Swimmer = {
        id,
        x: (dropIn ? 0.5 : 0.12 + this.rng() * 0.76) * this.wide,
        y: (dropIn ? -0.1 : TOP + this.rng() * (FLOOR - TOP)) * this.high,
        vx: right ? 0.05 : -0.05,
        vy: dropIn ? 0.9 : 0,
        toX: 0,
        toY: 0,
        left: 0,
        turn: right ? 1 : -1,
        wag: this.rng() * 6,
        long,
        quick,
        held: false,
        leaving: false,
      }
      this.wander(one)
      if (dropIn) Object.assign(one, { toX: 0.5 * this.wide, toY: 0.5 * this.high, left: 1.6 })
      return one
    })
    this.swimmers.push(...leaving)
  }

  /** Somewhere else to go, mostly along rather than up or down. */
  private wander(one: Swimmer): void {
    const edge = Math.min(0.3 * this.wide, one.long * 0.55)
    one.toX = edge + this.rng() * (this.wide - 2 * edge)
    const lane = one.y / this.high + (this.rng() - 0.5) * 0.5
    one.toY = Math.min(FLOOR, Math.max(TOP, lane)) * this.high
    one.left = 3 + this.rng() * 6
  }

  /** A pinch of food where she tapped. */
  feed(x: number, y: number): number[] {
    const made: number[] = []
    for (let i = 0; i < 3 && this.flakes.length < MOST_FLAKES; i++) {
      const id = ++this.count
      this.flakes.push({
        id,
        x: Math.min(this.wide * 0.97, Math.max(this.wide * 0.03, x + (this.rng() - 0.5) * 0.12)),
        y: y + (this.rng() - 0.5) * 0.06,
        sway: this.rng() * 6,
      })
      made.push(id)
    }
    return made
  }

  /** It comes to the front and looks at her, until it is let go. Null lets every fish go. */
  hold(id: number | null): void {
    for (const one of this.swimmers) one.held = one.id === id
  }

  leave(id: number): void {
    const one = this.swimmers.find((other) => other.id === id)
    if (one) Object.assign(one, { leaving: true, held: false })
  }

  /** The fish under a finger, the nearest if there are several. */
  at(x: number, y: number): number | null {
    let best: Swimmer | null = null
    let near = 1
    for (const one of this.swimmers) {
      if (one.leaving) continue
      const far = Math.hypot((x - one.x) / (one.long * 0.5), (y - one.y) / (one.long * 0.42))
      if (far < near) [best, near] = [one, far]
    }
    return best?.id ?? null
  }

  /** Moves everything on by so many seconds, and says what has happened. */
  step(seconds: number): TankEvent[] {
    // After a pause (the app was out of sight) they go on from where they were, without a jump.
    const dt = Math.min(0.05, Math.max(0, seconds))
    const events: TankEvent[] = []
    for (const flake of this.flakes) {
      flake.y += FLAKE_SINKS * dt
      flake.x += Math.sin(flake.sway + flake.y * 14) * 0.02 * dt
    }
    // What nobody wanted lies on the floor for a moment and is gone.
    this.flakes = this.flakes.filter((flake) => flake.y < this.high * 0.93)

    for (const one of this.swimmers) this.swim(one, dt, events)
    this.swimmers = this.swimmers.filter(({ id }) => !events.some((event) => event.is === 'gone' && event.fish === id))
    return events
  }

  private swim(one: Swimmer, dt: number, events: TankEvent[]): void {
    let speed = CRUISE * one.quick * this.pace
    let stopAt = 0.03
    if (one.leaving) {
      one.toX = this.wide + one.long
      one.toY = this.high * 0.3
      speed = HURRY
      stopAt = 0
      if (one.x > this.wide + one.long * 0.6) events.push({ is: 'gone', fish: one.id })
    } else if (one.held) {
      one.toX = this.wide / 2
      one.toY = this.high * 0.42
      speed = HURRY
    } else {
      const flake = this.nearestFlake(one)
      if (flake) {
        // The mouth has to get there, not the middle of the fish.
        one.toX = flake.x - Math.sign(flake.x - one.x) * one.long * 0.3
        one.toY = flake.y - one.long * 0.04
        speed = HURRY * (0.7 + 0.3 * one.quick)
        stopAt = 0
        if (Math.hypot(one.toX - one.x, one.toY - one.y) < 0.035) {
          this.flakes = this.flakes.filter(({ id }) => id !== flake.id)
          events.push({ is: 'eaten', fish: one.id, flake: flake.id })
          one.left = 0
        }
      } else if (this.finger) {
        // They come and look, each at its own distance, so that they do not sit on top of each other.
        const place = this.swimmers.indexOf(one)
        const angle = place * 2.4
        const round = one.long * (0.55 + 0.16 * place)
        one.toX = this.finger.x + Math.cos(angle) * round
        one.toY = this.finger.y + Math.sin(angle) * round * 0.7
        speed = HURRY * 0.75
      } else {
        one.left -= dt
        if (one.left <= 0 || Math.hypot(one.toX - one.x, one.toY - one.y) < 0.05) this.wander(one)
      }
    }

    const [dx, dy] = [one.toX - one.x, one.toY - one.y]
    const far = Math.hypot(dx, dy)
    // It slows down before it gets there.
    const wish = far < stopAt ? 0 : speed * Math.min(1, far / 0.16 + 0.15)
    let [wx, wy] = far > 0 ? [(dx / far) * wish, (dy / far) * wish] : [0, 0]
    if (!one.held && !one.leaving) {
      for (const other of this.swimmers) {
        if (other === one) continue
        const [ox, oy] = [one.x - other.x, one.y - other.y]
        const apart = Math.hypot(ox, oy)
        const room = (one.long + other.long) * 0.46
        if (apart > 0.001 && apart < room) {
          const push = (1 - apart / room) * 0.2
          wx += (ox / apart) * push
          wy += (oy / apart) * push
        }
      }
    }
    const ease = Math.min(1, NIMBLE * (0.7 + 0.5 * one.quick) * dt)
    one.vx += (wx - one.vx) * ease
    one.vy += (wy - one.vy) * ease
    one.x += one.vx * dt
    one.y += one.vy * dt
    if (!one.leaving) {
      // Its nose may touch the glass, but the whole of it stays in the tank.
      const half = Math.min(this.wide * 0.45, one.long * 0.5)
      one.x = Math.min(this.wide - half, Math.max(half, one.x))
      one.y = Math.min(this.high * 0.84 - one.long * 0.12, one.y)
      // From above it may come in, but not go out again.
      const top = one.long * 0.36
      if (one.y < top && one.vy < 0) [one.y, one.vy] = [Math.max(one.y, top), 0]
    }
    // It looks where it swims, and at nobody in particular when it hardly moves.
    const side = Math.abs(one.vx) > 0.012 ? Math.sign(one.vx) : Math.sign(one.turn) || 1
    one.turn += (side - one.turn) * Math.min(1, 7 * dt)
    one.wag += dt * (3.2 + 34 * Math.hypot(one.vx, one.vy))
  }

  private nearestFlake(one: Swimmer): Flake | null {
    let best: Flake | null = null
    let near = NOTICES
    for (const flake of this.flakes) {
      const far = Math.hypot(flake.x - one.x, flake.y - one.y)
      if (far < near) [best, near] = [flake, far]
    }
    return best
  }
}
