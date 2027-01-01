import { describe, expect, it } from 'vitest'
import { GAMES } from '../data/games'
import {
  hasAllFour,
  heightAt,
  LONG,
  PAIRS_BY_TUNE,
  plainOf,
  SHORT,
  soundIn,
  SOUNDS,
  sungOf,
  TONE_CLIPS,
  TONES,
  tonesOf,
  type Tone,
} from '../data/tones'
import { evenly } from '../lib/adapt'
import { itemLabel } from '../lib/practice'
import { seededRng } from '../lib/random'
import type { Pt } from '../tracing/geometry'
import {
  makeToneRound,
  newBirds,
  readLine,
  SONGS,
  TONE_LEVELS,
  TONE_MEETS,
  TONE_TELLS,
  toneKindOf,
  type ToneTask,
} from './tones'

const every = Array.from({ length: TONE_LEVELS }, (_, i) => i + 1)
const rounds = (level: number, count = 60) =>
  Array.from({ length: count }, (_, seed) => makeToneRound(level, seededRng(seed + 1), evenly))
const tasks = (level: number) => rounds(level).flat()

describe('a tune', () => {
  it('goes the way its mark looks', () => {
    const at = (tone: Tone) => [0, 0.25, 0.5, 0.75, 1].map((t) => heightAt(tone, t))
    const [one, two, three, four] = TONES.map(at)
    expect(Math.max(...one) - Math.min(...one)).toBeLessThan(0.05)
    expect(two[4] - two[0]).toBeGreaterThan(0.5)
    expect(Math.min(three[0], three[4]) - three[2]).toBeGreaterThan(0.4)
    expect(four[0] - four[4]).toBeGreaterThan(0.7)
    for (const tone of TONES)
      for (let t = 0; t <= 1; t += 0.02) {
        expect(heightAt(tone, t)).toBeGreaterThanOrEqual(-0.02)
        expect(heightAt(tone, t)).toBeLessThanOrEqual(1.02)
      }
  })

  it('is read from the name of a word', () => {
    expect(tonesOf('mian4bao1')).toEqual([4, 1])
    expect(plainOf('mian4bao1')).toEqual(['mian', 'bao'])
    expect(sungOf('ping2guo3')).toEqual({
      clip: 'z-ping2guo3',
      tones: [2, 3],
      plain: ['ping', 'guo'],
      marked: ['píng', 'guǒ'],
    })
  })
})

describe('the words', () => {
  it('have one tune when they are short, and two when they are long', () => {
    for (const { id } of SHORT) expect(tonesOf(id)).toHaveLength(1)
    for (const { id, hanzi } of LONG) {
      expect(tonesOf(id), id).toHaveLength(2)
      expect(hanzi).toHaveLength(2)
      // Two third tones in a row are not sung as they are written.
      expect(tonesOf(id).join('')).not.toBe('33')
    }
    for (const tone of TONES) expect(SHORT.filter(({ id }) => tonesOf(id)[0] === tone).length).toBeGreaterThanOrEqual(5)
    expect(new Set(LONG.map(({ id }) => tonesOf(id).join(''))).size).toBeGreaterThan(9)
  })

  it('come in pairs that differ in nothing but the tune', () => {
    for (const [a, b] of PAIRS_BY_TUNE) {
      expect(plainOf(a.id)).toEqual(plainOf(b.id))
      expect(tonesOf(a.id)).not.toEqual(tonesOf(b.id))
      expect(a.look).not.toEqual(b.look)
    }
  })

  it('are written the same wherever they turn up, and recorded once', () => {
    const clips = TONE_CLIPS.map(({ clip }) => clip)
    expect(new Set(clips).size).toBe(clips.length)
    for (const sound of SOUNDS) {
      expect(hasAllFour(sound)).toBe(true)
      for (const tone of TONES) expect(clips).toContain(soundIn(sound, tone).clip)
    }
  })
})

