import { describe, expect, it } from 'vitest'
import { GAMES } from '../data/games'
import { NEW_WEIGHT, evenly, type Weigh } from '../lib/adapt'
import { seededRng } from '../lib/random'
import {
  ALIKE_PAIRS,
  HATS,
  HILLS,
  HILLS_BY_FENCE,
  LEVELS,
  LEVEL_WORDS,
  TREATS,
  UP_AT_ONCE,
  WORDS,
  alike,
  firstUp,
  makeMolesRound,
  nextTurn,
  pictureOn,
  whySay,
  withUp,
  wordsMet,
  type Hole,
  type MoleTask,
} from './moles'

const SEEDS = Array.from({ length: 80 }, (_, i) => i + 1)
const levels = Array.from({ length: LEVELS }, (_, i) => i + 1)
const roundsOf = (level: number, weigh: Weigh = evenly, voice = true) =>
  SEEDS.map((seed) => makeMolesRound(level, seededRng(seed), voice, weigh))
const tasksOf = (level: number, weigh: Weigh = evenly) => roundsOf(level, weigh).flat()
/** To a child who has never played, every word is new. */
const allNew: Weigh = () => NEW_WEIGHT
const others = ({ signs, answer }: MoleTask) => signs.filter((_, i) => i !== answer)

describe('the words', () => {
  it('are forty-two, each in one level of its own', () => {
    expect(WORDS).toHaveLength(42)
    expect(new Set(WORDS).size).toBe(42)
    const taught = [1, 2, 3, 5, 6, 7].flatMap((level) => LEVEL_WORDS[level - 1])
    expect(taught).toEqual([...WORDS])
    expect(LEVELS).toBe(GAMES.moles.levels.length)
  })

  it('have no capitals but for "I"', () => {
    for (const word of WORDS) expect(word === 'I' || /^[a-z]+$/.test(word), word).toBe(true)
  })

  it('are compared in both directions', () => {
    for (const pair of ALIKE_PAIRS) {
      const words = pair.split('-')
      expect(words, pair).toEqual([...words].sort())
      expect(
        words.every((word) => (WORDS as readonly string[]).includes(word)),
        pair,
      ).toBe(true)
    }
    expect(alike('they', 'there')).toBe(true)
    expect(alike('there', 'they')).toBe(true)
    expect(alike('said', 'go')).toBe(false)
  })
})

describe('a round', () => {
  it.each(levels)('of level %i has one right mole in every job, and different things on the signs', (level) => {
    for (const round of roundsOf(level)) {
      expect(round).toHaveLength(level === 10 ? 5 : 6)
      for (const task of round) {
        const { signs, answer, hills, hats, word, kind, fence } = task
        const places = fence ? HILLS_BY_FENCE : HILLS
        expect(new Set(signs).size).toBe(signs.length)
        expect(hills).toHaveLength(signs.length)
        expect(new Set(hills).size).toBe(hills.length)
        expect(hills.every((hill) => hill >= 0 && hill < places)).toBe(true)
        expect(new Set(hats).size).toBe(signs.length)
        expect(hats.every((hat) => HATS.includes(hat))).toBe(true)
        if (kind !== 'read') expect(signs[answer]).toBe(word)
        expect(others(task)).not.toContain(word)
      }
      expect(new Set(round.map((task) => task.treat)).size).toBe(round.length)
      expect(round.every((task) => TREATS.includes(task.treat))).toBe(true)
    }
  })

  it('does not say in the bubble which word it is, unless the voice is off', () => {
    for (const level of levels) {
      for (const task of tasksOf(level)) {
        if (task.kind === 'meet' || task.kind === 'read') continue
        expect(task.text.toLowerCase().split(/[^a-z]+/)).not.toContain(task.word.toLowerCase())
      }
      for (const task of roundsOf(level, evenly, false).flat()) {
        if (task.kind === 'find') expect(task.text).toBe(`Find the word: ${task.word}`)
      }
    }
  })

  it('brings nobody up where she has just tapped', () => {
    for (const level of [1, 2, 3, 4, 5, 6, 7, 9]) {
      for (const round of roundsOf(level)) {
        round.slice(1).forEach((task, i) => expect(task.hills).not.toContain(round[i].hills[round[i].answer]))
      }
    }
  })
})

