import { describe, expect, it } from 'vitest'
import { randInt, seededRng, type Rng } from '../lib/random'
import {
  beside,
  cellOf,
  cleanLand,
  drawn,
  emptyLand,
  finished,
  fitted,
  groundAt,
  hasRails,
  HILL,
  inside,
  isPlace,
  laid,
  leadsTo,
  MEADOW,
  movedThing,
  opposite,
  painted,
  PLACES,
  quarterTurned,
  railsAt,
  rubbed,
  SIDES,
  sidesOf,
  sizeFor,
  spotAt,
  strokeFrom,
  switched,
  thingAt,
  unlaid,
  WATER,
  waysOf,
  wayOut,
  withThing,
  type Land,
  type Spot,
} from './train'
import { Drive, END, GAP, lengthOf, poseOn, type Step } from './traindrive'
import { cleanKept, isReady, LAND_IDS, landOf } from './trainlands'

const SEEDS = Array.from({ length: 24 }, (_, i) => i + 1)
const SCREENS = [
  { cols: 6, rows: 7 },
  { cols: 6, rows: 10 },
  { cols: 14, rows: 6 },
  { cols: 8, rows: 9 },
  { cols: 11, rows: 6 },
  { cols: 12, rows: 7 },
  { cols: 6, rows: 6 },
]

/** Draws a line with a finger through these places. */
function draw(land: Land, ...places: readonly (readonly [number, number])[]): Land {
  const spots = places.map(([x, y]) => ({ x, y }))
  let now = { land, stroke: strokeFrom(land, spots[0]) }
  spots.slice(1).forEach((to, i) => (now = drawn(now.land, now.stroke, spots[i], to)))
  return finished(now.land, now.stroke)
}
const cellsWithRails = (land: Land) => land.rails.flatMap((rails, cell) => (rails ? [cell] : []))
const at = (land: Land, x: number, y: number) => railsAt(land, { x, y })

/** Every piece leads only to pieces that lead back to it, and nothing stands where it must not. */
function expectSound(land: Land) {
  land.rails.forEach((rails, cell) => {
    for (const side of sidesOf(rails)) {
      const next = beside(spotAt(land, cell), side)
      expect(inside(land, next)).toBe(true)
      expect(leadsTo(railsAt(land, next), opposite(side))).toBe(true)
    }
  })
  for (const cell of land.turned) expect(waysOf(land.rails[cell])).toBe(3)
  const taken = land.things.map((thing) => cellOf(land, thing))
  expect(new Set(taken).size).toBe(taken.length)
  expect(new Set(land.things.map(({ id }) => id)).size).toBe(taken.length)
  for (const thing of land.things) {
    expect(inside(land, thing)).toBe(true)
    if (thing.kind === 'gate') continue
    expect(railsAt(land, thing)).toBe(0)
    expect(groundAt(land, thing)).toBe(MEADOW)
  }
}

/** A land full of everything, drawn at random. */
function scribbled(rng: Rng, size = { cols: randInt(rng, 6, 12), rows: randInt(rng, 6, 10) }): Land {
  let land = emptyLand(size)
  const place = (): [number, number] => [rng() * size.cols, rng() * size.rows]
  for (let i = 0; i < 6; i++)
    land =
      withThing(
        land,
        (['tree', 'cow', ...PLACES] as const)[randInt(rng, 0, 9)],
        spotAt(size, randInt(rng, 0, size.cols * size.rows - 1)),
      )?.land ?? land
  for (let i = 0; i < 5; i++)
    land = painted(land, spotAt(size, randInt(rng, 0, size.cols * size.rows - 1)), rng() < 0.5 ? WATER : HILL)
  for (let i = randInt(rng, 1, 5); i > 0; i--) land = draw(land, ...Array.from({ length: randInt(rng, 2, 7) }, place))
  land.rails.forEach((rails, cell) => {
    if (waysOf(rails) === 3 && rng() < 0.5) land = switched(land, cell)
  })
  return land
}

