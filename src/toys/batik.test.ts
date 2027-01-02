import { describe, expect, it } from 'vitest'
import {
  cleanCloth,
  copies,
  dipsOf,
  DYE_IDS,
  DYES,
  fold,
  fresh,
  inDye,
  inPiece,
  lifted,
  mixed,
  MOST_POINTS,
  PLACES,
  pointsOf,
  THINGS,
  TOOLS,
  WAYS,
  WHITE,
  type Cloth,
  type Colour,
  type Dye,
} from './batik'
import { BATIK_LINES } from './batikwords'

/** Which part of a colour there is most of. */
const most = (colour: Colour) => colour.indexOf(Math.max(...colour))
const bright = (colour: Colour) => colour[0] + colour[1] + colour[2]
const both = (first: Dye, second: Dye) => inDye(inDye(WHITE, first), second)

describe('the dyes', () => {
  it('make a white cloth the colour that is in the pot', () => {
    expect(most(inDye(WHITE, 'red'))).toBe(0)
    expect(most(inDye(WHITE, 'green'))).toBe(1)
    expect(most(inDye(WHITE, 'blue'))).toBe(2)
    for (const a of DYE_IDS)
      for (const b of DYE_IDS) {
        if (a === b) continue
        const [p, q] = [inDye(WHITE, a), inDye(WHITE, b)]
        expect(Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), `${a} and ${b}`).toBeGreaterThan(60)
      }
  })

  it('mix as paint does, and say so', () => {
    for (const [a, b] of [
      ['yellow', 'blue'],
      ['blue', 'yellow'],
    ] as const) {
      expect(most(both(a, b))).toBe(1)
      expect(mixed([a], b)).toBe('green')
    }
    const orange = both('yellow', 'red')
    expect(orange[0]).toBeGreaterThan(orange[1])
    expect(orange[1]).toBeGreaterThan(orange[2])
    expect(mixed(['red'], 'yellow')).toBe('orange')
    const purple = both('red', 'blue')
    expect(purple[1]).toBeLessThan(purple[0])
    expect(purple[0]).toBeLessThan(purple[2])
    expect(mixed(['blue'], 'red')).toBe('purple')
  })

  it('are darker the second time, and never lighter', () => {
    for (const dye of DYE_IDS) {
      expect(bright(both(dye, dye)), dye).toBeLessThan(bright(inDye(WHITE, dye)))
      expect(mixed([dye], dye)).toBe('darker')
      for (const other of DYE_IDS) expect(bright(both(dye, other))).toBeLessThan(bright(inDye(WHITE, dye)))
    }
    expect(mixed([], 'blue')).toBeNull()
    expect(mixed(['blue', 'red'], 'blue')).toBeNull()
    for (const lets of Object.values(DYES)) for (const k of lets) expect(k).toBeLessThanOrEqual(1)
  })
})

describe('the pattern', () => {
  it('turns back at its edge, as in a mirror', () => {
    expect(fold(0.3)).toBeCloseTo(0.3)
    expect(fold(1.2)).toBeCloseTo(0.8)
    expect(fold(-0.2)).toBeCloseTo(0.2)
    expect(fold(2.25)).toBeCloseTo(0.25)
  })

  it('finds every place of the cloth in the piece that is drawn', () => {
    for (const way of WAYS)
      for (let i = 0; i < 60; i++) {
        const [u, v] = [((i * 37) % 53) / 9 - 3, ((i * 29) % 47) / 8 - 3]
        const [x, y] = inPiece(way, u, v)
        expect(x).toBeGreaterThanOrEqual(0)
        expect(x).toBeLessThanOrEqual(1)
        expect(y).toBeGreaterThanOrEqual(-1e-9)
        expect(y).toBeLessThanOrEqual(1)
      }
    // In steps, the place beside it lies half a piece lower.
    const [x, y] = inPiece('step', 0.25, 0.25)
    const [x2, y2] = inPiece('step', 1.25, 0.75)
    expect([x2, y2]).toEqual([x, y])
  })

  it('lets a line go on over the edge, and come in again on the other side', () => {
    // A finger that goes to the right, out of one piece and into the next.
    const from = { u: 0.9, v: 0.5 }
    const line = [...inPiece('side', 0.9, 0.5, from), ...inPiece('side', 1.15, 0.5, from)]
    expect(line[2]).toBeCloseTo(1.15)
    expect(copies('side', line, 0.05)).toContainEqual([0, 0])
    expect(copies('side', line, 0.05)).toContainEqual([-1, 0])
    expect(copies('step', line, 0.05)).toContainEqual([-1, -0.5])
    expect(copies('side', [0.5, 0.5], 0.1)).toEqual([[0, 0]])
    expect(copies('mirror', line, 0.05)).toEqual([[0, 0]])
  })
})

describe('what is kept', () => {
  const made: Cloth = {
    way: 'step',
    steps: [{ t: 'star', p: [0.5, 0.5] }, { d: 'blue' }, { t: 'fine', p: [0.1, 0.1, 0.4, 0.9] }, { d: 'red' }],
    as: 'kite',
  }

  it('is found again as it was', () => {
    expect(cleanCloth(JSON.parse(JSON.stringify(made)))).toEqual(made)
    expect(cleanCloth(fresh())).toEqual(fresh())
    expect(dipsOf(made)).toEqual(['blue', 'red'])
    expect(pointsOf(made.steps)).toBe(3)
  })

  it('is left out when it makes no sense', () => {
    for (const wrong of [
      null,
      7,
      {},
      { way: 'round', steps: [] },
      { way: 'side', steps: [{ d: 'black' }] },
      { way: 'side', steps: [{ t: 'star', p: [1] }] },
      { way: 'side', steps: [{ t: 'star', p: ['a', 1] }] },
      { way: 'side', steps: [null] },
    ])
      expect(cleanCloth(wrong)).toBeNull()
    expect(cleanCloth({ ...made, as: 'rocket' })?.as).toBeUndefined()
  })

  it('leaves out the points that a line does not need, and no stamp', () => {
    const straight = Array.from({ length: 40 }, (_, i) => [i / 40, 0.5]).flat()
    expect(lifted({ t: 'broad', p: straight }).p).toHaveLength(4)
    expect(lifted({ t: 'bird', p: straight }).p).toHaveLength(80)
  })

  it('has room for a full line of cloths', () => {
    const p = Array.from({ length: MOST_POINTS * 2 }, (_, i) => (i % 2 ? 0.555 : -1.234))
    const cloth: Cloth = { way: 'mirror', steps: [{ t: 'butterfly', p }], as: 'umbrella' }
    const all = JSON.stringify({ stage: 'made', cloth, line: Array.from({ length: PLACES }, () => cloth) })
    // What `keep.ts` has room for.
    expect(all.length).toBeLessThan(250_000)
  })
})

describe('the words', () => {
  it('have something for every dye, tool and thing, each only once', () => {
    expect(BATIK_LINES.every((line) => line.trim().length > 0)).toBe(true)
    expect(BATIK_LINES.length).toBeGreaterThan(DYE_IDS.length + TOOLS.length + THINGS.length + WAYS.length)
    expect(new Set(BATIK_LINES).size).toBe(BATIK_LINES.length)
  })
})
