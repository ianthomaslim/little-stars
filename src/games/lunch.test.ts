import { describe, expect, it } from 'vitest'
import {
  avoids,
  COLOURS,
  FOOD_IDS,
  foodOf,
  foodUrl,
  FROM,
  FROM_IDS,
  fromUrl,
  GROWS,
  GROWS_IDS,
  growsUrl,
  inGroup,
  ORDERS,
  PLACES,
  SOURCE_IDS,
  sourceUrl,
  type FoodId,
  type FromId,
  type GrowsId,
} from '../data/lunch'
import { evenly } from '../lib/adapt'
import { seededRng } from '../lib/random'
import {
  isFull,
  isPack,
  LUNCH_KINDS,
  LUNCH_LEVELS,
  LUNCH_SAYS,
  LUNCH_TASKS,
  lunchLabel,
  lunchWordsOf,
  makeLunchRound,
  nextFood,
  put,
  TO_READ,
  type LunchTask,
  type MatchTask,
  type Packed,
  type PackTask,
  type StepsTask,
  type TakeTask,
} from './lunch'

const levels = Array.from({ length: LUNCH_LEVELS }, (_, i) => i + 1)
const rounds = (level: number, many = 200): LunchTask[][] =>
  Array.from({ length: many }, (_, seed) => makeLunchRound(level, seededRng(seed * 41 + level), evenly))
const tasks = <T extends LunchTask>(level: number): T[] => rounds(level).flat() as T[]
const PACKING = [1, 2, 3, 4, 9, 10, 11, 12]
const groupOf = (food: FoodId | null) => food && foodOf(food).group
/** Every way to fill the box with what is accepted. */
function endings(task: PackTask, packed: Packed = task.full): Packed[] {
  if (isFull(task, packed)) return [packed]
  return task.foods.flatMap((food) => {
    if (packed.includes(food)) return []
    const to = put(task, packed, food)
    return 'place' in to
      ? endings(
          task,
          packed.map((one, i) => (i === to.place ? food : one)),
        )
      : []
  })
}