describe('drawing rails', () => {
  it('goes where the finger goes, without holes, however fast', () => {
    const land = draw(emptyLand({ cols: 8, rows: 6 }), [0.5, 0.5], [6.5, 0.5], [6.5, 4.5])
    expect(cellsWithRails(land)).toHaveLength(11)
    expect(sidesOf(at(land, 3, 0))).toEqual([1, 3])
    expect(sidesOf(at(land, 6, 0))).toEqual([2, 3])
    expect(waysOf(at(land, 0, 0))).toBe(1)
    expectSound(land)
  })

  it('closes a ring, also when the finger stops a little early', () => {
    const ring = [
      [1.5, 1.5],
      [4.5, 1.5],
      [4.5, 4.5],
      [1.5, 4.5],
    ] as const
    for (const last of [
      [1.5, 1.7],
      [1.5, 2.6],
    ] as const) {
      const land = draw(emptyLand({ cols: 7, rows: 7 }), ...ring, last)
      expect(cellsWithRails(land)).toHaveLength(12)
      for (const cell of cellsWithRails(land)) expect(waysOf(land.rails[cell])).toBe(2)
    }
  })

  it('makes a small ring where a small ring is drawn', () => {
    const round = Array.from({ length: 25 }, (_, i) => {
      const way = (i / 24) * 2 * Math.PI
      return [3 + 0.55 * Math.cos(way), 3 + 0.55 * Math.sin(way)] as const
    })
    const land = draw(emptyLand({ cols: 7, rows: 7 }), ...round)
    expect(cellsWithRails(land)).toHaveLength(4)
    for (const cell of cellsWithRails(land)) expect(waysOf(land.rails[cell])).toBe(2)
  })

  it('does not mind a finger that wobbles', () => {
    for (const seed of SEEDS) {
      const rng = seededRng(seed)
      // Right along the edge between two rows, which is the worst place.
      const places = Array.from({ length: 60 }, (_, i) => [0.5 + i * 0.12, 3 - 0.06 + (rng() - 0.5) * 0.24] as const)
      const land = draw(emptyLand({ cols: 9, rows: 7 }), ...places)
      const cells = cellsWithRails(land)
      expect(new Set(cells.map((cell) => spotAt(land, cell).y)).size).toBe(1)
      expect(cells).toHaveLength(8)
    }
    // A bump of a third of a cell is no detour, and a real one is.
    const bump = (high: number) =>
      draw(
        emptyLand({ cols: 7, rows: 7 }),
        [0.5, 3.5],
        [2.5, 3.2],
        [2.6, 3 - high],
        [3.5, 3 - high],
        [3.6, 3.5],
        [5.5, 3.5],
      )
    expect(cellsWithRails(bump(0.3))).toHaveLength(6)
    expect(cellsWithRails(bump(0.7))).toHaveLength(8)
  })

  it('takes the last pieces back when the finger goes back over them', () => {
    const empty = emptyLand({ cols: 8, rows: 6 })
    const land = draw(empty, [0.5, 2.5], [5.5, 2.5], [2.5, 2.5])
    expect(cellsWithRails(land)).toHaveLength(3)
    // What was there before stays.
    const more = draw(land, [0.5, 2.5], [2.5, 2.5], [0.5, 2.5])
    expect(more.rails).toEqual(land.rails)
  })

  it('joins what is there, and crosses it', () => {
    const first = draw(emptyLand({ cols: 8, rows: 7 }), [0.5, 3.5], [7.5, 3.5])
    const crossed = draw(first, [3.5, 0.5], [3.5, 6.5])
    expect(waysOf(at(crossed, 3, 3))).toBe(4)
    const joined = draw(first, [3.5, 0.5], [3.5, 3.5])
    expect(sidesOf(at(joined, 3, 3))).toEqual([0, 1, 3])
    // A bit too short or a bit too far is the same thing.
    for (const end of [2.5, 4.3]) expect(draw(first, [3.5, 0.5], [3.5, end]).rails).toEqual(joined.rails)
    // Two lines side by side stay two lines.
    const two = draw(first, [0.5, 2.5], [7.5, 2.5])
    for (let x = 1; x < 7; x++) expect(sidesOf(at(two, x, 2))).toEqual([1, 3])
  })

  it('stays on the land, and is sound whatever is scribbled', () => {
    for (const seed of SEEDS) {
      const rng = seededRng(seed)
      const land = scribbled(rng)
      expectSound(land)
      const over = draw(land, [rng() * 6, rng() * 6], [-3, 20], [30, -5], [rng() * 6, 3])
      expectSound(over)
      expect(cleanLand(JSON.parse(JSON.stringify(over)))?.rails).toEqual(over.rails)
      expect(cleanLand(JSON.parse(JSON.stringify(over)))?.things).toHaveLength(over.things.length)
    }
  })

  it('moves things out of the way, and loses none', () => {
    let land = emptyLand({ cols: 8, rows: 7 })
    for (const [i, kind] of (['tree', 'farm', 'cow'] as const).entries())
      land = withThing(land, kind, { x: 2 + i, y: 3 })!.land
    const after = draw(land, [0.5, 3.5], [7.5, 3.5])
    expect(after.things.map(({ kind }) => kind).sort()).toEqual(['cow', 'farm', 'tree'])
    expectSound(after)
  })
})

