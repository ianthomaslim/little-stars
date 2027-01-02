import { describe, expect, it } from 'vitest'
import { LOOKS } from '../books/people'
import { numberWord } from '../data/letters'
import { evenly } from '../lib/adapt'
import { seededRng } from '../lib/random'
import {
  BOX,
  BUYERS,
  countOf,
  EGGS_KINDS,
  EGGS_LEVELS,
  EGGS_TASKS,
  eggsLabel,
  eggsWordsOf,
  lotOf,
  makeEggsRound,
  MOST,
  turned,
  type EggsTask,
} from './eggs'

const levels = Array.from({ length: EGGS_LEVELS }, (_, i) => i + 1)
const rounds = (level: number, many = 200): EggsTask[][] =>
  Array.from({ length: many }, (_, seed) => makeEggsRound(level, seededRng(seed * 41 + level), evenly))
const tasks = (level: number): EggsTask[] => rounds(level).flat()
const answer = ({ cards, right }: EggsTask): number => cards[right]

describe('Egg Farm', () => {
  it('has five tasks of the kind that the level is about', () => {
    for (const level of levels)
      for (const round of rounds(level)) {
        expect(round).toHaveLength(EGGS_TASKS)
        for (const { kind } of round) expect(kind).toBe(EGGS_KINDS[level - 1])
      }
    for (const who of BUYERS) expect(LOOKS[who]).toBeDefined()
  })

  it('has three different numbers to choose from, in order, and never one below 1', () => {
    for (const level of [1, 2, 4, 5, 7, 8, 10])
      for (const { cards } of tasks(level)) {
        expect(new Set(cards).size).toBe(3)
        expect([...cards].sort((a, b) => a - b)).toEqual(cards)
        expect(cards[0]).toBeGreaterThan(0)
      }
  })

  it('fills a box first, and what is left is counted on from ten', () => {
    for (const task of [1, 7].flatMap(tasks)) {
      const { lot, inBox, done } = task
      const all = inBox! + lot.ones
      expect(answer(task)).toBe(all)
      expect(inBox).toBeLessThan(BOX)
      expect(all).toBeGreaterThan(BOX)
      expect(lot.ones).toBeLessThan(BOX)
      expect(done).toBe(`Ten and ${numberWord(all - BOX)}: ${numberWord(all)} eggs!`)
    }
  })

  it('counts what lies on the table', () => {
    for (const task of [2, 4, 5].flatMap(tasks)) expect(answer(task)).toBe(countOf(task.lot))
    // The two digits the other way round are always there to be thought about.
    for (const task of tasks(5)) expect(task.cards).toContain(turned(answer(task)))
  })

  it('packs orders that fit on the counter, with different digits', () => {
    for (const { want, after, text, buyer } of [3, 6].flatMap(tasks)) {
      expect(countOf(after!)).toBe(want)
      expect(after!.tens).toBeLessThanOrEqual(MOST.tens)
      expect(after!.tens).not.toBe(after!.ones)
      expect(after!.ones).toBeGreaterThan(0)
      expect(text).toBe(`${want} eggs, please!`)
      expect(buyer).toBeDefined()
    }
    for (const round of rounds(6)) expect(new Set(round.map(({ buyer }) => buyer)).size).toBe(EGGS_TASKS)
  })

  it('changes one digit only', () => {
    for (const task of tasks(8)) {
      const [was, is] = [task.lot, task.after!]
      expect(answer(task)).toBe(countOf(is))
      expect(Math.abs(was.tens - is.tens) + Math.abs(was.ones - is.ones)).toBe(1)
      expect(is.ones).toBeGreaterThan(0)
    }
  })

  it('has more eggs on one side', () => {
    for (const { lots, right, cards, done, key } of tasks(9)) {
      const [most, least] = [countOf(lots![right]), countOf(lots![1 - right])]
      expect(most).toBeGreaterThan(least)
      expect(cards).toEqual(lots!.map(countOf))
      expect(done).toBe(`${most} is more than ${least}!`)
      // Who only looks at the single eggs is wrong, unless there are as many boxes on both sides.
      if (key !== 'eggs:more-eggs') expect(lots![right].ones).toBeLessThan(lots![1 - right].ones)
      else expect(lots![0].tens).toBe(lots![1].tens)
    }
  })

  it('has to open the box to sell them', () => {
    for (const task of tasks(10)) {
      expect(task.want).toBeGreaterThan(task.lot.ones)
      expect(task.lot.tens).toBe(1)
      expect(answer(task)).toBe(countOf(task.lot) - task.want!)
      expect(answer(task)).toBeLessThan(BOX)
    }
  })

  it('knows tens and ones', () => {
    for (let n = 1; n < 70; n++) expect(countOf(lotOf(n))).toBe(n)
    expect(turned(34)).toBe(43)
  })

  it('has a line for the grown-up for everything it asks', () => {
    for (const { key } of levels.flatMap(tasks)) expect(eggsLabel(key.replace('eggs:', '')), key).toBeTruthy()
    expect(eggsLabel('nothing-7')).toBeNull()
  })

  it('says short and whole sentences', () => {
    for (const text of new Set(levels.flatMap(tasks).flatMap(eggsWordsOf))) {
      expect(text, text).toMatch(/^[A-Z\d]/)
      expect(text, text).toMatch(/[.!?]$/)
      expect(text.length, text).toBeLessThan(84)
    }
  })
})
