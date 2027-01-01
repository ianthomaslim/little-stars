import { describe, expect, it } from 'vitest'
import { FEELS, NEW_FRIENDS, PHRASES, REASONS, TOLD_BY, TOO_CLOSE, WHYS, type Asked } from '../data/friends'
import { HEADS, FRIENDS, pathsOf } from '../friends/heads'
import { change, play, rewind, stageOf, type Actor } from '../friends/script'
import { seededRng } from '../lib/random'
import { friendsSays } from '../said/play'
import { everyScene, feelTask, guestsOf, makeFriendsRound, saidIn, STORY_LEVEL, type Task } from './friends'

const levels = Array.from({ length: 10 }, (_, i) => i + 1)
const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1)
const rounds = (level: number) => SEEDS.map((seed) => makeFriendsRound(level, seededRng(seed * 31 + level), () => 1))
const everyTask = levels.flatMap((level) => everyScene(level, seededRng(level)).map((task) => ({ level, task })))

/** The stage when the question is asked, and every moment after each of the choices. */
const before = ({ start, story }: Task) => play(start, story).at(-1)!
const after = (task: Task, at: number) =>
  task.choices[at].then.reduce((seen, [, changes]) => [...seen, change(seen.at(-1)!, changes)], [before(task)])
const there = (stage: readonly Actor[]) => stage.filter(({ gone }) => !gone)
const feelings = (stage: readonly Actor[]) => there(stage).flatMap(({ feels }) => feels ?? [])

const GLAD = ['happy', 'glad', 'proud', 'calm', 'asleep']
const UNHAPPY = ['sad', 'crying', 'angry', 'cross', 'scared', 'sorry', 'surprised', 'shy', 'tired', 'puzzled', 'bored']

describe('the little scenes', () => {
  it('can all be staged, to the end of every choice', () => {
    for (const { task } of everyTask) {
      expect(before(task).length, task.id).toBeGreaterThan(0)
      for (const [at, { card, then }] of task.choices.entries()) {
        expect(stageOf(card).length, task.id).toBeGreaterThan(0)
        expect(then.length, task.id).toBeGreaterThan(at === task.right ? 0 : 1)
        expect(after(task, at), task.id).toHaveLength(then.length + 1)
      }
    }
  })

  it('have names of their own, and the choices in any order', () => {
    const ids = everyTask.map(({ task }) => task.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const level of levels) {
      const places = rounds(level).flatMap((round) => round.map(({ right }) => right))
      for (const at of [0, 1]) expect(places.filter((right) => right === at).length).toBeGreaterThan(places.length / 5)
    }
  })

  it('end well when the kind way is chosen', () => {
    for (const { task } of everyTask) {
      const end = after(task, task.right).at(-1)!
      // The new friend may be shy for a while yet: her story goes on.
      const goesOn = NEW_FRIENDS.some((steps) => steps.slice(0, -1).some(({ id }) => id === task.id))
      const left = feelings(end).filter((one) => !GLAD.includes(one) && !(goesOn && one === 'shy'))
      expect(left, `${task.id}: ${left}`).toEqual([])
    }
  })

  it('show that the other ways feel bad, and go back to where they were', () => {
    for (const { task, level } of everyTask) {
      if (task.kind !== 'do') continue
      for (const at of task.choices.keys()) {
        if (at === task.right) continue
        const stage = after(task, at).at(-1)!
        expect(feelings(stage).filter((one) => UNHAPPY.includes(one)).length, `${level} ${task.id}`).toBeGreaterThan(0)
        const look = (actors: readonly Actor[]) =>
          there(actors).map(({ name, art, feels, pose, x, y, size, flip }) => [
            name,
            art,
            feels,
            pose,
            x,
            y,
            size,
            flip,
          ])
        expect(look(rewind(stage, before(task))), task.id).toEqual(look(before(task)))
      }
    }
  })

  it('wait for a tap only on what is there', () => {
    for (const { task } of everyTask)
      for (const at of task.choices.keys()) {
        const seen = after(task, at)
        for (const [i, [, , tap]] of task.choices[at].then.entries())
          if (tap)
            expect(
              there(seen[i]).map(({ name }) => name),
              task.id,
            ).toContain(tap)
      }
  })
})

