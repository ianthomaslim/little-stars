import { describe, expect, it } from 'vitest'
import { GAMES } from '../data/games'
import { seededRng } from '../lib/random'
import { clausesOf } from '../lib/pieces'
import { detectiveSays } from '../said/play'
import {
  CASES,
  CRIMES,
  answerSay,
  answerTo,
  askSay,
  byeSay,
  everythingSaid,
  has,
  homeward,
  makeDetectiveRound,
  notMeSay,
  openSay,
  tickled,
  waitSay,
  type Case,
  type Clue,
  type Monster,
} from './detective'

const SEEDS = Array.from({ length: 80 }, (_, i) => i + 1)
const LEVELS = GAMES.detective.levels.map((_, i) => i + 1)
/** Made once for all the tests. */
const ROUNDS = LEVELS.map((level) => SEEDS.map((seed) => makeDetectiveRound(level, seededRng(seed))))
const rounds = (level: number) => ROUNDS[level - 1]
const cases = (level: number) => rounds(level).flat()
const everybody = (one: Case) => one.line.map((_, at) => at)
/** Every clue in turn, with those who are there when it is heard. */
function steps(one: Case): { clue: Clue; there: number[] }[] {
  let there = everybody(one)
  return one.clues.map((clue) => {
    const before = there
    const gone = homeward(clue, one.line, there)
    there = there.filter((at) => !gone.includes(at))
    return { clue, there: before }
  })
}
/** All orders in which four questions can be asked. */
const orders = <T>(items: readonly T[]): T[][] =>
  items.length < 2
    ? [[...items]]
    : items.flatMap((item, i) => orders(items.filter((_, k) => k !== i)).map((rest) => [item, ...rest]))

describe('every case', () => {
  it.each(LEVELS)('level %i has five cases with something else each time', (level) => {
    for (const round of rounds(level)) {
      expect(round).toHaveLength(CASES)
      expect(new Set(round.map(({ crime }) => crime)).size).toBe(CASES)
      // They meet at the party, and there is only one Momo.
      expect(new Set(round.map(({ line, culprit }) => line[culprit].name)).size).toBe(CASES)
      for (const { line } of round) expect(new Set(line.map(({ name }) => name)).size).toBe(line.length)
      // A footprint is another clue each time, though the words are the same.
      const clues = round.flatMap((one) => one.clues.map(({ say, sign }) => say + JSON.stringify(sign.pics)))
      expect(new Set(clues).size, clues.join(' ')).toBeGreaterThanOrEqual(clues.length - 2)
    }
  })

  it.each(LEVELS)('level %i leads to one monster, and every clue sends somebody home', (level) => {
    for (const one of cases(level)) {
      if (one.kind === 'ask') continue
      let left = everybody(one)
      for (const { clue, there } of steps(one)) {
        expect(homeward(clue, one.line, there).length, clue.say).toBeGreaterThan(0)
        expect(clue.fits(one.line, one.culprit), clue.say).toBe(true)
        left = there.filter((at) => clue.fits(one.line, at))
      }
      expect(left).toEqual([one.culprit])
    }
  })

  it('can be solved with four questions, in any order, and not with one', () => {
    for (const one of cases(10)) {
      expect(one.questions).toHaveLength(4)
      expect(new Set(one.questions.map(({ about }) => about)).size).toBe(4)
      for (const order of orders(one.questions)) {
        let there = everybody(one)
        for (const [i, asked] of order.entries()) {
          const gone = homeward(answerTo(asked, one.line, one.culprit), one.line, there)
          if (i === 0) {
            expect(gone.length).toBeGreaterThan(0)
            expect(there.length - gone.length).toBeGreaterThan(1)
          }
          there = there.filter((at) => !gone.includes(at))
        }
        expect(there).toEqual([one.culprit])
      }
    }
  })

  it.each(LEVELS)('level %i has no two monsters that differ only in their colour', (level) => {
    const looks = ({ eyes, hat, glasses, coat, holds, number }: Monster) =>
      [eyes, hat !== null, glasses, coat, holds, number].join()
    for (const { line } of cases(level)) {
      expect(new Set(line.map(looks)).size).toBe(line.length)
      expect(new Set(line.map(({ name }) => name)).size).toBe(line.length)
    }
  })

  it('never asks for a colour next to one that looks the same to some children', () => {
    const alike = [
      ['red', 'green'],
      ['orange', 'green'],
      ['red', 'orange'],
      ['blue', 'purple'],
    ]
    for (const level of LEVELS)
      for (const { clues, line, questions } of cases(level))
        for (const say of [...clues.map((clue) => clue.say), ...questions.map(({ ask }) => ask)]) {
          const named = ['red', 'green', 'orange', 'blue', 'purple', 'yellow'].filter((colour) => say.includes(colour))
          for (const { colour } of line)
            for (const one of named)
              if (colour !== one && !named.includes(colour))
                expect(
                  alike.some((two) => two.includes(colour) && two.includes(one)),
                  `${say} ${colour}`,
                ).toBe(false)
        }
  })

  it('has the one who did it in every place', () => {
    for (const level of LEVELS) expect(new Set(cases(level).map(({ culprit }) => culprit)).size).toBeGreaterThan(2)
  })
})