describe('meeting a word', () => {
  it.each([1, 2, 3, 4, 5, 6, 7])('level %i shows a new word before it asks for it', (level) => {
    for (const round of roundsOf(level, allNew)) {
      expect(round[0].kind).toBe('meet')
      const met = new Set<string>()
      for (const task of round) {
        if (task.kind === 'meet') {
          expect(task.signs).toEqual([task.word])
          met.add(task.word)
        } else {
          expect(met.has(task.word)).toBe(true)
          // Nobody holds up a word that she has not seen yet, unless those she has seen look like the right one.
          const left = [...met].filter((word) => word !== task.word && !task.signs.includes(word))
          const strange = others(task).filter((word) => !met.has(word))
          if (strange.length > 0) expect(left.every((word) => alike(word, task.word))).toBe(true)
        }
      }
      expect(met.size).toBeGreaterThanOrEqual(2)
    }
  })

  it('is over when she knows them all', () => {
    expect(tasksOf(3).every((task) => task.kind === 'find')).toBe(true)
  })

  it('starts with two moles and goes on with more', () => {
    for (const level of [1, 2, 3]) {
      for (const round of roundsOf(level)) expect(round.map((task) => task.signs.length)).toEqual([2, 3, 3, 3, 3, 3])
    }
    expect(tasksOf(4).every((task) => task.signs.length === 4 && task.lively)).toBe(true)
    for (const level of [5, 6, 7]) {
      for (const round of roundsOf(level)) {
        expect(round.map((task) => task.signs.length)).toEqual([3, 3, 4, 4, 4, 4])
        expect(round.map((task) => task.lively)).toEqual([false, false, false, false, false, true])
      }
    }
  })

  it('leaves words that look alike for later', () => {
    for (const level of [1, 2, 3, 5, 6]) {
      for (const weigh of [evenly, allNew]) {
        for (const task of tasksOf(level, weigh)) {
          expect(others(task).filter((word) => alike(word, task.word))).toEqual([])
        }
      }
    }
    for (const level of [4, 7]) {
      expect(
        tasksOf(level).filter((task) => others(task).some((word) => alike(word, task.word))).length,
      ).toBeGreaterThan(SEEDS.length)
    }
  })
})

describe('the missing word', () => {
  const fills = tasksOf(8)

  it('comes for every one of the words, and only one of the three fits', () => {
    expect(new Set(fills.map((task) => task.word)).size).toBe(42)
    for (const task of fills) {
      expect(task.signs).toHaveLength(3)
      for (const word of others(task)) expect((WORDS as readonly string[]).includes(word), word).toBe(true)
      expect(task.right).toBe(`Yes! ${task.fence!.join(task.word)}`)
      expect(task.say).toMatch(/^What is missing\? [A-Z][^_]* beep[,.?!]/)
      expect(task.say).not.toMatch(/, [,.]| {2}|,,/)
      // The signs are in small letters, so the hole is never at the beginning of the sentence.
      expect(task.fence![0]).toMatch(/^[A-Z][A-Za-z ,]* $/)
    }
  })

  it('is hummed in the place where it belongs', () => {
    const said = (word: string) => fills.find((task) => task.word === word)!.say
    expect(said('said')).toBe('What is missing? The cow, beep, moo.')
    expect(said('you')).toBe('What is missing? I love, beep.')
    expect(said('he')).toBe('What is missing? Can, beep, fly?')
    expect(said('no')).toBe('What is missing? Oh, beep, it is raining!')
  })
})

