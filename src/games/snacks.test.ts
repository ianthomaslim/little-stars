import { describe, expect, it } from 'vitest'
import { GAMES } from '../data/games'
import { evenly } from '../lib/adapt'
import { itemLabel } from '../lib/practice'
import { seededRng } from '../lib/random'
import {
  GENERAL,
  makeSnackRound,
  nextFor,
  sayMoney,
  SNACK_LEVELS,
  SNACKS,
  sumOf,
  wordsOf,
  writeMoney,
  type Both,
  type Change,
  type Count,
  type Find,
  type Pay,
  type Tags,
  type Who,
} from './snacks'

const every = Array.from({ length: SNACK_LEVELS }, (_, i) => i + 1)
const rounds = (level: number, count = 80) =>
  Array.from({ length: count }, (_, seed) => makeSnackRound(level, seededRng(seed + 1), evenly))
const tasks = (level: number) => rounds(level).flat()
const offers = (choices: number[], right: number) => {
  expect(new Set(choices).size).toBe(3)
  expect(choices).toContain(right)
  for (const choice of choices) expect(choice).toBeGreaterThan(0)
}

describe('money', () => {
  it('is said and written as it is in a shop', () => {
    expect([5, 70, 100, 200, 210, 350].map(writeMoney)).toEqual(['5¢', '70¢', '$1', '$2', '$2.10', '$3.50'])
    expect([5, 100, 300, 110].map(sayMoney)).toEqual(['5 cents', '1 dollar', '3 dollars', '1 dollar and 10 cents'])
  })

  it('goes in with the biggest first, and never into a dead end', () => {
    expect(nextFor(70, [10, 50, 20, 20])).toBe(50)
    expect(nextFor(60, [50, 20, 20, 20])).toBe(20)
    expect(nextFor(30, [50, 20, 20])).toBeNull()
  })
})

describe('a round of Snack Machine', () => {
  it.each(every)('has five snacks on level %i, with a label for a parent and short sentences', (level) => {
    for (const round of rounds(level)) {
      expect(round).toHaveLength(SNACKS)
      for (const task of round) {
        expect(itemLabel(task.key)).not.toBe(task.key)
        for (const words of [task.text, ...wordsOf(task)]) {
          expect(words).not.toMatch(/undefined|NaN| {2}/)
          for (const sentence of words.split(/(?<=[.!?]) /))
            expect(sentence.split(' ').length, sentence).toBeLessThanOrEqual(14)
        }
      }
    }
  })

  it('has one right coin among different ones', () => {
    for (const { coins, right, key } of [...tasks(1), ...tasks(2)] as Find[]) {
      expect(new Set(coins).size).toBe(coins.length)
      const what = key.split('-')[1]
      if (key.includes('coin')) expect(coins[right]).toBe(Number(what))
      else expect(coins[right]).toBe((what === 'more' || what === 'most' ? Math.max : Math.min)(...coins))
    }
  })

  it('can always be paid exactly, and what is counted on the way can be said', () => {
    for (const { price, start, purse, kind, wish } of [3, 5, 6, 8].flatMap(tasks) as Pay[]) {
      expect(kind).toBe('pay')
      expect(wish).toMatch(/^An? .+, please!$/)
      let [there, left] = [start, [...purse]]
      while (there < price) {
        const next = nextFor(price - there, left)
        expect(next).not.toBeNull()
        left = left.filter((_, i) => i !== left.indexOf(next!))
        there += next!
        expect(GENERAL).toContain(`${sayMoney(there)}.`)
      }
      expect(there).toBe(price)
      // There is more than enough, or putting everything in would do.
      expect(start + sumOf(purse)).toBeGreaterThan(price)
    }
  })

  it('can say every sum she can come to, in whatever order she puts it in', () => {
    for (const { price, start, purse } of [3, 5, 6, 8].flatMap((level) => rounds(level, 12).flat()) as Pay[]) {
      let sums = new Set([start])
      for (const one of purse) sums = new Set([...sums, ...[...sums].map((sum) => sum + one)])
      for (const sum of sums) if (sum > start && sum <= price) expect(GENERAL).toContain(`${sayMoney(sum)}.`)
    }
  })

  it('counts coins that are not more than a dollar, and compares two hands', () => {
    for (const task of tasks(4) as (Count | Who)[]) {
      if (task.kind === 'count') {
        expect(sumOf(task.coins)).toBe(task.right)
        expect(task.right).toBeLessThanOrEqual(100)
        expect(task.coins).toHaveLength(Number(task.key.at(-1)))
        offers(task.choices, task.right)
        continue
      }
      const [a, b] = task.heaps.map(sumOf)
      expect(a).not.toBe(b)
      expect(task.right).toBe(a > b ? 0 : 1)
      const more = task.heaps[0].length > task.heaps[1].length ? 0 : 1
      expect(task.right === more).toBe(task.key.endsWith('many'))
    }
  })

  it('has the named price once, and next to it prices that are easily mixed up', () => {
    for (const { tags, right, key } of tasks(7) as Tags[]) {
      const prices = tags.map(({ price }) => price)
      expect(prices[right]).toBe(Number(key.split('-')[1]))
      expect(new Set(prices).size).toBe(4)
      expect(new Set(tags.map(({ snack }) => snack)).size).toBe(4)
    }
  })

  it('gives back what is left', () => {
    for (const { paid, price, right, back, choices } of tasks(9) as Change[]) {
      expect(price + right).toBe(paid)
      expect(sumOf(back)).toBe(right)
      offers(choices, right)
    }
  })

  it('adds two prices, and knows what the money is enough for', () => {
    for (const task of tasks(10) as (Both | Tags)[]) {
      if (task.kind === 'both') {
        expect(task.tags[0].price + task.tags[1].price).toBe(task.right)
        offers(task.choices, task.right)
        continue
      }
      const have = sumOf(task.have)
      const dear = task.key.endsWith('dear')
      for (const [i, { price }] of task.tags.entries()) {
        expect(price).not.toBe(have)
        expect(price > have).toBe((i === task.right) === dear)
      }
    }
  })

  it('has as many levels as it says', () => {
    expect(GAMES.snacks.levels).toHaveLength(SNACK_LEVELS)
  })
})
