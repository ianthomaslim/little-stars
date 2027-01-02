import { describe, expect, it } from 'vitest'
import { BIN_IDS, inBin, isRubbish, MADE, RUBBISH, type RubbishId } from '../data/rubbish'
import { evenly } from '../lib/adapt'
import { seededRng } from '../lib/random'
import {
  BINS_KINDS,
  BINS_LEVELS,
  BINS_TASKS,
  binsLabel,
  binsWordsOf,
  clueOf,
  makeBinsRound,
  type BinsTask,
} from './bins'

const levels = Array.from({ length: BINS_LEVELS }, (_, i) => i + 1)
const rounds = (level: number, many = 200): BinsTask[][] =>
  Array.from({ length: many }, (_, seed) => makeBinsRound(level, seededRng(seed * 43 + level), evenly))
const tasks = (level: number): BinsTask[] => rounds(level).flat()
const binOf = (id: string) => RUBBISH[id as RubbishId].bin

describe('Hungry Bins', () => {
  it('has five tasks of the kind that the level is about, and never the same thing twice in one', () => {
    for (const level of levels)
      for (const round of rounds(level)) {
        expect(round).toHaveLength(BINS_TASKS)
        for (const { kind, things, why } of round) {
          expect(kind).toBe(BINS_KINDS[level - 1])
          expect(new Set(things).size).toBe(things.length)
          expect(why).toHaveLength(things.length)
        }
      }
  })

  it('has four things for every bin', () => {
    for (const bin of BIN_IDS) expect(inBin(bin)).toHaveLength(4)
  })

  it('brings things for more than one bin, and there is a bin for each of them', () => {
    for (const level of [1, 2, 3, 6, 10])
      for (const { things, bins, brought, key } of tasks(level)) {
        expect(brought).toBe(true)
        expect(things).toHaveLength(level === 10 ? 4 : 3)
        for (const id of things) expect(bins).toContain(binOf(id))
        expect(new Set(things.map(binOf)).size).toBeGreaterThan(1)
        // What she is unsure about is always among them.
        expect(things.map(binOf)).toContain(key.split('-').at(-1))
      }
  })

  it('lets her find three things for one bin, and no other fits', () => {
    for (const { things, right, bins } of tasks(4)) {
      expect(right).toHaveLength(3)
      things.forEach((id, i) => expect(binOf(id) === bins[0]).toBe(right.includes(i)))
    }
  })

  it('leaves on the beach what belongs there', () => {
    for (const { things, right } of tasks(5)) {
      expect(things.filter((id) => !isRubbish(id))).toHaveLength(3)
      things.forEach((id, i) => expect(isRubbish(id)).toBe(right.includes(i)))
    }
  })

  it('gives a tummy ache with one thing only', () => {
    for (const { things, right, bins } of tasks(7)) {
      expect(things).toHaveLength(4)
      expect(things.filter((id) => binOf(id) !== bins[0])).toEqual([things[right[0]]])
    }
  })

  it('shows what was made of an old thing', () => {
    for (const { made, things, right } of tasks(8)) {
      expect(things[right[0]]).toBe(MADE[made!].from)
      expect(things).toHaveLength(3)
    }
  })

  it('asks riddles that only one thing answers', () => {
    for (const { things, right, text, bins } of tasks(9)) {
      const id = things[right[0]] as RubbishId
      expect(text).toBe(`${clueOf(id)} What is it?`)
      // The first half is not enough: others are made of the same.
      expect(things.filter((one) => binOf(one) === bins[0]).length).toBe(3)
    }
  })

  it('has a line for the grown-up for everything it asks', () => {
    for (const { key } of levels.flatMap(tasks)) expect(binsLabel(key.replace('bins:', '')), key).toBeTruthy()
    expect(binsLabel('nothing-7')).toBeNull()
  })

  it('says short and whole sentences', () => {
    for (const text of new Set(levels.flatMap(tasks).flatMap(binsWordsOf))) {
      expect(text, text).toMatch(/^[A-Z]/)
      expect(text, text).toMatch(/[.!?]$/)
      expect(text, text).not.toMatch(/undefined/)
      expect(text.length, text).toBeLessThan(90)
    }
  })
})
