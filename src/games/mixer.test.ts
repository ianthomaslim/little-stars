import { describe, expect, it } from 'vitest'
import { READ_WORDS, ODD, partPic, partsOf, picUrl, withArticle, wordFrom, WORD_IDS, wordPic } from '../data/mixer'
import { evenly } from '../lib/adapt'
import { itemLabel } from '../lib/practice'
import { seededRng } from '../lib/random'
import { makeMixerRound, MIXER_LEVELS, MIXES, wordsOf, type Guess, type Label, type Make } from './mixer'

const every = Array.from({ length: MIXER_LEVELS }, (_, i) => i + 1)
const rounds = (level: number, count = 80) =>
  Array.from({ length: count }, (_, seed) => makeMixerRound(level, seededRng(seed + 1), evenly))
const tasks = (level: number) => rounds(level).flat()

describe('the words', () => {
  it('are each written as their two parts, one after the other', () => {
    for (const word of WORD_IDS) expect(partsOf(word).join('')).toBe(word)
  })

  it('have a picture each, and every part has one too', () => {
    for (const word of WORD_IDS) {
      expect(picUrl(wordPic(word)), word).toBeTruthy()
      for (const part of partsOf(word)) expect(picUrl(partPic(part)), part).toBeTruthy()
    }
    const pictures = WORD_IDS.map(wordPic)
    expect(new Set(pictures).size).toBe(pictures.length)
  })

  it('are short enough to read, where they are read', () => {
    for (const word of READ_WORDS) for (const part of partsOf(word)) expect(part.length, part).toBeLessThanOrEqual(6)
  })

  it('have the right little word before them', () => {
    expect(withArticle('eggcup')).toBe('an eggcup')
    expect(withArticle('sunflower')).toBe('a sunflower')
    expect(withArticle('sunglasses')).toBe('sunglasses')
  })

  it('never show her a wrong word for many', () => {
    for (const { one, many, trap } of ODD) {
      expect(many).not.toBe(trap)
      expect([`${one}s`, `${one}es`]).not.toContain(trap)
    }
  })
})

describe('a round of Word Mixer', () => {
  it.each(every)('has five on level %i, with a label for a parent and short sentences', (level) => {
    for (const round of rounds(level)) {
      expect(round).toHaveLength(MIXES)
      expect(new Set(round.map(({ key }) => key)).size).toBe(MIXES)
      for (const task of round) {
        expect(itemLabel(task.key)).not.toBe(task.key)
        expect(picUrl(task.made.pic)).toBeTruthy()
        for (const words of [task.text, ...wordsOf(task)]) {
          expect(words).not.toMatch(/undefined|NaN| {2}/)
          for (const sentence of words.split(/(?<=[.!?]) /)) {
            expect(sentence.split(' ').length, sentence).toBeLessThanOrEqual(14)
          }
        }
      }
    }
  })

  it.each([1, 2, 5])('gives her cards for one word only, on level %i', (level) => {
    for (const { word, tiles, written } of tasks(level) as Make[]) {
      expect(tiles).toHaveLength(level === 1 ? 3 : 4)
      expect(new Set(tiles).size).toBe(tiles.length)
      expect(written).toBe(level === 5)
      const words = tiles.flatMap((a) => tiles.flatMap((b) => wordFrom(a, b) ?? []))
      expect(words).toEqual([word])
      expect(new Set(tiles.map(partPic)).size).toBe(tiles.length)
    }
  })

  it('asks for what comes out, and for what is missing, with one right answer', () => {
    for (const { word, inside, choices, right } of [...tasks(3), ...tasks(4)] as Guess[]) {
      expect(new Set(choices.map(({ name }) => name)).size).toBe(3)
      const gap = inside.indexOf(null)
      if (gap < 0) expect(choices[right].name).toBe(word)
      else expect(inside.map((part) => part ?? choices[right].name).join('')).toBe(word)
      if (gap >= 0) {
        const fits = choices.filter(({ name }) =>
          WORD_IDS.includes(inside.map((part) => part ?? name).join('') as (typeof WORD_IDS)[number]),
        )
        expect(fits).toHaveLength(1)
      }
    }
  })

  it('has the word for many, for now and for yesterday among different cards', () => {
    for (const level of [6, 7, 8, 9, 10]) {
      for (const { labels, right, made, stem, scene } of tasks(level) as Label[]) {
        expect(new Set(labels).size).toBe(labels.length)
        expect(stem + labels[right]).toBe(made.word)
        expect(scene).toBe(level < 9 ? 'many' : level === 9 ? 'now' : 'before')
      }
    }
  })
})
