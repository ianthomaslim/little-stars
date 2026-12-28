import { describe, expect, it } from 'vitest'
import { GAMES } from '../data/games'
import { seededRng } from '../lib/random'
import { PICNICS, PLACES, PLATE_MOST, checkGroups, checkGuests, checkPlates, makePicnics } from './share'

describe('Fair Shares', () => {
  const levels = GAMES.share.levels.map((_, i) => i + 1)

  it.each(levels)('level %i: every picnic can be shared out, and fits on the plates', (level) => {
    for (let seed = 1; seed <= 80; seed++) {
      const round = makePicnics(level, seededRng(seed * 19 + level))
      expect(round).toHaveLength(PICNICS)
      expect(new Set(round.map((p) => p.food)).size).toBe(PICNICS)
      for (const picnic of round) {
        if (picnic.kind === 'friends' || picnic.kind === 'times') continue
        const n = picnic.friends.length
        expect(n).toBeGreaterThanOrEqual(2)
        expect(n).toBeLessThanOrEqual(5)
        expect(picnic.many).toBe(n)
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

  const all = (level: number, kind: string) =>
    Array.from({ length: 80 }, (_, i) => makePicnics(level, seededRng(i + 1)))
      .flat()
      .filter((p) => p.kind === kind)

  it('goes on to five friends, then to how many friends can come, then to the sign ×', () => {
    expect(new Set(makePicnics(6, seededRng(1)).map((p) => p.kind))).toEqual(new Set(['share']))
    expect(new Set(all(6, 'share').map((p) => p.friends.length))).toEqual(new Set([4, 5]))
    expect(all(7, 'friends')).toHaveLength(80 * PICNICS)
    expect(all(8, 'times')).toHaveLength(80 * PICNICS)
    expect(
      new Set(Array.from({ length: 20 }, (_, i) => makePicnics(9, seededRng(i)).map((p) => p.kind)).flat()),
    ).toEqual(new Set(['share', 'friends', 'times']))
  })

  it('has one right number of friends, with the pile used up and a place to spare', () => {
    for (const picnic of [...all(7, 'friends'), ...all(9, 'friends')]) {
      expect(picnic.friends).toHaveLength(PLACES)
      expect(new Set(picnic.friends).size).toBe(PLACES)
      expect(picnic.pile).toBeLessThanOrEqual(20)
      expect(picnic.many * picnic.each).toBe(picnic.pile)
      const right = Array.from({ length: PLACES }, (_, i) => i + 1).filter((n) => checkGuests(picnic, n).ok)
      expect(right).toEqual([picnic.many])
      expect(picnic.many).toBeLessThan(PLACES)
    }
    const picnic = all(7, 'friends').find((p) => p.many === 3)!
    expect(checkGuests(picnic, 2).say).toContain(`${picnic.each}`)
    expect(checkGuests(picnic, 4).say).toContain('too many')
  })

  it('wants 3 groups of 4 for 3 × 4, not 4 groups of 3, and has one right total', () => {
    for (const picnic of [...all(8, 'times'), ...all(9, 'times')]) {
      const { many, each, boxes, totals } = picnic
      const total = many * each
      expect(total).toBeLessThanOrEqual(40)
      expect(many).toBeLessThan(PLACES)
      expect(new Set(boxes).size).toBe(4)
      expect(boxes).toContain(each)
      expect(boxes).toContain(many === each ? each : many)
      expect(new Set(totals).size).toBe(4)
      expect(totals.filter((n) => n === total)).toHaveLength(1)
      expect(picnic.sentence).toBe(`${many} × ${each} = ${total}`)
      const groups = Array<number>(many).fill(each)
      expect(checkGroups(picnic, groups).ok).toBe(true)
      expect(checkGroups(picnic, groups.slice(1)).ok).toBe(false)
      expect(checkGroups(picnic, [...groups, each]).ok).toBe(false)
      if (many !== each) expect(checkGroups(picnic, Array<number>(each).fill(many)).ok).toBe(false)
      expect(checkGroups(picnic, []).ok).toBe(false)
    }
    expect(Math.max(...all(8, 'times').map((p) => p.many * p.each))).toBeLessThanOrEqual(20)
    expect(Math.max(...all(9, 'times').map((p) => p.many * p.each))).toBe(40)
  })
})
