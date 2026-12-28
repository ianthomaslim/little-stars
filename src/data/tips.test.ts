import { describe, expect, it } from 'vitest'
import { GAMES, GAME_IDS } from './games'
import { TIPS } from './tips'

describe('the tips', () => {
  it.each(GAME_IDS)('%s: one for every level, short and in plain words', (game) => {
    expect(TIPS[game]).toHaveLength(GAMES[game].levels.length)
    for (const tip of TIPS[game]) {
      expect(tip).toMatch(/^[A-Z0-9].*[.!?]$/)
      expect(tip.length, tip).toBeLessThanOrEqual(84)
      // Signs are not read aloud the way they are meant.
      expect(tip, tip).not.toMatch(/[+×−=–]/)
    }
  })
})
