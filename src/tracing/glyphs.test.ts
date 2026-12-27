import { describe, expect, it } from 'vitest'
import { advance, dist, resample, line, type Pt } from './geometry'
import { GLYPHS, LINE_IDS, LOWER_IDS, NUMBER_IDS, UPPER_IDS, nameGlyphs } from './glyphs'

/** How far a finger may stray from the line; must match the tracing screen. */
const REACH = 10

/** Drags a pretend finger along the stroke, a little off the line, and reports how far it got. */
function trace(points: Pt[], wobble = 0): number {
  let index = -1
  points.forEach((p, i) => {
    const finger = { x: p.x + (i % 2 ? wobble : -wobble), y: p.y + wobble }
    index = advance(points, index, finger, REACH)
  })
  return index
}

describe('glyph library', () => {
  it('covers every number and letter', () => {
    expect(NUMBER_IDS).toHaveLength(10)
    expect(UPPER_IDS.join('')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
    expect(LOWER_IDS.join('')).toBe('abcdefghijklmnopqrstuvwxyz')
    expect(LINE_IDS.length).toBeGreaterThanOrEqual(8)
  })

  it.each(Object.keys(GLYPHS))('%s stays in the box and can be traced', (id) => {
    const glyph = GLYPHS[id]
    expect(glyph.strokes.length).toBeGreaterThan(0)
    for (const stroke of glyph.strokes) {
      expect(stroke.length).toBeGreaterThanOrEqual(2)
      for (const p of stroke) {
        expect(p.x).toBeGreaterThanOrEqual(8)
        expect(p.x).toBeLessThanOrEqual(92)
        expect(p.y).toBeGreaterThanOrEqual(8)
        expect(p.y).toBeLessThanOrEqual(98)
      }
      // Evenly spaced, so progress along the stroke is smooth.
      for (let i = 1; i < stroke.length - 1; i++) expect(dist(stroke[i - 1], stroke[i])).toBeLessThan(2.6)
      // A finger following the line, even wobbling, finishes the stroke.
      expect(trace(stroke)).toBe(stroke.length - 1)
      expect(trace(stroke, 4)).toBe(stroke.length - 1)
    }
  })

  it.each(Object.keys(GLYPHS))('%s cannot be finished by holding a finger at the start', (id) => {
    for (const stroke of GLYPHS[id].strokes) {
      const length = stroke.slice(1).reduce((sum, p, i) => sum + dist(stroke[i], p), 0)
      if (length < 30) continue // dots and very short strokes: a touch is fine
      expect(advance(stroke, -1, stroke[0], REACH)).toBeLessThan(stroke.length - 1)
    }
  })
})

describe('tracking', () => {
  const stroke = resample(line([10, 50], [90, 50]), 2)

  it('does not start until the finger is near the start', () => {
    expect(advance(stroke, -1, { x: 60, y: 50 }, REACH)).toBe(-1)
    expect(advance(stroke, -1, { x: 12, y: 54 }, REACH)).toBeGreaterThanOrEqual(0)
  })

  it('does not jump ahead when the finger skips to the end', () => {
    const started = advance(stroke, -1, { x: 10, y: 50 }, REACH)
    expect(advance(stroke, started, { x: 88, y: 50 }, REACH)).toBe(started)
  })

  it('never moves backwards', () => {
    const half = advance(stroke, 20, { x: 52, y: 50 }, REACH)
    expect(advance(stroke, half, { x: 12, y: 50 }, REACH)).toBe(half)
  })
})

describe('name glyphs', () => {
  it('writes a capital then small letters', () => {
    expect(nameGlyphs('mia')).toEqual(['M', 'i', 'a'])
    expect(nameGlyphs('ANNA')).toEqual(['A', 'n', 'n', 'a'])
  })

  it('starts each word with a capital and skips anything that is not a letter', () => {
    expect(nameGlyphs('Mei-Ling')).toEqual(['M', 'e', 'i', 'L', 'i', 'n', 'g'])
    expect(nameGlyphs('  ')).toEqual([])
    expect(nameGlyphs('R2')).toEqual(['R'])
  })
})
