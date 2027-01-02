import { describe, expect, it } from 'vitest'
import { DANCERS, PICTURE_COUNT, pictureOf } from '../components/fireflies/pictures'
import { numberWord } from '../data/letters'
import { evenly } from '../lib/adapt'
import { seededRng } from '../lib/random'
import {
  ABOUT,
  CLUMP,
  clumpsOf,
  FIELD,
  FIREFLY_KINDS,
  FIREFLY_LEVELS,
  FIREFLY_TASKS,
  firefliesLabel,
  fireflyWordsOf,
  makeFireflyRound,
  shineFor,
  TEN,
  type FireflyTask,
  type Spot,
} from './fireflies'

const levels = Array.from({ length: FIREFLY_LEVELS }, (_, i) => i + 1)
const rounds = (level: number, many = 120): FireflyTask[][] =>
  Array.from({ length: many }, (_, seed) => makeFireflyRound(level, seededRng(seed * 37 + level), evenly))
const tasks = (level: number): FireflyTask[] => rounds(level).flat()
const answer = ({ cards, right }: FireflyTask): number => cards[right]
const flying = ({ swarms }: FireflyTask): number => swarms.reduce((sum, { length }) => sum + length, 0)
const nearest = (spots: readonly Spot[]): number =>
  Math.min(...spots.flatMap(([x, y], i) => spots.slice(i + 1).map(([a, b]) => Math.hypot(a - x, b - y))))

describe('Firefly Night', () => {
  it('has five looks of the kind that the level is about', () => {
    for (const level of levels)
      for (const round of rounds(level)) {
        expect(round).toHaveLength(FIREFLY_TASKS)
        for (const { kind } of round) expect(kind).toBe(FIREFLY_KINDS[level - 1])
      }
  })

  it('has different numbers on the cards, in order, and the right one among them', () => {
    for (const level of [1, 2, 3, 4, 5, 7, 8, 9, 10])
      for (const task of tasks(level)) {
        const { cards, kind } = task
        expect(cards).toHaveLength(kind === 'near' ? 2 : 3)
        expect(new Set(cards).size).toBe(cards.length)
        expect([...cards].sort((a, b) => a - b)).toEqual(cards)
        expect(cards[0]).toBeGreaterThan(0)
        expect(answer(task)).toBeGreaterThan(0)
      }
  })

  it('lights up as many as the answer says', () => {
    for (const task of [1, 2, 3, 7].flatMap(tasks)) expect(flying(task)).toBe(answer(task))
    for (const task of tasks(4)) expect(task.lit).toBe(answer(task))
    for (const task of tasks(5)) expect(TEN - task.lit!).toBe(answer(task))
  })

  it('keeps small groups apart from each other', () => {
    for (const { swarms } of [3, 7].flatMap(tasks)) {
      const [left, right] = swarms
      const gap = Math.min(...right.map(([x]) => x)) - Math.max(...left.map(([x]) => x))
      for (const group of swarms) if (group.length > 1) expect(nearest(group)).toBeLessThan(gap + 12)
      expect(gap).toBeGreaterThan(12)
    }
  })

  it('keeps all of them in the sky, and none on top of another', () => {
    for (const task of levels.flatMap(tasks))
      for (const group of task.swarms) {
        for (const [x, y] of group) {
          expect(x).toBeGreaterThan(5)
          expect(x).toBeLessThan(FIELD.width - 5)
          expect(y).toBeGreaterThan(5)
          expect(y).toBeLessThan(FIELD.height - 5)
        }
        if (group.length > 1) expect(nearest(group), task.key).toBeGreaterThan(5.5)
      }
  })

  it('has clearly more on one side', () => {
    for (const task of tasks(6)) {
      const [most, least] = [answer(task), task.cards[1 - task.right]]
      expect(most / least).toBeGreaterThan(1.3)
      expect(task.swarms.map(({ length }) => length)).toEqual(task.cards)
      // The trick: those that are fewer take more room.
      if (task.key === 'fireflies:more-wide') {
        const wide = (spots: readonly Spot[]) => Math.max(...spots.map(([x]) => x)) - Math.min(...spots.map(([x]) => x))
        expect(wide(task.swarms[task.right])).toBeLessThan(wide(task.swarms[1 - task.right]))
      }
    }
  })

  it('is right about what is about right', () => {
    for (const task of tasks(8)) {
      const off = (n: number) => Math.abs(n - task.jars!)
      expect(flying(task)).toBe(task.jars)
      expect(Math.min(...ABOUT.map(off))).toBe(off(answer(task)))
    }
    for (const task of tasks(9)) {
      expect(flying(task)).toBe(task.jars)
      expect(task.swarms[0]).toHaveLength(TEN)
      expect(Math.abs(task.jars! - answer(task))).toBe(1)
    }
    for (const task of tasks(10)) {
      const [low, high] = task.cards
      expect(high - low).toBe(TEN)
      expect(task.jars! - low < high - task.jars!).toBe(task.right === 0)
      expect(task.jars! - low).not.toBe(high - task.jars!)
    }
  })

  it('has room for a ring around each group of ten', () => {
    for (let many = 2; many <= 5; many++) {
      const places = clumpsOf(many)
      expect(places).toHaveLength(many)
      expect(nearest(places)).toBeGreaterThan(CLUMP.width)
    }
  })

  it('shines longer the second time, and stays the third time', () => {
    for (const kind of FIREFLY_KINDS) {
      expect(shineFor(kind, 1)).toBeGreaterThanOrEqual(shineFor(kind, 0))
      expect(shineFor(kind, 2)).toBe(Infinity)
    }
  })

  it('dances into pictures that fit into the sky', () => {
    for (let n = 0; n < PICTURE_COUNT; n++) {
      const places = pictureOf(n)
      expect(places).toHaveLength(DANCERS)
      for (const [x, y] of places) {
        expect(x).toBeGreaterThan(6)
        expect(x).toBeLessThan(FIELD.width - 6)
        expect(y, `picture ${n}`).toBeGreaterThan(4)
        expect(y, `picture ${n}`).toBeLessThan(FIELD.height - 4)
      }
      expect(nearest(places)).toBeGreaterThan(4)
    }
  })

  it('has a line for the grown-up for everything it asks', () => {
    for (const { key } of levels.flatMap(tasks)) expect(firefliesLabel(key.replace('fireflies:', '')), key).toBeTruthy()
    expect(firefliesLabel('nothing-7')).toBeNull()
  })

  it('says short and whole sentences', () => {
    const said = new Set(levels.flatMap(tasks).flatMap(fireflyWordsOf))
    for (const text of said) {
      expect(text, text).toMatch(/^[A-Z\d]/)
      expect(text, text).toMatch(/[.!?]$/)
      expect(text.length, text).toBeLessThan(80)
    }
    expect(said).toContain(`Five and three is ${numberWord(8)}!`)
  })
})
