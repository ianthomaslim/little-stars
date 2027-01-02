import { describe, expect, it } from 'vitest'
import { LOOKS } from '../books/people'
import { numberWord } from '../data/letters'
import { evenly } from '../lib/adapt'
import { seededRng } from '../lib/random'
import {
  CABINS,
  GUESTS,
  kindOf,
  makeWheelRound,
  manyOf,
  WHEEL_KINDS,
  WHEEL_LEVELS,
  WHEEL_TASKS,
  wheelLabel,
  wheelWordsOf,
  type WheelTask,
} from './wheel'

const levels = Array.from({ length: WHEEL_LEVELS }, (_, i) => i + 1)
const rounds = (level: number, many = 200): WheelTask[][] =>
  Array.from({ length: many }, (_, seed) => makeWheelRound(level, seededRng(seed * 37 + level), evenly))
const tasks = (level: number): WheelTask[] => rounds(level).flat()
const isEven = (n: number) => n % 2 === 0

describe('Ferris Wheel', () => {
  it('has five tasks of the kind that the level is about, and a seat for everybody', () => {
    for (const level of levels)
      for (const round of rounds(level)) {
        expect(round).toHaveLength(WHEEL_TASKS)
        for (const { kind, who } of round) {
          expect(kind).toBe(WHEEL_KINDS[level - 1])
          expect(Math.ceil(who.length / 2)).toBeLessThanOrEqual(CABINS)
          for (const one of who) expect(LOOKS[one]).toBeDefined()
        }
      }
  })

  it('has different animals in a queue, unless they come in two groups', () => {
    for (const level of [1, 2, 3, 6, 7]) for (const { who } of tasks(level)) expect(new Set(who).size).toBe(who.length)
    expect(new Set(GUESTS.map(manyOf)).size).toBe(GUESTS.length)
  })

  it('knows whether somebody sits alone', () => {
    for (const { who, cards, right } of [1, 2].flatMap(tasks)) {
      expect(cards[right]).toBe(isEven(who.length) ? 'pairs' : 'alone')
      expect(cards).toEqual(['pairs', 'alone'])
    }
    for (const { text, who, cards, right } of tasks(3)) {
      expect(text).toBe(`Is ${who.length} even or odd?`)
      expect(cards[right]).toBe(kindOf(who.length))
    }
  })

  it('has just one group of the kind it asks for, and each card says what it is', () => {
    for (const { text, cards, right, why, who } of tasks(4)) {
      const many = cards.map((card) => (typeof card === 'object' ? card.many : 0))
      const want = text.includes('even') ? 'even' : 'odd'
      expect(many.filter((n) => kindOf(n) === want)).toEqual([many[right]])
      expect(new Set(many).size).toBe(3)
      expect(who).toHaveLength(many[right])
      many.forEach((n, i) => expect(why[i]).toBe(`${n} is ${kindOf(n)}.`))
    }
  })

  it('puts eight numbers in a row on the cabins, half of them even', () => {
    for (const { plates } of tasks(5)) {
      const row = [...plates!].sort((a, b) => a - b)
      expect(row).toHaveLength(CABINS)
      row.forEach((n, i) => expect(n).toBe(row[0] + i))
      expect(row.filter(isEven)).toHaveLength(4)
    }
  })

  it('counts the cabins and the friends in them', () => {
    for (const { who, cards, right, done } of tasks(6)) {
      expect(cards[right]).toBe(Math.ceil(who.length / 2))
      expect(done.toLowerCase()).toContain(`need ${numberWord(Math.ceil(who.length / 2))} cabins`)
    }
    for (const { who, cards, right, text } of tasks(7)) {
      expect(cards[right]).toBe(who.length)
      expect(text.toLowerCase()).toContain(`${numberWord(who.length / 2)} cabins`)
    }
    for (const { cards } of [6, 7, 10].flatMap(tasks)) {
      expect(new Set(cards).size).toBe(3)
      expect([...cards].sort((a, b) => Number(a) - Number(b))).toEqual(cards)
      for (const card of cards) expect(card).toBeGreaterThan(0)
    }
  })

  it('looks at the last number only when there are two', () => {
    for (const { plates, cards, right, done } of tasks(8)) {
      const [n] = plates!
      expect(n).toBeGreaterThan(11)
      expect(n % 10).not.toBe(0)
      expect(cards[right]).toBe(kindOf(n))
      expect(done).toBe(`${n % 10} is ${kindOf(n)}. So ${n} is ${kindOf(n)}, too!`)
    }
  })

  it('puts two groups together', () => {
    for (const { who, cards, right, key } of tasks(9)) {
      expect(new Set(who).size).toBe(2)
      expect(who.length).toBeLessThanOrEqual(10)
      expect(cards[right]).toBe(isEven(who.length) ? 'pairs' : 'alone')
      expect(isEven(who.length)).toBe(key !== 'wheel:two-even-odd')
    }
  })

  it('goes on in twos', () => {
    for (const { plates, cards, right, want } of tasks(10)) {
      plates!.forEach((n, i) => i && expect(n - plates![i - 1]).toBe(2))
      expect(kindOf(plates![0])).toBe(want)
      expect(cards[right]).toBe(plates![4])
      // The number that lies between is always there to be thought about, or the one after that.
      expect(cards.some((card) => card !== plates![4] && Number(card) > plates![3])).toBe(true)
    }
  })

  it('has a line for the grown-up for everything it asks', () => {
    for (const { key } of levels.flatMap(tasks)) expect(wheelLabel(key.replace('wheel:', '')), key).toBeTruthy()
    expect(wheelLabel('nothing-7')).toBeNull()
  })

  it('says short and whole sentences', () => {
    for (const task of levels.flatMap(tasks))
      for (const text of wheelWordsOf(task)) {
        expect(text, text).toMatch(/^[A-Z\d]/)
        expect(text.length, text).toBeLessThan(84)
      }
  })
})
