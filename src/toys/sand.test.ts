import { describe, expect, it } from 'vitest'
import { seededRng } from '../lib/random'
import {
  countOf,
  EMPTY,
  gridFor,
  newBox,
  pour,
  put,
  readInto,
  SAND,
  SEED,
  SNOW,
  STEAM,
  step,
  turnOver,
  WALL,
  WATER,
  written,
} from './sand'
import { grow, newFriend, SPROUT, walk, type Plant } from './sandlife'
import { paintBox, paletteSize } from './sandpaint'
import { keptOf, newWorld, resized, SCENE_IDS, tipped, worldOf } from './sandscenes'

const dark = () => false
const sizes = [
  [104, 150],
  [190, 84],
  [160, 150],
  [86, 120],
] as const

describe('the sand', () => {
  it('falls to the ground and piles up, and none of it is lost', () => {
    const rng = seededRng(1)
    const box = newBox(60, 60)
    let much = 0
    for (let n = 0; n < 60; n++) {
      much += pour(box, 'sand', 'red', 30, 8, rng)
      step(box, rng)
    }
    for (let n = 0; n < 200; n++) step(box, rng)
    expect(much).toBeGreaterThan(200)
    expect(countOf(box, SAND)).toBe(much)
    // A hill: higher in the middle than at its sides, and nothing in the air.
    const high = (x: number) =>
      Array.from({ length: 60 }, (_, y) => box.kind[y * 60 + x]).filter((k) => k === SAND).length
    expect(high(30)).toBeGreaterThan(high(18) + 3)
    for (let i = 0; i < 59 * 60; i++) if (box.kind[i] === SAND) expect(box.kind[i + 60]).toBe(SAND)
  })

  it('sinks in water, and the water rises by as much', () => {
    const rng = seededRng(2)
    const box = newBox(40, 40)
    for (let i = 30 * 40; i < 40 * 40; i++) put(box, i, WATER, 1)
    for (let n = 0; n < 40; n++) {
      pour(box, 'sand', 'yellow', 20, 5, rng)
      step(box, rng)
    }
    for (let n = 0; n < 400; n++) step(box, rng)
    expect(countOf(box, WATER)).toBe(400)
    expect(box.happened.has('sinks')).toBe(true)
    // Nothing of the sand lies on the water.
    for (let i = 0; i < 39 * 40; i++) if (box.kind[i] === SAND) expect(box.kind[i + 40]).not.toBe(WATER)
  })

  it('has water that lies flat, and is quiet then', () => {
    const rng = seededRng(3)
    const box = newBox(80, 50)
    for (let n = 0; n < 90; n++) {
      pour(box, 'water', 'red', 12, 6, rng)
      step(box, rng)
    }
    for (let n = 0; n < 500; n++) step(box, rng)
    const tops = Array.from({ length: 80 }, (_, x) =>
      Array.from({ length: 50 }, (_, y) => box.kind[y * 80 + x]).indexOf(WATER),
    )
    expect(Math.max(...tops) - Math.min(...tops.filter((y) => y >= 0))).toBeLessThanOrEqual(1)
    const before = box.kind.slice()
    for (let n = 0; n < 20; n++) step(box, rng)
    expect(box.kind).toEqual(before)
  })

  it('goes round: snow melts in the sun, rises as a cloud, and comes down as rain', () => {
    const rng = seededRng(4)
    const box = newBox(50, 50)
    for (let n = 0; n < 50; n++) {
      pour(box, 'snow', 'red', 25, 10, rng)
      step(box, rng)
    }
    for (let n = 0; n < 400; n++) step(box, rng)
    const all = countOf(box, SNOW)
    expect(all).toBeGreaterThan(40)
    for (let n = 0; n < 400; n++) {
      pour(box, 'sun', 'red', 25, 46, rng)
      step(box, rng)
    }
    expect(countOf(box, STEAM)).toBeGreaterThan(5)
    expect(countOf(box, SNOW) + countOf(box, WATER) + countOf(box, STEAM)).toBe(all)
    for (let n = 0; n < 900; n++) step(box, rng)
    expect(countOf(box, STEAM)).toBe(0)
    expect([...box.happened].sort()).toEqual(['melts', 'rains', 'rises'])
  })

  it('has as many squares as a small tablet can do, and never too few', () => {
    for (const [w, h] of [
      [300, 380],
      [374, 560],
      [750, 800],
      [1260, 620],
      [500, 220],
    ]) {
      const grid = gridFor(w, h)
      expect(grid.w * grid.h).toBeLessThan(27_000)
      expect(grid.w).toBeGreaterThanOrEqual(40)
      expect(grid.h).toBeGreaterThanOrEqual(40)
      expect(w / grid.w / (h / grid.h)).toBeCloseTo(1, 1)
    }
  })
})

