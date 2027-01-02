import { describe, expect, it } from 'vitest'
import { emojiName, emojiUrl } from '../data/emoji'
import { GAMES } from '../data/games'
import { seededRng } from '../lib/random'
import { NEW_WEIGHT } from '../lib/adapt'
import { hasClip } from '../lib/clips'
import { soundClip, wordClip } from '../data/sounds'
import {
  LONG_PAIR_SPELLINGS,
  PAIR_SPELLINGS,
  TRICKY_WORDS,
  WORDS_EACH,
  WORD_PICTURES,
  makeWordRound,
  soundOfPiece,
  spelledSay,
  wordLevel,
} from './words'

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
    const { length, extras, guide, kind } = wordLevel(level)
    for (let seed = 1; seed <= 80; seed++) {
      const round = makeWordRound(level, seededRng(seed * 13 + level))
      expect(round).toHaveLength(WORDS_EACH)
      expect(new Set(round.map((s) => s.word)).size).toBe(WORDS_EACH)
      for (const spelling of round) {
        if (length) expect(spelling.word).toHaveLength(length)
        expect(spelling.guide).toBe(guide)
        const { pieces, word } = spelling
        expect(pieces.join('')).toBe(word)
        if (kind !== 'sounds') expect(pieces).toEqual(word.split(''))
        expect(spelling.tiles, word).toHaveLength(pieces.length + extras)
        // Every piece of the word is there, as many times as the word needs it.
        const left = [...spelling.tiles]
        for (const piece of pieces) {
          const at = left.indexOf(piece)
          expect(at).toBeGreaterThanOrEqual(0)
          left.splice(at, 1)
        }
        expect(left).toHaveLength(extras)
        for (const stray of left) expect(pieces).not.toContain(stray)
        expect(new Set(left).size).toBe(extras)
        expect(spelling.tiles.slice(0, pieces.length).join('')).not.toBe(word)
      }
    }
  })

  it('shows the word when it cannot be heard, and not otherwise once the letters are no longer given', () => {
    const heard = makeWordRound(2, seededRng(5), true)[0]
    expect(heard.text).not.toContain(heard.word)
    const silent = makeWordRound(2, seededRng(5), false)[0]
    expect(silent.text).toContain(silent.word)
  })

  it('has a wagon for each sound, and nothing beside them that sounds the same', () => {
    expect(PAIR_SPELLINGS.length).toBeGreaterThanOrEqual(WORDS_EACH * 3)
    expect(LONG_PAIR_SPELLINGS.length).toBeGreaterThanOrEqual(WORDS_EACH * 2)
    for (const level of [6, 7])
      for (let seed = 1; seed <= 80; seed++)
        for (const { word, pieces, sounds, tiles, picture } of makeWordRound(level, seededRng(seed))) {
          expect(
            pieces.some((piece) => piece.length === 2),
            word,
          ).toBe(true)
          expect(sounds).toHaveLength(pieces.length)
          expect(pieces.length).toBeLessThan(word.length)
          for (const sound of sounds!) expect(hasClip(soundClip(sound)), word).toBe(true)
          expect(hasClip(wordClip(picture))).toBe(true)
          for (const stray of tiles.filter((tile) => !pieces.includes(tile))) {
            expect(sounds, `${word} ${stray}`).not.toContain(soundOfPiece(stray))
            expect(hasClip(soundClip(soundOfPiece(stray)!))).toBe(true)
          }
          // Another pair of letters among them, so that the pair is not known by its length alone.
          expect(tiles.filter((tile) => tile.length === 2).length, word).toBeGreaterThanOrEqual(2)
        }
  })

  it('has each tricky word in a sentence of its own, with a picture', () => {
    const all = TRICKY_WORDS.flat()
    expect(new Set(all.map((t) => t.word)).size).toBe(all.length)
    expect(new Set(all.map((t) => t.picture)).size).toBe(all.length)
    for (const { word, before, after, picture } of all) {
      expect(word).toMatch(/^[a-z]{2,5}$/)
      expect(`${before}${word}${after}`).toMatch(/^[A-Z][A-Za-z, ]+[.?!]$/)
      // The word is there once: a second one would show how it is written.
      expect(`${before}${after}`.toLowerCase().split(/\W+/), word).not.toContain(word)
      expect(emojiUrl(picture)).not.toBe('')
    }
  })

  it('shows a new tricky word to copy, and asks for it again without the letters', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const round = makeWordRound(10, seededRng(seed), true, () => NEW_WEIGHT)
      const met = new Set<string>()
      for (const spelling of round) {
        const { word, meet, guide, sentence, say, text } = spelling
        expect(meet).toBe(!met.has(word))
        expect(guide).toBe(meet)
        expect(say).toContain(`${sentence![0]}${word}${sentence![1]}`)
        expect(text.split(/\W+/).includes(word)).toBe(meet)
        met.add(word)
      }
      expect(met.size).toBe(3)
    }
  })

  it('spells a word out letter by letter', () => {
    expect(spelledSay('cat')).toBe('C, A, T spells cat!')
  })
})
