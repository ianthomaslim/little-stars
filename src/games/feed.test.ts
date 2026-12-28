import { describe, expect, it } from 'vitest'
import { EMOJI_IDS, type EmojiId } from '../data/emoji'
import { MAX_LEVEL } from '../data/games'
import { seededRng } from '../lib/random'
import {
  FEED_ORDERS,
  PLATE_SIZE,
  amountOf,
  checkPlate,
  courseOf,
  makeOrders,
  nextPlace,
  type Order,
  type Piece,
} from './feed'

/** The plate as it should be handed over. */
const right = (order: Order): Piece[] =>
  courseOf(order).flatMap(({ food, ten, count }) => Array.from({ length: count }, () => ({ food, ten })))
const some = (food: EmojiId, n: number): Piece[] => Array.from({ length: n }, () => ({ food }))

describe('feed munch', () => {
  it('asks for things that are on offer and fit on the plate, at every level', () => {
    for (let level = 1; level <= MAX_LEVEL.feed; level++) {
      for (let seed = 1; seed <= 80; seed++) {
        const round = makeOrders(level, seededRng(seed))
        expect(round).toHaveLength(FEED_ORDERS)
        for (const order of round) {
          const total = right(order).length
          expect(total).toBeGreaterThanOrEqual(1)
          expect(total).toBeLessThanOrEqual(PLATE_SIZE)
          expect(order.have).toBeLessThan(order.want[0].count)
          for (const [i, w] of order.want.entries()) {
            expect(EMOJI_IDS).toContain(w.food)
            expect(w.count).toBeGreaterThanOrEqual(1)
            const offered = order.pile.filter((f) => f === w.food).length
            const needed = (order.boxes ? w.count % 10 : w.count) - (i === 0 ? order.have : 0)
            // Always more on offer than is needed, so she has to stop at the right number.
            expect(offered).toBeGreaterThan(needed)
          }
          expect(order.pile.length + (order.boxes ?? 0)).toBeLessThanOrEqual(12)
          expect(new Set(order.want.map((w) => w.food)).size).toBe(order.want.length)
          expect(order.bubble).toHaveLength(order.want.length + (order.whole ? 1 : 0))
          expect(checkPlate(order, right(order))).toEqual({ ok: true, say: order.yum })
        }
      }
    }
  })

  it('says what is on the plate when it is not right', () => {
    const [order] = makeOrders(2, seededRng(4))
    const { food, count } = order.want[0]
    const plate = (n: number) => some(food, n)
    expect(checkPlate(order, plate(count + 1)).ok).toBe(false)
    expect(checkPlate(order, plate(count + 1)).say).toContain('Too many')
    expect(checkPlate(order, plate(count - 1)).ok).toBe(false)
    expect(checkPlate(order, plate(count - 1)).say).toContain(`I want ${count}`)
    expect(checkPlate(order, []).say).toContain('yet')
  })

  it('wants both kinds right when two are asked for', () => {
    const [order] = makeOrders(4, seededRng(2))
    const [a, b] = order.want
    const plate = [...some(a.food, a.count), ...some(b.food, b.count + 1)]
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

  it('asks for three different foods, for doubles, and for the rest of a number', () => {
    for (let seed = 1; seed <= 60; seed++) {
      for (const { want } of makeOrders(7, seededRng(seed))) {
        expect(new Set(want.map((w) => w.food)).size).toBe(3)
        expect(new Set(want.map((w) => w.count)).size).toBeGreaterThan(1)
      }
      for (const order of makeOrders(8, seededRng(seed))) {
        const n = Number(order.bubble[0].label)
        expect(order.want[0].count).toBe(2 * n)
        expect(order.say).toContain(`Double ${n}`)
        // Filled in pairs, so a double ends with both rows as long.
        const taken = new Set<number>()
        for (let i = 0; i < 2 * n; i++) taken.add(nextPlace(order, taken)!)
        const top = [...taken].filter((at) => at < 5)
        expect([...taken].filter((at) => at >= 5).map((at) => at - 5)).toEqual(top)
      }
      for (const order of makeOrders(9, seededRng(seed))) {
        const [a, b] = order.want
        expect(a.count + b.count).toBe(order.whole)
        expect(order.say).toContain(`I want ${order.whole} things`)
        // The number she has to find is never said.
        if (b.count !== a.count && b.count !== order.whole)
          expect(order.say).not.toMatch(new RegExp(`\\b${b.count}\\b`))
        const more = checkPlate(order, [...some(a.food, a.count), ...some(b.food, b.count + 1)])
        expect(more.say).toBe(
          `${a.count} and ${b.count + 1} make ${order.whole! + 1}. I want ${order.whole} altogether.`,
        )
      }
    }
  })

  it('counts a box as ten, and there is no other way to make the number', () => {
    for (let seed = 1; seed <= 60; seed++)
      for (const order of makeOrders(10, seededRng(seed))) {
        const [{ food, count }] = order.want
        expect(amountOf(right(order), food)).toBe(count)
        expect(order.pile.length).toBeLessThan(10)
        const boxes = Math.floor(count / 10)
        expect(boxes).toBeLessThan(order.boxes!)
        // Ones for tens: 14 with four boxes and one piece is not 14.
        expect(checkPlate(order, [...some(food, boxes), { food, ten: true }]).ok).toBe(boxes === 1 && count === 11)
        expect(checkPlate(order, some(food, count % 10)).say).toMatch(
          /I want \d+: (a box|2 boxes) of ten and \d more\./,
        )
      }
  })
})