describe('the boxes', () => {
  it('keep in what they are made to keep in', () => {
    for (const scene of ['heart', 'glass', 'bottle'] as const) {
      for (const [w, h] of sizes) {
        const { box } = newWorld(scene, w, h)
        const rng = seededRng(5)
        const middle = Math.round(w / 2)
        const all = () => countOf(box, SAND) + countOf(box, WATER)
        // As much as it takes to fill it to the brim of the heart.
        for (let n = 0; n < 120; n++) {
          pour(box, n % 2 ? 'sand' : 'water', 'red', middle, Math.round(h * (scene === 'glass' ? 0.75 : 0.5)), rng)
          step(box, rng)
        }
        for (let n = 0; n < 300; n++) step(box, rng)
        const inside = all()
        expect(inside).toBeGreaterThan(100)
        // Along the floor outside, left and right of the glass, there is nothing.
        for (let y = h - 6; y < h; y++) {
          const row = [...box.kind.slice(y * w, (y + 1) * w)]
          const [first, last] = [row.indexOf(WALL), row.lastIndexOf(WALL)]
          if (first < 0)
            expect(
              row.every((k) => k === EMPTY),
              `${scene} ${w}x${h} row ${y}`,
            ).toBe(true)
          else expect([...row.slice(0, first), ...row.slice(last + 1)].every((k) => k === EMPTY)).toBe(true)
        }
      }
    }
  })

  it('have an hourglass that runs through to the last grain, and again when it is turned over', () => {
    for (const [w, h] of sizes) {
      const world = newWorld('glass', w, h)
      const rng = seededRng(6)
      const all = countOf(world.box, SAND)
      expect(all).toBeGreaterThan(300)
      const above = () => world.box.kind.slice(0, Math.floor(h / 2 - 4) * w).filter((k) => k === SAND).length
      for (let turn = 0; turn < 2; turn++) {
        let steps = 0
        while (above() > 0 && steps < 6000) {
          step(world.box, rng)
          steps++
        }
        expect(above(), `${w}x${h}`).toBe(0)
        expect(steps).toBeGreaterThan(300)
        tipped(world)
        expect(countOf(world.box, SAND)).toBe(all)
        expect(above()).toBeGreaterThan(all * 0.6)
      }
    }
  })

  it('have a waterfall that runs on and never fills the box', () => {
    for (const [w, h] of sizes) {
      const { box } = newWorld('falls', w, h)
      const rng = seededRng(7)
      for (let n = 0; n < 7000; n++) step(box, rng)
      const then = countOf(box, WATER)
      for (let n = 0; n < 2500; n++) step(box, rng)
      const now = countOf(box, WATER)
      expect(then).toBeGreaterThan(60)
      expect(Math.abs(now - then), `${w}x${h} ${then} ${now}`).toBeLessThan(then * 0.25 + 40)
      expect(now).toBeLessThan(w * h * 0.3)
    }
  })

  it('come back as they were kept, and nothing that is damaged does', () => {
    for (const scene of SCENE_IDS) {
      const world = newWorld(scene, 104, 150)
      const back = worldOf(JSON.parse(JSON.stringify(keptOf(world))))!
      expect(back.box.kind).toEqual(world.box.kind)
      expect(back.box.tint).toEqual(world.box.tint)
      expect(back.plants).toEqual(world.plants)
      expect(back.friends.length).toBe(world.friends.length)
      expect(JSON.stringify(keptOf(world)).length).toBeLessThan(60_000)
      const good = keptOf(world)
      for (const odd of [
        null,
        { ...good, scene: 'toString' },
        { ...good, w: 20 },
        { ...good, w: 105 },
        { ...good, grains: 5 },
        { ...good, grains: good.grains.slice(2) },
        { ...good, grains: `${good.grains}xx` },
      ]) {
        expect(worldOf(odd)).toBeNull()
      }
      const some = worldOf({ ...good, plants: [{ x: 1 }, null], friends: [{ kind: 'dragon', x: 1, y: 1 }] })!
      expect(some.plants).toEqual([])
      expect(some.friends).toEqual([])
    }
  })

  it('goes along when the screen is turned round', () => {
    for (const scene of SCENE_IDS) {
      const world = newWorld(scene, 104, 150)
      const wide = resized(world, 200, 90)
      expect([wide.box.w, wide.box.h]).toEqual([200, 90])
      const [a, b] = [countOf(world.box, SAND) / (104 * 150), countOf(wide.box, SAND) / (200 * 90)]
      if (scene === 'beach' || scene === 'bottle') expect(b).toBeGreaterThan(a * 0.2)
      expect(wide.plants.length).toBe(world.plants.length)
      tipped(wide)
      expect(resized(wide, 104, 150).over).toBe(true)
    }
  })

  it('reads back what it has written, also when it is full of colours', () => {
    const rng = seededRng(8)
    const box = newBox(160, 150)
    for (let i = 0; i < box.kind.length; i++) put(box, i, Math.floor(rng() * 8), Math.floor(rng() * paletteSize))
    const text = written(box)
    const back = newBox(160, 150)
    expect(readInto(back, text)).toBe(true)
    expect(back.kind).toEqual(box.kind)
    expect(back.tint).toEqual(box.tint)
    // The fullest box there can be still has room among the toys that are kept.
    expect(JSON.stringify(text).length).toBeLessThan(200_000)
    expect(paletteSize).toBeLessThan(256)
  })
})

