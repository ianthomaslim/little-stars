/**
 * A pet of her own: what it likes to eat, how it runs after a ball, and how it gets clean again. Nothing happens to it
 * while she is away. It is never hungry or sad because nobody came.
 */
import { COAT_IDS, EXTRAS, PETS, SPOTS, type CoatId, type Extra, type Pet } from './petlook'
import { isTongue, type Tongue } from './tongues'

export const NAMES = ['Mochi', 'Coco', 'Biscuit', 'Luna', 'Bobo', 'Pepper', 'Bubbles', 'Teddy'] as const
export type Name = (typeof NAMES)[number]

export type Look = { coat: CoatId; name: Name; extra: Extra }
/** What is kept: which one is with her, and what each of them looks like. */
export type Kept = { pet: Pet; looks: Record<Pet, Look>; tongue: Tongue }
export const FIRST_LOOKS: Record<Pet, Look> = {
  puppy: { coat: 'golden', name: 'Biscuit', extra: 'collar' },
  kitten: { coat: 'grey', name: 'Mochi', extra: 'bow' },
  bunny: { coat: 'white', name: 'Coco', extra: 'flowers' },
}

const isIn = <T extends string>(all: readonly T[], one: unknown): one is T => (all as readonly unknown[]).includes(one)
export function cleanPet(raw: unknown): Kept | null {
  if (typeof raw !== 'object' || raw === null) return null
  const { pet, looks, tongue } = raw as Record<string, unknown>
  if (!isIn(PETS, pet)) return null
  const all = (typeof looks === 'object' && looks !== null ? looks : {}) as Record<string, Partial<Look> | undefined>
  const lookOf = (one: Pet): Look => {
    const { coat, name, extra } = all[one] ?? {}
    const first = FIRST_LOOKS[one]
    return {
      coat: isIn(COAT_IDS, coat) ? coat : first.coat,
      name: isIn(NAMES, name) ? name : first.name,
      extra: isIn(EXTRAS, extra) ? extra : first.extra,
    }
  }
  return {
    pet,
    looks: { puppy: lookOf('puppy'), kitten: lookOf('kitten'), bunny: lookOf('bunny') },
    tongue: isTongue(tongue) ? tongue : 'en',
  }
}

export const PLACES = ['garden', 'tricks', 'kitchen', 'bath', 'bed'] as const
export type Place = (typeof PLACES)[number]

// ------------------------------------------------------------------ what it can do

export const TRICKS = ['sit', 'down', 'roll', 'jump', 'spin', 'paw', 'speak', 'up'] as const
export type Trick = (typeof TRICKS)[number]
/** So long it takes, in milliseconds. */
export const TRICK_MS: Record<Trick, number> = {
  sit: 1300,
  down: 1700,
  roll: 1900,
  jump: 1200,
  spin: 1500,
  paw: 1900,
  speak: 1500,
  up: 1900,
}
/** The show: what it did last, every trick once, and no more than four. */
export function showOf(done: readonly Trick[]): Trick[] {
  const show: Trick[] = []
  for (let i = done.length - 1; i >= 0 && show.length < 4; i--) if (!show.includes(done[i])) show.unshift(done[i])
  for (const trick of ['up', 'spin', 'jump'] as const) if (show.length < 3 && !show.includes(trick)) show.push(trick)
  return show
}

// ------------------------------------------------------------------ what it eats

export const FOODS = ['biscuits', 'fish', 'carrot', 'leaves', 'apple', 'water', 'milk', 'chocolate'] as const
export type Food = (typeof FOODS)[number]
const LIKES: Record<Food, readonly Pet[]> = {
  biscuits: ['puppy', 'kitten'],
  fish: ['puppy', 'kitten'],
  carrot: ['puppy', 'bunny'],
  leaves: ['bunny'],
  apple: ['puppy', 'bunny'],
  water: ['puppy', 'kitten', 'bunny'],
  milk: [],
  chocolate: [],
}
export const likes = (pet: Pet, food: Food): boolean => LIKES[food].includes(pet)
/** After so many of them its tummy is full. */
export const FULL = 5

// ------------------------------------------------------------------ the ball

export type Spot = { x: number; y: number }
/** The lawn: x from left to right, y from the fence (0) to her feet (1). */
export const HOME: Spot = { x: 0.5, y: 0.46 }
export const MUD_AT = { x: 0.82, y: 0.3, wide: 0.15, deep: 0.16 }
export const inMud = ({ x, y }: Spot): boolean =>
  ((x - MUD_AT.x) / MUD_AT.wide) ** 2 + ((y - MUD_AT.y) / MUD_AT.deep) ** 2 < 1
