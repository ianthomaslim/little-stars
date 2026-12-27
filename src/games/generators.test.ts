import { describe, expect, it } from 'vitest'
import { EMOJI_IDS, emojiName } from '../data/emoji'
import { GAMES, QUIZ_GAME_IDS, ROUND_LENGTH } from '../data/games'
import { LETTER_PICTURES } from '../data/letters'
import { seededRng } from '../lib/random'
import { GENERATORS, makeRound } from './index'
import { repeats } from './patterns'
import { visualKey, type Question, type Visual } from './types'

const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1)

/** Many questions made straight from one level (no warm-up from the level below). */
function rounds(game: (typeof QUIZ_GAME_IDS)[number], level: number, voice = true): Question[] {
  return SEEDS.flatMap((seed) => {
    const rng = seededRng(seed)
    const used = new Set<string>()
    let last: string | null = null
    return Array.from({ length: ROUND_LENGTH }, () => {
      const q = GENERATORS[game](level, { rng, voice, weight: () => 1, used, last })
      used.add(q.topic)
      last = q.topic
      return q
    })
  })
}

function groupSize(v: Visual): number {
  return v.kind === 'group' ? v.count : 1
}

describe.each(QUIZ_GAME_IDS)('%s', (game) => {
  const levels = GAMES[game].levels.map((_, i) => i + 1)

  it.each(levels)('level %i builds full rounds of well-formed questions', (level) => {
    for (const seed of SEEDS) {
      expect(makeRound(game, level, { rng: seededRng(seed), voice: true, weight: () => 1 })).toHaveLength(ROUND_LENGTH)
    }
    for (const q of rounds(game, level)) {
      expect(q.choices.length).toBeGreaterThanOrEqual(2)
      expect(q.choices.length).toBeLessThanOrEqual(4)
      expect(q.answer).toBeGreaterThanOrEqual(0)
      expect(q.answer).toBeLessThan(q.choices.length)
      expect(q.text).not.toBe('')
      expect(q.say).not.toBe('')
      expect(q.correctSay).not.toMatch(/undefined|NaN/)
      expect(q.say).not.toMatch(/undefined|NaN/)
      // Choice keys are unique, and nothing else looks the same as the right answer.
      expect(new Set(q.choices.map((c) => c.key)).size).toBe(q.choices.length)
      const right = visualKey(q.choices[q.answer].visual)
      expect(q.choices.filter((c) => visualKey(c.visual) === right)).toHaveLength(1)
    }
  })

  it.each(levels)('level %i never asks the same thing twice in a row', (level) => {
    for (const seed of SEEDS) {
      const round = makeRound(game, level, { rng: seededRng(seed), voice: true, weight: () => 1 })
      // Skip the warm-up: it comes from the level below and may share a topic.
      for (let i = 2; i < round.length; i++) expect(round[i].topic).not.toBe(round[i - 1].topic)
    }
  })
})

describe('letters', () => {
  it('hides the letter when it is meant to be heard, and shows it when there is no voice', () => {
    for (const level of [2, 3, 4, 5]) {
      // The first question of a round is a warm-up from the level below.
      const heard = makeRound('letters', level, { rng: seededRng(7), voice: true, weight: () => 1 }).slice(1)
      for (const q of heard) expect(q.stimulus.kind).toBe('none')
      const silent = makeRound('letters', level, { rng: seededRng(7), voice: false, weight: () => 1 })
      for (const q of silent) expect(q.stimulus.kind).toBe('visual')
    }
  })

  it('offers small letters when asking for a small letter', () => {
    for (const q of rounds('letters', 6)) {
      for (const c of q.choices) expect(visualKey(c.visual)).toMatch(/^g:[a-z]$/)
    }
  })

  it('only uses pictures whose spoken name starts with the letter', () => {
    for (const [letter, pictures] of Object.entries(LETTER_PICTURES)) {
      for (const id of pictures) expect(emojiName(id)[0].toUpperCase()).toBe(letter)
    }
  })

  it('never offers a wrong picture that starts with the same sound', () => {
    for (const q of rounds('letters', 7)) {
      const letter = q.topic.slice(-1)
      const sameSound = letter === 'C' || letter === 'K' || letter === 'Q' ? ['C', 'K', 'Q'] : [letter]
      q.choices.forEach((c, i) => {
        if (i === q.answer || c.visual.kind !== 'emoji') return
        expect(sameSound).not.toContain(emojiName(c.visual.id)[0].toUpperCase())
      })
    }
  })
})

