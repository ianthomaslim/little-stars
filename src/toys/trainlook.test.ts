import { expect, it } from 'vitest'
import { emptyLand, isPlace, isPoints, laid, railsAt, thingAt, withThing, type Land } from './train'
import { cleanKept, LAND_IDS, landOf } from './trainlands'
import { platformSide, signSpot } from './trainlook'

const SIZES = [
  { cols: 6, rows: 7 },
  { cols: 6, rows: 10 },
  { cols: 15, rows: 6 },
  { cols: 8, rows: 7 },
  { cols: 11, rows: 7 },
]
const lands = (): Land[] => SIZES.flatMap((size) => LAND_IDS.map((id) => landOf(cleanKept(null), id, size)))

it('keeps every arrow on the land, and beside its points', () => {
  let seen = 0
  for (const land of lands())
    land.rails.forEach((rails, cell) => {
      if (!isPoints(rails)) return
      seen++
      const { x, y } = signSpot(land, cell)
      expect(x).toBeGreaterThan(0)
      expect(y).toBeGreaterThan(0)
      expect(x).toBeLessThan(land.cols)
      expect(y).toBeLessThan(land.rows)
      const far = Math.hypot(x - (cell % land.cols) - 0.5, y - Math.floor(cell / land.cols) - 0.5)
      expect(far).toBeGreaterThan(0.5)
    })
  expect(seen).toBeGreaterThan(8)
})

it('has the platform of a station where the rails are, also in the railways that are ready', () => {
  let stations = 0
  for (const land of lands())
    for (const thing of land.things.filter(({ kind }) => isPlace(kind))) {
      stations++
      const side = platformSide(land, thing)
      expect(side).toBeDefined()
      const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][side!] // prettier-ignore
      expect(railsAt(land, { x: thing.x + dx, y: thing.y + dy })).toBeGreaterThan(0)
    }
  expect(stations).toBeGreaterThan(30)
})

it('moves the arrow out of the way of what stands in the corner', () => {
  let land = emptyLand({ cols: 6, rows: 6 })
  for (const [a, b] of [[1, 2], [2, 3]]) land = laid(land, { x: 0, y: a }, { x: 0, y: b }) // prettier-ignore
  land = laid(land, { x: 0, y: 2 }, { x: 1, y: 2 })
  const cell = 2 * land.cols
  const first = signSpot(land, cell)
  const corner = { x: 1, y: first.y < 2.5 ? 1 : 3 }
  const next = withThing(land, 'tree', corner)!.land
  expect(thingAt(next, corner)).toBeDefined()
  expect(signSpot(next, cell).y).not.toBe(first.y)
})
