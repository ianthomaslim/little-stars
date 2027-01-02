import { describe, expect, it } from 'vitest'
import {
  cleanPot,
  forKeeping,
  GLAZE_IDS,
  HIGH,
  KINDS,
  kindOf,
  LOW,
  lump,
  MOST_POINTS,
  PLACES,
  pointsOf,
  press,
  pull,
  RINGS,
  simpler,
  THIN,
  TOOLS,
  WIDE,
  widthAt,
  type Kind,
  type Mark,
  type Pot,
} from './pots'
import { roomFor, shelfRoom } from './potroom'
import { POT_LINES } from './potwords'

/** As if a finger stayed there for a while. */
const held = (pot: Pot, v: number, width: number, times = 40): Pot => {
  let out = pot
  for (let i = 0; i < times; i++) out = press(out, v, width, 0.2)
  return out
}

/** What a child can do to the clay, and what it is then. */
const MADE: Record<Kind, Pot> = {
  vase: held(held(pull(lump(), 0.8), 0.72, 0.13), 0.25, 0.34),
  bowl: held(pull(lump(), 0.46), 1, 0.46, 60),
  plate: held(held(pull(lump(), 0.22), 1, 0.5, 60), 0.5, 0.42),
  cup: held(held(held(pull(lump(), 0.6), 0.2, 0.25), 0.55, 0.25), 1, 0.25),
  jar: held(held(pull(lump(), 0.42), 0.45, 0.42), 1, 0.2, 60),
}

describe('the clay', () => {
  it('begins as a piece that is good to begin with', () => {
    const { h, r } = lump()
    expect(r).toHaveLength(RINGS)
    expect(h).toBeGreaterThan(LOW)
    expect(h).toBeLessThan(HIGH / 2)
    expect(Math.min(...r)).toBeGreaterThan(THIN)
    expect(Math.max(...r)).toBeLessThan(WIDE)
  })

  it('gives way where the finger is, and hardly anywhere else', () => {
    const before = pull(lump(), 0.9)
    const after = held(before, 0.8, 0.14)
    expect(widthAt(after.r, 0.8)).toBeCloseTo(0.14, 1)
    expect(after.r[0]).toBeCloseTo(before.r[0], 2)
    expect(after.h).toBe(before.h)
  })

  it('never tears, whatever she does to it', () => {
    let pot = lump()
    // Wild, and always the same: up and down, in and out.
    for (let i = 0; i < 600; i++) {
      const [a, b] = [Math.abs(Math.sin(i * 12.9)), Math.abs(Math.sin(i * 78.2))]
      pot = i % 7 === 0 ? pull(pot, pot.h + (a - 0.5) * 2) : press(pot, a * 1.2 - 0.1, b * 1.4 - 0.3, 0.9)
      expect(pot.h).toBeGreaterThanOrEqual(LOW)
      expect(pot.h).toBeLessThanOrEqual(HIGH)
      for (const [n, width] of pot.r.entries()) {
        expect(width).toBeGreaterThanOrEqual(THIN)
        expect(width).toBeLessThanOrEqual(WIDE)
        if (n > 0) expect(Math.abs(width - pot.r[n - 1])).toBeLessThan(0.05)
      }
    }
  })

  it('gets thinner when it is pulled up, and wider when it is pushed down', () => {
    expect(pull(lump(), 0.9).r[10]).toBeLessThan(lump().r[10])
    expect(pull(lump(), 0.22).r[10]).toBeGreaterThan(lump().r[10])
  })

  it('has its width at every height, also in between', () => {
    const { r } = lump()
    for (let i = 0; i < RINGS; i++) expect(widthAt(r, i / (RINGS - 1))).toBeCloseTo(r[i], 6)
    expect(widthAt(r, -1)).toBe(r[0])
    expect(widthAt(r, 2)).toBeCloseTo(r[RINGS - 1], 6)
  })
})