describe('feelings', () => {
  it('have a face among the cards that fits, and none that could be meant as well', () => {
    for (const scene of FEELS)
      for (const seed of SEEDS) {
        const { choices, right, key, say } = feelTask(scene, seededRng(seed))
        const asked = choices.map(({ says }) => says.slice(0, -1).toLowerCase() as Asked)
        expect(asked[right]).toBe(scene.feels)
        expect(key).toBe(`feel:${scene.feels}`)
        expect(say).toBe(`How does the ${scene.who} feel?`)
        expect(new Set(asked).size).toBe(3)
        // To begin with there are only these three, and they look as different as can be.
        if (['happy', 'sad', 'angry'].includes(scene.feels))
          expect([...asked].sort()).toEqual(['angry', 'happy', 'sad'])
        else for (const other of asked) expect(TOO_CLOSE[scene.feels]).not.toContain(other)
      }
  })

  it('can be seen in the face of whoever is asked about, and are all asked', () => {
    for (const scene of FEELS) {
      const who = play(scene.start, scene.story)
        .at(-1)!
        .find(({ name }) => name === scene.who)!
      expect([scene.feels, ...(scene.feels === 'happy' ? ['glad'] : [])], scene.id).toContain(who.feels)
    }
    expect(new Set(FEELS.map(({ feels }) => feels))).toEqual(new Set(Object.keys(TOLD_BY)))
  })

  it('have reasons of which only one makes that feeling', () => {
    for (const { id, feels, reasons } of WHYS) {
      const [right, ...others] = reasons.map((one) => REASONS[one][1])
      expect(right, id).toBe(feels)
      expect(others, id).not.toContain(feels)
    }
  })

  it('are drawn on heads that still have the paths they had', () => {
    // The eyes and mouths are left out by their number: with another picture that would be something else.
    const paths = { bear: 10, rabbit: 12, cat: 11, dog: 9, fox: 9, panda: 8, tiger: 16, monkey: 10, frog: 8, lion: 9 }
    for (const who of FRIENDS) {
      expect(pathsOf(who), who).toHaveLength(paths[who])
      expect(Math.max(...HEADS[who].without)).toBeLessThan(paths[who])
    }
  })
})

describe('a round of Good Friends', () => {
  it('has six little scenes on the first levels and five on the others, none of them twice', () => {
    for (const level of levels)
      for (const round of rounds(level)) {
        expect(round).toHaveLength(level <= 4 ? 6 : 5)
        expect(new Set(round.map(({ id }) => id)).size).toBe(round.length)
      }
  })

  it('tells one story from its beginning to its end on the level of the new friend', () => {
    const stories = NEW_FRIENDS.map((story) => story.map(({ id }) => id).join())
    const told = rounds(STORY_LEVEL).map((round) => round.map(({ id }) => id).join())
    expect(new Set(told)).toEqual(new Set(stories))
  })

  it('has two choices at first and three later on', () => {
    const cards = (level: number) => new Set(everyScene(level, seededRng(1)).map(({ choices }) => choices.length))
    expect(levels.map((level) => [...cards(level)])).toEqual([[3], [3], [3], [3], [2], [2], [3], [2], [2], [3]])
  })

  it('ends with a hug of at least five, and the one who lands on top is not the teacher', () => {
    for (const level of levels)
      for (const round of rounds(level)) {
        const guests = guestsOf(round)
        expect(guests.length).toBeGreaterThanOrEqual(5)
        expect(new Set(guests).size).toBe(guests.length)
        expect(guests).not.toContain('lion')
      }
  })
})

describe('what is said', () => {
  it('is all on the list for the voice, whatever the round', () => {
    for (const level of levels) {
      const known = new Set(friendsSays(level))
      for (const text of rounds(level).flat().flatMap(saidIn)) expect(known.has(text), text).toBe(true)
    }
    expect(new Set(levels.flatMap(friendsSays)).size).toBeLessThan(515)
  })

  it('is short, and made of whole sentences', () => {
    for (const text of new Set(levels.flatMap(friendsSays))) {
      expect(text).toMatch(/^[A-Z0-9].*[.!?]$/)
      expect(text).not.toMatch(/undefined|null|NaN| {2}|\ba [aeiou]|\ban [^aeiou]/)
      for (const sentence of text.split(/(?<=[.!?]) /)) expect(sentence.split(' ').length, sentence).toBeLessThan(13)
    }
    for (const [words] of Object.values(PHRASES)) expect(words.length).toBeLessThan(16)
  })

  it('never calls anybody bad', () => {
    for (const text of new Set(levels.flatMap(friendsSays))) expect(text).not.toMatch(/\b(bad|naughty|stupid|ugly)\b/i)
  })
})
