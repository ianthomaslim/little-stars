/**
 * The weather, and she makes it: she pulls the sun about in the sky, taps a cloud until it rains, turns it cold or hot
 * and calls the wind. What follows from it is as it is outside: when it is cold the rain is snow, sun and rain make a
 * rainbow, and what the sun dries up from the puddles is a cloud a little later.
 *
 * Places are shares of the sky: x from left to right, y from the top down to the hills, which are at 1.
 */
import { pick, type Rng } from '../lib/random'
import { isTongue, type Tongue } from './tongues'

export const HEATS = ['cold', 'warm', 'hot'] as const
export type Heat = (typeof HEATS)[number]
const isHeat = (one: unknown): one is Heat => (HEATS as readonly unknown[]).includes(one)

export type Cloud = {
  id: number
  x: number
  y: number
  vx: number
  /** How much is in it. At nothing it is gone, and from STORM on it is big and dark. */
  water: number
  falls: boolean
  held: boolean
}
export const MOST_CLOUDS = 6
export const STORM = 1
const MOST_WATER = 1.6
const NEW_CLOUD = 0.6
export const isStorm = ({ water }: Cloud): boolean => water >= STORM
/** How wide it is, as a share of the ordinary one. */
export const sizeOf = ({ water }: Cloud): number => 0.62 + 0.52 * Math.min(MOST_WATER, water)

/** What the sky is like, in a word. */
export const KINDS = ['sun', 'hot', 'cold', 'cloudy', 'wind', 'rain', 'snow', 'storm', 'rainbow', 'night'] as const
export type Kind = (typeof KINDS)[number]

export type WeatherEvent = 'night' | 'morning' | 'thunder' | 'grown' | 'snowman' | 'frozen' | 'bloomed'

/** So high the sun and the moon may go, and so low: under the hills it is the other one's turn. */
const HIGHEST = 0.1
const LOWEST = 1.12
const SETS = 0.98
/** Light is faster than sound: in seconds. */
const THUNDER_AFTER = 1.2

const within = (n: number, from: number, to: number) => Math.min(to, Math.max(from, n))
const near = (from: number, to: number, by: number) => (from < to ? Math.min(to, from + by) : Math.max(to, from - by))

export type Kept = {
  heat: Heat
  night: boolean
  snow: number
  puddle: number
  bloom: number
  clouds: readonly Pick<Cloud, 'x' | 'y' | 'water'>[]
  tongue: Tongue
}

export class Weather {
  heat: Heat = 'warm'
  night = false
  /** 1 by day, 0 by night, and in between while it gets dark. */
  light = 1
  /** The sun, or by night the moon. */
  orb = { x: 0.2, y: 0.3, held: false, sets: false }
  /** From -1, to the left, to 1. */
  wind = 0
  clouds: Cloud[] = []
  /** On the ground, each from 0 to 1. */
  puddle = 0
  snow = 0
  ice = 0
  bloom = 0.45
  rainbow = 0
  /** It went up from the ground and is not a cloud yet. */
  vapour = 0
  rising = false
  /** Seconds since it has last lightened. */
  flash = 99
  private damp = 0
  private count = 0
  private time = 0
  private was = { snowman: false, frozen: false, bloomed: false }
  private rng: Rng

  constructor(rng: Rng, kept?: Kept) {
    this.rng = rng
    if (!kept) return
    const { heat, night, snow, puddle, bloom } = kept
    Object.assign(this, { heat, night, snow, puddle, bloom, light: night ? 0 : 1 })
    if (heat === 'cold') this.ice = 1
    for (const { x, y, water } of kept.clouds) this.addCloud(x, y, water)
    this.was = { snowman: this.hasSnowman, frozen: this.ice > 0.9, bloomed: bloom > 0.95 }
  }

  keep(tongue: Tongue): Kept {
    const { heat, night, snow, puddle, bloom } = this
    const clouds = this.clouds.map(({ x, y, water }) => ({ x: within(x, 0, 1), y, water }))
    return { heat, night, snow, puddle, bloom, clouds, tongue }
  }

  // ---------------------------------------------------------------- what she does

  cloud(id: number): Cloud | undefined {
    return this.clouds.find((one) => one.id === id)
  }