describe('the land', () => {
  it('has points where three ways meet: straight on, or the other way', () => {
    let land = draw(emptyLand({ cols: 7, rows: 7 }), [0.5, 3.5], [6.5, 3.5])
    land = draw(land, [3.5, 3.5], [3.5, 6.5])
    const cell = cellOf(land, { x: 3, y: 3 })
    expect([wayOut(land, cell, 3), wayOut(land, cell, 1)]).toEqual([1, 3])
    const before = wayOut(land, cell, 2)
    const other = switched(land, cell)
    expect([wayOut(other, cell, 3), wayOut(other, cell, 1)]).toEqual([2, 2])
    expect(new Set([before, wayOut(other, cell, 2)])).toEqual(new Set([1, 3]))
    expect(switched(other, cell).turned).toEqual([])
    // Without one of the three there are no points any more.
    expect(unlaid(other, { x: 3, y: 4 }).turned).toEqual([])
  })

  it('is rubbed out one thing after the other', () => {
    let land = painted(emptyLand({ cols: 7, rows: 7 }), { x: 3, y: 3 }, WATER)
    land = draw(land, [0.5, 3.5], [6.5, 3.5])
    land = withThing(land, 'gate', { x: 5, y: 3 })!.land
    expect(thingAt(land, { x: 5, y: 3 })?.kind).toBe('gate')
    land = rubbed(land, { x: 5, y: 3 })
    expect(land.things).toEqual([])
    expect(at(land, 5, 3)).toBeGreaterThan(0)
    land = rubbed(land, { x: 3, y: 3 })
    expect([at(land, 3, 3), groundAt(land, { x: 3, y: 3 })]).toEqual([0, WATER])
    expect(groundAt(rubbed(land, { x: 3, y: 3 }), { x: 3, y: 3 })).toBe(MEADOW)
    // A piece that leads nowhere is not left behind.
    const two = laid(emptyLand({ cols: 7, rows: 7 }), { x: 1, y: 1 }, { x: 2, y: 1 })
    expect(hasRails(unlaid(two, { x: 1, y: 1 }))).toBe(false)
  })

  it('puts a station beside the rails, each only once', () => {
    const land = draw(emptyLand({ cols: 8, rows: 7 }), [0.5, 3.5], [7.5, 3.5])
    const { land: one, thing } = withThing(land, 'zoo', { x: 4, y: 3 })!
    expect(Math.abs(thing.y - 3)).toBe(1)
    const again = withThing(one, 'zoo', { x: 1, y: 1.4 })!
    expect(again.land.things).toHaveLength(1)
    expect(again.thing).toMatchObject({ id: thing.id, x: 1, y: 2 })
    expect(movedThing(again.land, thing.id, { x: 6, y: 5 }).things).toHaveLength(1)
  })

  it('looks the same on another screen, turned if need be, and comes back as it was', () => {
    for (const seed of SEEDS) {
      const rng = seededRng(seed)
      const land = scribbled(rng)
      const round = quarterTurned(quarterTurned(land, true), false)
      expect(round.rails).toEqual(land.rails)
      expect(round.things).toEqual(land.things)
      for (const size of SCREENS) {
        const there = fitted(land, size)
        expectSound(there)
        expect(cellsWithRails(there)).toHaveLength(cellsWithRails(land).length)
        expect(there.things).toHaveLength(land.things.length)
        expect(there.turned).toHaveLength(land.turned.length)
        const ways = (one: Land) => one.rails.map(waysOf).filter(Boolean).sort()
        expect(ways(there)).toEqual(ways(land))
      }
    }
  })

  it('goes the same way through points when it is turned', () => {
    for (const seed of SEEDS) {
      const land = scribbled(seededRng(seed))
      const turned = quarterTurned(land, true)
      land.rails.forEach((rails, cell) => {
        const { x, y } = spotAt(land, cell)
        const there = cellOf(turned, { x: land.rows - 1 - y, y: x })
        for (const side of sidesOf(rails)) {
          const out = wayOut(land, cell, side)
          const same = wayOut(turned, there, ((side + 1) % 4) as 0)
          expect(same).toBe(out === undefined ? undefined : (out + 1) % 4)
        }
      })
    }
  })

  it('has cells for small fingers on every screen', () => {
    for (const [w, h] of [
      [300, 380],
      [372, 640],
      [770, 300],
      [740, 820],
      [890, 540],
      [1100, 690],
    ]) {
      const { cols, rows } = sizeFor(w, h)
      expect(Math.min(w / cols, h / (rows + 0.54))).toBeGreaterThanOrEqual(44)
      expect(Math.min(cols, rows)).toBeGreaterThanOrEqual(6)
    }
    expect(sizeFor(372, 640).cols).toBe(6)
  })
})