describe('Lunch Box', () => {
  it('has five tasks of the kind that the level is about, and nothing twice on the table', () => {
    for (const level of levels)
      for (const round of rounds(level)) {
        expect(round).toHaveLength(LUNCH_TASKS)
        for (const task of round) {
          expect(task.kind).toBe(LUNCH_KINDS[level - 1])
          if ('foods' in task) expect(new Set(task.foods).size).toBe(task.foods.length)
        }
        if (level !== 4) expect(new Set(round.map(({ key }) => key)).size, `${level}`).toBeGreaterThanOrEqual(5)
      }
  })

  it('has a picture of every food, and a name and a sentence for it', () => {
    for (const id of FOOD_IDS) {
      expect(foodUrl(id), id).toBeTruthy()
      expect(foodOf(id).say).toMatch(/^[A-Z].*\.$/)
      if (foodOf(id).group === 'green' && !['watermelon', 'mango'].includes(id))
        expect(COLOURS).toContain(foodOf(id).colour)
    }
    for (const id of FROM_IDS) expect(fromUrl(id), id).toBeTruthy()
    for (const id of GROWS_IDS) expect(growsUrl(id), id).toBeTruthy()
    for (const id of SOURCE_IDS) expect(sourceUrl(id), id).toBeTruthy()
    for (const group of ['green', 'grain', 'grow', 'treat'] as const)
      expect(inGroup(group).length).toBeGreaterThanOrEqual(6)
  })

  it('can always be packed to the end, whatever she takes first', () => {
    for (const level of PACKING)
      for (const task of rounds(level, 15).flat() as PackTask[]) {
        expect(isPack(task)).toBe(true)
        const stuck = (packed: Packed): boolean => {
          if (isFull(task, packed)) return false
          const ways = task.foods.flatMap((food) => {
            if (packed.includes(food)) return []
            const to = put(task, packed, food)
            return 'place' in to ? [packed.map((one, i) => (i === to.place ? food : one))] : []
          })
          return ways.length === 0 || ways.some(stuck)
        }
        expect(stuck(task.full), `${level} ${task.key} ${task.foods}`).toBe(false)
        expect(nextFood(task, task.full)).toBeGreaterThanOrEqual(0)
      }
  })

  it('puts everything where it belongs: half of the box is green', () => {
    for (const level of [1, 2, 3, 4, 9, 11, 12])
      for (const task of rounds(level, 12).flat() as PackTask[])
        for (const packed of endings(task).slice(0, 12))
          packed.forEach((food, i) => food && expect(groupOf(food)).toBe(['green', 'green', 'grain', 'grow'][i]))
  })

  it('never takes a sweet, and there is one to be left on the table', () => {
    for (const level of [1, 2, 3, 4])
      for (const task of tasks<PackTask>(level)) {
        const sweets = task.foods.filter((food) => groupOf(food) === 'treat')
        expect(sweets).toHaveLength(1)
        expect(put(task, task.full, sweets[0])).toEqual({ why: foodOf(sweets[0]).say })
      }
  })

  it('leaves something to choose, and says when a place is full already without calling it wrong', () => {
    for (const task of tasks<PackTask>(3)) {
      expect(task.foods.filter((food) => groupOf(food) === 'green')).toHaveLength(3)
      expect(task.foods.filter((food) => groupOf(food) === 'grain')).toHaveLength(2)
      expect(task.foods.filter((food) => groupOf(food) === 'grow')).toHaveLength(2)
      const [a, b, c] = task.foods.filter((food) => groupOf(food) === 'green')
      expect(put(task, [a, b, null, null], c)).toEqual({ full: LUNCH_SAYS.greenFull })
    }
  })

  it('has one thing only that is missing', () => {
    for (const task of tasks<PackTask>(4)) {
      expect(task.full.filter((one) => one === null)).toHaveLength(1)
      const right = task.foods.filter((food) => 'place' in put(task, task.full, food))
      expect(right).toHaveLength(1)
      expect(groupOf(right[0])).toBe(task.key.split('-')[1])
      for (const food of task.foods) expect(task.full).not.toContain(food)
      // Everything else is a mistake, and it is said what it is good for.
      for (const food of task.foods) if (food !== right[0]) expect(put(task, task.full, food)).toHaveProperty('why')
    }
  })

  it('has two sweets in the box, and nothing else that is for now and then', () => {
    for (const { foods, right } of tasks<TakeTask>(5)) {
      expect(foods).toHaveLength(6)
      expect(right).toHaveLength(2)
      foods.forEach((food, i) => expect(groupOf(food) === 'treat').toBe(right.includes(i)))
    }
  })

  it('has one answer only to where something comes from', () => {
    for (const { what, choices, right, kind } of [...tasks<MatchTask>(6), ...tasks<MatchTask>(7)]) {
      expect(new Set(choices).size).toBe(3)
      if (kind === 'from') {
        const { from } = FROM[what as FromId]
        expect(choices[right]).toBe(from)
        if (from === 'milk') expect(choices).not.toContain('cow')
      } else {
        expect(choices).toEqual(PLACES)
        expect(choices[right]).toBe(GROWS[what as GrowsId].on)
      }
    }
  })

  it('mixes the four steps, and never lays them in order from the beginning', () => {
    for (const { cards, order } of tasks<StepsTask>(8)) {
      expect(cards.toSorted()).toEqual([0, 1, 2, 3])
      expect(cards).not.toEqual([0, 1, 2, 3])
      expect(ORDERS[order].steps).toHaveLength(4)
    }
  })

  it('packs nothing that would make somebody ill, and there are two such things on the table', () => {
    for (const task of tasks<PackTask>(9)) {
      const bad = task.foods.filter((food) => avoids(task.wish!, food))
      expect(bad.length, task.key).toBeGreaterThanOrEqual(1)
      for (const food of bad) expect(put(task, task.full, food)).toHaveProperty('why')
      for (const packed of endings(task).slice(0, 20))
        for (const food of packed) expect(avoids(task.wish!, food!)).toBe(false)
    }
  })

  it('makes a rainbow of four different colours', () => {
    for (const task of rounds(10, 12).flat() as PackTask[]) {
      expect(new Set(task.foods.map((food) => foodOf(food).colour)).size).toBe(5)
      for (const packed of endings(task).slice(0, 30))
        expect(new Set(packed.map((food) => foodOf(food!).colour)).size).toBe(4)
    }
  })

  it('packs what is on the note, and only that', () => {
    for (const task of tasks<PackTask>(11)) {
      expect(task.note).toHaveLength(4)
      expect(task.foods).toHaveLength(8)
      for (const food of task.foods) {
        expect(TO_READ).toContain(food)
        expect('place' in put(task, task.full, food)).toBe(task.note!.includes(food))
      }
    }
  })

  it('leaves for the second box what its owner eats', () => {
    for (const task of rounds(12, 12).flat() as PackTask[]) {
      expect(task.foods).toHaveLength(8)
      for (const packed of endings(task)) {
        const second = task.foods.filter((food) => !packed.includes(food))
        for (const food of task.no!) expect(second).not.toContain(food)
        expect(second.map(groupOf).toSorted()).toEqual(['grain', 'green', 'green', 'grow'])
      }
    }
  })

  it('has a line for the grown-up for everything it asks', () => {
    for (const { key } of levels.flatMap((level) => tasks(level)))
      expect(lunchLabel(key.replace('lunch:', '')), key).toBeTruthy()
    expect(lunchLabel('nothing-7')).toBeNull()
  })

  it('says short and whole sentences', () => {
    for (const text of new Set(levels.flatMap((level) => tasks(level)).flatMap(lunchWordsOf))) {
      expect(text, text).toMatch(/^[A-Z]/)
      expect(text, text).toMatch(/[.!?]$/)
      expect(text, text).not.toMatch(/undefined|null/)
      expect(text.length, text).toBeLessThan(100)
    }
  })
})