describe('what the levels are about', () => {
  it('gets longer and has more monsters', () => {
    const size = (level: number) => cases(level).reduce((sum, { line }) => sum + line.length, 0) / cases(level).length
    const clues = (level: number) => cases(level).reduce((sum, one) => sum + one.clues.length, 0) / cases(level).length
    expect([size(1), clues(1)]).toEqual([3, 1])
    expect([size(2), clues(2)]).toEqual([4, 2])
    expect(size(4)).toBeGreaterThan(5)
    expect(clues(4)).toBe(3)
    expect(size(10)).toBe(6)
  })

  it('says not on level 3, where on level 5, or on level 6', () => {
    expect(cases(3).filter((one) => one.clues.some(({ say }) => /\bnot\b/.test(say))).length).toBeGreaterThan(200)
    for (const one of cases(5)) {
      expect(one.clues[0].say).toMatch(/^It (sits|does not sit)/)
      expect(one.inRow).toBe(true)
      expect(one.line.length).toBeLessThanOrEqual(5)
    }
    for (const one of cases(6)) if (one.kind === 'or') expect(one.clues.some(({ say }) => / or /.test(say))).toBe(true)
  })

  it('has numbers up to 10, and then up to 20, each only once', () => {
    for (const [level, most] of [
      [7, 10],
      [8, 20],
    ])
      for (const { line, clues } of cases(level)) {
        const numbers = line.map(({ number }) => number!)
        expect(new Set(numbers).size).toBe(line.length)
        expect(Math.max(...numbers)).toBeLessThanOrEqual(most)
        expect(Math.min(...numbers)).toBeGreaterThan(0)
        // Nobody has to know whether "between 10 and 15" has the 10 in it.
        for (const { say } of clues) {
          const edges = /between (\d+) and (\d+)/.exec(say)
          if (edges) for (const edge of edges.slice(1)) expect(numbers).not.toContain(Number(edge))
        }
      }
  })

  it('has three different feet for a footprint that is turned, and one of them fits', () => {
    for (const { print, line, culprit } of cases(9)) {
      expect(print!.foot).toBe(line[culprit].foot)
      expect(new Set(print!.feet).size).toBe(3)
      expect(print!.feet).toContain(print!.foot)
      expect(print!.turn).toBeGreaterThan(60)
    }
  })

  it('means the same with a place as the eye sees', () => {
    for (const { clues, line } of cases(5)) {
      const [{ say, fits }] = clues
      const near = /next to the one with the hat/.test(say)
      if (!near) continue
      const hat = line.findIndex((one) => has(one, 'hat'))
      expect(line.map((_, at) => fits(line, at))).toEqual(line.map((_, at) => Math.abs(at - hat) === 1))
    }
  })
})

describe('what is said', () => {
  /** Everything one case can come to, also what comes of sending home the wrong one. */
  const talk = (one: Case): string[] => {
    const { line, culprit } = one
    const clues = [...one.clues, ...one.questions.map((asked) => answerTo(asked, line, culprit))]
    return [
      openSay(one),
      CRIMES[one.crime].mine,
      ...line.map(tickled),
      ...one.questions.flatMap((asked) => [asked.ask, answerSay(asked, answerTo(asked, line, culprit))]),
      ...clues.flatMap((clue) => [
        askSay(one.kind, clue),
        ...line.flatMap((_, at) => [byeSay(clue, line, at), waitSay(clue, line, at), notMeSay(clue, line, at)]),
      ]),
    ]
  }
  const sentences = (text: string) => clausesOf(text).map(({ words, end }) => `${words.join(' ')}|${end}`)

  it.each(LEVELS)('level %i says nothing that is not in the list for the recordings', (level) => {
    const list = new Set(detectiveSays(level).flatMap(sentences))
    const said = new Set(cases(level).flatMap(talk))
    expect([...said].flatMap(sentences).filter((part) => !list.has(part))).toEqual([])
  })

  it('has a reason for everybody, and it is one of those that are known', () => {
    for (const level of LEVELS)
      for (const { clues, line } of cases(level))
        for (const { say, why, whys } of clues)
          expect(
            line.map((_, at) => why(line, at)).filter((reason) => !whys.includes(reason)),
            say,
          ).toEqual([])
  })

  it('is short, and not more than can be recorded', () => {
    const all = new Set(LEVELS.flatMap(everythingSaid).flatMap((text) => text.match(/[^.!?]+[.!?]/g) ?? []))
    for (const text of all) expect(text.trim().split(' ').length, text).toBeLessThanOrEqual(15)
    expect(all.size).toBeLessThanOrEqual(500)
  })
})
