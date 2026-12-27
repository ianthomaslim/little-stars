import { describe, expect, it } from 'vitest'
import { NEW_WEIGHT, SHAKY, afterAnswer, chooseRound, isShaky, pickFor, shakiness, shakyFirst, weightOf } from './adapt'
import { seededRng } from './random'
import type { ItemStat } from './store'

const after = (answers: string, from?: ItemStat) =>
  [...answers].reduce<ItemStat | undefined>((stat, a) => afterAnswer(stat, a === 'x'), from)!
const shakyAfter = (answers: string, from?: ItemStat) => isShaky(weightOf(after(answers, from)))

describe('what is shaky', () => {
  it('is what was missed lately, until it has been right two to four times running', () => {
    expect(shakyAfter('x')).toBe(true)
    expect(shakyAfter('xo')).toBe(true)
    expect(shakyAfter('xoo')).toBe(false)
    expect(shakyAfter('xxooo')).toBe(false)
    expect(shakyAfter('xxxxxxxxooo')).toBe(true)
    expect(shakyAfter('xxxxxxxxoooo')).toBe(false)
  })

  it('goes by the latest answers, not by how it went long ago', () => {
    expect(shakyAfter('xxxxxoooooo')).toBe(false)
    expect(shakyAfter('oooooooooox')).toBe(true)
  })

  it('counts every answer', () => {
    expect(after('xoxo')).toMatchObject({ seen: 4, missed: 2 })
  })

  it('goes by how often it was missed in a save from before this was measured', () => {
    expect(shakiness({ seen: 10, missed: 1 })).toBeLessThan(SHAKY)
    expect(isShaky(weightOf({ seen: 4, missed: 3 }))).toBe(true)
    expect(shakyAfter('oooo', { seen: 4, missed: 3 })).toBe(false)
  })

  it('weighs more the shakier it is; what is new weighs a little more than what is steady', () => {
    expect(weightOf(after('ooo'))).toBe(1)
    expect(weightOf(undefined)).toBe(NEW_WEIGHT)
    expect(isShaky(NEW_WEIGHT)).toBe(false)
    expect(weightOf(after('xxxx'))).toBeGreaterThan(weightOf(after('x')))
  })

  it('lists the shakiest first', () => {
    const weights: Record<string, number> = { a: 1, b: 3, c: 5, d: 2 }
    expect(shakyFirst(['a', 'b', 'c', 'd'], (l) => weights[l], 2)).toEqual(['c', 'b'])
  })
})

describe('choosing one thing to ask', () => {
  const pool = Array.from({ length: 10 }, (_, i) => i)
  const share = (practice: boolean, shaky: number[]) => {
    const rng = seededRng(5)
    const picks = Array.from({ length: 500 }, () => pickFor(rng, pool, (n) => (shaky.includes(n) ? 4 : 1), practice))
    return picks.filter((n) => shaky.includes(n)).length / picks.length
  }

  it('goes to something shaky on a practice turn and stays with the rest on any other', () => {
    expect(share(true, [3])).toBe(1)
    expect(share(false, [3])).toBe(0)
    expect(share(false, [0, 1, 2, 3, 4, 5, 6, 7])).toBe(0)
  })

  it('takes whatever there is when all of it is shaky, or none', () => {
    expect(share(false, pool)).toBe(1)
    expect(share(true, [])).toBe(0)
  })
})

describe('choosing a whole round of a play game', () => {
  const pool = Array.from({ length: 12 }, (_, i) => i)
  const rounds = (shaky: number[], count: number, items = pool, again = false) =>
    Array.from({ length: 200 }, (_, seed) =>
      chooseRound(seededRng(seed + 1), items, (n) => (shaky.includes(n) ? 4 : 1), count, { again }),
    )

  it('asks different things when nothing is shaky', () => {
    for (const round of rounds([], 5)) expect(new Set(round).size).toBe(5)
  })

  it('always brings what is shaky, never first, and with something else in between', () => {
    for (const round of rounds([7, 8, 9], 5)) {
      const hard = round.map((n) => n >= 7 && n <= 9)
      expect(hard).toEqual([false, true, false, true, false])
      expect(new Set(round).size).toBe(5)
    }
  })

  it('gives one shaky thing two turns only when told it may come again', () => {
    for (const round of rounds([7], 5)) expect(round.filter((n) => n === 7)).toHaveLength(1)
    for (const round of rounds([7], 5, pool, true)) expect(round.filter((n) => n === 7)).toHaveLength(2)
  })

  it('never asks the same thing twice running while there is another', () => {
    for (const items of [[1, 2], [1, 2, 3], pool]) {
      for (const shaky of [[], [1], [1, 2], [1, 2, 3], pool]) {
        for (const again of [false, true]) {
          for (const round of rounds(shaky, 5, items, again)) {
            expect(round).toHaveLength(5)
            for (let i = 1; i < round.length; i++) expect(round[i]).not.toBe(round[i - 1])
          }
        }
      }
    }
  })

  it('manages with a single thing to ask', () => {
    for (const round of rounds([1], 3, [1], true)) expect(round).toEqual([1, 1, 1])
  })
})
