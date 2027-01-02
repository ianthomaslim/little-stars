import { describe, expect, it } from 'vitest'
import { emojiUrl } from '../data/emoji'
import { numberWord } from '../data/letters'
import { evenly } from '../lib/adapt'
import { seededRng } from '../lib/random'
import {
  CHILDREN,
  makeRoadRound,
  QUIET,
  ROAD_LEVELS,
  ROAD_SAYS,
  ROAD_TASKS,
  roadLabel,
  roadWordsOf,
  SIGNS,
  SIRENS,
  SPOTS,
  tooMany,
  TRAFFIC,
  type CountTask,
  type HearTask,
  type LightTask,
  type LookTask,
  type PickTask,
  type RoadTask,
  type SideTask,
} from './road'

const levels = Array.from({ length: ROAD_LEVELS }, (_, i) => i + 1)
const rounds = (level: number, many = 150): RoadTask[][] =>
  Array.from({ length: many }, (_, seed) => makeRoadRound(level, seededRng(seed * 31 + level), evenly))
const all = levels.flatMap((level) => rounds(level).flat())
const of = <T extends RoadTask>(kind: T['kind']) => all.filter((task): task is T => task.kind === kind)

describe('Zebra Crossing', () => {
  it('has five tasks in a round, with somebody to bring across in each of them', () => {
    for (const level of levels)
      for (const round of rounds(level)) {
        expect(round).toHaveLength(ROAD_TASKS)
        for (const { who } of round) {
          expect(who.length).toBeGreaterThan(0)
          for (const child of who) expect(CHILDREN).toContain(child)
        }
      }
  })

  it('has a picture for everything that drives', () => {
    for (const kind of [...TRAFFIC, ...SIRENS]) expect(emojiUrl(kind)).toBeTruthy()
  })

  it('asks her to press first only where there is a button, and sends a siren only where she was told of it', () => {
    for (const task of of<LightTask>('light')) {
      expect(task.text.includes('button'), task.key).toBe(task.press)
      if (task.siren) expect(task.text).toContain('siren')
      // It is never green at once: there is always something to wait for.
      expect(task.redMs).toBeGreaterThan(2000)
    }
    const sirens = rounds(7).map((round) => round.filter((task) => task.kind === 'light' && task.siren).length)
    // With a siren every time it would not be a question.
    for (const n of sirens) expect(n > 0 && n < ROAD_TASKS).toBe(true)
  })

  it('has her look right, left and right, and something comes at most of the times', () => {
    for (const task of of<LookTask>('look')) {
      expect(task.looks.map(({ side }) => side)).toEqual(['right', 'left', 'right'])
      const seen = task.looks.flatMap(({ comes }) => comes ?? [])
      expect(seen.length > 0, task.key).toBe(task.comes !== null)
      for (const one of seen) expect(one).toBe(task.comes)
      // Seen at the first look, it has not gone away by the last one.
      if (task.looks[0].comes) expect(task.looks[2].comes).toBe(task.looks[0].comes)
    }
  })

  it('has both in the fog: something that drives, and something that does not', () => {
    for (const round of rounds(4)) {
      const comes = (round as HearTask[]).map((task) => task.comes !== null)
      expect(new Set(comes).size).toBe(2)
      for (const task of round as HearTask[])
        expect((QUIET as readonly string[]).includes(task.sound)).toBe(task.comes === null)
    }
  })

  it('has more children waiting than may walk, and says what went wrong', () => {
    for (const task of of<CountTask>('count')) {
      expect(task.who.length).toBeGreaterThan(task.many)
      expect(new Set(task.who).size).toBe(1)
      expect(task.text).toContain(` ${numberWord(task.many)} `)
    }
    expect(tooMany(2, 4)).toBe('Not yet! We are waiting for number four.')
    expect(tooMany(5, 4)).toBe('Oh, one too many! We said four.')
    expect(tooMany(6, 4)).not.toContain('one too many')
  })

  it('names the sides in the order in which they have to be stopped', () => {
    for (const { text, order } of of<SideTask>('side')) {
      expect(text.indexOf(order[0])).toBeGreaterThan(0)
      if (order[1]) expect(text.indexOf(order[1])).toBeGreaterThan(text.indexOf(order[0]))
      else expect(text).not.toContain(order[0] === 'left' ? 'right' : 'left')
    }
  })

  it('has one right answer among three, and a reason for each of them', () => {
    const good = ['zebra', 'light', 'bridge', 'police']
    for (const { of: what, choices, right, why, text, key } of of<PickTask>('pick')) {
      expect(new Set(choices).size).toBe(3)
      expect(why).toHaveLength(3)
      if (what === 'spot') {
        expect(choices.filter((id) => good.includes(id))).toEqual([choices[right]])
        expect(Object.keys(SPOTS)).toEqual(expect.arrayContaining(choices))
      } else expect(text, key).toBe(SIGNS[choices[right] as keyof typeof SIGNS][0])
    }
  })

  it('has a line for the grown-up for every task, and a text for everything that is said', () => {
    for (const task of all) {
      expect(roadLabel(task.key.replace('road:', '')), task.key).toBeTruthy()
      for (const line of roadWordsOf(task)) expect(line.length).toBeGreaterThan(0)
      expect(roadWordsOf(task)).toContain(ROAD_SAYS.red)
    }
  })
})
