import { describe, expect, it } from 'vitest'
import { seededRng } from '../lib/random'
import {
  BUD,
  cleanGarden,
  dug,
  freeSpot,
  GIFTS,
  given,
  isRipe,
  isTaken,
  LOOKS,
  MOST_PICKED,
  MOST_PLANTS,
  needOf,
  newGarden,
  nextDeed,
  picked,
  RIPE,
  SEEDS,
  shoneOn,
  sown,
  undone,
  waitingForSun,
  watered,
  WAYS,
  type Deed,
  type Garden,
  type Plant,
  type Seed,
  type Step,
} from './garden'

const rng = seededRng(7)
const bare: Garden = { plants: [], vase: [], basket: [], night: false, next: 1, tongue: 'en' }

const sow = (garden: Garden, seed: Seed, x = 0.5, y = 0.5) => sown(garden, seed, x, y, rng)!
const last = (garden: Garden) => garden.plants[garden.plants.length - 1]
/** From the seed to the fruit. */
const grow = (garden: Garden, id: number): Garden => {
  let now = garden
  for (let next = watered(now, id); next; next = watered(now, id)) now = next
  return shoneOn(now, id) ?? now
}
const ripe = (seed: Seed, garden = bare, x = 0.5, y = 0.5) => {
  const planted = sow(garden, seed, x, y)
  return grow(planted, last(planted).id)
}
/** Everything there is of a garden, apart from the numbers it counts with. */
const all = ({ plants, vase, basket }: Garden) =>
  [
    ...plants.map((one) => JSON.stringify(one)),
    ...vase.map((one) => `v${one.seed}${one.look}${one.gift}`),
    ...basket.map((one) => `b${one.seed}${one.look}`),
  ].sort()

describe('growing', () => {
  it('takes every seed to its flower or fruit with three times water and the sun', () => {
    for (const seed of SEEDS) {
      let garden = sow(bare, seed)
      const { id } = last(garden)
      const seen = [last(garden).stage]
      for (let i = 0; i < 3; i++) {
        expect(needOf(last(garden))).toBe('water')
        expect(shoneOn(garden, id)).toBeNull()
        garden = watered(garden, id)!
        seen.push(last(garden).stage)
      }
      expect(seen).toEqual([0, 1, 2, 3])
      expect(needOf(last(garden))).toBe('sun')
      expect(watered(garden, id)).toBeNull()
      garden = shoneOn(garden, id)!
      expect(last(garden)).toMatchObject({ stage: RIPE, left: WAYS[seed].bears })
      expect(isRipe(last(garden))).toBe(true)
      expect(needOf(last(garden))).toBe('hand')
      // More water and more sun do no harm.
      expect(watered(garden, id)).toBeNull()
      expect(shoneOn(garden, id)).toBeNull()
    }
  })

  it('waits for the sun from left to right', () => {
    let garden = bare
    for (const x of [0.9, 0.1, 0.5]) garden = sow(garden, 'tulip', x)
    for (const { id } of garden.plants) for (let i = 0; i < 3; i++) garden = watered(garden, id)!
    expect(waitingForSun(garden).map(({ x }) => x)).toEqual([0.1, 0.5, 0.9])
    garden = shoneOn(garden, 2)!
    expect(waitingForSun(garden).map(({ x }) => x)).toEqual([0.5, 0.9])
  })

  it('gives the next one of a kind another colour', () => {
    let garden = bare
    for (let i = 0; i < LOOKS + 1; i++) garden = sow(garden, 'tulip', i / 5, 0.2)
    expect(garden.plants.map(({ look }) => look)).toEqual([0, 1, 2, 3, 0])
    // Also when one in between is gone.
    garden = sow(dug(garden, [1, 2]).garden, 'tulip', 0.1, 0.9)
    expect(last(garden).look).toBe(1)
  })

  it('makes a surprise of every magic seed, and each of them comes before one comes again', () => {
    let garden = bare
    for (let i = 0; i < GIFTS.length; i++) garden = sow(garden, 'magic', i / 5, 0.5)
    expect(garden.plants.map(({ gift }) => gift).sort()).toEqual([...GIFTS].sort())
    expect(last(sow(bare, 'rose')).gift).toBeUndefined()
  })
})