describe('what it has become', () => {
  it('can be every kind of pot, made with a finger', () => {
    for (const kind of KINDS) expect([kind, kindOf(MADE[kind])]).toEqual([kind, kind])
  })

  it('is always something', () => {
    for (let h = LOW; h <= HIGH; h += 0.05) expect(KINDS).toContain(kindOf(pull(lump(), h)))
  })
})

describe('the paint', () => {
  it('needs two points for a ring all round the pot, however long the finger stayed', () => {
    const ring = Array.from({ length: 200 }, (_, i) => [0.3 + i / 180, 0.4]).flat()
    expect(simpler(ring)).toEqual([0.3, 0.4, 1.406, 0.4])
  })

  it('keeps the corners, and where a line turns back', () => {
    const corner = [0, 0, 0.1, 0.1, 0.2, 0.2, 0.3, 0.1, 0.4, 0]
    expect(simpler(corner)).toEqual([0, 0, 0.2, 0.2, 0.4, 0])
    const back = [0, 0.5, 0.2, 0.5, 0.4, 0.5, 0.1, 0.5]
    expect(simpler(back)).toEqual([0, 0.5, 0.4, 0.5, 0.1, 0.5])
    expect(simpler([0.5, 0.5])).toEqual([0.5, 0.5])
  })

  it('takes back only a pot that makes sense', () => {
    const mark: Mark = { c: 'blue', t: 'thin', p: [0, 0.5, 1, 0.5] }
    const good: Pot = { ...forKeeping(MADE.vase), paint: [mark, { c: 'red', t: 'dip', p: [] }] }
    expect(cleanPot(JSON.parse(JSON.stringify(good)))).toEqual(good)
    const odd = [
      null,
      { ...mark, c: 'mud' },
      { ...mark, t: 'broom' },
      { ...mark, p: [1] },
      { ...mark, p: [] },
      { ...mark, p: [Number.NaN, 1] },
    ]
    expect(cleanPot({ ...good, paint: [...odd, mark] })).toEqual({ ...good, paint: [mark] })
    for (const wrong of [null, 7, {}, { ...good, h: 9 }, { ...good, r: [0.2] }, { ...good, r: good.r.map(() => 3) }]) {
      expect(cleanPot(wrong)).toBeNull()
    }
  })

  it('lets a whole shelf of painted pots be kept', () => {
    const paint: Mark[] = []
    while (pointsOf(paint) < MOST_POINTS) {
      paint.push({ c: 'turquoise', t: 'flower', p: Array.from({ length: 20 }, (_, i) => (i % 2 ? 0.555 : -1.234)) })
    }
    const shelf = Array.from({ length: PLACES }, () => ({ ...forKeeping(MADE.vase), paint }))
    // What `keep.ts` has room for.
    expect(JSON.stringify({ stage: 'paint', pot: shelf[0], shelf }).length).toBeLessThan(250_000)
  })
})

describe('the room', () => {
  it('has every pot in the picture, with what is in it', () => {
    for (const [w, h] of [
      [304, 290],
      [374, 560],
      [560, 300],
      [820, 300],
      [1000, 520],
    ]) {
      for (const pot of [...Object.values(MADE), pull(lump(), HIGH)]) {
        for (const room of ['wheel', 'kiln', 'table'] as const) {
          const { x, y, unit } = roomFor(room, w, h, pot)
          expect(y - pot.h * unit).toBeGreaterThan(0)
          expect(y).toBeLessThan(h)
          expect(x - Math.max(...pot.r) * unit).toBeGreaterThanOrEqual(0)
        }
        const small = shelfRoom(210, 240, pot)
        expect(small.y - pot.h * small.unit).toBeGreaterThan(0)
        expect(small.x - Math.max(...pot.r) * small.unit).toBeGreaterThanOrEqual(0)
      }
    }
  })
})

describe('the words', () => {
  it('has a name for every colour and tool, each only once', () => {
    expect(POT_LINES.every((line) => line.trim().length > 0)).toBe(true)
    expect(POT_LINES.length).toBeGreaterThanOrEqual(GLAZE_IDS.length + TOOLS.length + KINDS.length * 3)
    expect(new Set(POT_LINES).size).toBe(POT_LINES.length)
  })
})
