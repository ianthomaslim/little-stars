import { describe, expect, it } from 'vitest'
import { CYCLES, EVENTS, FIGURES, PACKED, PURPOSES, RIDDLES, SENSES, TOPICS, TRIALS, type Topic } from '../data/camp'
import { isOrAre, oneOf } from '../data/emoji'
import { GAMES } from '../data/games'
import { evenly } from '../lib/adapt'
import { itemLabel } from '../lib/practice'
import { seededRng } from '../lib/random'
import { APART, CAMP_LEVELS, FINDS, makeCampRound, SHOTS, wordsOf, type Point, type Ring, type Riddle, type Snap, type Trial } from './camp' // prettier-ignore

const every = Array.from({ length: CAMP_LEVELS }, (_, i) => i + 1)
const rounds = (level: number, count = 80) =>
  Array.from({ length: count }, (_, seed) => makeCampRound(level, seededRng(seed + 1), evenly))
const tasks = (level: number) => rounds(level).flat()

describe('a round of Nature Camp', () => {
  it.each(every)('has five tasks on level %i, with a label for a parent and sentences that can be said', (level) => {
    for (const round of rounds(level)) {
      expect(round).toHaveLength(FINDS)
      expect(new Set(round.map(({ key }) => key)).size, 'no two alike').toBe(Math.min(FINDS, round.length))
      for (const task of round) {
        expect(itemLabel(task.key), task.key).not.toBe(task.key)
        expect(itemLabel(task.key)).not.toMatch(/undefined/)
        for (const words of [task.text, ...wordsOf(task)]) {
          expect(words).not.toMatch(/undefined|NaN| {2}/)
          for (const sentence of words.split(/(?<=[.!?]) /))
            expect(sentence.split(' ').length, sentence).toBeLessThanOrEqual(16)
        }
      }
    }
  })

  it('offers places that are far enough apart for a finger, and one of them is right', () => {
    for (const task of [1, 2, 5].flatMap(tasks) as Point[]) {
      const { box, spots } = FIGURES[task.figure]
      expect(task.spots).toContain(task.right)
      expect(new Set(task.spots).size).toBe(task.spots.length)
      expect(task.spots.length, task.key).toBeGreaterThanOrEqual(4)
      const places = task.spots.flatMap((id) => spots[id].at.map((at) => ({ id, at })))
      for (const a of places) {
        for (const [i, most] of box.entries()) {
          expect(a.at[i]).toBeGreaterThan(20)
          expect(a.at[i]).toBeLessThan(most - 15)
        }
        for (const b of places)
          if (a.id !== b.id)
            expect(Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]), `${a.id} ${b.id}`).toBeGreaterThanOrEqual(APART)
      }
      for (const id of task.spots) if (id !== task.right) expect(task.no[id]).toBeTruthy()
    }
  })

  it('asks for each of the five senses once, and has three things for each', () => {
    for (const round of rounds(1)) expect(new Set(round.map(({ key }) => key)).size).toBe(5)
    for (const sense of Object.keys(SENSES))
      expect(Object.values(EVENTS).filter((one) => one.sense === sense)).toHaveLength(3)
  })

  it('has three right ones among six, and says of every wrong one why', () => {
    for (const task of [3, 6, 8, 9].flatMap(tasks) as Snap[]) {
      expect(task.things).toHaveLength(6)
      expect(new Set(task.things).size).toBe(6)
      expect(task.right).toHaveLength(SHOTS)
      for (const id of task.things) expect(task.right.includes(id)).toBe(!task.no[id])
      expect(task.look).toBe(PACKED.includes(task.topic) ? 'backpack' : 'camera')
    }
  })

  it('never has a thing on both sides of a topic, and has a sentence for each that does not belong', () => {
    for (const [id, topic] of Object.entries(TOPICS) as [string, Topic][]) {
      for (const one of topic.right) expect(topic.wrong, `${id}: ${one}`).not.toContain(one)
      expect(new Set(topic.wrong).size, id).toBe(topic.wrong.length)
      expect(topic.wrong.length, id).toBeGreaterThanOrEqual(3)
      for (const one of topic.wrong) {
        expect(topic.no(one), `${id}: ${one}`).toMatch(/^[A-Z].+[.!]$/)
        expect(topic.no(one)).not.toContain('undefined')
        // "Socks are", and "a sock is".
        if (isOrAre(one) === 'are') expect(topic.no(one), one).not.toMatch(/^\S+ (is|does) /)
      }
    }
  })

  it('goes round: each of the three others has its card, and none is given away', () => {
    for (const task of tasks(4) as Ring[]) {
      expect([...task.cards].sort()).toEqual([1, 2, 3])
      expect(task.say).toContain(task.stages[0].name)
      expect(task.say).not.toContain(task.stages[1].name)
    }
    for (const { stages } of Object.values(CYCLES)) expect(new Set(stages.map(({ name }) => name)).size).toBe(4)
  })

  it('tries three materials: one is right, and both others have something to show', () => {
    for (const task of tasks(7) as Trial[]) {
      expect(task.stuff).toHaveLength(3)
      expect(task.stuff).toContain(task.right)
      for (const one of task.stuff) expect(Boolean(task.no[one])).toBe(one !== task.right)
      expect(task.say.toLowerCase(), 'the answer is not in the question').not.toContain(task.right)
      expect(task.show.toLowerCase(), 'nor in the hint').not.toContain(task.right)
    }
    expect(Object.keys(TRIALS)).toHaveLength(FINDS)
  })

  it('has riddles of two or three short sentences that do not say who it is', () => {
    for (const [who, { text }] of Object.entries(RIDDLES)) {
      expect(text.toLowerCase().split(/\W+/), who).not.toContain(who)
      for (const word of text.split(/\W+/)) expect(word.length, word).toBeLessThanOrEqual(11)
    }
    for (const task of tasks(10) as Riddle[]) {
      expect(new Set(task.choices).size).toBe(4)
      expect(new Set(task.choices.map((id) => RIDDLES[id].family)).size, 'nobody else fits').toBe(4)
      expect(task.done).toContain(oneOf(task.who))
      expect(task.lines.join(' ')).toBe(task.show)
    }
  })

  it('knows what every part is for that can be tapped', () => {
    for (const figure of ['plant', 'bird', 'fish'] as const)
      expect(Object.keys(PURPOSES[figure]).sort()).toEqual(Object.keys(FIGURES[figure].spots).sort())
  })

  it('has as many levels as it says', () => {
    expect(GAMES.camp.levels).toHaveLength(CAMP_LEVELS)
  })
})