describe('room in the bed', () => {
  it('leaves a seed where she wants it, when there is room', () => {
    expect(freeSpot([], 0.3, 0.7)).toEqual({ x: 0.3, y: 0.7 })
    expect(freeSpot([], -2, 1.4)).toEqual({ x: 0, y: 1 })
  })

  it('moves it aside when something is growing there already', () => {
    const garden = sow(bare, 'rose', 0.5, 0.5)
    const spot = freeSpot(garden.plants, 0.5, 0.52)!
    expect(isTaken(garden.plants, { x: 0.5, y: 0.52 })).toBe(true)
    expect(isTaken(garden.plants, spot)).toBe(false)
    expect(Math.hypot(spot.x - 0.5, spot.y - 0.5)).toBeLessThan(0.3)
  })

  it('has room for a full bed wherever she taps, and then no more', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const roll = seededRng(seed)
      let garden = bare
      for (let i = 0; i < MOST_PLANTS; i++) {
        const next = sown(garden, SEEDS[i % SEEDS.length], roll(), roll(), roll)
        expect(next).not.toBeNull()
        garden = next!
      }
      expect(new Set(garden.plants.map(({ id }) => id)).size).toBe(MOST_PLANTS)
      expect(garden.plants.every(({ x, y }) => x >= 0 && x <= 1 && y >= 0 && y <= 1)).toBe(true)
      expect(sown(garden, 'tulip', 0.5, 0.5, roll)).toBeNull()
    }
  })

  it('also when she taps the same place again and again', () => {
    let garden = bare
    for (let i = 0; i < MOST_PLANTS; i++) garden = sown(garden, 'carrot', 0.5, 0.5, rng)!
    expect(garden.plants).toHaveLength(MOST_PLANTS)
  })
})

describe('picking', () => {
  it('puts flowers into the vase and the rest into the basket, one at a time', () => {
    for (const seed of SEEDS) {
      let garden = ripe(seed)
      const { id } = last(garden)
      const { bears, stays, into } = WAYS[seed]
      for (let i = 1; i <= bears; i++) {
        const done = picked(garden, id, rng)!
        expect(done.into).toBe(into)
        expect(done.got.seed).toBe(seed)
        garden = done.garden
        expect(garden[into]).toHaveLength(i)
      }
      expect(picked(garden, id, rng)).toBeNull()
      // A bush has its leaves again, and begins anew.
      if (stays) {
        expect(last(garden)).toMatchObject({ id, stage: 2, left: 0 })
        expect(isRipe(last(grow(garden, id)))).toBe(true)
      } else expect(garden.plants).toHaveLength(0)
    }
  })

  it('leaves what is not ripe yet where it is', () => {
    const garden = sow(bare, 'apple')
    expect(picked(garden, last(garden).id, rng)).toBeNull()
    expect(picked(garden, 99, rng)).toBeNull()
  })

  it('takes nothing off the plant when the vase or the basket is full', () => {
    const full = Array.from({ length: MOST_PICKED }, () => ({ seed: 'rose' as const, look: 0 }))
    const garden = { ...ripe('tulip'), vase: full }
    expect(picked(garden, last(garden).id, rng)).toBeNull()
    expect(isRipe(last(garden))).toBe(true)
    // The other one still has room.
    const carrots = { ...ripe('carrot'), vase: full }
    expect(picked(carrots, last(carrots).id, rng)?.garden.basket).toHaveLength(1)
  })

  it('has another surprise on the magic plant the next time', () => {
    let garden = ripe('magic')
    const { id, gift } = last(garden)
    for (let i = 0; i < 3; i++) garden = picked(garden, id, rng)!.garden
    expect(last(garden).gift).not.toBe(gift)
    expect(garden.vase.every((one) => one.gift === gift)).toBe(true)
  })
})

