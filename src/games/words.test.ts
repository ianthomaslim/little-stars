import { describe, expect, it } from 'vitest'
import { emojiName, emojiUrl } from '../data/emoji'
import { GAMES } from '../data/games'
import { seededRng } from '../lib/random'
import { WORDS_EACH, WORD_PICTURES, makeWordRound, spelledSay, wordLevel } from './words'

describe('Word Train', () => {
  it('uses pictures that exist and whose name is a plain word of the right length', () => {
    for (const length of [3, 4, 5] as const) {
      const list = WORD_PICTURES[length]
      expect(new Set(list).size).toBe(list.length)
      expect(list.length).toBeGreaterThanOrEqual(WORDS_EACH * 3)
      for (const picture of list) {
        const word = emojiName(picture)
        expect(word).toMatch(/^[a-z]+$/)
        expect(word).toHaveLength(length)
        expect(emojiUrl(picture)).not.toBe('')
      }
    }
  })

  const levels = GAMES.words.levels.map((_, i) => i + 1)

  it.each(levels)('level %i: the tiles hold the word, are mixed up, and the strays do not belong', (level) => {
    const { length, extras, guide } = wordLevel(level)
    for (let seed = 1; seed <= 80; seed++) {
      const round = makeWordRound(level, seededRng(seed * 13 + level))
      expect(round).toHaveLength(WORDS_EACH)
      expect(new Set(round.map((s) => s.word)).size).toBe(WORDS_EACH)
      for (const spelling of round) {
        expect(spelling.word).toHaveLength(length)
        expect(spelling.guide).toBe(guide)
        expect(spelling.tiles).toHaveLength(length + extras)
        // Every letter of the word is there, as many times as the word needs it.
        const left = [...spelling.tiles]
        for (const letter of spelling.word) {
          const at = left.indexOf(letter)
          expect(at).toBeGreaterThanOrEqual(0)
          left.splice(at, 1)
        }
        expect(left).toHaveLength(extras)
        for (const stray of left) expect(spelling.word).not.toContain(stray)
        expect(new Set(left).size).toBe(extras)
        expect(spelling.tiles.slice(0, length).join('')).not.toBe(spelling.word)
      }
    }
  })

  it('shows the word when it cannot be heard, and not otherwise once the letters are no longer given', () => {
    const heard = makeWordRound(2, seededRng(5), true)[0]
    expect(heard.text).not.toContain(heard.word)
    const silent = makeWordRound(2, seededRng(5), false)[0]
    expect(silent.text).toContain(silent.word)
  })

  it('spells a word out letter by letter', () => {
    expect(spelledSay('cat')).toBe('C, A, T spells cat!')
  })
})
