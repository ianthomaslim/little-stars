import { describe, expect, it } from 'vitest'
import { itemsFrom } from '../books/book'
import { isFilmProp } from '../components/film/boxes'
import { filmLabel, FILM_LEVELS, makeFilmRound, RULES, SCENES, TIMES, wordsOf, type FilmTask, type Scene } from './film'
import { evenly } from '../lib/adapt'
import { seededRng } from '../lib/random'

const levels = Array.from({ length: FILM_LEVELS }, (_, i) => i + 1)
const rounds = (level: number, count = 60) =>
  Array.from({ length: count }, (_, i) => makeFilmRound(level, seededRng(level * 1000 + i), evenly))
const scenesOf = (task: FilmTask): Scene[] =>
  task.kind === 'choose'
    ? task.shots.map(({ scene }) => scene)
    : task.kind === 'give'
      ? [task.scene, task.shot.scene]
      : [task.shot.scene]

describe('Film Studio', () => {
  it('makes five scenes on every level, each with a name for the grown-ups', () => {
    for (const level of levels)
      for (const round of rounds(level)) {
        expect(round).toHaveLength(SCENES)
        for (const { key } of round) expect(filmLabel(key.replace('film:', '')), key).toBeTruthy()
      }
  })
  it('is one film: everything happens in the same place, but for the snow and the fence', () => {
    for (const level of levels)
      for (const round of rounds(level, 20)) {
        const places = new Set(round.flatMap(scenesOf).map(({ place }) => place))
        expect(places.size).toBeLessThanOrEqual(level === 7 ? 3 : 1)
      }
  })
  it('can draw everything, and keeps everybody in the picture', () => {
    for (const level of levels)
      for (const scene of rounds(level).flat().flatMap(scenesOf)) {
        for (const text of [scene.things, scene.front])
          for (const one of text?.split(',') ?? []) {
            const [id, x, y, size] = one.trim().split(/\s+/)
            if (!isFilmProp(id)) expect(itemsFrom(one)).toHaveLength(1)
            for (const n of [x, y, size]) expect(Number(n)).toBeGreaterThan(0)
          }
        for (const { x, y, size } of scene.actors) {
          expect(x - size / 4).toBeGreaterThan(-1)
          expect(x + size / 4).toBeLessThan(101)
          expect(y).toBeLessThanOrEqual(96)
          expect(y - size).toBeGreaterThan(-6)
        }
      }
  })
  it('has only one picture that fits the sentence, and every picture is another one', () => {
    for (const level of levels)
      for (const task of rounds(level).flat()) {
        if (task.kind !== 'choose') continue
        expect(task.shots[task.right]).toBe(task.shot)
        expect(task.shots.filter(({ line }) => line === task.shot.line)).toHaveLength(1)
        expect(new Set(task.shots.map(({ scene }) => JSON.stringify(scene))).size).toBe(task.shots.length)
      }
  })
  it('puts the right one everywhere', () => {
    for (const level of levels) {
      const seen = new Set(
        rounds(level).flatMap((round) => round.map((task) => (task.kind === 'give' ? task.things[0].to : task.right))),
      )
      expect(seen.size).toBeGreaterThan(1)
    }
  })
  it('hands out each thing once, to somebody else, and with a colour or a kind of its own', () => {
    for (const level of [4, 6])
      for (const task of rounds(level).flat()) {
        if (task.kind !== 'give') throw Error(task.kind)
        expect(new Set(task.things.map(({ to }) => to)).size).toBe(task.things.length)
        expect(new Set(task.things.map(({ thing }) => JSON.stringify(thing))).size).toBe(task.things.length)
        for (const { to, clue } of task.things) {
          const one = task.scene.actors[to]
          if (/^Her/.test(clue)) expect(one.who).toBe('girl')
          if (/^His/.test(clue)) expect(one.who).toBe('boy')
          if (/^Its/.test(clue)) expect(one.who).toBe('dog')
          const sizes = task.scene.actors.map(({ size }) => size)
          if (/biggest/.test(clue)) expect(one.size).toBe(Math.max(...sizes))
          if (/smallest/.test(clue)) expect(one.size).toBe(Math.min(...sizes))
          if (/in the middle/.test(clue))
            expect(task.scene.actors.map(({ x }) => x).sort((a, b) => a - b)[1]).toBe(one.x)
        }
      }
  })
  it('asks for the word that makes the sentence right', () => {
    const right = (line: string) =>
      /^The (\w+s|mice) (are|have) |^The (?!\w+s )(?!mice)\w+ (is|has) |^(She|He) is |^They are |^(Her|His) \w+ is /.test(
        line,
      )
    for (const task of rounds(10).flat()) {
      if (task.kind !== 'mend') throw Error(task.kind)
      expect(`${task.start} ${task.words[task.right]} ${task.rest}`.trim()).toBe(task.shot.line)
      expect(right(task.shot.line), task.shot.line).toBe(true)
      expect(task.shot.line).not.toMatch(/ a [aeiou]| an [^aeiou]/)
      expect(Object.values(RULES)).toContain(task.rule)
    }
  })
  it('tells every story in three times, and the pictures of them differ', () => {
    for (const { lines, scenes, who } of Object.values(TIMES))
      for (const one of who) {
        expect(new Set(lines).size).toBe(3)
        expect(new Set(scenes(one).map((scene) => JSON.stringify(scene))).size).toBe(3)
      }
  })
  it('says nothing that is cut off', () => {
    for (const level of levels)
      for (const line of rounds(level).flat().flatMap(wordsOf)) expect(line).toMatch(/^[A-Z].*[.!?]$/)
  })
})