describe('what is kept', () => {
  it('survives whatever is found in the storage', () => {
    const odd: unknown[] = [null, 7, 'x', [], { lands: 3 }, { lands: { ring: 1, mine: { cols: 1e9, rows: 4 } } }]
    odd.push({ at: 'nowhere', wagons: [1, 'coach', 'rocket'], speed: 9, night: 'yes', tongue: 'xx' })
    odd.push({
      lands: {
        mine: {
          cols: 6,
          rows: 6,
          rails: [15, 'a', -1, 99],
          ground: {},
          turned: [0, 'b'],
          things: [
            null,
            { kind: 'zoo', x: 99, y: 1 },
            { kind: 'zoo', x: 3, y: 3 },
            { kind: 'zoo', x: 4, y: 3 },
            { kind: '__proto__', x: 1, y: 1 },
          ],
        },
      },
    })
    for (const found of odd) {
      const kept = cleanKept(found)
      for (const id of LAND_IDS) expectSound(landOf(kept, id, { cols: 7, rows: 6 }))
    }
    expect(cleanKept(odd[6])).toMatchObject({
      at: 'ring',
      wagons: ['coach'],
      speed: 'slow',
      night: false,
      tongue: 'en',
    })
    expect(cleanKept(odd[7]).lands.mine?.things).toEqual([{ id: 1, kind: 'zoo', x: 3, y: 3 }])
  })

  it('has three railways to begin with, on every screen', () => {
    for (const size of SCREENS)
      for (const id of LAND_IDS) {
        const land = landOf(cleanKept(null), id, size)
        expectSound(land)
        expect([land.cols, land.rows]).toEqual([size.cols, size.rows])
        expect(hasRails(land)).toBe(isReady(id))
        if (!isReady(id)) continue
        // No line ends in the meadow, and there is a station by the rails.
        for (const rails of land.rails) expect(waysOf(rails)).not.toBe(1)
        expect(new Drive(land, 2).phase).toBe('drive')
        const ways = land.rails.map(waysOf)
        expect(ways.filter((n) => n === 4)).toHaveLength(id === 'eight' ? 1 : 0)
        expect(ways.filter((n) => n === 3)).toHaveLength(id === 'river' ? 2 : 0)
        expect(land.rails.some((rails, cell) => rails && land.ground[cell] === WATER)).toBe(id === 'river')
        expect(land.rails.some((rails, cell) => rails && land.ground[cell] === HILL)).toBe(id === 'river')
        expect(land.things.filter(({ kind }) => isPlace(kind)).length).toBeGreaterThanOrEqual(2)
      }
  })

  it('has a railway back as it was when all of it has been rubbed out', () => {
    const size = { cols: 7, rows: 6 }
    const kept = cleanKept({ lands: { ring: emptyLand(size), mine: emptyLand(size) } })
    expect(hasRails(landOf(kept, 'ring', size))).toBe(true)
    expect(hasRails(landOf(kept, 'mine', size))).toBe(false)
  })
})

