import { describe, expect, it } from 'vitest'
import { seededRng } from '../lib/random'
import { answersOf, CALLS, LEVELS, makeSaysRound, PLACES, type Item, type Place, type SaysTask } from './says'

const levels = Array.from({ length: LEVELS }, (_, i) => i + 1)
const tasks = (level: number): SaysTask[] =>
  Array.from({ length: 80 }, (_, seed) => makeSaysRound(level, seededRng(seed + 1))).flat()
const look = ({ thing, colour, size }: Item) => `${size} ${colour} ${thing}`
const target = (task: SaysTask) => task.items[task.calls[0].taps[0]]

/** Which of the toys fit the words: every word about it has to be true. */
function fitting(items: readonly Item[], words: string): number[] {
  const [, size, colour, thing] = words.match(/the (big |small )?(red |blue |yellow |green )?(\w+)/)!
  return items.flatMap((one, i) =>
    one.thing === thing && (!size || one.size === size.trim()) && (!colour || one.colour === colour.trim()) ? [i] : [],
  )
}

describe('twinkle says', () => {
  it.each(levels)('level %i asks five things that can be done', (level) => {
    for (let seed = 1; seed <= 40; seed++) expect(makeSaysRound(level, seededRng(seed))).toHaveLength(5)
    for (const task of tasks(level)) {
      for (const words of [...task.calls.map(({ say }) => say), ...answersOf(task)])
        expect(words).not.toMatch(/undefined|NaN|null|\s\s/)
      expect(new Set(task.items.map((one) => `${look(one)} ${one.at}`)).size).toBe(task.items.length)
      for (const { taps } of task.calls) {
        expect(taps.length).toBeGreaterThan(0)
        expect(new Set(taps).size).toBe(taps.length)
        for (const at of taps) expect(task.items[at]).toBeDefined()
      }
    }
  })

  it('means exactly one toy each time', () => {
    for (const level of [1, 2, 3, 7, 8, 9])
      for (const task of tasks(level)) {
        const [{ say, taps }] = task.calls
        const named = say.match(
          /the (?:(?:big|small) )?(?:(?:red|blue|yellow|green) )?(?:ball|car|cup|hat|boat|kite)/g,
        )!
        const wanted = named.map((words) => fitting(task.items, words))
        for (const fits of wanted) expect(fits, say).toHaveLength(1)
        // In the order they are said, or turned round by "before", "after" and "but first".
        const order = level === 9 ? wanted.flat().reverse() : wanted.flat()
        expect(order, say).toEqual(taps)
      }
  })

  it('has others that are nearly right', () => {
    for (const task of tasks(1)) {
      const { thing, colour } = target(task)
      expect(task.items.filter((one) => one.thing === thing).length).toBeGreaterThan(1)
      expect(task.items.filter((one) => one.colour === colour).length).toBeGreaterThan(1)
    }
  })

  it('has the same toy in three places, and only one where it was said', () => {
    for (const task of tasks(4)) {
      const { thing, at } = target(task)
      expect(task.items.filter((one) => one.thing === thing)).toHaveLength(3)
      expect(task.calls[0].say).toBe(`Touch the ${thing} ${PLACES[at as Place]}.`)
      expect(new Set(task.items.map((one) => one.at)).size).toBe(task.items.length)
    }
  })

  it('says "Twinkle says" when it counts, and at first it always does', () => {
    for (const { calls } of tasks(5)) {
      expect(calls).toHaveLength(CALLS)
      expect(calls[0].go).toBe(true)
      const traps = calls.filter(({ go }) => !go)
      expect(traps.length).toBeGreaterThan(0)
      expect(traps.length).toBeLessThan(3)
      for (const { say, go } of calls) expect(say.startsWith('Twinkle says: ')).toBe(go)
    }
  })

  it('has one only that is not what was said', () => {
    for (const task of tasks(6)) {
      const { say } = task.calls[0]
      const fits = task.items.filter((one) => {
        const that = say.match(/^Touch the (\w+) that is not (\w+)\.$/)
        if (that && that[1] !== 'one') return one.thing === that[1] && one.colour !== that[2]
        const some = say.match(/^Touch something (\w+), but not the (\w+)\.$/)
        if (some) return one.colour === some[1] && one.thing !== some[2]
        const neither = say.match(/not (\w+) and not (\w+)\.$/)!
        return one.colour !== neither[1] && one.colour !== neither[2]
      })
      expect(fits, say).toEqual([target(task)])
    }
  })

  it('goes by what is outside the window', () => {
    const WORDS = { sun: 'it is sunny', rain: 'it is raining', night: 'it is dark' }
    for (const task of tasks(10)) {
      const { say } = task.calls[0]
      const want = target(task).thing
      if (task.outside === 'cat') expect(say).toContain(`cat, touch the ${want}.`)
      else if (task.outside === 'nothing') expect(say).toContain(`If not, touch the ${want}.`)
      else expect(say).toContain(`${WORDS[task.outside]}, touch the ${want}.`)
    }
    expect(new Set(tasks(10).map(({ outside }) => outside)).size).toBe(5)
  })

  it('puts things in all the places', () => {
    expect(new Set(tasks(7).map(({ calls }) => calls[0].to)).size).toBe(6)
  })
})
