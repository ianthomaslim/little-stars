import { describe, expect, it } from 'vitest'
import { EMOJI_IDS } from '../data/emoji'
import { seededRng } from '../lib/random'
import { GLYPHS, LOWER_IDS } from './glyphs'
import { LITTLE_WORDS, PICTURE_WORDS, pickWords, placeIn, wordKey } from './words'

const ALL = [...PICTURE_WORDS, ...LITTLE_WORDS]

describe('words to write', () => {
  it('are short, each once, in small letters that can all be traced', () => {
    expect(PICTURE_WORDS.length).toBeGreaterThanOrEqual(10)
    expect(new Set(ALL.map((w) => w.word)).size).toBe(ALL.length)
    for (const { word, picture } of ALL) {
      expect(word).toMatch(/^[a-z]{3}$/)
      for (const ch of word) {
        expect(LOWER_IDS).toContain(ch)
        expect(GLYPHS[ch].set).toBe('lower')
      }
      if (picture) expect(EMOJI_IDS).toContain(picture)
    }
  })

  it('takes a word with a picture and then a little word, and every word before one comes back', () => {
    const rng = seededRng(4)
    const traced: Record<string, number> = {}
    const seen: string[] = []
    for (let i = 0; i < LITTLE_WORDS.length; i++) {
      const [first, second] = pickWords(rng, traced)
      expect(first.picture).toBeDefined()
      expect(LITTLE_WORDS).toContain(second)
      for (const { word } of [first, second]) {
        expect(seen).not.toContain(word)
        seen.push(word)
        traced[wordKey(word)] = 1
      }
    }
  })

  it('knows which letter of which word is being written', () => {
    const words = [{ word: 'cat' }, { word: 'the' }]
    expect(placeIn(words, 0)).toEqual({ which: 0, letter: 0 })
    expect(placeIn(words, 2)).toEqual({ which: 0, letter: 2 })
    expect(placeIn(words, 3)).toEqual({ which: 1, letter: 0 })
    expect(placeIn(words, 5)).toEqual({ which: 1, letter: 2 })
  })
})