describe('numbers', () => {
  it('counts within the range for each level', () => {
    const limits: [number, number, number][] = [
      [1, 1, 3],
      [2, 1, 5],
      [3, 1, 10],
    ]
    for (const [level, min, max] of limits) {
      for (const q of rounds('numbers', level)) {
        if (q.stimulus.kind !== 'count') throw new Error('expected a counting question')
        expect(q.stimulus.count).toBeGreaterThanOrEqual(min)
        expect(q.stimulus.count).toBeLessThanOrEqual(max)
        expect(q.choices[q.answer].key).toBe(String(q.stimulus.count))
      }
    }
  })

  it('adds up correctly and stays within the total for the level', () => {
    for (const [level, max] of [
      [7, 5],
      [8, 10],
    ]) {
      for (const q of rounds('numbers', level)) {
        if (q.stimulus.kind !== 'sum') throw new Error('expected an adding question')
        const total = q.stimulus.a + q.stimulus.b
        expect(total).toBeLessThanOrEqual(max)
        expect(q.choices[q.answer].key).toBe(String(total))
      }
    }
  })

  it('never offers a number already showing in a "what comes next" row', () => {
    for (const q of rounds('numbers', 6)) {
      if (q.stimulus.kind !== 'sequence') throw new Error('expected a sequence')
      const shown = q.stimulus.items.filter((v) => v !== null).map((v) => visualKey(v))
      for (const c of q.choices) expect(shown).not.toContain(visualKey(c.visual))
      const numbers = shown.map((k) => Number(k.slice(2)))
      expect(q.choices[q.answer].key).toBe(String(numbers[numbers.length - 1] + 1))
    }
  })

  it('hides the number when it is meant to be heard', () => {
    for (const q of makeRound('numbers', 5, { rng: seededRng(3), voice: true, weight: () => 1 }).slice(1)) {
      expect(q.stimulus.kind).toBe('none')
      expect(q.text).not.toMatch(/\d/)
    }
  })
})

describe('patterns', () => {
  it('has one gap, and the right answer continues the repeat', () => {
    for (const level of [1, 2, 3, 4, 5]) {
      for (const q of rounds('patterns', level)) {
        if (q.stimulus.kind !== 'sequence') throw new Error('expected a sequence')
        const items = q.stimulus.items
        expect(items.filter((v) => v === null)).toHaveLength(1)
        expect(items.length).toBeLessThanOrEqual(7)
        const filled = items.map((v) => visualKey(v ?? q.choices[q.answer].visual))
        expect(repeats(filled)).toBe(true)
        // And no other choice may also complete a valid pattern.
        q.choices.forEach((c, i) => {
          if (i === q.answer) return
          expect(repeats(items.map((v) => visualKey(v ?? c.visual)))).toBe(false)
        })
      }
    }
  })
})

describe('compare', () => {
  it('picks the group that matches the word', () => {
    for (const level of [2, 3, 4]) {
      for (const q of rounds('compare', level)) {
        const sizes = q.choices.map((c) => groupSize(c.visual))
        const right = sizes[q.answer]
        const wantsLarge = /more|most/.test(q.say)
        expect(right).toBe(wantsLarge ? Math.max(...sizes) : Math.min(...sizes))
        expect(new Set(sizes).size).toBe(sizes.length)
        expect(Math.max(...sizes)).toBeLessThanOrEqual(10)
      }
    }
  })

  it('picks the right numeral', () => {
    for (const level of [5, 6]) {
      for (const q of rounds('compare', level)) {
        const values = q.choices.map((c) => Number(c.key))
        expect(values[q.answer]).toBe(/bigger/.test(q.say) ? Math.max(...values) : Math.min(...values))
      }
    }
  })
})

describe('picture library', () => {
  it('has art for every named picture, and a name for every piece of art', () => {
    const files = Object.keys(import.meta.glob('../assets/emoji/*.svg')).map((path) =>
      path.slice(path.lastIndexOf('/') + 1, -4),
    )
    expect(files.sort()).toEqual([...EMOJI_IDS].sort())
  })
})
