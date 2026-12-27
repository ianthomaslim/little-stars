import { describe, expect, it } from 'vitest'
import { GAMES } from '../data/games'
import { seededRng } from '../lib/random'
import { CROSSINGS, HOPS, PADS, makeHopRound } from './hop'

describe('Frog Hop', () => {
  const levels = GAMES.hop.levels.map((_, i) => i + 1)

  it.each(levels)('level %i: every row has one right pad and two different wrong ones', (level) => {
    for (let seed = 1; seed <= 60; seed++) {
      const round = makeHopRound(level, seededRng(seed * 31 + level))
      expect(round).toHaveLength(CROSSINGS)
      for (const crossing of round) {
        expect(crossing.rows).toHaveLength(HOPS)
        expect(crossing.path).toHaveLength(HOPS + 1)
        crossing.rows.forEach((row, hop) => {
          const from = crossing.start + hop * crossing.step
          const right = from + crossing.step
          expect(row).toHaveLength(PADS)
          expect(new Set(row).size).toBe(PADS)
          expect(row[crossing.rights[hop]]).toBe(right)
          expect(row).not.toContain(from)
          for (const n of row) expect(n).toBeGreaterThanOrEqual(0)
          expect(crossing.path[hop + 1]).toBe(right)
        })
      }
    }
  })

  it('stays within the numbers each level is about', () => {
    const reach = (level: number) => {
      const all: number[] = []
      for (let seed = 1; seed <= 80; seed++) {
        for (const crossing of makeHopRound(level, seededRng(seed))) all.push(...crossing.path)
      }
      return { low: Math.min(...all), high: Math.max(...all) }
    }
    expect(reach(1).high).toBeLessThanOrEqual(20)
    expect(reach(2).low).toBeGreaterThanOrEqual(1)
    expect(reach(3).high).toBeLessThanOrEqual(20)
    expect(reach(4).high).toBeLessThanOrEqual(100)
    expect(reach(5).high).toBeLessThanOrEqual(100)
    expect(reach(6).high).toBeLessThanOrEqual(100)
    expect(reach(7).low).toBeGreaterThanOrEqual(0)
    expect(reach(8).high).toBeLessThanOrEqual(99)
  })

  it('does not start two ponds of a round in the same place', () => {
    for (let level = 1; level <= levels.length; level++) {
      const round = makeHopRound(level, seededRng(7 + level))
      expect(new Set(round.map((c) => `${c.start}:${c.step}`)).size).toBe(CROSSINGS)
    }
  })

  it('says the rule and the start', () => {
    const [first] = makeHopRound(3, seededRng(3))
    expect(first.rule).toBe('Count on in twos')
    expect(first.sign).toBe('+2')
    expect(first.say).toContain(`from ${first.start}`)
  })
})
