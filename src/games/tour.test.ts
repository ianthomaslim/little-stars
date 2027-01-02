import { describe, expect, it } from 'vitest'
import { LOOKS } from '../books/people'
import { emojiUrl } from '../data/emoji'
import { evenly } from '../lib/adapt'
import { seededRng } from '../lib/random'
import {
  ACROSS,
  CELLS,
  lessonOf,
  LOST,
  makeTourRound,
  NEEDS,
  ROOM_IDS,
  ROOMS,
  TOUR_LEVELS,
  TOUR_TASKS,
  tourLabel,
  tourWordsOf,
  TURNS,
  WAYS,
  type RoomId,
  type TourTask,
} from './tour'

const levels = Array.from({ length: TOUR_LEVELS }, (_, i) => i + 1)
const rounds = (level: number, many = 200): TourTask[][] =>
  Array.from({ length: many }, (_, seed) => makeTourRound(level, seededRng(seed * 41 + level), evenly))
const tasks = (level: number): TourTask[] => rounds(level).flat()
const goal = ({ rooms, stops }: TourTask): RoomId => rooms[stops[stops.length - 1]]

describe('School Tour', () => {
  it('shows one school for the whole round, with every room once and the playground at the bottom', () => {
    for (const level of levels)
      for (const round of rounds(level)) {
        expect(round).toHaveLength(TOUR_TASKS)
        for (const { rooms, who } of round) {
          expect(rooms).toBe(round[0].rooms)
          expect([...rooms].sort()).toEqual([...ROOM_IDS].sort())
          expect(rooms[CELLS - 1]).toBe('yard')
          expect(LOOKS[who]).toBeDefined()
        }
      }
  })

  it('always asks to go somewhere else than where they are, and never to the same room twice in a way', () => {
    for (const task of levels.flatMap(tasks)) {
      expect(task.stops.length).toBeGreaterThan(0)
      expect(new Set(task.stops).size).toBe(task.stops.length)
      for (const at of task.stops) expect(task.rooms[at], task.text).toBeDefined()
      expect(task.stops).not.toContain(task.from)
    }
  })

  it('has a picture for every room and everything that is lost, and two wishes for every room', () => {
    for (const id of ROOM_IDS) {
      expect(emojiUrl(ROOMS[id].icon)).toBeTruthy()
      expect(NEEDS.filter(({ at }) => at === id).length, id).toBe(2)
    }
    for (const thing of Object.values(LOST).flat()) expect(emojiUrl(thing)).toBeTruthy()
  })

  it('takes them where the sentence says', () => {
    for (const task of tasks(1)) expect(task.text).toBe(`Let's go to the ${ROOMS[goal(task)].name}!`)
    for (const task of tasks(2)) {
      const need = NEEDS.find(({ text }) => task.text.startsWith(text))!
      expect(goal(task)).toBe(need.at)
      expect(task.who).toBe(need.who)
      // The room is not given away by its name.
      expect(need.text).not.toContain(ROOMS[need.at].name)
    }
    for (const task of tasks(3)) expect((LOST as Record<string, readonly string[]>)[goal(task)]).toContain(task.thing)
  })

  it('goes to two or three rooms in the order in which they are said', () => {
    for (const task of tasks(4)) {
      const at = task.stops.map((cell) => task.text.indexOf(ROOMS[task.rooms[cell]].name))
      expect(Math.min(...at), task.text).toBeGreaterThan(0)
      expect([...at].sort((a, b) => a - b)).toEqual(at)
    }
    for (const way of WAYS) expect(new Set(way).size).toBe(way.length)
    for (const round of rounds(4)) expect(new Set(round.map(({ text }) => text)).size).toBe(TOUR_TASKS)
  })

  it('has one right answer on the plan for the day', () => {
    for (const task of tasks(5)) {
      const day = task.plan!.rooms
      expect(new Set(day).size).toBe(4)
      const at = day.indexOf(goal(task))
      const [, what, lesson] = /comes (after|before|first|last) ?(\w*)\?/.exec(task.text)!
      if (what === 'first') expect(at).toBe(0)
      else if (what === 'last') expect(at).toBe(3)
      else expect(lessonOf(day[what === 'after' ? at - 1 : at + 1])).toBe(lesson)
    }
  })

  it('has only one room that is above, below, next to or between the others', () => {
    for (const { text, rooms, stops } of tasks(6)) {
      const cellOf = (name: string) => rooms.findIndex((id) => ROOMS[id].name === name)
      const [, what, one, two] = /is (?:just )?(above|below|next to|between) the (.+?)(?: and the (.+))?\?/.exec(text)!
      const a = cellOf(one)
      const near = (cell: number) =>
        [cell - 1, cell + 1].filter((n) => n >= 0 && n < CELLS && Math.floor(n / ACROSS) === Math.floor(cell / ACROSS))
      if (what === 'above') expect(stops).toEqual([a - ACROSS])
      else if (what === 'below') expect(stops).toEqual([a + ACROSS])
      else if (what === 'next to') expect(near(a)).toEqual(stops)
      else {
        const b = cellOf(two)
        expect(near(a).filter((n) => near(b).includes(n))).toEqual(stops)
      }
    }
  })

  it('stays inside the school with every direction, and can use all of them', () => {
    const seen = new Set<string>()
    for (const { text, from, stops } of tasks(7)) {
      seen.add(text)
      const down = Math.floor(stops[0] / ACROSS) - Math.floor(from! / ACROSS)
      const right = (stops[0] % ACROSS) - (from! % ACROSS)
      expect(text.includes('up')).toBe(down < 0)
      expect(text.includes('down')).toBe(down > 0)
      expect(text.includes('left')).toBe(right < 0)
      expect(text.includes('right')).toBe(right > 0)
      if (text.includes('two')) expect(Math.abs(down) + Math.abs(right)).toBe(2)
    }
    expect(seen.size).toBe(Object.values(TURNS).flat().length)
  })

  it('shuts the doors only where she reads the words, and reads nothing out at the last level', () => {
    for (const level of levels) for (const { closed } of tasks(level)) expect(closed).toBe(level === 8)
    for (const task of tasks(8)) expect(task.text).toContain(ROOMS[goal(task)].sign)
    for (const task of tasks(10)) {
      expect(task.plan!.rooms).toEqual(task.stops.map((at) => task.rooms[at]))
      for (const id of task.plan!.rooms) expect(task.say).not.toContain(ROOMS[id].name)
    }
  })

  it('has the hour of the clock on the plan, and does not say it before she has looked', () => {
    for (const task of tasks(9)) {
      const { hours, rooms, now } = task.plan!
      expect(hours).toHaveLength(4)
      expect(rooms[hours.indexOf(now!)]).toBe(goal(task))
      expect(task.say).not.toMatch(/o'clock/)
      expect(task.why).toMatch(/o'clock/)
    }
  })

  it('has a line for the grown-up for every task, and a text for everything that is said', () => {
    for (const task of levels.flatMap(tasks)) {
      expect(tourLabel(task.key.replace('tour:', '')), task.key).toBeTruthy()
      for (const line of tourWordsOf(task)) expect(line.length).toBeGreaterThan(0)
    }
  })
})
