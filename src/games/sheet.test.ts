import { describe, expect, it } from 'vitest'
import { emojiName } from '../data/emoji'
import { evenly } from '../lib/adapt'
import { seededRng } from '../lib/random'
import {
  CRAYONS,
  makeSheetRound,
  SHEET_LEVELS,
  SHEET_SAYS,
  SHEET_TASKS,
  sheetLabel,
  SORTS,
  wordsOf,
  type ColourTask,
  type MarkTask,
  type MatchTask,
  type SheetTask,
} from './sheet'

const levels = Array.from({ length: SHEET_LEVELS }, (_, i) => i + 1)
const rounds = (level: number, many = 150): SheetTask[][] =>
  Array.from({ length: many }, (_, seed) => makeSheetRound(level, seededRng(seed * 37 + level), evenly))
const all = levels.flatMap((level) => rounds(level).flat())
const marks = all.filter((task): task is MarkTask => task.kind === 'mark')
const colours = all.filter((task): task is ColourTask => task.kind === 'colour')
const matches = all.filter((task): task is MatchTask => task.kind === 'match')
const show = (item: unknown): string => JSON.stringify(item)

describe('Owl School', () => {
  it('has five sheets in a round, and never the same one twice running', () => {
    for (const level of levels)
      for (const round of rounds(level)) {
        expect(round).toHaveLength(SHEET_TASKS)
        round.slice(1).forEach((task, i) => expect(show(task), `level ${level}`).not.toBe(show(round[i])))
      }
  })

  it('asks for something that is on the sheet, and only once, unless it asks for all of them', () => {
    for (const task of marks) {
      const wanted = task.orders.flatMap(({ at }) => at)
      expect(wanted.length, task.text).toBeGreaterThan(0)
      expect(new Set(wanted).size).toBe(wanted.length)
      for (const at of wanted) expect(task.items[at], task.text).toBeDefined()
      if (!task.many) expect(new Set(task.items.map(show)).size, task.text).toBe(task.items.length)
      if (!task.finish) for (const { at } of task.orders) expect(at, task.text).toHaveLength(1)
      for (const { pic } of task.items) if (pic) expect(emojiName(pic)).toBeTruthy()
      expect(task.boxes).toBe(task.orders.some(({ mark }) => mark === 'tick'))
    }
    for (const task of colours) {
      for (const at of task.at) expect(task.things[at], task.text).toBeDefined()
      expect(new Set(task.crayons).size).toBe(4)
      expect(task.crayons).toContain(task.colour)
      for (const crayon of task.crayons) expect(CRAYONS[crayon]).toBeDefined()
    }
  })

  it('names what it asks for: the picture is the one in the sentence', () => {
    for (const level of [1, 2])
      for (const task of rounds(level).flat() as MarkTask[]) {
        const [{ mark, at }] = task.orders
        expect(task.text.toLowerCase()).toContain(emojiName(task.items[at[0]].pic!))
        expect(task.text).toMatch({ circle: /^Circle/, tick: /tick/, cross: /^Cross out/, line: /^Underline/ }[mark])
      }
    for (const task of rounds(8).flat() as MarkTask[])
      for (const { at } of task.orders) expect(task.text).toContain(emojiName(task.items[at[0]].pic!))
  })

  it('leaves no doubt about sizes: a big one and a small one are far apart', () => {
    const sized = marks.filter((task) => task.items.some(({ size }) => size))
    expect(sized.length).toBeGreaterThan(20)
    for (const { items, orders, text } of sized) {
      const right = items[orders[0].at[0]]
      const same = items.filter((item) => item.pic === right.pic && item !== right)
      const small = /small/.test(text)
      for (const { size } of same) expect(small ? size! / right.size! : right.size! / size!, text).toBeGreaterThan(1.3)
    }
  })

  it('matches one with one, never all straight across, and no two that look alike', () => {
    expect(new Set(matches.map(({ key }) => key)).size).toBe(SORTS.length)
    for (const { left, right, pairs, text } of matches) {
      expect([...pairs].sort()).toEqual([0, 1, 2])
      expect(pairs, text).not.toEqual([0, 1, 2])
      expect(new Set(left.map(show)).size).toBe(3)
      expect(new Set(right.map(show)).size).toBe(3)
    }
    // A rhyme has one partner only: no picture stands for two of them.
    for (const { left, right } of matches.filter(({ key }) => key.endsWith('rhymes')))
      expect(new Set([...left, ...right].map(show)).size).toBe(6)
  })

  it('counts how many she needs when it does not matter which', () => {
    for (const task of [...marks.filter(({ many }) => many), ...colours.filter(({ many }) => many)]) {
      expect(task.text).toMatch(['', '', /two/, /three/, /four/][task.many!] as RegExp)
      const at = task.kind === 'mark' ? task.orders[0].at : task.at
      expect(at.length).toBeGreaterThan(task.many!)
    }
  })

  it('reads the first nine levels out, and leaves the last one to her', () => {
    for (const level of levels)
      for (const task of rounds(level).flat()) {
        expect(task.say).toBe(level === SHEET_LEVELS ? SHEET_SAYS.read : task.text)
        expect(task.text.length, task.text).toBeLessThan(48)
        expect(task.text).toMatch(/^[A-Z].*\.$/)
      }
  })

  it('has a name for everything that can be difficult', () => {
    for (const task of all) {
      const [game, value] = task.key.split(':')
      expect(game).toBe('mark')
      expect(sheetLabel(value), task.key).toBeTruthy()
      expect(sheetLabel(value)).not.toMatch(/undefined|null/)
    }
    expect(sheetLabel('juggle-cat')).toBe(null)
  })

  it('says whole sentences', () => {
    for (const line of new Set(all.flatMap(wordsOf))) expect(line, line).toMatch(/^[A-Z].*[.!]$/)
  })
})
