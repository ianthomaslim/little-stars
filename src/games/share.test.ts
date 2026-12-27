import { describe, expect, it } from 'vitest'
import { GAMES } from '../data/games'
import { seededRng } from '../lib/random'
import { PICNICS, PLATE_MOST, checkPlates, makePicnics } from './share'

describe('Fair Shares', () => {
  const levels = GAMES.share.levels.map((_, i) => i + 1)

  it.each(levels)('level %i: every picnic can be shared out, and fits on the plates', (level) => {
    for (let seed = 1; seed <= 80; seed++) {
      const round = makePicnics(level, seededRng(seed * 19 + level))
      expect(round).toHaveLength(PICNICS)
      expect(new Set(round.map((p) => p.food)).size).toBe(PICNICS)
      for (const picnic of round) {
        const n = picnic.friends.length
        expect(n).toBeGreaterThanOrEqual(2)
        expect(n).toBeLessThanOrEqual(4)
        expect(new Set(picnic.friends).size).toBe(n)
        expect(picnic.each).toBeGreaterThanOrEqual(1)
        expect(picnic.each).toBeLessThanOrEqual(PLATE_MOST)
        expect(n * picnic.each).toBeLessThanOrEqual(20)
        if (picnic.kind === 'share') expect(picnic.pile).toBe(n * picnic.each)
        else expect(picnic.pile).toBeGreaterThan(n * picnic.each)
        const fair = Array.from({ length: n }, () => picnic.each)
        expect(checkPlates(picnic, fair, picnic.pile - n * picnic.each).ok).toBe(true)
      }
    }
  })

  it('keeps to the kind of picnic each level is about', () => {
    const kinds = (level: number) => new Set(makePicnics(level, seededRng(level)).map((p) => p.kind))
    expect([...kinds(1)]).toEqual(['share'])
    expect(makePicnics(1, seededRng(2)).every((p) => p.friends.length === 2)).toBe(true)
    expect(makePicnics(2, seededRng(2)).every((p) => p.friends.length === 3)).toBe(true)
    expect([...kinds(4)]).toEqual(['groups'])
  })

  it('says who has less when the plates are not the same', () => {
    const picnic = makePicnics(2, seededRng(3)).find((p) => p.each >= 2)!
    const plates = [picnic.each + 1, picnic.each, picnic.each - 1]
    const result = checkPlates(picnic, plates, 0)
    expect(result.ok).toBe(false)
    expect(result.short).toEqual([2])
    expect(result.say).toContain('Not fair')
  })

  it('wants the whole pile shared out, but not when making equal groups', () => {
    const share = makePicnics(1, seededRng(8)).find((p) => p.each >= 2)!
    const some = checkPlates(share, [1, 1], share.pile - 2)
    expect(some.ok).toBe(false)
    expect(some.say).toContain('left')
    const groups = makePicnics(4, seededRng(8))[0]
    const n = groups.friends.length
    expect(checkPlates(groups, Array(n).fill(groups.each), groups.pile - n * groups.each).ok).toBe(true)
    expect(checkPlates(groups, [groups.each + 1, ...Array(n - 1).fill(groups.each)], 0).ok).toBe(false)
  })
})
