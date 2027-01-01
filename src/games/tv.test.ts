import { describe, expect, it } from 'vitest'
import { AGES, ANIMALS, FAMILY, HAVES, RIDDLES, TASTES, TV_CLIPS } from '../data/tv'
import { evenly, NEW_WEIGHT } from '../lib/adapt'
import { seededRng } from '../lib/random'
import { itemLabel } from '../lib/practice'
import { kindOf, makeTvRound, mixed, SHOWS, tilesOf, TV_LEVELS, TV_TELLS, type TvTask } from './tv'

const every = Array.from({ length: TV_LEVELS }, (_, i) => i + 1)
const rounds = (level: number, count = 60, weigh = evenly) =>
  Array.from({ length: count }, (_, seed) => makeTvRound(level, seededRng(seed + 1), weigh))
const tasks = (level: number) => rounds(level).flat()
const wanted = (task: TvTask) => task.cards.filter(({ id }) => task.wants.includes(id))

describe('a round of Panda TV', () => {
  it.each(every)('has five guests on level %i, each with something else to say', (level) => {
    for (const round of rounds(level)) {
      expect(round).toHaveLength(SHOWS)
      // A word can come twice while it is new; the questions of the last levels have five kinds in all.
      expect(new Set(round.map(({ says }) => says.clip)).size).toBeGreaterThanOrEqual(level === 10 ? 1 : 4)
      for (const task of round) expect(task.guide).toBe(`tv:${kindOf(level)}`)
    }
  })

  it.each(every)('has cards on level %i that differ, and the right ones among them', (level) => {
    for (const { cards, wants, kind } of tasks(level)) {
      expect(new Set(cards.map(({ id }) => id)).size).toBe(cards.length)
      expect(wants.every((id) => cards.some((card) => card.id === id))).toBe(true)
      if (kind !== 'age' && kind !== 'me') expect(cards.length).toBeGreaterThan(wants.length)
    }
  })

  it('never has a guest who says something about its own kind, except who it is', () => {
    for (const level of [2, 4, 6, 7])
      for (const { guest, cards } of tasks(level)) expect(cards.map(({ look }) => look.emoji)).not.toContain(guest)
  })

  it('has the animal itself behind the curtain', () => {
    for (const task of [...tasks(1), ...tasks(9)]) expect(wanted(task)[0].look.emoji).toBe(task.guest)
  })

  it('shows a word first that is new, and only then', () => {
    expect(tasks(1).some(({ meet }) => meet)).toBe(false)
    const fresh = rounds(5, 20, () => NEW_WEIGHT)
    for (const round of fresh) {
      const met = new Set<string>()
      for (const task of round) {
        expect(Boolean(task.meet)).toBe(!met.has(task.key))
        met.add(task.key)
      }
    }
  })
})

describe('what is asked', () => {
  it('counts three to ten candles, the fewest first', () => {
    for (const round of rounds(3)) {
      const years = round.map(({ candles }) => candles!)
      expect(years).toEqual([...years].sort((a, b) => a - b))
      expect(Math.min(...years)).toBeGreaterThanOrEqual(3)
      expect(Math.max(...years)).toBeLessThanOrEqual(10)
    }
  })

  it('crosses how many and what, so that both have to be heard', () => {
    for (const task of tasks(6)) {
      const [right] = wanted(task)
      const same = (one: 'count' | 'word') => task.cards.filter((card) => card[one] === right[one])
      expect(same('count')).toHaveLength(2)
      expect(same('word')).toHaveLength(2)
    }
  })

  it('has one answer to each question', () => {
    for (const { about, cards } of tasks(8)) {
      expect(cards.filter(({ id }) => id.startsWith(`${about}-`))).toHaveLength(1)
      expect(cards.every(({ said }) => said)).toBe(true)
    }
  })

  it('never puts an animal beside a riddle that fits it as well', () => {
    for (const { wants, cards } of tasks(9)) {
      const { never } = RIDDLES.find(({ word }) => word.id === wants[0])!
      for (const { word } of cards) expect(never.includes(word.hanzi) && word.id !== wants[0]).toBe(false)
    }
  })

  it('lets her say every kind of thing about herself, in words of three cards', () => {
    for (const round of rounds(10)) {
      expect(new Set(round.map(({ about }) => about)).size).toBe(SHOWS)
      for (const { about, cards } of round)
        for (const card of cards) {
          const tiles = tilesOf(about, card)
          expect(`${tiles.map(({ hanzi }) => hanzi).join('')}。`).toBe(card.said!.hanzi)
          const order = mixed(seededRng(3), tiles)
          expect(order).not.toEqual(tiles)
          expect(new Set(order)).toEqual(new Set(tiles))
        }
    }
  })
})

describe('the sentences', () => {
  it('are written with a full stop, and in pinyin for a grown-up', () => {
    for (const { said } of [...ANIMALS, ...FAMILY, ...HAVES, ...TASTES, ...RIDDLES, ...AGES]) {
      expect(said.hanzi).toMatch(/^[\u4e00-\u9fff]+(，[\u4e00-\u9fff]+)?。$/)
      expect(said.pinyin).toMatch(/^[A-Z][^\d]+\.$/)
      // As many sounds as characters.
      const sounds = said.clip.slice(2).match(/[a-z]+\d/g)!
      expect(sounds).toHaveLength(said.hanzi.replace(/[，。]/g, '').length)
    }
  })

  it('have a recording each, named once', () => {
    expect(new Set(TV_CLIPS.map(({ clip }) => clip)).size).toBe(TV_CLIPS.length)
    const clips = new Set(TV_CLIPS.map(({ clip }) => clip))
    for (const level of every)
      for (const { ask, says, cards, about } of tasks(level)) {
        expect(clips).toContain(ask.clip)
        expect(clips).toContain(says.clip)
        for (const card of cards) {
          if (card.said) expect(clips).toContain(card.said.clip)
          if (level === 10) for (const { clip } of tilesOf(about, card)) expect(clip).toMatch(/^z-/)
        }
      }
  })

  it('have a name for a parent', () => {
    for (const level of every)
      for (const { key } of tasks(level))
        expect(itemLabel(key)).toMatch(/^Chinese (word|sentences|questions|about|riddles)/)
  })

  it('are explained in short English sentences', () => {
    for (const text of Object.values(TV_TELLS))
      for (const sentence of text.split(/[.!?]/)) expect(sentence.trim().split(' ').length).toBeLessThanOrEqual(12)
  })
})