describe('taking a step back', () => {
  it('takes a seed out again, but never something that has grown', () => {
    const garden = sow(bare, 'rose')
    const step: Step = { did: 'sow', id: last(garden).id }
    expect(undone(garden, step)?.plants).toEqual([])
    expect(undone(watered(garden, last(garden).id)!, step)).toBeNull()
  })

  it('brings back what was dug out, as it was', () => {
    const garden = ripe('apple', ripe('rose', bare, 0.2), 0.8)
    const { garden: gone, plants } = dug(
      garden,
      garden.plants.map(({ id }) => id),
    )
    expect(gone.plants).toEqual([])
    expect(undone(gone, { did: 'dig', plants })).toEqual(garden)
  })

  it('finds another place for it when something grows there by now, and loses neither', () => {
    const garden = ripe('rose', bare, 0.5, 0.5)
    const { garden: gone, plants } = dug(garden, [last(garden).id])
    const after = undone(ripe('tulip', gone, 0.5, 0.5), { did: 'dig', plants })!
    expect(after.plants.map(({ seed }) => seed).sort()).toEqual(['rose', 'tulip'])
    expect(after.plants[0]).not.toMatchObject({ x: after.plants[1].x, y: after.plants[1].y })
  })

  it('brings back a whole bed, also when a new one has been planted in the meantime', () => {
    let full = bare
    for (let i = 0; i < MOST_PLANTS; i++) full = sown(full, SEEDS[i % 10], rng(), rng(), rng)!
    const { garden: gone, plants } = dug(
      full,
      full.plants.map(({ id }) => id),
    )
    let fresh = gone
    for (let i = 0; i < 10; i++) fresh = ripe('tulip', fresh, rng(), rng())
    const after = undone(fresh, { did: 'dig', plants })!
    expect(after.plants).toHaveLength(MOST_PLANTS + 10)
    expect(cleanGarden(JSON.parse(JSON.stringify(after)))).toEqual(after)
  })

  it('puts back every kind of flower and fruit, one after the other', () => {
    for (const seed of SEEDS) {
      const before = ripe(seed)
      let garden = before
      const steps: Step[] = []
      for (let i = 0; i < WAYS[seed].bears; i++) {
        const plant = garden.plants[0]
        const done = picked(garden, plant.id, rng)!
        steps.push({ did: 'pick', plant, into: done.into })
        garden = done.garden
      }
      for (const step of steps.reverse()) garden = undone(garden, step)!
      expect(garden).toEqual(before)
    }
  })

  it('gives back what was given away', () => {
    const done = picked(ripe('carrot'), 1, rng)!
    const { garden, picks } = given(done.garden, 'basket')
    expect(garden.basket).toEqual([])
    expect(undone(garden, { did: 'give', from: 'basket', picks })).toEqual(done.garden)
  })

  it('never loses anything, whatever she does and takes back', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const roll = seededRng(seed)
      let garden = newGarden()
      let steps: Step[] = []
      for (let i = 0; i < 160; i++) {
        const what = Math.floor(roll() * 9)
        const plant = garden.plants[Math.floor(roll() * garden.plants.length)] as Plant | undefined
        const before = all(garden).length
        if (what < 2) {
          const next = sown(garden, SEEDS[Math.floor(roll() * 10)], roll(), roll(), roll)
          if (next) steps.push({ did: 'sow', id: last(next).id })
          garden = next ?? garden
        } else if (what < 5 && plant) {
          garden = watered(garden, plant.id) ?? shoneOn(garden, plant.id) ?? garden
          expect(all(garden)).toHaveLength(before)
        } else if (what === 5 && plant) {
          const done = picked(garden, plant.id, roll)
          if (done) {
            steps.push({ did: 'pick', plant, into: done.into })
            garden = done.garden
            expect(all(garden).length).toBeGreaterThanOrEqual(before)
          }
        } else if (what === 6 && plant) {
          const done = dug(garden, [plant.id])
          steps.push({ did: 'dig', plants: done.plants })
          garden = done.garden
        } else if (what === 7 && roll() < 0.3) {
          const from = roll() < 0.5 ? 'vase' : 'basket'
          const done = given(garden, from)
          steps.push({ did: 'give', from, picks: done.picks })
          garden = done.garden
        } else if (what === 8 && steps.length > 0) {
          const step = steps[steps.length - 1]
          const next = undone(garden, step)
          if (next) {
            if (step.did === 'dig') expect(all(next)).toHaveLength(before + step.plants.length)
            if (step.did === 'give') expect(all(next)).toHaveLength(before + step.picks.length)
            // What was picked is on its plant again, and not in two places.
            if (step.did === 'pick') {
              expect(next[step.into]).toHaveLength(garden[step.into].length - 1)
              expect(next.plants.find(({ id }) => id === step.plant.id)?.left).toBeGreaterThan(0)
            }
            garden = next
          }
          steps = steps.slice(0, -1)
        }
        expect(new Set(garden.plants.map(({ id }) => id)).size).toBe(garden.plants.length)
      }
      // And all of it is there again the next time.
      expect(cleanGarden(JSON.parse(JSON.stringify(garden)))).toEqual(garden)
    }
  })
})

