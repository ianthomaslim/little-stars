import { describe, expect, it } from 'vitest'
import {
  albumOf,
  inSight,
  LAND,
  nextWish,
  onTheWay,
  PLACE_IDS,
  PLACES,
  toSpot,
  toVec,
  tripUrl,
  turn,
  wayBetween,
  type Spot,
} from './globe'
import { GLOBE_TALK, globeLines, offTo } from './globewords'

const near = (a: readonly number[], b: readonly number[], by = 0.01) =>
  a.forEach((x, i) => expect(Math.abs(x - b[i])).toBeLessThan(by))

describe('the globe', () => {
  it('turns what she looks at to the middle, and puts north above it', () => {
    for (const middle of [
      [0, 0],
      [117, -2],
      [-102, 24],
      [25, -62],
      [179, 50],
    ] as Spot[]) {
      near(turn(middle)(toVec(middle)), [0, 0, 1])
      const north = turn(middle)(toVec([middle[0], middle[1] + 5]))
      near([north[0]], [0])
      expect(north[1]).toBeGreaterThan(0)
      const east = turn(middle)(toVec([middle[0] + 5, middle[1]]))
      expect(east[0]).toBeGreaterThan(0)
    }
  })
  it('finds a spot again from its place on the ball', () => {
    for (const id of PLACE_IDS) near(toSpot(toVec(PLACES[id].at)), PLACES[id].at, 0.001)
  })
  it('flies the shortest way, from the one place to the other', () => {
    for (const from of PLACE_IDS)
      for (const to of PLACE_IDS) {
        if (from === to) continue
        const [a, b] = [PLACES[from].at, PLACES[to].at]
        near(toVec(onTheWay(a, b, 0)), toVec(a))
        near(toVec(onTheWay(a, b, 1)), toVec(b))
        const half = onTheWay(a, b, 0.5)
        expect(Math.abs(wayBetween(a, half) - wayBetween(half, b))).toBeLessThan(0.5)
        expect(Math.abs(wayBetween(a, half) * 2 - wayBetween(a, b))).toBeLessThan(0.5)
        expect(wayBetween(a, b)).toBeLessThanOrEqual(180)
      }
  })
  it('has all the land as closed shapes on the ball, and some of it is ice', () => {
    expect(LAND.length).toBeGreaterThan(50)
    expect(LAND.some(({ ice }) => ice)).toBe(true)
    for (const { coast } of LAND) {
      expect(coast.length).toBeGreaterThan(2)
      for (const at of coast) expect(Math.abs(Math.hypot(...at) - 1)).toBeLessThan(0.001)
    }
  })
})

describe('what can be seen of the land', () => {
  const SEA: Spot[] = [
    [-150, 0],
    [80, -25],
    [-35, 35],
    [-110, -40],
    [170, 35],
    [-20, -30],
    [60, 0],
    [0, 80],
  ]
  const DRY: Spot[] = [
    [68, 48],
    [22, 0],
    [-55, -10],
    [-98, 39],
    [133, -25],
    [100, 62],
    [15, 20],
    [30, -85],
    [114, 0],
  ]
  const inside = (shape: readonly (readonly [number, number])[], [x, y]: readonly number[]) => {
    let on = false
    shape.forEach(([x1, y1], i) => {
      const [x2, y2] = shape[(i + 1) % shape.length]
      if (y1 > y !== y2 > y && x < x1 + ((y - y1) / (y2 - y1)) * (x2 - x1)) on = !on
    })
    return on
  }
  it('is land where there is land, and sea where there is sea, however the globe is turned', () => {
    for (let lon = -180; lon < 180; lon += 24)
      for (const lat of [-70, -40, -15, 0, 20, 45, 70]) {
        const look = turn([lon, lat])
        const shapes = LAND.flatMap(({ coast }) => inSight(coast.map(look)))
        for (const shape of shapes) for (const [x, y] of shape) expect(Math.hypot(x, y)).toBeLessThan(1.001)
        for (const [spots, dry] of [
          [SEA, false],
          [DRY, true],
        ] as const)
          for (const spot of spots) {
            const at = look(toVec(spot))
            if (at[2] < 0.1) continue
            expect(
              shapes.some((shape) => inside(shape, at)),
              `${spot} seen from ${lon} ${lat}`,
            ).toBe(dry)
          }
      }
  })
})

describe('the places', () => {
  it('all have pictures, a flag that is not on another flag, and everything to hear', () => {
    for (const id of PLACE_IDS) {
      const place = PLACES[id]
      expect(tripUrl(place.animal)).toBeTruthy()
      expect(tripUrl(place.food)).toBeTruthy()
      for (const line of Object.values(GLOBE_TALK[id])) expect(line).toMatch(/[.!?]$/)
      expect(offTo(id)).toContain(place.name)
    }
    expect(new Set(globeLines()).size).toBe(globeLines().length)
  })
  it('have flags that do not cover each other when they are in front', () => {
    for (const a of PLACE_IDS)
      for (const b of PLACE_IDS) {
        if (a >= b) continue
        const middle = onTheWay(PLACES[a].at, PLACES[b].at, 0.5)
        if (wayBetween(PLACES[a].at, PLACES[b].at) > 60) continue
        const [p, q] = [a, b].map((id) => {
          const [x, y] = turn(middle)(toVec(PLACES[id].at))
          return [x * 100 + PLACES[id].flag[0], -y * 100 + PLACES[id].flag[1]]
        })
        expect(Math.hypot(p[0] - q[0], p[1] - q[1]), `${a} and ${b}`).toBeGreaterThan(18)
      }
  })
})

describe('the album', () => {
  it('opens with what was kept, and with nothing when that makes no sense', () => {
    expect(albumOf({ photos: ['japan', 'egypt'] })).toEqual({ photos: ['japan', 'egypt'] })
    expect(albumOf({ photos: ['japan', 'japan', 'atlantis', 7] })).toEqual({ photos: ['japan'] })
    for (const odd of [null, 3, {}, { photos: 'japan' }]) expect(albumOf(odd)).toEqual({ photos: [] })
  })
  it('wishes for somewhere new first, and never for where she is', () => {
    for (let i = 0; i < 50; i++) {
      const next = nextWish(Math.random, 'japan', ['egypt', 'kenya'], 'france')
      expect(['japan', 'egypt', 'kenya', 'france']).not.toContain(next)
      expect(nextWish(Math.random, 'japan', PLACE_IDS, 'france')).not.toBe('japan')
    }
  })
})
