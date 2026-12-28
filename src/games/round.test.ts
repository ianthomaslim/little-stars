import { describe, expect, it } from 'vitest'
import { QUIZ_GAME_IDS } from '../data/games'
import { seededRng } from '../lib/random'
import { makeRound } from './index'
import { RUSH_LIMIT, movedAbout, roundScore } from './round'

describe('a question that comes back', () => {
  it('keeps its words, its choices and its answer', () => {
    for (const game of QUIZ_GAME_IDS) {
      for (let seed = 1; seed <= 40; seed++) {
        const rng = seededRng(seed)
        const level = 1 + (seed % 6)
        for (const question of makeRound(game, level, { rng, voice: true, weight: () => 1 })) {
          const again = movedAbout(question, rng)
          expect(again.choices.map((c) => c.key).sort()).toEqual(question.choices.map((c) => c.key).sort())
          expect(again.choices[again.answer].key).toBe(question.choices[question.answer].key)
          expect(again.say).toBe(question.say)
          expect(again.coach).toBe(question.coach)
        }
      }
    }
  })

  it('puts the answer anywhere, the old place included, so that its place gives nothing away', () => {
    const rng = seededRng(7)
    const [question] = makeRound('numbers', 3, { rng, voice: true, weight: () => 1 })
    const places = new Set<number>()
    for (let i = 0; i < 200; i++) places.add(movedAbout(question, rng).answer)
    expect(places.size).toBe(question.choices.length)
  })
})

describe('what a round earns', () => {
  it('is a star for each question answered by herself, and the sticker for two in three', () => {
    expect(roundScore(6, 6, 0)).toEqual({ stars: 6, earned: true })
    expect(roundScore(6, 4, 0)).toEqual({ stars: 4, earned: true })
    expect(roundScore(6, 3, 0)).toEqual({ stars: 3, earned: false })
    expect(roundScore(6, 0, 0)).toEqual({ stars: 0, earned: false })
    expect(roundScore(5, 4, 0)).toEqual({ stars: 4, earned: true })
    expect(roundScore(5, 3, 0)).toEqual({ stars: 3, earned: false })
  })

  it('is nothing for a round of hurried guesses, however many came out right', () => {
    expect(roundScore(6, 6, RUSH_LIMIT - 1)).toEqual({ stars: 6, earned: true })
    expect(roundScore(6, 6, RUSH_LIMIT)).toEqual({ stars: 0, earned: false, wild: true })
  })

  it('is nothing for a round with no questions in it', () => {
    expect(roundScore(0, 0, 0)).toEqual({ stars: 0, earned: false })
  })
})
