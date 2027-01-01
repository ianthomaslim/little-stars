import { describe, expect, it } from 'vitest'
import { evenly } from '../lib/adapt'
import { seededRng } from '../lib/random'
import {
  CALLS,
  LEVELS,
  makeTopsyRound,
  over,
  PAIR_IDS,
  PAIRS,
  same,
  TELLS,
  whySay,
  wordOf,
  type TopsyTask,
} from './topsy'

const rounds = (level: number, many = 200): TopsyTask[][] =>
  Array.from({ length: many }, (_, seed) => makeTopsyRound(level, seededRng(seed * 31 + level), evenly))
const all = (level: number) => rounds(level).flat()
const every = Array.from({ length: LEVELS }, (_, i) => i + 1)

describe('topsy-turvy', () => {
  it('has two different words for every pair, and uses no word twice', () => {
    const words = PAIR_IDS.flatMap((pair) => [...PAIRS[pair].words])
    expect(new Set(words).size).toBe(words.length)
  })

  it('makes five jobs at every level, each about something else', () => {
    for (const level of every) {
      for (const round of rounds(level)) {
        expect(round).toHaveLength(5)
        // Topsy-turvy day has three kinds of day, and the pairs on it are dealt freely.
        if (level !== 5) expect(new Set(round.map(({ key }) => key)).size).toBe(5)
      }
    }
  })

  it('never shows the same card twice, and the answer is always among them', () => {
    for (const level of every) {
      for (const { cards, answers, asks } of all(level)) {
        cards.forEach((one, i) => expect(cards.findIndex((card) => same(card, one))).toBe(i))
        for (const at of answers) expect(cards[at]).toBeDefined()
        if (level !== 4) expect(answers).toHaveLength(asks.length)
      }
    }
  })

  it('turns round what goes in', () => {
    for (const level of [1, 2, 3, 7, 8, 10]) {
      for (const { goes, cards, answers, asks } of all(level)) {
        const out = cards[answers[0]]
        if (goes) expect(same(out, over(goes.side))).toBe(true)
        else expect(asks[0]).toBe(`What is the opposite of ${wordOf(over(out))}?`)
      }
    }
  })

  it('has exactly two opposites among the six, where two have to be found', () => {
    for (const { cards, answers } of all(4)) {
      const pairs = cards.flatMap((one, i) => cards.slice(i + 1).filter((card) => card.pair === one.pair))
      expect(pairs).toHaveLength(1)
      expect(same(cards[answers[0]], over(cards[answers[1]]))).toBe(true)
    }
  })

  it('calls three different things on topsy-turvy day, and explains it only once', () => {
    for (const round of rounds(5)) {
      round.forEach(({ asks, cards, answers }, i) => {
        expect(asks).toHaveLength(CALLS)
        expect(new Set(answers).size).toBe(CALLS)
        expect(asks[0].startsWith(TELLS.day)).toBe(i === 0)
        asks.forEach((ask, turn) => {
          const word = wordOf(over(cards[answers[turn]]))
          expect(ask.toLowerCase().endsWith(`${word}!`)).toBe(true)
        })
      })
    }
  })

  it('has one card that fits "not", one that was named, and one of something else', () => {
    for (const { asks, cards, answers } of all(6)) {
      const out = cards[answers[0]]
      expect(asks[0]).toBe(`The ${PAIRS[out.pair].what} is not ${wordOf(over(out))}. Which one is it?`)
      expect(cards.filter(({ pair }) => pair === out.pair)).toHaveLength(2)
    }
  })

  it('needs both halves where two things turn round', () => {
    for (const { goes, cards, answers } of all(8)) {
      expect(cards).toHaveLength(3)
      cards.forEach((card, i) => {
        if (i === answers[0]) return
        const halves = [card.size !== goes!.side.size, card.side !== goes!.side.side]
        expect(halves.filter(Boolean)).toHaveLength(1)
      })
    }
  })

  it('says what was touched, and never the answer itself', () => {
    for (const level of every) {
      for (const task of all(level)) {
        task.cards.forEach((card, at) =>
          task.asks.forEach((_, turn) => {
            if (at === task.answers[turn] || (level === 4 && task.answers.includes(at))) return
            const why = whySay(task, at, turn)
            expect(why.length).toBeGreaterThan(8)
            if (level !== 4) expect(why).not.toContain(`That is ${wordOf(task.cards[task.answers[turn]])}.`)
            if (level !== 5) expect(why).toContain(wordOf(card))
          }),
        )
      }
    }
  })
})