/** What is far away is smaller. */
export const scaleAt = (y: number): number => 0.66 + 0.34 * y
/** The lawn is seen from the side: a step to the back looks shorter than a step to the left. */
const far = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, (a.y - b.y) * 0.6)
const clamp = (v: number, low: number, high: number): number => Math.min(high, Math.max(low, v))

const SPEED = 0.62
/** It lies at its feet, a little nearer to her. */
const AT_ITS_FEET = { x: -0.19, y: 0.26 }
const BOUNCES = [
  { seconds: 0.3, high: 0.11 },
  { seconds: 0.2, high: 0.045 },
] as const

export type FetchEvent = 'bounce' | 'splash' | 'muddy' | 'caught' | 'back'

/** The ball flies, the pet runs after it and brings it back. */
export class Fetch {
  pet: Spot = { ...HOME }
  ball: Spot & { z: number } = { x: HOME.x + AT_ITS_FEET.x, y: HOME.y + AT_ITS_FEET.y, z: 0 }
  face: 1 | -1 = 1
  phase: 'waits' | 'runs' | 'brings' = 'waits'
  /** How far it has run, for its steps. */
  steps = 0
  private flight: { from: Spot; to: Spot; t: number; seconds: number; high: number; bounce: number } | null = null
  private start = 0
  private splashed = false

  get flying(): boolean {
    return this.flight !== null
  }

  throwTo(x: number, y: number): boolean {
    if (this.phase !== 'waits') return false
    const to = { x: clamp(x, 0.07, 0.93), y: clamp(y, 0.02, 0.98) }
    const long = far(this.ball, to)
    this.flight = {
      from: { ...this.ball },
      to,
      t: 0,
      seconds: 0.5 + long * 0.7,
      high: 0.14 + long * 0.34,
      bounce: 0,
    }
    this.phase = 'runs'
    this.start = 0.18
    this.splashed = false
    return true
  }

  /** In her hand: it goes where her finger goes. */
  hold(x: number, y: number): void {
    if (this.phase === 'waits') Object.assign(this.ball, { x: clamp(x, 0.03, 0.97), y: clamp(y, 0, 1), z: 0 })
  }

  private fly(dt: number, events: FetchEvent[]): void {
    const { flight } = this
    if (!flight) return
    flight.t += dt / flight.seconds
    const t = Math.min(1, flight.t)
    this.ball.x = flight.from.x + (flight.to.x - flight.from.x) * t
    this.ball.y = flight.from.y + (flight.to.y - flight.from.y) * t
    this.ball.z = 4 * flight.high * t * (1 - t)
    if (flight.t < 1) return
    const wet = inMud(this.ball)
    if (flight.bounce === 0) events.push(wet ? 'splash' : 'bounce')
    const next = wet ? undefined : BOUNCES[flight.bounce]
    this.flight = next
      ? { ...flight, from: { ...flight.to }, t: 0, seconds: next.seconds, high: next.high, bounce: flight.bounce + 1 }
      : null
    this.ball.z = 0
  }

  /** Runs there, and says whether it has arrived. */
  private run(to: Spot, dt: number, events: FetchEvent[]): boolean {
    const long = far(this.pet, to)
    const step = SPEED * dt
    if (Math.abs(to.x - this.pet.x) > 0.02) this.face = to.x > this.pet.x ? 1 : -1
    this.steps += Math.min(step, long)
    const part = long <= step ? 1 : step / long
    this.pet.x += (to.x - this.pet.x) * part
    this.pet.y += (to.y - this.pet.y) * part
    if (!this.splashed && inMud(this.pet)) {
      this.splashed = true
      events.push('muddy')
    }
    return long <= step
  }

  step(dt: number): FetchEvent[] {
    const events: FetchEvent[] = []
    this.fly(dt, events)
    if (this.phase === 'runs') {
      this.start -= dt
      if (this.start > 0) return events
      // It runs to where the ball will come down, and waits there for it.
      const there = this.run(this.flight?.to ?? this.ball, dt, events)
      if (there && this.ball.z < 0.06 && (this.flight?.bounce ?? 1) > 0) {
        this.flight = null
        this.phase = 'brings'
        events.push('caught')
      }
    } else if (this.phase === 'brings') {
      const back = this.run(HOME, dt, events)
      Object.assign(this.ball, { x: this.pet.x, y: this.pet.y + 0.01, z: 0 })
      if (back) {
        Object.assign(this.ball, { x: HOME.x + AT_ITS_FEET.x, y: HOME.y + AT_ITS_FEET.y })
        this.phase = 'waits'
        this.face = 1
        events.push('back')
      }
    }
    return events
  }
}

// ------------------------------------------------------------------ the bath