describe('which one is written right', () => {
  it('has two that are wrong, and never a word she is learning', () => {
    const tasks = tasksOf(9)
    expect(new Set(tasks.map((task) => task.word)).size).toBeGreaterThan(30)
    for (const task of tasks) {
      const wrong = others(task)
      expect(wrong).toHaveLength(2)
      for (const sign of wrong) {
        expect((WORDS as readonly string[]).includes(sign), sign).toBe(false)
        // Real words, or worse.
        expect([
          'sum',
          'bee',
          'wee',
          'two',
          'too',
          'wan',
          'cum',
          'won',
          'hear',
          'saw',
          'buy',
          'know',
          'ware',
        ]).not.toContain(sign)
      }
      expect(whySay(task, wrong[0])).toBe('It sounds right, but it is not written like that.')
    }
  })
})

describe('reading by herself', () => {
  it('has a picture on every sign, all of them different, and the sentence on the fence', () => {
    const tasks = tasksOf(10)
    expect(new Set(tasks.map((task) => task.word)).size).toBeGreaterThan(14)
    for (const task of tasks) {
      const pages = task.signs.map(pictureOn)
      expect(pages.every((page) => page.items.length > 0)).toBe(true)
      expect(new Set(pages.map((page) => JSON.stringify(page))).size).toBe(3)
      // The first of each three is the one that fits.
      expect(Number(task.signs[task.answer]) % 3).toBe(0)
      expect(task.fence).toHaveLength(1)
      expect(task.fence![0].toLowerCase().split(/[^a-z]+/)).toContain(task.word)
      expect(task.show).toContain(task.fence![0])
    }
  })
})

describe('moles that go up and down by themselves', () => {
  const upIn = (holes: Hole[]) => holes.flatMap((hole, hill) => (hole?.up ? [{ ...hole, hill }] : []))
  const play = (seed: number, touched: number | null = null) => {
    const rng = seededRng(seed)
    const task = makeMolesRound(4, rng)[0]
    let holes = firstUp(task, HILLS)
    const track = [holes]
    for (let i = 0; i < 24; i++) track.push((holes = nextTurn(holes, task.signs.length, touched, rng)))
    return { task, track }
  }

  it('are always three, each at a hill of its own', () => {
    for (const seed of SEEDS) {
      for (const holes of play(seed).track) {
        const up = upIn(holes)
        expect(up).toHaveLength(UP_AT_ONCE)
        expect(new Set(up.map((hole) => hole.mole)).size).toBe(UP_AT_ONCE)
      }
    }
  })

  it('come back: nobody is away for longer than one turn', () => {
    for (const seed of SEEDS) {
      const { task, track } = play(seed)
      for (let mole = 0; mole < task.signs.length; mole++) {
        const there = track.map((holes) => upIn(holes).some((hole) => hole.mole === mole))
        there.slice(1).forEach((now, i) => expect(now || there[i], `mole ${mole} at ${i}`).toBe(true))
      }
    }
  })

  it('come up somewhere else, and never under her finger', () => {
    for (const seed of SEEDS) {
      const { track } = play(seed, 2)
      track.slice(1).forEach((holes, i) => {
        const came = upIn(holes).filter((hole) => !upIn(track[i]).some((was) => was.mole === hole.mole))
        expect(came).toHaveLength(1)
        expect(track[i][came[0].hill]?.up ?? false).toBe(false)
        expect(came[0].hill).not.toBe(2)
      })
    }
  })

  it('come up when the way is shown', () => {
    for (const seed of SEEDS) {
      const { track, task } = play(seed)
      for (const holes of track) {
        const shown = withUp(holes, task.answer, null, seededRng(seed))
        expect(upIn(shown).filter((hole) => hole.mole === task.answer)).toHaveLength(1)
      }
    }
  })
})

describe('the end of the round', () => {
  it('has words of this round on the signs, those she was asked for first', () => {
    for (const level of levels) {
      for (const round of roundsOf(level, allNew)) {
        const words = wordsMet(round)
        expect(words.length).toBeGreaterThanOrEqual(3)
        expect(words.length).toBeLessThanOrEqual(HILLS)
        expect(words[0]).toBe(round[0].word)
        for (const word of words) expect((WORDS as readonly string[]).includes(word), word).toBe(true)
      }
    }
  })
})
