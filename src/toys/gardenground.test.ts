import { describe, expect, it } from 'vitest'
import { seededRng } from '../lib/random'
import { GIFTS, MOST_PLANTS, RIPE, SEEDS, sown, WAYS, type Garden, type Plant, type Stage } from './garden'
import {
  fruitsOf,
  groundOf,
  isOnSoil,
  plantAt,
  pointOf,
  scaleAt,
  sizeOf,
  spotOf,
  under,
  wetAt,
  wetFrom,
} from './gardenground'
import { ANIMALS, CRITTERS, expected, settled, strolled, type Animal, type Guest } from './gardenguests'

/** The picture on a small phone, a phone, a phone held sideways, a tablet both ways, and a laptop. */
const SCREENS = [
  [300, 290],
  [366, 560],
  [660, 300],
  [736, 800],
  [780, 660],
  [1000, 690],
] as const

const plant = (over: Partial<Plant>): Plant => ({
  id: 1,
  seed: 'rose',
  look: 0,
  x: 0.5,
  y: 0.5,
  stage: RIPE,
  left: 3,
  ...over,
})
const garden = (plants: Plant[], night = false): Garden => ({
  plants,
  vase: [],
  basket: [],
  night,
  next: 99,
  tongue: 'en',
})

describe('where things are on the screen', () => {
  it('has sky, soil and a sill on every screen, and the highest plant at the back still fits', () => {
    for (const [w, h] of SCREENS) {
      const ground = groundOf(w, h)
      expect(ground.back).toBeGreaterThan(h * 0.4)
      expect(ground.front - ground.back).toBeGreaterThan(h * 0.22)
      expect(ground.h - ground.sill).toBeGreaterThanOrEqual(54)
      for (const seed of SEEDS)
        for (const stage of [2, 3, 4]) {
          const high = sizeOf({ seed, stage }).h * (ground.size / 100) * scaleAt(0)
          expect(ground.back - high).toBeGreaterThan(0)
        }
    }
  })

  it('finds its way from the bed to the picture and back', () => {
    const rng = seededRng(3)
    for (const [w, h] of SCREENS) {
      const ground = groundOf(w, h)
      for (let i = 0; i < 50; i++) {
        const spot = { x: rng(), y: rng() }
        const there = pointOf(ground, spot)
        expect(there.x).toBeGreaterThan(0)
        expect(there.x).toBeLessThan(w)
        const again = spotOf(ground, there)
        expect(again.x).toBeCloseTo(spot.x, 6)
        expect(again.y).toBeCloseTo(spot.y, 6)
      }
      expect(isOnSoil(spotOf(ground, { x: w / 2, y: 4 }))).toBe(false)
      expect(isOnSoil(spotOf(ground, { x: w / 2, y: (ground.back + ground.front) / 2 }))).toBe(true)
    }
  })

  it('shows what is in front bigger than what is behind', () => {
    expect(scaleAt(1)).toBeGreaterThan(scaleAt(0.5))
    expect(scaleAt(0.5)).toBeGreaterThan(scaleAt(0))
  })

  it('has a place for every flower and fruit, on the plant', () => {
    for (const seed of SEEDS)
      for (const gift of seed === 'magic' ? GIFTS : [undefined]) {
        const spots = fruitsOf(seed, gift)
        expect(spots).toHaveLength(WAYS[seed].bears)
        for (const { x, y } of spots) {
          expect(Math.abs(x)).toBeLessThan(sizeOf({ seed, stage: RIPE }).w / 2)
          expect(-y).toBeLessThan(sizeOf({ seed, stage: RIPE }).h)
        }
      }
  })
})