// ------------------------------------------------------------------ the train

const near = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y)

/** Lets it run, and looks at every moment whether all is as it must be. Says how far the engine came. */
function run(drive: Drive, land: Land, seconds: number, more?: () => void): number {
  let way = 0
  let last = drive.pose(0)
  for (let t = 0; t < seconds; t += 1 / 30) {
    const turned = drive.turning > 0
    drive.advance(1 / 30)
    more?.()
    const now = drive.pose(0)
    if (drive.phase === 'parked') continue
    const step = near(now, last)
    way += step
    // It runs smoothly, and hops only when it turns round.
    if (!turned && drive.turning === 0 && !more) expect(step).toBeLessThan(0.1)
    last = now
    if (drive.turning > 0) continue
    for (const cell of drive.cells()) expect(land.rails[cell]).toBeGreaterThan(0)
    for (let slot = 1; slot <= drive.out; slot++) {
      const [a, b] = [drive.pose(slot - 1), drive.pose(slot)]
      expect(near(a, b)).toBeLessThanOrEqual(GAP + 1e-6)
      expect(near(a, b)).toBeGreaterThan(0.4)
    }
  }
  return way
}

describe('the train', () => {
  it('goes smoothly from one cell into the next', () => {
    for (const from of [undefined, ...SIDES])
      for (const to of [undefined, ...SIDES]) {
        if (from === to) continue
        const step: Step = { x: 3, y: 2, from, to }
        const long = lengthOf(step)
        for (let far = 0; far < long - 0.01; far += 0.01) {
          const [a, b] = [poseOn(step, far), poseOn(step, far + 0.01)]
          expect(near(a, b)).toBeCloseTo(0.01, 4)
          expect(Math.cos(a.angle - Math.atan2(b.y - a.y, b.x - a.x))).toBeGreaterThan(0.99)
        }
        if (to === undefined) continue
        const edge = poseOn(step, long)
        expect(near(edge, { x: 3.5 + [0, 0.5, 0, -0.5][to], y: 2.5 + [-0.5, 0, 0.5, 0][to] })).toBeLessThan(1e-9)
      }
  })

  it('runs round a ring with all its wagons', () => {
    const land = landOf(cleanKept(null), 'ring', { cols: 8, rows: 8 })
    const drive = new Drive(land, 5)
    expect(drive.out).toBe(5)
    expect(run(drive, land, 60)).toBeGreaterThan(40)
    drive.speed = 'fast'
    expect(run(drive, land, 30)).toBeGreaterThan(45)
  })

  it('turns round at the end of a line, and the wagons come out as there is room', () => {
    const land = draw(emptyLand({ cols: 9, rows: 6 }), [0.5, 2.5], [8.5, 2.5])
    const drive = new Drive(land, 3)
    const turns: string[] = []
    const seen = { out: 0, left: 9, right: 0 }
    for (let t = 0; t < 60; t += 1 / 30) {
      drive.advance(1 / 30)
      for (const { is } of drive.events) if (is === 'end' || is === 'turn') turns.push(is)
      if (drive.turning === 0) {
        seen.left = Math.min(seen.left, drive.pose(0).x)
        seen.right = Math.max(seen.right, drive.pose(0).x)
      }
      seen.out = Math.max(seen.out, drive.out)
    }
    expect(seen.out).toBe(3)
    expect(turns.length).toBeGreaterThan(6)
    expect(seen.left).toBeCloseTo(1 - END + 0.2, 1)
    expect(seen.right).toBeCloseTo(8 + END - 0.2, 1)
  })

  it('never gets stuck, on whatever has been drawn', () => {
    for (const seed of SEEDS) {
      const land = scribbled(seededRng(seed))
      if (!hasRails(land)) continue
      for (const wagons of [0, 2, 5]) {
        const drive = new Drive(land, wagons)
        drive.speed = seed % 2 ? 'fast' : 'slow'
        expect(run(drive, land, 25), `${seed} with ${wagons}`).toBeGreaterThan(5)
      }
    }
  })

  it('goes on when rails are drawn and rubbed out under it', () => {
    for (const seed of SEEDS) {
      const rng = seededRng(seed)
      let land = scribbled(rng)
      const drive = new Drive(land, seed % 6)
      for (let i = 0; i < 40; i++) {
        const spot = spotAt(land, randInt(rng, 0, land.rails.length - 1))
        const here = spotAt(land, drive.cells()[0] ?? 0)
        land =
          rng() < 0.45
            ? rubbed(land, rng() < 0.5 && inside(land, here) ? here : spot)
            : rng() < 0.3
              ? painted(land, spot, rng() < 0.5 ? HILL : WATER)
              : draw(land, [here.x + 0.5, here.y + 0.5], [spot.x + 0.5, spot.y + 0.5])
        for (const [cell, rails] of land.rails.entries())
          if (waysOf(rails) === 3 && rng() < 0.2) land = switched(land, cell)
        drive.build(land)
        if (rng() < 0.2) drive.hang(randInt(rng, 0, 5))
        if (drive.order.length > 0 && rng() < 0.1) drive.unhook(randInt(rng, 0, drive.order.length - 1))
        expect(drive.phase === 'parked').toBe(!hasRails(land))
        run(drive, land, rng() * 3, () => {})
        expect([...drive.order].sort()).toEqual(drive.order.map((_, n) => n))
      }
      // And in the end it still runs.
      land = draw(land, [0.5, 0.5], [4.5, 0.5])
      drive.build(land)
      expect(run(drive, land, 30)).toBeGreaterThan(6)
    }
  })

  it('goes where the arrows show', () => {
    for (const seed of SEEDS) {
      const land = scribbled(seededRng(seed))
      if (!hasRails(land)) continue
      const drive = new Drive(land, seed % 4)
      drive.speed = 'fast'
      for (let t = 0; t < 12; t += 1 / 30) {
        const shown = drive.entries()
        drive.advance(1 / 30)
        for (const event of drive.events)
          if (event.is === 'step') {
            const cell = cellOf(land, event)
            if (waysOf(land.rails[cell]) === 3) expect(shown.get(cell)).toBe(event.from)
          }
      }
    }
  })

  it('stops with the first wagon at the platform when somebody gets on, and not when nobody does', () => {
    let land = draw(emptyLand({ cols: 10, rows: 6 }), [0.5, 1.5], [9.5, 1.5], [9.5, 4.5], [0.5, 4.5], [0.5, 1.5])
    land = withThing(land, 'zoo', { x: 5, y: 2 })!.land
    const zoo = land.things[0].id
    for (const speed of ['slow', 'fast'] as const) {
      const drive = new Drive(land, 2)
      drive.speed = speed
      let wanted = true
      let stops = 0
      let by = 0
      drive.ask(() => wanted)
      for (let t = 0; t < 110; t += 1 / 30) {
        drive.advance(1 / 30)
        for (const event of drive.events) {
          if (event.is === 'by') by++
          if (event.is !== 'stop') continue
          stops++
          expect(event.at).toEqual([zoo])
          expect(drive.pose(1).x).toBeCloseTo(5.5, 1)
          expect(drive.pose(1).y).toBeCloseTo(1.5, 1)
        }
        if (stops >= 2) wanted = false
      }
      expect(stops).toBe(2)
      expect(by).toBeGreaterThanOrEqual(2)
    }
  })

  it('stands still when she stops it, and goes on where it stood', () => {
    const land = landOf(cleanKept(null), 'eight', { cols: 11, rows: 6 })
    const drive = new Drive(land, 2)
    run(drive, land, 5)
    drive.going = false
    run(drive, land, 3)
    const there = drive.pose(0)
    expect(run(drive, land, 5)).toBe(0)
    drive.going = true
    run(drive, land, 0.5)
    expect(near(there, drive.pose(0))).toBeLessThan(0.5)
    expect(run(drive, land, 10)).toBeGreaterThan(5)
  })
})
