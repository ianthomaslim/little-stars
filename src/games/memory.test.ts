import { describe, expect, it } from 'vitest'
import { seededRng } from '../lib/random'
import { balloonText, buildDeck, kindFor, memoryResult, type MemoryCard } from './memory'

describe('how a round of Memory went', () => {
  it('goes up a level when the pairs were remembered', () => {
    expect(memoryResult(6, 0, 0)).toEqual({ asked: 6, firstTry: 6, stars: 6, outcome: 'up', earned: true })
    expect(memoryResult(6, 6, 0)).toMatchObject({ outcome: 'up', earned: true })
    expect(memoryResult(6, 7, 0)).toMatchObject({ outcome: 'same', earned: true })
  })

  it('wins nothing by turning cards over without looking', () => {
    expect(memoryResult(6, 19, 0).earned).toBe(false)
  })

  it('wins nothing by following the hand, but a little help is no harm', () => {
    expect(memoryResult(6, 0, 6)).toMatchObject({ firstTry: 0, stars: 1, outcome: 'same', earned: false })
    expect(memoryResult(3, 0, 2).earned).toBe(false)
    expect(memoryResult(6, 1, 1)).toMatchObject({ outcome: 'up', earned: true })
    expect(memoryResult(6, 2, 3)).toMatchObject({ outcome: 'same', earned: true })
  })
})

describe('the balloons at the end of Memory', () => {
  /** What is on the balloons of a whole deck, whichever of two cards was turned first. */
  const balloons = (level: number) => {
    const deck = buildDeck(level, seededRng(level))
    const pairs = [...new Set(deck.map((card) => card.pair))].map((pair) => deck.filter((card) => card.pair === pair))
    for (const pair of pairs) expect(balloonText([...pair].reverse())).toBe(balloonText(pair))
    return pairs.map(balloonText)
  }

  it('shows each pair as one thing, short enough for a balloon', () => {
    const looks: Record<ReturnType<typeof kindFor>, RegExp> = {
      pictures: /^$/,
      letters: /^([A-Z])[a-z]$/,
      amounts: /^[1-9]$/,
      'make-ten': /^[0-5]\+([5-9]|10)$/,
      'number-words': /^[a-z]{3,5}$/,
      sums: /^\d+[+−]\d=\d+$/,
      'make-twenty': /^\d+\+1\d$/,
      clocks: /^\d+:[03]0$/,
    }
    for (let level = 1; level <= 11; level++) {
      for (const text of balloons(level)) expect(text ?? '').toMatch(looks[kindFor(level)])
    }
  })

  it('puts a capital before its small letter and a sum before its answer', () => {
    const card = (text: string, more: Partial<MemoryCard> = {}): MemoryCard => ({
      pair: 'a',
      visual: { kind: 'glyph', text },
      say: text,
      ...more,
    })
    expect(balloonText([card('b'), card('B')])).toBe('Bb')
    expect(balloonText([card('4', { sum: false }), card('3 + 1', { sum: true })])).toBe('3+1=4')
    expect(balloonText([card('11', { value: 11 }), card('9', { value: 9 })])).toBe('9+11')
  })
})
