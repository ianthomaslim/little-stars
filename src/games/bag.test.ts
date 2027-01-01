import { describe, expect, it } from 'vitest'
import { emojiName, emojiUrl } from '../data/emoji'
import { GAMES } from '../data/games'
import { seededRng } from '../lib/random'
import {
  BAGS,
  COUNTED,
  DAYS,
  HOME,
  LESSONS,
  SCHOOL,
  TO_READ,
  bagLevel,
  dayAfter,
  makeBagRound,
  notThatSay,
  wanted,
} from './bag'

const levels = GAMES.bag.levels.map((_, i) => i + 1)

describe('School Bag', () => {
  it.each(levels)('level %i: the bag can be packed, thing by thing, and something else lies there too', (level) => {
    const { table } = bagLevel(level)
    for (let seed = 1; seed <= 80; seed++) {
      const round = makeBagRound(level, seededRng(seed * 13 + level))
      expect(round).toHaveLength(BAGS)
      for (const bag of round) {
        expect(bag.table).toHaveLength(table)
        expect(bag.table.length).toBeGreaterThan(bag.list.length)
        const packed: number[] = []
        while (packed.length < bag.list.length) {
          const next = wanted(bag, packed)
          expect(next.length).toBeGreaterThan(0)
          for (const at of bag.table.keys()) {
            if (packed.includes(at) || next.includes(at)) continue
            expect(notThatSay(bag, packed, at)).toMatch(/^[A-Z].*[.!]$/)
          }
          packed.push(next[0])
        }
        expect(packed.map((at) => bag.table[at]).sort()).toEqual([...bag.list].sort())
        expect(wanted(bag, packed)).toEqual([])
      }
    }
  })

  it('never lays a book and a notebook on one table: they look alike', () => {
    for (const level of levels) {
      for (let seed = 1; seed <= 60; seed++) {
        for (const { table } of makeBagRound(level, seededRng(seed))) {
          expect(table.includes('book') && table.includes('notebook')).toBe(false)
        }
      }
    }
  })

  it('says every thing on the list, and with it how many', () => {
    for (const level of [1, 2, 5, 6, 9]) {
      for (const bag of makeBagRound(level, seededRng(level))) {
        for (const id of bag.list) expect(bag.say).toContain(`the ${emojiName(id)}`)
      }
    }
    for (let seed = 1; seed <= 60; seed++) {
      for (const bag of makeBagRound(3, seededRng(seed))) {
        for (const [, count] of bag.say.matchAll(/(\d) /g)) {
          expect(
            bag.list.filter((id) => bag.list.filter((other) => other === id).length === Number(count)),
          ).not.toEqual([])
        }
        expect(bag.list.length).toBeLessThanOrEqual(5)
      }
    }
  })

  it('leaves out just the thing that stays at home', () => {
    for (let seed = 1; seed <= 60; seed++) {
      for (const bag of makeBagRound(4, seededRng(seed))) {
        const left = bag.table.filter((id) => !bag.list.includes(id))
        expect(left).toHaveLength(1)
        expect(HOME).toContain(left[0])
        expect(bag.say).toContain(`not the ${emojiName(left[0])}`)
      }
    }
  })

  it('keeps one timetable all round, with other things for each day', () => {
    for (const level of [8, 10]) {
      for (let seed = 1; seed <= 60; seed++) {
        const round = makeBagRound(level, seededRng(seed))
        const days = round[0].days!
        expect(new Set(DAYS.flatMap((day) => days[day])).size).toBe(10)
        for (const bag of round) {
          expect(bag.days).toBe(days)
          expect(bag.list).toEqual(days[level === 8 ? bag.day! : dayAfter(bag.day!)])
        }
      }
    }
  })

  it('has a picture for everything, short words to read, and nothing both for school and for home', () => {
    for (const id of [...SCHOOL, ...HOME, ...COUNTED, ...TO_READ, ...LESSONS.flat()]) expect(emojiUrl(id)).not.toBe('')
    for (const id of TO_READ) expect(emojiName(id)).toMatch(/^[a-z]{3}$/)
    expect(SCHOOL.filter((id) => HOME.includes(id))).toEqual([])
  })
})