  /** A new cloud, where there is the most room for it. None, if the sky is full. */
  newCloud(): Cloud | null {
    if (this.clouds.length >= MOST_CLOUDS) return null
    const spots = [0.5, 0.74, 0.3, 0.86, 0.16, 0.6].flatMap((x) =>
      [0.3, 0.14, 0.46].map((y) => ({ x: x + (this.rng() - 0.5) * 0.03, y: y + (this.rng() - 0.5) * 0.04 })),
    )
    const apart = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y)
    // Not in front of the sun, if it can be helped.
    const room = (spot: { x: number; y: number }) =>
      Math.min(1, ...this.clouds.map((one) => apart(one, spot))) - (apart(this.orb, spot) < 0.24 ? 0.3 : 0)
    const { x, y } = spots.reduce((best, one) => (room(one) > room(best) + 0.02 ? one : best))
    return this.addCloud(x, y, NEW_CLOUD)
  }

  private addCloud(x: number, y: number, water: number): Cloud {
    const cloud: Cloud = { id: ++this.count, x, y, vx: 0, water, falls: false, held: false }
    this.clouds.push(cloud)
    return cloud
  }

  /** A tap: it begins to rain, or stops. A big dark one lightens. */
  tap(id: number): 'falls' | 'stops' | 'lightning' | null {
    const cloud = this.cloud(id)
    if (!cloud) return null
    if (isStorm(cloud)) {
      cloud.falls = true
      this.flash = 0
      return 'lightning'
    }
    cloud.falls = !cloud.falls
    return cloud.falls ? 'falls' : 'stops'
  }

  drag(id: number, x: number, y: number): void {
    const cloud = this.cloud(id)
    if (cloud) Object.assign(cloud, { held: true, x: within(x, 0.09, 0.91), y: within(y, 0.08, 0.66), vx: 0 })
  }

  /** After a tap it floats on where it is, also right beside another one. */
  release(id: number): void {
    const cloud = this.cloud(id)
    if (cloud) cloud.held = false
  }
  /** Let go: on another cloud they become one. */
  drop(id: number): 'joined' | null {
    const cloud = this.cloud(id)
    if (!cloud) return null
    this.release(id)
    const other = this.clouds.find(
      (one) => one !== cloud && Math.hypot(one.x - cloud.x, (one.y - cloud.y) * 0.8) < 0.15,
    )
    if (!other) return null
    cloud.water = Math.min(MOST_WATER, cloud.water + other.water)
    cloud.falls ||= other.falls
    this.clouds = this.clouds.filter((one) => one !== other)
    return 'joined'
  }

  pull(x: number, y: number): void {
    Object.assign(this.orb, { held: true, sets: false, x: within(x, 0.06, 0.94), y: within(y, HIGHEST, LOWEST) })
  }
  letGo(): void {
    this.orb.held = false
  }
  /** A tap on it: it goes down by itself. */
  sink(): void {
    Object.assign(this.orb, { held: false, sets: true })
  }

  /** A gust: -1 to the left, 1 to the right. */
  blow(way: number): void {
    this.wind = within(this.wind + way, -1, 1)
  }

  turn(heat: Heat): void {
    this.heat = heat
  }

  // ---------------------------------------------------------------- what it is like

  get raining(): boolean {
    return this.heat !== 'cold' && this.clouds.some(({ falls }) => falls)
  }
  get snowing(): boolean {
    return this.heat === 'cold' && this.clouds.some(({ falls }) => falls)
  }
  /** A cloud is in front of the sun. */
  get shaded(): boolean {
    return this.clouds.some(
      (one) => Math.abs(one.x - this.orb.x) < 0.11 * sizeOf(one) && Math.abs(one.y - this.orb.y) < 0.14,
    )
  }
  get hasSnowman(): boolean {
    return this.snow > (this.was.snowman ? 0.3 : 0.72)
  }

  get kind(): Kind {
    if (this.flash < 4) return 'storm'
    if (this.snowing) return 'snow'
    if (this.raining) return this.rainbow > 0.5 ? 'rainbow' : 'rain'
    if (Math.abs(this.wind) > 0.4) return 'wind'
    if (this.night) return 'night'
    if (this.heat === 'cold') return 'cold'
    if (this.shaded || this.clouds.length > 2) return 'cloudy'
    return this.heat === 'hot' ? 'hot' : 'sun'
  }

  // ---------------------------------------------------------------- time goes on

  step(seconds: number): WeatherEvent[] {
    // After a pause everything goes on from where it was.
    const dt = within(seconds, 0, 0.1)
    const events: WeatherEvent[] = []
    this.time += dt
    this.moveOrb(dt, events)
    this.moveClouds(dt)

    const flashed = this.flash
    this.flash += dt
    if (flashed < THUNDER_AFTER && this.flash >= THUNDER_AFTER) events.push('thunder')

    this.onTheGround(dt)
    this.dryUp(dt, events)

    const shines = !this.night && this.light > 0.6 && this.orb.y < 0.9 && !this.shaded
    this.rainbow = near(this.rainbow, this.raining && shines ? 1 : 0, dt * (this.raining && shines ? 0.55 : 0.4))

    const is = { snowman: this.hasSnowman, frozen: this.ice > 0.9, bloomed: this.bloom > 0.95 }
    for (const what of ['snowman', 'frozen', 'bloomed'] as const) if (is[what] && !this.was[what]) events.push(what)
    this.was = is
    return events
  }

  private moveOrb(dt: number, events: WeatherEvent[]): void {
    const { orb } = this
    if (orb.y > SETS) {
      // It has gone down behind the hills, and the other one comes up on the other side.
      this.night = !this.night
      events.push(this.night ? 'night' : 'morning')
      this.orb = { x: orb.x > 0.5 ? 0.2 : 0.8, y: SETS - 0.01, held: false, sets: false }
    } else if (orb.sets) orb.y += dt * 0.5
    else if (!orb.held && orb.y > 0.5) orb.y = Math.max(0.3, orb.y - dt * 0.28)
    this.light = near(this.light, this.night ? 0 : 1, dt * 0.7)
  }

  private moveClouds(dt: number): void {
    this.wind = near(this.wind, 0, dt * 0.17)
    for (const cloud of this.clouds) {
      if (cloud.falls) cloud.water -= dt / (this.heat === 'cold' ? 17 : 13)
      if (cloud.held) continue
      const sway = Math.sin(this.time * 0.35 + cloud.id * 1.7) * 0.004
      cloud.vx += (this.wind * 0.16 + sway - cloud.vx) * Math.min(1, dt * 1.6)
      cloud.x += cloud.vx * dt
    }
    this.clouds = this.clouds.filter(({ water, x }) => water > 0.02 && x > -0.22 && x < 1.22)
  }

  private onTheGround(dt: number): void {
    const falling = this.clouds.filter(({ falls }) => falls).length
    if (this.raining) this.puddle = Math.min(1, this.puddle + falling * dt * 0.07)
    if (this.snowing) this.snow = Math.min(1, this.snow + falling * dt * 0.075)
    this.damp = this.raining ? Math.min(1, this.damp + dt * 0.25) : Math.max(0, this.damp - dt * 0.03)
    this.ice = near(this.ice, this.heat === 'cold' ? 1 : 0, dt * 0.3)
    if (this.heat !== 'cold' && this.snow > 0) {
      const melts = Math.min(this.snow, dt * (this.heat === 'hot' ? 0.16 : 0.05))
      this.snow -= melts
      this.puddle = Math.min(1, this.puddle + melts * 0.5)
    }
    // Flowers like water, and the sun after it. Under the snow they wait.
    if (this.snow > 0.25) this.bloom = near(this.bloom, 0.1, dt * 0.25)
    else if (this.damp > 0.05 && !this.night && this.heat !== 'cold') this.bloom = Math.min(1, this.bloom + dt * 0.07)
  }

  /** The sun warms the puddles: the water goes up, and there is a cloud. */
  private dryUp(dt: number, events: WeatherEvent[]): void {
    const warms = !this.night && this.light > 0.5 && this.heat !== 'cold' && !this.raining && !this.shaded
    const wet = this.puddle > 0.01
    // From the pond there is always a little, as long as the sky is not full.
    const aloft = this.clouds.reduce((sum, { water }) => sum + water, 0)
    this.rising = warms && this.clouds.length < MOST_CLOUDS && (wet || (this.heat === 'hot' && aloft < 1))
    if (!warms) return
    const rate = this.heat === 'hot' ? 0.11 : 0.04
    if (wet) this.puddle = Math.max(0, this.puddle - dt * rate)
    if (!this.rising) return
    this.vapour += dt * rate * 0.75
    if (this.vapour < 0.42) return
    this.vapour = 0
    this.addCloud(0.62 + this.rng() * 0.12, 0.34, 0.5)
    events.push('grown')
  }
}