export const CARES = ['soap', 'shower', 'towel'] as const
export type Care = (typeof CARES)[number]
export type Bubble = { id: number; x: number; y: number; r: number }
export type Washed = 'foams' | 'rinses' | 'dries' | 'foamy first' | 'not wet' | 'fluffy' | null

const MOST_FOAM = 42
/** The pet in its drawing: its head and its body, for where the foam stays. */
const isOnPet = (x: number, y: number): boolean =>
  ((x - 100) / 64) ** 2 + ((y - 74) / 56) ** 2 < 1 || ((x - 100) / 50) ** 2 + ((y - 150) / 54) ** 2 < 1

/** Soap, water, towel: in this order it gets clean, and nothing bad happens in another one. */
export class Wash {
  mud: number[]
  foam: Bubble[] = []
  wet = 0
  /** It was soaped at least once: only then there is something to be proud of. */
  soaped = false
  private next = 1

  constructor(mud: readonly number[] = []) {
    this.mud = SPOTS.map((_, i) => clamp(mud[i] ?? 0, 0, 1))
  }

  get muddy(): boolean {
    return this.mud.some((much) => much > 0.02)
  }

  /** What helps now. */
  get needs(): Care | null {
    if (this.foam.length) return this.muddy ? 'soap' : 'shower'
    if (this.muddy) return 'soap'
    if (this.wet > 0) return 'towel'
    return this.soaped ? null : 'soap'
  }

  /** More mud, from a puddle: on some of its spots. */
  dirty(rng: () => number): void {
    this.mud = this.mud.map((much, i) => ((i > 1 && i < 6) || rng() < 0.5 ? Math.max(much, 0.75 + rng() * 0.25) : much))
    this.soaped = false
  }

  /** One rub, at a place in the drawing. */
  rub(care: Care, x: number, y: number, rng: () => number): Washed {
    const near = (px: number, py: number, reach: number) => Math.hypot(px - x, py - y) < reach
    if (care === 'soap') {
      if (!isOnPet(x, y)) return null
      this.soaped = true
      this.wet = Math.max(this.wet, 0.3)
      this.mud = this.mud.map((much, i) => (near(SPOTS[i][0], SPOTS[i][1], 34) ? Math.max(0, much - 0.3) : much))
      // No soap in its eyes.
      const eyes = Math.abs(x - 100) < 44 && Math.abs(y - 76) < 17
      if (!eyes && this.foam.length < MOST_FOAM && !this.foam.some((one) => near(one.x, one.y, 10)))
        this.foam.push({ id: this.next++, x: x + (rng() - 0.5) * 10, y: y + (rng() - 0.5) * 10, r: 9 + rng() * 9 })
      return 'foams'
    }
    if (care === 'shower') {
      const before = this.foam.length
      // The water runs down: what is under it is washed off as well.
      this.foam = this.foam.filter((one) => !(Math.abs(one.x - x) < 30 && one.y > y - 26))
      this.wet = Math.min(1, this.wet + 0.08)
      this.mud = this.mud.map((much, i) =>
        Math.abs(SPOTS[i][0] - x) < 30 && SPOTS[i][1] > y - 26 ? Math.max(0, much - 0.03) : much,
      )
      return before > this.foam.length || this.wet < 1 ? 'rinses' : null
    }
    if (this.foam.length) return 'foamy first'
    if (this.wet === 0) return 'not wet'
    if (!isOnPet(x, y)) return null
    this.wet = Math.max(0, this.wet - 0.07)
    if (this.wet > 0.001) return 'dries'
    this.wet = 0
    return this.soaped && !this.muddy ? 'fluffy' : 'dries'
  }
}

// ------------------------------------------------------------------ ideas

/** Everything there is to do with it, and what Twinkle may think of. */
export const WISHES = ['fetch', 'mud', 'bath', 'feed', 'roll', 'paw', 'speak', 'show', 'sleep', 'stroke'] as const
export type Wish = (typeof WISHES)[number]
/** Another idea than last time, and none that makes no sense now: there is no bath for a clean one. */
export function nextWish(rng: () => number, last: Wish | null, muddy: boolean): Wish {
  if (muddy && last !== 'bath') return 'bath'
  const open = WISHES.filter((wish) => wish !== last && (wish !== 'bath' || muddy) && (wish !== 'mud' || !muddy))
  return open[Math.floor(rng() * open.length)]
}
/** Where it is done. */
export const WISH_PLACES: Record<Wish, readonly Place[]> = {
  fetch: ['garden'],
  mud: ['garden'],
  bath: ['bath'],
  feed: ['kitchen'],
  roll: ['tricks'],
  paw: ['tricks'],
  speak: ['tricks'],
  show: ['tricks'],
  sleep: ['bed'],
  stroke: PLACES,
}
