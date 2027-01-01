import { describe, expect, it } from 'vitest'
import { seededRng } from '../lib/random'
import { coveredOf, scribbled, strokeLeft } from './following'
import { line } from './geometry'
import { GLYPHS, LOWER_IDS, NUMBER_IDS, UPPER_IDS } from './glyphs'
import { readAs } from './reading'
import { scrawl } from './scrawl'

const ALL = [...LOWER_IDS, ...NUMBER_IDS, ...UPPER_IDS]
const TRIES = 8
/** How often what was written as one letter is taken for the one that was asked for. */
function readRate(wanted: string, written: string, much: number, rng: () => number): number {
  let read = 0
  for (let i = 0; i < TRIES; i++) {
    if (readAs(wanted, scrawl(GLYPHS[written].strokes, rng, much)).is === 'right') read++
    // Hundreds of pairs have nothing in common: half the tries are enough to see that.
    if (i === TRIES / 2 && read === 0) return 0
  }
  return read / TRIES
}
/** Every letter against every other one takes a while on a slow machine. */
const LONG_MS = 120_000

describe('reading what she writes', () => {
  it.each(ALL)('%s is read when it is written well', (id) => {
    expect(readAs(id, GLYPHS[id].strokes)).toEqual({ is: 'right' })
  })

  it(
    'reads wobbly writing nearly always',
    () => {
      const rng = seededRng(3)
      const rates = ALL.map((id) => [id, readRate(id, id, 1, rng)] as const)
      expect(rates.filter(([, rate]) => rate < 0.75)).toEqual([])
      expect(rates.reduce((sum, [, rate]) => sum + rate, 0) / rates.length).toBeGreaterThan(0.94)
    },
    LONG_MS,
  )

  it(
    'does not take one letter for another',
    () => {
      const rng = seededRng(4)
      for (const ids of [LOWER_IDS, NUMBER_IDS]) {
        const mixed = ids.flatMap((wanted) =>
          ids
            .filter((other) => other !== wanted)
            .map((other) => [`${other} for ${wanted}`, readRate(wanted, other, 0.7, rng)] as const)
            .filter(([, rate]) => rate > 0.3),
        )
        expect(mixed).toEqual([])
      }
    },
    LONG_MS,
  )

  it('tells b from d, and p from q', () => {
    const rng = seededRng(5)
    for (const [wanted, written] of ['bd', 'db', 'pq', 'qp', 'bp', 'dq'])
      for (let i = 0; i < 12; i++)
        expect(readAs(wanted, scrawl(GLYPHS[written].strokes, rng, 0.8))).toEqual({ is: 'other', id: written })
  })

  it('sees when a letter looks the other way, and when the dot is missing', () => {
    for (const id of ['s', 'c', 'e', 'a', '3', '2', '7', 'j']) {
      const turned = GLYPHS[id].strokes.map((stroke) => stroke.map(({ x, y }) => ({ x: 100 - x, y })))
      expect([id, readAs(id, turned).is]).toEqual([id, 'turned'])
    }
    expect(readAs('i', [GLYPHS.i.strokes[0]])).toEqual({ is: 'nodot' })
    expect(readAs('j', [GLYPHS.j.strokes[0]])).toEqual({ is: 'nodot' })
  })

  it('takes a small letter for a small letter, and a capital for a capital', () => {
    expect(readAs('b', GLYPHS.B.strokes)).toEqual({ is: 'other', id: 'B' })
    expect(readAs('A', GLYPHS.a.strokes)).toEqual({ is: 'other', id: 'a' })
    // These are the same, only bigger.
    for (const [small, big] of ['cC', 'oO', 'sS', 'vV', 'zZ'])
      expect(readAs(small, GLYPHS[big].strokes).is).toBe('right')
  })

  it('reads no scribble, no dot and no line as a letter that is none of them', () => {
    const rng = seededRng(6)
    for (let i = 0; i < 20; i++) {
      const scribble = [Array.from({ length: 40 }, () => ({ x: rng() * 100, y: rng() * 100 }))]
      for (const id of ['a', 'b', 's', '8', '5']) expect(readAs(id, scribble).is).not.toBe('right')
    }
    expect(readAs('o', [line([50, 50], [50, 50])])).toEqual({ is: 'unclear' })
    expect(readAs('a', [line([50, 10], [50, 90])]).is).not.toBe('right')
  })
})

describe('writing over a pale letter', () => {
  it.each(ALL)('%s is done when every stroke has been written', (id) => {
    const { strokes } = GLYPHS[id]
    expect(strokeLeft(strokes, [])).toBe(0)
    strokes.forEach((_, i) => {
      // The stem of the u runs down again where its bowl went up.
      if (id === 'u' && i === 1) return
      expect(strokeLeft(strokes, strokes.slice(0, i))).toBeGreaterThanOrEqual(0)
    })
    expect(strokeLeft(strokes, strokes)).toBe(-1)
    expect(scribbled(strokes, strokes)).toBe(false)
  })

  it('forgives a finger that is a little beside the line, and not one that is somewhere else', () => {
    const { strokes } = GLYPHS.a
    const beside = strokes.map((stroke) => stroke.map(({ x, y }) => ({ x: x + 6, y: y - 5 })))
    expect(strokeLeft(strokes, beside)).toBe(-1)
    const away = strokes.map((stroke) => stroke.map(({ x, y }) => ({ x: x + 30, y })))
    expect(strokeLeft(strokes, away)).toBe(0)
    expect(coveredOf(strokes[0], [])).toBe(0)
  })

  it('knows a scribble', () => {
    const rng = seededRng(8)
    const all = [Array.from({ length: 60 }, () => ({ x: rng() * 100, y: rng() * 100 }))]
    expect(scribbled(GLYPHS.c.strokes, all)).toBe(true)
  })
})
