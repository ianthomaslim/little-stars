import { describe, expect, it } from 'vitest'
import { seededRng } from '../lib/random'
import type { Pt } from './geometry'
import { inkOf, isTap, joined, MARKS, marksOn, pathOf, tickedAt, type Rect } from './marks'

const THING: Rect = { x: 100, y: 100, w: 90, h: 80 }
const BOX: Rect = { x: 200, y: 122, w: 36, h: 36 }
const OTHER: Rect = { x: 300, y: 100, w: 90, h: 80 }

/** As a small hand draws it: with many points, none of them quite where it should be. */
function wobbly(path: Pt[], rng: () => number, much = 4): Pt[] {
  const points: Pt[] = []
  path.forEach((p, i) => {
    if (i === 0) return void points.push(p)
    const from = path[i - 1]
    const steps = Math.max(2, Math.round(Math.hypot(p.x - from.x, p.y - from.y) / 7))
    for (let k = 1; k <= steps; k++)
      points.push({ x: from.x + ((p.x - from.x) * k) / steps, y: from.y + ((p.y - from.y) * k) / steps })
  })
  return points.map(({ x, y }) => ({ x: x + (rng() - 0.5) * much, y: y + (rng() - 0.5) * much }))
}

describe('marks on a worksheet', () => {
  it('are read as what they are, also when they wobble, and never as another one', () => {
    const rng = seededRng(7)
    for (const mark of MARKS)
      for (let n = 0; n < 60; n++) {
        const strokes = pathOf(mark, THING, BOX).map((path) => wobbly(path, rng, 3 + (n % 5)))
        expect(marksOn(strokes, THING, BOX), `${mark} ${n}`).toEqual([mark])
        expect(marksOn(strokes, OTHER, undefined), `${mark} ${n} beside it`).toEqual([])
      }
  })

  it('a circle may have a gap, be drawn the other way round, or be much too big', () => {
    const [ring] = pathOf('circle', THING)
    expect(marksOn([ring.slice(0, 34)], THING)).toEqual(['circle'])
    expect(marksOn([ring.toReversed()], THING)).toEqual(['circle'])
    const big = ring.map(({ x, y }) => ({ x: 145 + (x - 145) * 1.5, y: 140 + (y - 140) * 1.5 }))
    expect(marksOn([big], THING)).toEqual(['circle'])
    expect(marksOn([ring.slice(0, 22)], THING)).toEqual([])
    const tiny = ring.map(({ x, y }) => ({ x: 145 + (x - 145) * 0.3, y: 140 + (y - 140) * 0.3 }))
    expect(marksOn([tiny], THING)).toEqual([])
  })

  it('a circle around two things is around both of them', () => {
    const [ring] = pathOf('circle', { x: 100, y: 100, w: 290, h: 80 })
    expect(marksOn([ring], THING)).toEqual(['circle'])
    expect(marksOn([ring], OTHER)).toEqual(['circle'])
  })

  it('a cross needs both of its lines, and a word can be crossed out as well', () => {
    const [one, two] = pathOf('cross', THING)
    expect(marksOn([one], THING)).toEqual([])
    expect(marksOn([one, two], THING)).toEqual(['cross'])
    expect(marksOn([one, one], THING)).toEqual([])
    const word: Rect = { x: 40, y: 40, w: 120, h: 34 }
    expect(marksOn(pathOf('cross', word), word)).toEqual(['cross'])
    expect(marksOn(pathOf('line', word), word)).toEqual(['line'])
  })

  it('a tick is a tick in its box, on the thing, and mirrored', () => {
    const [tick] = pathOf('tick', THING, BOX)
    expect(marksOn([tick], THING, BOX)).toEqual(['tick'])
    const on = tick.map(({ x, y }) => ({ x: x - 75, y }))
    expect(marksOn([on], THING)).toEqual(['tick'])
    const mirrored = tick.map(({ x, y }) => ({ x: 2 * 218 - x, y }))
    expect(marksOn([mirrored], THING, BOX)).toEqual(['tick'])
  })

  it('a tick between two boxes belongs to the nearer one', () => {
    const near: Rect = { x: 250, y: 100, w: 90, h: 80 }
    const [tick] = pathOf('tick', THING, BOX)
    expect(
      tickedAt(tick, [
        [THING, BOX],
        [near, { ...BOX, x: 350 }],
      ]),
    ).toBe(0)
    expect(
      tickedAt(
        tick.map(({ x, y }) => ({ x: x + 150, y })),
        [
          [THING, BOX],
          [near, { ...BOX, x: 350 }],
        ],
      ),
    ).toBe(1)
  })

  it('a line joins what it begins at with what it ends at, in both directions', () => {
    const left = [THING, { ...THING, y: 220 }]
    const right = [OTHER, { ...OTHER, y: 220 }]
    const line = [
      { x: 180, y: 140 },
      { x: 250, y: 200 },
      { x: 320, y: 250 },
    ]
    expect(joined(line, left, right)).toEqual([0, 1])
    expect(joined(line.toReversed(), left, right)).toEqual([0, 1])
    expect(joined(line.slice(0, 2), left, right)).toBe(null)
  })

  it('a tap is no drawing', () => {
    expect(isTap([{ x: 1, y: 1 }], 50)).toBe(true)
    expect(
      isTap(
        [
          { x: 1, y: 1 },
          { x: 6, y: 1 },
        ],
        50,
      ),
    ).toBe(true)
    expect(isTap(pathOf('line', THING)[0], 50)).toBe(false)
    expect(inkOf(pathOf('line', THING)[0])).toBeGreaterThan(80)
  })
})
