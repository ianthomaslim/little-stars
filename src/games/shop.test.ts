import { describe, expect, it } from 'vitest'
import { GAMES } from '../data/games'
import { seededRng } from '../lib/random'
import { SALES, checkPay, countedOn, fewestCoins, makeSales, shopLevel, total, type Coin } from './shop'

describe('Star Shop', () => {
  /** The levels with one price to pay. */
  const levels = [1, 2, 3, 4, 5, 6]
  const later = GAMES.shop.levels.map((_, i) => i + 1).slice(levels.length)
  const many = (level: number) => Array.from({ length: 80 }, (_, i) => makeSales(level, seededRng(i * 7 + 1)))

  it.each(levels)('level %i: the purse can pay every price, with coins of the right kinds', (level) => {
    const { coins, prices } = shopLevel(level)
    for (let seed = 1; seed <= 80; seed++) {
      const sales = makeSales(level, seededRng(seed * 17 + level))
      expect(sales).toHaveLength(SALES)
      expect(new Set(sales.map((s) => s.item)).size).toBe(SALES)
      expect(new Set(sales.map((s) => s.price)).size).toBe(SALES)
      for (const sale of sales) {
        expect(prices).toContain(sale.price)
        expect(total(sale.best)).toBe(sale.price)
        for (const coin of sale.purse) expect(coins).toContain(coin)
        // The best way to pay is in the purse, with something left over.
        const left = [...sale.purse]
        for (const coin of sale.best) {
          const at = left.indexOf(coin)
          expect(at).toBeGreaterThanOrEqual(0)
          left.splice(at, 1)
        }
        expect(left.length).toBeGreaterThan(0)
        expect(sale.purse.length).toBeLessThanOrEqual(14)
        expect(checkPay(sale, sale.best).ok).toBe(true)
      }
    }
  })

  it('never has enough ones to pay without the bigger coins', () => {
    for (const level of levels) {
      for (let seed = 1; seed <= 40; seed++) {
        for (const sale of makeSales(level, seededRng(seed))) {
          const ones = sale.purse.filter((c) => c === 1).length
          expect(ones).toBeLessThan(sale.price)
          expect(ones).toBeLessThanOrEqual(9)
        }
      }
    }
  })

  it('pays with the fewest coins, biggest first', () => {
    expect(fewestCoins(13, [10, 5, 1])).toEqual([10, 1, 1, 1])
    expect(fewestCoins(87, [50, 20, 10, 5, 1])).toEqual([50, 20, 10, 5, 1, 1])
    expect(fewestCoins(9, [5, 1])).toEqual([5, 1, 1, 1, 1])
  })

  it('counts the coins on from the biggest', () => {
    expect(countedOn([1, 10, 1, 5])).toEqual([10, 15, 16, 17])
  })

  it('says what is on the tray when it is not the price', () => {
    const [sale] = makeSales(3, seededRng(4))
    const over: Coin[] = [10, 10, 5]
    expect(checkPay(sale, over).ok).toBe(sale.price === 25)
    expect(checkPay(sale, over).say).toContain('Too much')
    const under = checkPay(sale, [1])
    expect(under.ok).toBe(false)
    expect(under.say).toContain('That is 1.')
    expect(under.say).toContain(String(sale.price))
    // Any coins that make the price will do, not only the fewest.
    const other = makeSales(3, seededRng(9)).find((s) => s.price >= 15 && s.price % 5 === 0)
    if (other) expect(checkPay(other, other.price === 20 ? [10, 5, 5] : [5, 5, 5]).ok).toBe(true)
  })

  it.each(later)('level %i: a full round, with different things and customers', (level) => {
    for (const round of many(level)) {
      expect(round).toHaveLength(SALES)
      expect(new Set(round.flatMap((s) => s.item)).size).toBe(SALES)
      expect(new Set(round.map((s) => s.key)).size).toBe(SALES)
      if (level > 7) expect(new Set(round.map((s) => s.customer)).size).toBe(SALES)
    }
  })

  it('adds two prices without passing a ten', () => {
    for (const sale of many(7).flat()) {
      const [a, b] = sale.tags.map((t) => t.price)
      expect(sale.price).toBe(a + b)
      expect((a % 10) + (b % 10)).toBeLessThanOrEqual(9)
      expect(sale.price).toBeLessThan(30)
      expect(checkPay(sale, sale.best).ok).toBe(true)
      const one = checkPay(sale, fewestCoins(a, [10, 5, 1]))
      expect(one.ok).toBe(false)
      expect(one.say).toContain('not enough')
      // The hint does not give the answer away.
      expect(one.say).not.toContain(String(sale.price))
      const left = [...sale.purse]
      for (const coin of sale.best) left.splice(left.indexOf(coin), 1)
      expect(left).toHaveLength(sale.purse.length - sale.best.length)
      expect(left.length).toBeGreaterThan(0)
    }
  })

  it('asks how much money there is, with one right number among four', () => {
    for (const sale of many(8).flat()) {
      expect(total(sale.coins)).toBe(sale.price)
      expect(new Set(sale.numbers).size).toBe(4)
      expect(sale.numbers.filter((n) => n === sale.price)).toHaveLength(1)
      expect(Math.min(...sale.numbers)).toBeGreaterThan(0)
      expect(sale.coins.length).toBeLessThanOrEqual(7)
    }
  })

  it('has exactly one thing the money is enough for', () => {
    for (const sale of many(9).flat()) {
      expect(total(sale.coins)).toBe(sale.price)
      expect(sale.tags).toHaveLength(3)
      expect(new Set(sale.tags.map((t) => t.price)).size).toBe(3)
      expect(new Set(sale.tags.map((t) => t.item)).size).toBe(3)
      const right = sale.tags.filter((t) => t.price > sale.price === sale.dear)
      expect(right.map((t) => t.item)).toEqual([sale.item])
      expect(Math.min(...sale.tags.map((t) => t.price))).toBeGreaterThan(0)
    }
    // Neither the lowest nor the highest price is always right.
    for (const round of many(9)) expect(new Set(round.map((sale) => sale.dear)).size).toBe(2)
    for (const sale of many(9).flat()) {
      expect(sale.say).toContain(sale.dear ? 'costs too much' : 'buy')
    }
  })

  it('gives change from 10', () => {
    for (const sale of many(10).flat()) {
      const cost = sale.tags[0].price
      expect(cost + sale.price).toBe(sale.paid)
      expect(checkPay(sale, sale.best).ok).toBe(true)
      expect(total(sale.purse)).toBeGreaterThan(sale.price)
      const wrong = checkPay(sale, [5, 5])
      expect(wrong.ok).toBe(false)
      expect(wrong.say).toContain('not 10')
    }
  })
})