// ---------------------------------------------------------------- an idea, for whoever wants one

export const WISHES = ['rain', 'rainbow', 'snowman', 'storm', 'wind', 'night', 'flowers', 'ice', 'clear'] as const
export type Wish = (typeof WISHES)[number]

export function isSo(now: Weather, wish: Wish): boolean {
  switch (wish) {
    case 'rain':
      return now.raining
    case 'rainbow':
      return now.rainbow > 0.7
    case 'snowman':
      return now.hasSnowman
    case 'storm':
      return now.flash < 4
    case 'wind':
      return Math.abs(now.wind) > 0.5
    case 'night':
      return now.night
    case 'flowers':
      return now.bloom > 0.95 && now.snow < 0.1
    case 'ice':
      return now.ice > 0.9
    case 'clear':
      return !now.night && now.clouds.length === 0
  }
}

/** Something that it is not like at the moment, and not the last idea again. */
export const nextWish = (rng: Rng, now: Weather, last: Wish | null): Wish =>
  pick(
    rng,
    WISHES.filter((wish) => wish !== last && !isSo(now, wish)),
  )

// ---------------------------------------------------------------- as it was the last time

const share = (n: unknown, otherwise: number): number =>
  typeof n === 'number' && Number.isFinite(n) ? within(n, 0, 1) : otherwise

export function cleanWeather(raw: unknown): Kept | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const { heat, night, snow, puddle, bloom, clouds, tongue } = raw as Record<string, unknown>
  return {
    heat: isHeat(heat) ? heat : 'warm',
    night: night === true,
    snow: share(snow, 0),
    puddle: share(puddle, 0),
    bloom: share(bloom, 0.45),
    clouds: (Array.isArray(clouds) ? clouds : []).slice(0, MOST_CLOUDS).flatMap((one) => {
      const { x, y, water } = (one ?? {}) as Partial<Cloud>
      if (![x, y, water].every((n) => typeof n === 'number' && Number.isFinite(n))) return []
      return [{ x: within(x!, 0, 1), y: within(y!, 0.08, 0.66), water: within(water!, 0.1, MOST_WATER) }]
    }),
    tongue: isTongue(tongue) ? tongue : 'en',
  }
}
