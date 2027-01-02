import { describe, expect, it } from 'vitest'
import {
  HELPER_IDS,
  HELPERS,
  HOUSE_COLORS,
  NOT_URGENT,
  OWN_PICS,
  picUrl,
  PLACES,
  STORIES,
  TROUBLES,
  URGENT,
} from '../data/helpers'
import { spotOf } from '../components/helpers/where'
import { evenly } from '../lib/adapt'
import { itemLabel } from '../lib/practice'
import { seededRng } from '../lib/random'
import { CALLS, CLUES, HELPERS_LEVELS, makeHelpersRound, wordsOf, type Drive, type Order, type Send } from './helpers'

const every = Array.from({ length: HELPERS_LEVELS }, (_, i) => i + 1)
const rounds = (level: number, count = 80) =>
  Array.from({ length: count }, (_, seed) => makeHelpersRound(level, seededRng(seed + 1), evenly))
const tasks = (level: number) => rounds(level).flat()

describe('the town', () => {
  it('has a picture for everybody and everything', () => {
    const pics = [
      ...OWN_PICS.map((pic) => `:${pic}` as const),
      ...HELPER_IDS.flatMap((id) => [HELPERS[id].drives, ...(HELPERS[id].tool ? [HELPERS[id].tool!.pic] : [])]),
      ...Object.values(PLACES).map(({ pic }) => pic),
      ...TROUBLES.flatMap(({ who, pics, after }) => [who, ...pics, ...after]),
      ...STORIES.flatMap((story) => story.pics),
      ...[...URGENT, ...NOT_URGENT].flatMap((one) => one.pics),
    ]
    for (const pic of pics) expect(picUrl(pic), pic).toBeTruthy()
  })

  it('has three troubles for each helper, and shows when they are over', () => {
    for (const id of HELPER_IDS) expect(TROUBLES.filter(({ helper }) => helper === id)).toHaveLength(3)
    for (const { id, pics, after } of TROUBLES) expect(after.join(), id).not.toBe(pics.join())
    expect(new Set(TROUBLES.map(({ helper, id }) => `${helper}-${id}`)).size).toBe(TROUBLES.length)
  })

  it('does not give the answer away in a riddle', () => {
    for (const { name, word, riddles } of Object.values(HELPERS))
      for (const riddle of riddles) expect(riddle.toLowerCase()).not.toMatch(new RegExp(`\\b(${name}|${word})\\b`))
  })

  it('tells three different things in every story', () => {
    for (const { pics, parts } of STORIES) {
      expect(new Set(pics).size).toBe(3)
      expect(new Set(parts).size).toBe(3)
    }
  })
})