describe('what lives in it', () => {
  const meadow = () => {
    const box = newBox(60, 60)
    for (let i = 50 * 60; i < 3600; i++) put(box, i, SAND, 1)
    return box
  }

  it('grows out of a seed, waits for a drink, and blooms when it has had one', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const rng = seededRng(seed)
      const box = meadow()
      const plants: Plant[] = []
      put(box, 20 * 60 + 30, SEED, 1)
      const run = (steps: number, wet: boolean) => {
        let bloomed = 0
        for (let n = 0; n < steps; n++) {
          if (wet && n % 4 === 0) pour(box, 'water', 'red', 30, 20, rng)
          step(box, rng)
          bloomed += grow(box, plants, dark, rng).length
        }
        return bloomed
      }
      expect(run(900, false)).toBe(0)
      expect(plants).toHaveLength(1)
      expect(plants[0].grown).toBe(SPROUT)
      expect(run(900, true)).toBe(1)
      expect(plants[0].open).toBe(3)
      expect(plants[0].grown).toBe(plants[0].tall)
    }
  })

  it('comes out on top of the sand that is poured on it', () => {
    const rng = seededRng(3)
    const box = meadow()
    const plants: Plant[] = [{ kind: 'daisy', x: 30, y: 49, hue: 0, tall: 12, grown: 12, wet: 0, open: 3 }]
    const duck = newFriend('duck', 20, 49)
    for (let n = 0; n < 300; n++) {
      pour(box, 'sand', 'blue', 24, 10, rng)
      step(box, rng)
      grow(box, plants, dark, rng)
      walk(box, duck, rng)
    }
    for (let n = 0; n < 300; n++) {
      step(box, rng)
      grow(box, plants, dark, rng)
      walk(box, duck, rng)
    }
    for (const { x, y } of [plants[0], { x: Math.round(duck.x), y: duck.y }]) {
      expect(y).toBeLessThan(49)
      expect(box.kind[(y - 2) * 60 + x]).toBe(EMPTY)
      expect(box.kind[(y + 3) * 60 + x]).toBe(SAND)
    }
  })

  it('walks and swims, and never leaves the box', () => {
    for (const scene of SCENE_IDS) {
      for (const [w, h] of sizes.slice(0, 2)) {
        for (const kind of ['duck', 'crab', 'frog', 'turtle'] as const) {
          const world = newWorld(scene, w, h)
          const rng = seededRng(9)
          const one = newFriend(kind, w * 0.6, 4)
          let far = 0
          for (let n = 0; n < 700; n++) {
            if (n === 350) {
              world.friends = [one]
              tipped(world)
            }
            step(world.box, rng)
            const was = one.x
            walk(world.box, one, rng)
            far += Math.abs(one.x - was)
            expect(one.x >= 0 && one.x <= w && one.y >= 0 && one.y < h, `${scene} ${kind}`).toBe(true)
          }
          expect(far, `${scene} ${kind} ${w}x${h}`).toBeGreaterThan(8)
        }
      }
    }
  })

  it('is painted in colours that there are', () => {
    for (const scene of SCENE_IDS) {
      const { box } = newWorld(scene, 104, 150)
      const to = new Uint8ClampedArray(104 * 150 * 4)
      paintBox(box, to, false)
      for (let i = 0; i < box.kind.length; i++) expect(to[i * 4 + 3] > 0).toBe(box.kind[i] !== EMPTY)
    }
  })

  it('turns over twice and is as it was', () => {
    const { box } = newWorld('beach', 104, 150)
    const before = box.kind.slice()
    turnOver(box)
    expect(box.kind).not.toEqual(before)
    turnOver(box)
    expect(box.kind).toEqual(before)
  })
})