describe('which plant is meant', () => {
  it('finds every plant at its middle, on every screen, in every stage', () => {
    for (const [w, h] of SCREENS) {
      const ground = groundOf(w, h)
      for (const seed of SEEDS)
        for (const stage of [0, 1, 2, 3, 4] as Stage[]) {
          const one = plant({ seed, stage })
          const foot = pointOf(ground, one)
          const middle = (sizeOf(one).h / 2) * (ground.size / 100) * scaleAt(one.y)
          expect(plantAt(ground, [one], { x: foot.x, y: foot.y - middle }, true)).toBe(one)
          // A finger that is not exact finds it too.
          expect(plantAt(ground, [one], { x: foot.x + 20, y: foot.y }, true)).toBe(one)
          expect(plantAt(ground, [one], { x: foot.x + 150, y: foot.y }, true)).toBeNull()
        }
    }
  })

  it('finds a ripe one between others that are not', () => {
    const ground = groundOf(366, 560)
    const ripe = plant({ id: 1, x: 0.5, y: 0.4, seed: 'tulip', left: 1 })
    const green = plant({ id: 2, x: 0.56, y: 0.6, stage: 2, left: 0 })
    const foot = pointOf(ground, ripe)
    const bloom = { x: foot.x, y: foot.y - 60 * (ground.size / 100) }
    expect(plantAt(ground, [ripe, green], bloom, true)?.id).toBe(1)
  })

  it('can hit every plant of a full bed, also those behind others', () => {
    for (const [i, [w, h]] of SCREENS.entries()) {
      const rng = seededRng(11 + i)
      const ground = groundOf(w, h)
      let full = garden([])
      for (let i = 0; i < MOST_PLANTS; i++) full = sown(full, SEEDS[i % 10], rng(), rng(), rng)!
      const plants = full.plants.map((one) => ({ ...one, stage: RIPE, left: 1 }) as Plant)
      for (const one of plants) {
        const foot = pointOf(ground, one)
        const unit = (ground.size / 100) * scaleAt(one.y)
        expect(plantAt(ground, plants, { x: foot.x, y: foot.y - 6 * unit }, true)?.id).toBe(one.id)
      }
    }
  })

  it('digs out what stands there, also where the flower of another one hangs just in front of it', () => {
    for (const [w, h] of SCREENS) {
      const ground = groundOf(w, h)
      const carrot = plant({ id: 1, seed: 'carrot', x: 0.5, y: 0.3, left: 1 })
      const foot = pointOf(ground, carrot)
      // Sunflowers in front of it, one of them with its flower over the foot of the carrot.
      const others = [0.45, 0.6, 0.75, 0.9, 1].map((y, i) => plant({ id: i + 2, seed: 'sunflower', y, left: 1 }))
      for (const other of others)
        expect(plantAt(ground, [carrot, other], { x: foot.x, y: foot.y - 2 }, false)?.id).toBe(1)
    }
  })

  it('wets what stands where the water falls, and nothing far away', () => {
    const ground = groundOf(780, 660)
    const here = plant({ id: 1, x: 0.3 })
    const there = plant({ id: 2, x: 0.8 })
    const at = pointOf(ground, here)
    expect(wetAt(ground, [here, there], at).map(({ id }) => id)).toEqual([1])
    expect(under(ground, [here, there], at.x, 60).map(({ id }) => id)).toEqual([1])
    expect(wetAt(ground, [here, there], { x: 10, y: 10 })).toEqual([])
  })

  it('wets everything a quick can came past on the way, each once', () => {
    const ground = groundOf(1000, 690)
    const row = [0.1, 0.3, 0.5, 0.7, 0.9].map((x, i) => plant({ id: i + 1, x }))
    const [from, at] = [pointOf(ground, { x: 0, y: 0.5 }), pointOf(ground, { x: 0.75, y: 0.5 })]
    const wet = wetFrom(ground, row, from, at).map(({ id }) => id)
    expect([...wet].sort()).toEqual([1, 2, 3, 4])
    expect(wetFrom(ground, row, at, at)).toEqual(wetAt(ground, row, at))
  })
})