describe('what she could do next', () => {
  const nothing = new Set<Deed>()
  it('is what the garden waits for', () => {
    expect(nextDeed(bare, nothing)).toBe('sow')
    expect(nextDeed(sow(bare, 'rose'), nothing)).toBe('water')
    let bud = sow(bare, 'rose')
    for (let i = 0; i < 3; i++) bud = watered(bud, 1)!
    expect(nextDeed(bud, nothing)).toBe('shine')
    expect(nextDeed({ ...bud, night: true }, nothing)).toBe('sow')
    expect(nextDeed(ripe('rose'), nothing)).toBe('pick')
  })

  it('is not said again once she has found it out', () => {
    expect(nextDeed(sow(bare, 'rose'), new Set(['water', 'sow']))).toBeNull()
    expect(nextDeed(ripe('rose'), new Set(['water', 'shine', 'pick']))).toBe('sow')
    // An empty bed is the exception: there is nothing else to do.
    expect(nextDeed(bare, new Set(['sow']))).toBe('sow')
  })
})

describe('what was kept', () => {
  it('begins with something that waits for the sun, and something that waits for water', () => {
    const garden = newGarden()
    expect(cleanGarden(null)).toEqual(garden)
    expect(cleanGarden('garden')).toEqual(garden)
    expect(cleanGarden({ plants: 3 })).toEqual(garden)
    expect(garden.plants.map(needOf).sort()).toEqual(['sun', 'water'])
    expect(garden.next).toBeGreaterThan(Math.max(...garden.plants.map(({ id }) => id)))
  })

  it('stays empty when she has emptied it', () => {
    const garden = dug(newGarden(), [1, 2]).garden
    expect(cleanGarden(JSON.parse(JSON.stringify(garden)))).toEqual(garden)
  })

  it('comes back just as it was', () => {
    let garden = ripe('magic', ripe('rose', ripe('corn', bare, 0.1), 0.5), 0.9)
    garden = { ...picked(garden, 2, rng)!.garden, night: true }
    garden = picked(garden, 3, rng)!.garden
    expect(cleanGarden(JSON.parse(JSON.stringify(garden)))).toEqual(garden)
  })

  it('leaves out only what makes no sense', () => {
    const good = { id: 4, seed: 'rose', look: 2, x: 0.5, y: 0.5, stage: RIPE, left: 2 }
    const odd = [
      null,
      7,
      { ...good, id: 5, seed: 'weed' },
      { ...good, id: 6, seed: 'constructor' },
      { ...good, id: 7, x: 3 },
      { ...good, id: 8, y: null },
      { ...good, id: 9, stage: 1.5 },
      { ...good, id: 'ten' },
      good,
      // The same number twice.
      { ...good, x: 0.1 },
    ]
    const clean = cleanGarden({
      plants: odd,
      vase: [{ seed: 'tulip', look: 9 }, 'x'],
      basket: 4,
      night: 'yes',
      next: 1,
    })
    expect(clean).toEqual({
      plants: [good],
      vase: [{ seed: 'tulip', look: 0 }],
      basket: [],
      night: false,
      next: 5,
      tongue: 'en',
    })
  })

  it('mends what is odd about a plant rather than losing it', () => {
    const plant = { id: 1, seed: 'tomato', look: 'red', x: 0.5, y: 0.5, stage: RIPE, left: 40 }
    expect(cleanGarden({ plants: [plant] }).plants[0]).toMatchObject({ look: 0, left: 3 })
    expect(cleanGarden({ plants: [{ ...plant, stage: BUD }] }).plants[0].left).toBe(0)
    expect(cleanGarden({ plants: [{ ...plant, seed: 'magic' }] }).plants[0].gift).toBe(GIFTS[0])
    expect(cleanGarden({ plants: [{ ...plant, seed: 'rose', gift: 'star' }] }).plants[0].gift).toBeUndefined()
  })
})