describe('a round of Helper Town', () => {
  it.each(every)('has five on level %i, with a label for a parent and short sentences', (level) => {
    for (const round of rounds(level)) {
      expect(round).toHaveLength(CALLS)
      for (const task of round) {
        expect(itemLabel(task.key)).not.toBe(task.key)
        expect(HELPERS[task.sent]).toBeTruthy()
        for (const words of [task.text, ...wordsOf(task)]) {
          expect(words).not.toMatch(/undefined|NaN| {2}/)
          for (const sentence of words.split(/(?<=[.!?]) /))
            expect(sentence.split(' ').length, sentence).toBeLessThanOrEqual(16)
        }
      }
    }
  })

  it.each([1, 2, 3, 5, 7])('has one right card on level %i, and never two whose work is the same', (level) => {
    const places = new Set<number>()
    for (const task of tasks(level)) {
      if (task.kind !== 'call' && task.kind !== 'need') throw new Error(task.kind)
      expect(task.choices).toHaveLength(level === 1 ? 2 : 3)
      expect(new Set(task.choices).size).toBe(task.choices.length)
      expect(task.choices[task.right]).toBe(task.sent)
      expect(task.choices).not.toContain(HELPERS[task.sent].like)
      places.add(task.right)
    }
    expect(places.size).toBe(level === 1 ? 2 : 3)
  })

  it('asks for every helper in time', () => {
    for (const level of [1, 2, 5, 7]) expect(new Set(tasks(level).map(({ sent }) => sent)).size).toBe(HELPER_IDS.length)
  })

  it('shows four different workplaces, and one of them is right', () => {
    for (const task of tasks(4)) {
      if (task.kind !== 'work') throw new Error(task.kind)
      expect(new Set(task.places).size).toBe(4)
      expect(task.places[task.right]).toBe(HELPERS[task.sent].place)
    }
  })

  it('tells each way so that only one house fits', () => {
    const drives = tasks(6) as Drive[]
    expect(new Set(drives.map(({ clue }) => clue)).size).toBe(CLUES.length)
    for (const { clue, houses, right, say, tree } of drives) {
      const house = houses[right]
      expect(houses).toHaveLength(4)
      if (clue === 'tall') {
        expect(houses.filter(({ color, tall }) => color === house.color && tall === house.tall)).toHaveLength(1)
        expect(houses.filter(({ color }) => color === house.color)).toHaveLength(2)
        expect(houses.filter(({ tall }) => tall === house.tall)).toHaveLength(2)
        expect(say).toContain(`${house.tall ? 'tall' : 'small'} ${house.color}`)
      } else expect(new Set(houses.map(({ color }) => color)).size).toBe(4)
      if (clue === 'between') {
        expect(say).toContain(`the ${houses[right - 1].color} one and the ${houses[right + 1].color} one`)
        expect(say).not.toContain(house.color)
      }
      if (clue === 'pet') expect(say).toContain(`the ${house.pet} in`)
      if (clue === 'number') {
        expect(say).toMatch(new RegExp(`number ${house.number}!$`))
        expect(new Set(houses.map(({ number }) => number)).size).toBe(4)
      }
      expect(tree === null).toBe(clue !== 'tree')
      if (tree) expect(right).toBe(tree === 'left' ? 0 : 3)
    }
  })

  it('never lays the three pictures in the right order already', () => {
    for (const { cards } of tasks(8) as Order[]) {
      expect([...cards].sort()).toEqual([0, 1, 2])
      expect(cards).not.toEqual([0, 1, 2])
    }
  })

  it('has one reason to ring 112 among three', () => {
    for (const task of tasks(9)) {
      if (task.kind !== 'ring') throw new Error(task.kind)
      expect(task.cases).toHaveLength(3)
      expect(task.cases.filter((one) => URGENT.some(({ id }) => id === one.id))).toEqual([task.cases[task.right]])
    }
  })

  it('sends two helpers to two houses, and leaves one at home', () => {
    for (const { helpers, houses, goes, say } of tasks(10) as Send[]) {
      expect(new Set(helpers).size).toBe(3)
      expect(new Set(goes.map(({ house }) => house)).size).toBe(2)
      for (const { helper, house } of goes) {
        expect(helpers).toContain(helper)
        expect(say).toContain(`${HELPERS[helper].name} goes to the ${houses[house].color} house`)
      }
      for (const { color } of houses) expect(HOUSE_COLORS).toContain(color)
    }
  })
})

describe('the street', () => {
  it('knows where each house is, in one row and in two', () => {
    expect([0, 1, 2, 3].map((house) => spotOf(house))).toEqual([
      { at: 13, narrow: 25, row: 0 },
      { at: 38, narrow: 75, row: 0 },
      { at: 63, narrow: 25, row: 1 },
      { at: 88, narrow: 75, row: 1 },
    ])
  })
  it('makes room for the tree', () => {
    expect(spotOf(0, 'left').at).toBeGreaterThan(spotOf(0).at)
    expect(spotOf(3, 'right').at).toBeLessThan(spotOf(3).at)
    expect(spotOf(3, 'right').narrow).toBeLessThan(75)
  })
})
