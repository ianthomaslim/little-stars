import { describe, expect, it } from 'vitest'
import { EMOJI_IDS, type EmojiId } from '../data/emoji'
import { MAX_LEVEL } from '../data/games'
import { seededRng } from '../lib/random'
import { FEED_ORDERS, PLATE_SIZE, checkPlate, makeOrders, type Order } from './feed'

/** The plate as it should be handed over. */
const right = (order: Order): EmojiId[] => order.want.flatMap((w) => Array.from({ length: w.count }, () => w.food))

describe('feed munch', () => {
  it('asks for things that are on offer and fit on the plate, at every level', () => {
    for (let level = 1; level <= MAX_LEVEL.feed; level++) {
      for (let seed = 1; seed <= 80; seed++) {
        const round = makeOrders(level, seededRng(seed))
        expect(round).toHaveLength(FEED_ORDERS)
        for (const order of round) {
          const total = order.want.reduce((sum, w) => sum + w.count, 0)
          expect(total).toBeGreaterThanOrEqual(1)
          expect(total).toBeLessThanOrEqual(PLATE_SIZE)
          expect(order.have).toBeLessThan(order.want[0].count)
          for (const [i, w] of order.want.entries()) {
            expect(EMOJI_IDS).toContain(w.food)
            expect(w.count).toBeGreaterThanOrEqual(1)
            const offered = order.pile.filter((f) => f === w.food).length
            const needed = w.count - (i === 0 ? order.have : 0)
            // Always more on offer than is needed, so she has to stop at the right number.
            expect(offered).toBeGreaterThan(needed)
          }
          expect(order.pile.length).toBeLessThanOrEqual(12)
          expect(new Set(order.want.map((w) => w.food)).size).toBe(order.want.length)
          expect(order.bubble.length).toBe(order.want.length)
          expect(checkPlate(order, right(order))).toEqual({ ok: true, say: order.yum })
        }
      }
    }
  })

  it('says what is on the plate when it is not right', () => {
    const [order] = makeOrders(2, seededRng(4))
    const { food, count } = order.want[0]
    const plate = (n: number) => Array.from({ length: n }, () => food)
    expect(checkPlate(order, plate(count + 1)).ok).toBe(false)
    expect(checkPlate(order, plate(count + 1)).say).toContain('Too many')
    expect(checkPlate(order, plate(count - 1)).ok).toBe(false)
    expect(checkPlate(order, plate(count - 1)).say).toContain(`I want ${count}`)
    expect(checkPlate(order, []).say).toContain('yet')
  })

  it('wants both kinds right when two are asked for', () => {
    const [order] = makeOrders(4, seededRng(2))
    const [a, b] = order.want
    const plate = [
      ...Array.from({ length: a.count }, () => a.food),
      ...Array.from({ length: b.count + 1 }, () => b.food),
    ]
    expect(checkPlate(order, plate).ok).toBe(false)
    expect(checkPlate(order, right(order)).ok).toBe(true)
  })

  it('asks for one more and one less at level 5, and counts on from what is there at level 6', () => {
    for (const order of makeOrders(5, seededRng(6))) {
      const from = Number(order.bubble[0].label)
      expect(order.want[0].count).toBe(order.bubble[0].step === '+1' ? from + 1 : from - 1)
      expect(order.want[0].count).toBeGreaterThanOrEqual(1)
    }
    for (const order of makeOrders(6, seededRng(6))) {
      expect(order.have).toBeGreaterThanOrEqual(1)
      expect(order.want[0].count).toBeGreaterThan(order.have)
    }
  })
})
