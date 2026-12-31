import { describe, expect, it } from 'vitest'
import { EMOJI_IDS } from '../data/emoji'
import {
  basesFor,
  baseOf,
  cleanDish,
  DISHES,
  freshDish,
  isDrawn,
  MOST_PARTS,
  MOST_TOPS,
  onto,
  partAt,
  roomFor,
  topAt,
  toppingsFor,
  type Made,
} from './kitchen'

/** A dish as high as it goes. */
const full = (dish: Made['dish']): Made => {
  const made = freshDish(dish)
  return { ...made, parts: Array.from({ length: MOST_PARTS[dish] }, () => made.parts[0]) }
}

describe('the little kitchen', () => {
  it('has a picture and a name for everything there is to put on', () => {
    for (const dish of DISHES) {
      expect(toppingsFor(dish)).toHaveLength(12)
      for (const id of toppingsFor(dish)) expect(isDrawn(id) || EMOJI_IDS.includes(id)).toBe(true)
      for (const id of basesFor(dish)) expect(baseOf(id).name).toBeTruthy()
    }
  })

  it('puts whatever she drops on the food, wherever she taps', () => {
    for (const dish of DISHES)
      for (const made of [freshDish(dish), full(dish)])
        for (let x = 0; x <= 100; x += 4)
          for (let y = 0; y <= 100; y += 4) {
            const at = onto(made, x, y)
            expect(partAt(made, at.x, at.y), `${dish} ${x},${y}`).toBeGreaterThanOrEqual(0)
            // On the food already: it stays where she put it.
            if (partAt(made, x, y) >= 0 && dish !== 'pizza') expect(at).toEqual({ x, y })
          }
  })

  it('grows by one tier or scoop at a time, and stays in the picture', () => {
    for (const dish of DISHES) {
      let made = freshDish(dish)
      for (let room = roomFor(made); room; room = roomFor(made)) {
        expect(room.y).toBeGreaterThan(5)
        // The empty place is above the food, where nothing else is to be tapped.
        expect(partAt(made, room.x, room.y - 6)).toBe(-1)
        made = { ...made, parts: [...made.parts, made.parts[0]] }
      }
      expect(made.parts).toHaveLength(MOST_PARTS[dish])
    }
  })

  it('finds the thing under her finger, the last one first', () => {
    const made: Made = {
      ...freshDish('cake'),
      tops: [
        { id: 'strawberry', x: 40, y: 60, turn: 0 },
        { id: 'cherries', x: 42, y: 60, turn: 0 },
        { id: 'candle', x: 60, y: 50, turn: 0, lit: true },
      ],
    }
    expect(topAt(made, 41, 60)).toBe(1)
    expect(topAt(made, 36, 60)).toBe(0)
    // A candle is tall: it is taken by its flame too.
    expect(topAt(made, 60, 42)).toBe(2)
    expect(topAt(made, 10, 10)).toBe(-1)
  })

  it('takes back a dish that was kept, and only what makes sense of it', () => {
    const made: Made = { ...freshDish('icecream'), tops: [{ id: 'cherries', x: 50, y: 40, turn: 4 }] }
    expect(cleanDish(JSON.parse(JSON.stringify(made)))).toEqual(made)
    for (const odd of [
      null,
      7,
      {},
      { dish: 'soup', parts: ['x'], tops: [] },
      { dish: 'cake', parts: ['mud'], tops: [] },
    ])
      expect(cleanDish(odd)).toBeNull()
    const messy = cleanDish({
      dish: 'pizza',
      parts: ['tomato', 'cheese'],
      tops: [
        { id: 'cookie', x: 5, y: 5 },
        { id: 'olive', x: 500, y: 5 },
        { id: 'olive', x: 50, y: 5 },
        ...Array.from({ length: 200 }, () => ({ id: 'basil', x: 50, y: 50, turn: 'x' })),
      ],
    })!
    expect(messy.parts).toEqual(['tomato'])
    expect(messy.tops[0]).toEqual({ id: 'olive', x: 50, y: 5, turn: 0 })
    expect(messy.tops).toHaveLength(MOST_TOPS)
  })
})
