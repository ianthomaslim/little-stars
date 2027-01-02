import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TOY_IDS, TOYS } from '../data/toys'
import { seededRng } from '../lib/random'
import { resetProgress } from '../lib/store'
import { keepToy, loadToy } from './keep'
import { cleanStrokes, FOLD_IDS, noteAt, WIDTHS, type Stroke } from './mirror'
import { calmCue, makeShow, SKY_COLOURS, SKY_SHAPES } from './sky'

/** A storage like the one a browser gives, with nothing in it. */
beforeEach(() => {
  const kept = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
    removeItem: (key: string) => void kept.delete(key),
  })
})
afterEach(() => vi.unstubAllGlobals())

describe('the toy box', () => {
  it('has a place of its own for every toy, and none for anything else', async () => {
    vi.stubGlobal('window', { location: { hash: '' }, addEventListener: () => {} })
    const { parseRoute } = await import('../lib/router')
    expect(parseRoute('#/toys')).toEqual({ screen: 'toys' })
    for (const toy of TOY_IDS) {
      expect(parseRoute(`#/toy/${toy}`)).toEqual({ screen: 'toy', toy })
      expect(TOYS[toy].id).toBe(toy)
    }
    expect(parseRoute('#/toy/nothing')).toEqual({ screen: 'home' })
  })

  it('keeps what she made also when her progress starts afresh, and lets go of it only when a grown-up says so', () => {
    expect(loadToy('mirror')).toBeNull()
    keepToy('mirror', { strokes: [1, 2] })
    expect(loadToy('mirror')).toEqual({ strokes: [1, 2] })
    resetProgress()
    expect(loadToy('mirror')).toEqual({ strokes: [1, 2] })
    resetProgress(true)
    expect(loadToy('mirror')).toBeNull()
  })

  it('keeps nothing that is too big, and what was there before stays', () => {
    keepToy('mirror', 'small')
    keepToy('mirror', 'x'.repeat(300_000))
    expect(loadToy('mirror')).toBe('small')
  })

  it('is not put off by a damaged picture', () => {
    localStorage.setItem('little-stars/toy/mirror', '{"strokes":')
    expect(loadToy('mirror')).toBeNull()
  })
})

describe('the fireworks', () => {
  it('has a show with a rocket to every note, in time, and a big end', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const cues = makeShow(seededRng(seed))
      expect(cues.filter((cue) => cue.note).length).toBeGreaterThanOrEqual(30)
      const last = cues[cues.length - 1].at
      expect(last).toBeGreaterThan(12)
      expect(last).toBeLessThan(35)
      for (const [i, cue] of cues.entries()) {
        if (i > 0) expect(cue.at).toBeGreaterThanOrEqual(cues[i - 1].at)
        expect(cue.x).toBeGreaterThan(0)
        expect(cue.x).toBeLessThan(1)
        expect(cue.y).toBeGreaterThan(0)
        expect(cue.y).toBeLessThan(0.74)
        expect(SKY_SHAPES).toContain(cue.shape)
      }
    }
  })

  it('is calm on the start screen', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const { x, y, paint } = calmCue(seededRng(seed))
      expect(x > 0 && x < 1 && y > 0 && y < 1).toBe(true)
      expect(paint === 'rainbow' || paint in SKY_COLOURS).toBe(true)
    }
  })
})

describe('the magic mirror', () => {
  const good: Stroke = { f: 'flower', c: 'pink', b: 'beads', w: WIDTHS[1], p: [0, 0, 10, 10] }

  it('takes back only strokes that make sense', () => {
    const odd = [
      null,
      { ...good, f: 'constructor' },
      { ...good, c: 'mud' },
      { ...good, b: 'broom' },
      { ...good, p: [1] },
      { ...good, p: [1, 2, 3] },
      { ...good, p: [1, Number.NaN] },
      { ...good, w: 'wide' },
    ]
    expect(cleanStrokes([...odd, good])).toEqual([good])
    expect(cleanStrokes({ strokes: [] })).toEqual([])
    expect(cleanStrokes(null)).toEqual([])
    expect(FOLD_IDS).toHaveLength(4)
  })

  it('rings higher the further out she draws', () => {
    expect(noteAt(0, 0)).toBe(1)
    expect(noteAt(0, 2000)).toBe(12)
    let before = 0
    for (let r = 0; r <= 1000; r += 50) {
      expect(noteAt(r, 0)).toBeGreaterThanOrEqual(before)
      before = noteAt(r, 0)
    }
  })
})