describe('who visits', () => {
  const count = (guests: readonly Guest[], animal: Animal) => guests.filter((one) => one.animal === animal).length
  const flowers = [0.1, 0.3, 0.5, 0.7, 0.9].map((x, i) => plant({ id: i + 1, x }))
  const carrot = plant({ id: 20, seed: 'carrot', left: 1, x: 0.4, y: 0.9 })

  it('is nobody in an empty garden', () => {
    expect(Object.values(expected(garden([]))).every((n) => n === 0)).toBe(true)
    expect(strolled([], garden([]), { next: 1, busy: [] }, seededRng(1))).toEqual([])
  })

  it('comes for what has grown: by day for flowers and carrots, and the hedgehog at night', () => {
    expect(expected(garden([...flowers, carrot]))).toEqual({
      butterfly: 3,
      bee: 1,
      ladybird: 1,
      snail: 1,
      rabbit: 1,
      bird: 1,
      hedgehog: 0,
    })
    expect(expected(garden(flowers, true))).toMatchObject({ butterfly: 0, bee: 0, rabbit: 0, bird: 0, hedgehog: 1 })
    expect(expected(garden([plant({ stage: 0, left: 0 })])).butterfly).toBe(0)
  })

  it('comes one after the other, sits only where there is something, and leaves again at night', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const rng = seededRng(seed)
      const day = garden([...flowers, carrot])
      let guests: readonly Guest[] = []
      let next = 0
      for (let i = 0; i < 40; i++) {
        const before = guests.length
        guests = strolled(guests, day, { next: ++next, busy: [] }, rng)
        expect(guests.length).toBeLessThanOrEqual(before + 1)
        for (const { at } of guests) {
          if ('on' in at) expect(day.plants.some(({ id }) => id === at.on)).toBe(true)
          else if ('x' in at) expect(at.x > 0 && at.x < 1 && at.y > 0 && at.y < 1).toBe(true)
          else expect(at.fence > 0 && at.fence < 1).toBe(true)
        }
      }
      for (const animal of ANIMALS) expect(count(guests, animal)).toBe(expected(day)[animal])
      expect(new Set(guests.map(({ id }) => id)).size).toBe(guests.length)
      for (let i = 0; i < 40; i++) guests = strolled(guests, { ...day, night: true }, { next: ++next, busy: [] }, rng)
      expect(guests.map(({ animal }) => animal).sort()).toEqual(['hedgehog', 'snail'])
    }
  })

  it('does not go away in the middle of something, and sits still where less movement is asked for', () => {
    const rabbit: Guest = { id: 5, animal: 'rabbit', at: { x: 0.5, y: 0.9 }, across: 0.5, look: 0, left: false }
    const none = garden([plant({ stage: 0, left: 0 })])
    expect(strolled([rabbit], none, { next: 9, busy: [5] }, seededRng(1))).toEqual([rabbit])
    expect(strolled([rabbit], none, { next: 9, busy: [] }, seededRng(1))[0].leaving).toBe(true)
    let guests: readonly Guest[] = []
    for (let i = 0; i < 12; i++)
      guests = strolled(guests, garden(flowers), { next: 10 + i, busy: [], still: true }, seededRng(i))
    expect(strolled(guests, garden(flowers), { next: 50, busy: [], still: true }, seededRng(3))).toEqual(guests)
  })

  it('flies on when its flower is picked, and away when there is none left', () => {
    const fly: Guest = { id: 1, animal: 'butterfly', at: { on: 1 }, across: 0.1, look: 0, left: true }
    const two = garden([flowers[0], flowers[1]])
    expect(settled([fly], two, seededRng(1))).toEqual([fly])
    // It looks where it flies, although the flower it comes from is not there any more.
    expect(settled([fly], garden([flowers[1]]), seededRng(1))[0]).toMatchObject({ at: { on: 2 }, left: false })
    const far = { ...fly, across: 0.9, left: false }
    expect(settled([far], garden([flowers[1]]), seededRng(1))[0]).toMatchObject({ at: { on: 2 }, left: true })
    expect(settled([fly], garden([]), seededRng(1))[0]).toMatchObject({ leaving: true })
  })

  it('has a size for everybody', () => {
    for (const animal of ANIMALS) expect(CRITTERS[animal].w).toBeGreaterThan(20)
  })
})