describe('a round of Tone Birds', () => {
  it.each(every)('has five songs on level %i, and an answer to each', (level) => {
    for (const round of rounds(level)) {
      expect(round).toHaveLength(SONGS)
      for (const task of round) {
        expect(task.tunes).toEqual(task.row.flatMap(({ tones }) => tones))
        if (task.by === 'bird') for (const tone of task.tunes) expect(task.birds).toContain(tone)
        if (task.by === 'picture') expect(task.pictures!.filter(({ id }) => id === task.word!.id)).toHaveLength(1)
        if (task.by === 'written')
          expect(task.written!.filter(({ tones }) => tones[0] === task.tunes[0])).toHaveLength(1)
      }
    }
  })

  it.each(every)('sings only what is recorded on level %i', (level) => {
    const clips = new Set(TONE_CLIPS.map(({ clip }) => clip))
    for (const task of tasks(level))
      for (const { clip } of [
        ...task.row,
        ...(task.written ?? []),
        ...(task.pictures ?? []).map(({ id }) => sungOf(id)),
      ])
        expect(clips).toContain(clip)
  })

  it('cannot be guessed by taking turns while there are two birds', () => {
    const turns = rounds(1).map((round) => round.map(({ tunes }) => tunes[0]).join(''))
    expect(new Set(turns).size).toBeGreaterThan(5)
    for (const one of turns) expect(one).not.toMatch(/^(14141|41414)$/)
  })

  it('brings one bird more at a time', () => {
    expect([1, 2, 3].map((level) => makeToneRound(level, seededRng(1))[0].birds)).toEqual([
      [1, 4],
      [1, 2, 4],
      [1, 2, 3, 4],
    ])
    expect([1, 2, 3].flatMap((level) => newBirds(toneKindOf(level)))).toEqual([1, 4, 2, 3])
    expect(every.slice(3).flatMap((level) => newBirds(toneKindOf(level)))).toEqual([])
  })

  it('has every tune in it, where there are four to choose from', () => {
    for (const level of [3, 4, 5, 8])
      for (const round of rounds(level)) expect(new Set(round.flatMap(({ tunes }) => tunes)).size).toBe(4)
  })

  it('keeps quiet about what has to be read', () => {
    for (const round of rounds(8)) {
      expect(round.map(({ silent }) => Boolean(silent))).toEqual([true, true, true, false, false])
      expect(new Set(round.map(({ guide }) => guide))).toEqual(new Set(['tones:read', 'tones:find']))
    }
  })

  it('has rows of three and then four, and nobody sings twice running', () => {
    for (const round of rounds(10)) {
      expect(round.map(({ tunes }) => tunes.length)).toEqual([3, 3, 3, 4, 4])
      for (const { tunes, key } of round) {
        expect(tunes.every((tone, i) => tone !== tunes[i + 1])).toBe(true)
        expect(tunes).toContain(Number(key.at(-1)))
      }
    }
  })

  it('has a name for a parent', () => {
    for (const level of every)
      for (const { key } of tasks(level)) expect(itemLabel(key)).toMatch(/^Chinese tones: [a-z\u4e00-\u9fff]/)
  })

  it('is explained in short sentences, and has as many levels as it says', () => {
    for (const text of [...Object.values(TONE_TELLS), ...Object.values(TONE_MEETS)])
      for (const sentence of text.split(/[.!?]/)) expect(sentence.trim().split(' ').length).toBeLessThanOrEqual(12)
    expect(GAMES.tones.levels).toHaveLength(TONE_LEVELS)
  })
})

describe('a line in the sky', () => {
  /** A finger follows a tune, and shakes. */
  const drawn = (tone: Tone, shake: number, seed: number, { wide = 80, high = 38, lean = 0 } = {}): Pt[] => {
    const rng = seededRng(seed)
    return Array.from({ length: 30 }, (_, i) => ({
      x: 10 + (wide * i) / 29 + (rng() - 0.5) * shake,
      y: 45 - high * heightAt(tone, i / 29) + lean * (i / 29) + (rng() - 0.5) * shake,
    }))
  }

  it('is read as the tune it follows, also by a hand that is not steady', () => {
    for (const tone of TONES)
      for (let seed = 1; seed < 80; seed++) expect(readLine(drawn(tone, 4, seed)), `${tone}`).toBe(tone)
  })

  it('may be small, or steep, or not quite level', () => {
    for (const tone of TONES) {
      expect(readLine(drawn(tone, 0, 1, { wide: 24, high: 12 }))).toBe(tone)
      expect(readLine(drawn(tone, 0, 1, { wide: 30, high: 38 }))).toBe(tone)
    }
    for (const lean of [-15, 15]) expect(readLine(drawn(1, 1, 3, { lean }))).toBe(1)
  })

  const through = (...points: [number, number][]): Pt[] =>
    points.slice(1).flatMap(([x, y], i) =>
      Array.from({ length: 8 }, (_, k) => ({
        x: points[i][0] + ((x - points[i][0]) * k) / 7,
        y: points[i][1] + ((y - points[i][1]) * k) / 7,
      })),
    )

  it('may be a tick, as children draw it', () => {
    expect(readLine(through([20, 25], [30, 38], [60, 8]))).toBe(3)
    expect(readLine(through([10, 10], [45, 40], [60, 28]))).toBe(3)
    // Straight up, and straight down.
    expect(readLine(through([50, 44], [51, 6]))).toBe(2)
    expect(readLine(through([50, 6], [50, 44]))).toBe(4)
  })

  it('is no tune when it is a touch, a hill, or goes backwards', () => {
    expect(readLine([{ x: 10, y: 10 }])).toBe('short')
    expect(readLine(through([10, 10], [14, 12]))).toBe('short')
    expect(readLine(through([10, 40], [45, 6], [80, 40]))).toBeNull()
    expect(readLine(through([80, 10], [20, 12]))).toBe('back')
    expect(readLine(through([80, 8], [20, 42]))).toBe('back')
  })
})

it('knows which task is which', () => {
  const by = (task: ToneTask) => task.by
  expect(every.map((level) => by(makeToneRound(level, seededRng(2))[4]))).toEqual([
    ...['bird', 'bird', 'bird', 'line', 'bird', 'picture', 'bird', 'written', 'line', 'bird'],
  ])
})
