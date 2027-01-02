import { describe, expect, it } from 'vitest'
import { FIRST_STICKERS, STICKERS } from '../data/stickers'
import { seededRng } from './random'
import { finishRound, getState, resetProgress } from './store'

describe('the very first sticker', () => {
  it('is a friend, and one of the book', () => {
    expect(FIRST_STICKERS.every((id) => STICKERS.includes(id))).toBe(true)
    for (let seed = 1; seed <= 30; seed++) {
      resetProgress()
      const won = { asked: 5, firstTry: 5, stars: 3, outcome: 'same', earned: true } as const
      const { sticker } = finishRound('pop', won, seededRng(seed))
      expect(FIRST_STICKERS).toContain(sticker)
      finishRound('pop', won, seededRng(seed))
      expect(new Set(getState().stickers).size).toBe(2)
    }
  })
})
