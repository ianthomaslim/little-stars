import { describe, expect, it } from 'vitest'
import { ACTS, FEELINGS, LONG, SHORT } from '../data/books'
import { EMOJI_IDS } from '../data/emoji'
import { GAMES } from '../data/games'
import { isPlace } from '../data/places'
import { SHAKY_WEIGHT } from '../lib/adapt'
import { seededRng } from '../lib/random'
import { jobsIn, makeStoryRound, mixUp, sentencesOf } from './story'

const BOOKS = [...SHORT, ...LONG]
const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1)
const LEVELS = GAMES.story.levels.map((_, i) => i + 1)

describe('the books', () => {
  it('have names of their own, and pages with pictures that exist', () => {
    expect(new Set(BOOKS.map((b) => b.id)).size).toBe(BOOKS.length)
    expect(new Set(BOOKS.map((b) => b.title)).size).toBe(BOOKS.length)
    for (const { id, hero, pages } of BOOKS) {
      expect(EMOJI_IDS, id).toContain(hero)
      expect(pages).toHaveLength(SHORT.some((b) => b.id === id) ? 3 : 4)
      for (const { place, text, cast } of pages) {
        expect(isPlace(place), `${id}: ${place}`).toBe(true)
        expect(text, id).toMatch(/^[“A-Z].*[.!?]”?$/)
        expect(text.length, text).toBeLessThanOrEqual(92)
        expect(new Set(cast.map((c) => c.id)).size, `${id}: twice on a page`).toBe(cast.length)
        for (const one of cast) {
          expect(EMOJI_IDS, id).toContain(one.id)
          expect(one.x > 0.1 && one.x < 0.93 && one.y > 0.1 && one.y < 0.92, `${id}: ${one.id} is off the page`).toBe(
            true,
          )
          expect([0, 1, 2, 3, 4, 5]).toContain(one.size)
          if (one.act) expect(ACTS).toContain(one.act)
        }
      }
    }
  })

  it('ask things with three different answers, on a page that is there', () => {
    for (const { id, pages, asks } of BOOKS) {
      const kinds = new Set(asks.map((a) => a.kind))
      for (const kind of ['who', 'what', 'where', 'feel']) expect(kinds, `${id} has no ${kind}`).toContain(kind)
      if (pages.length === 4) for (const kind of ['why', 'next']) expect(kinds, `${id} has no ${kind}`).toContain(kind)
      for (const { kind, say, right, wrong, page, tell } of asks) {
        const all = [right, ...wrong]
        expect(new Set(all.map((c) => c.label)).size, say).toBe(3)
        expect(new Set(all.map((c) => c.pic ?? c.place ?? c.feeling)).size, say).toBe(3)
        for (const c of all) {
          if (c.pic) expect(EMOJI_IDS, `${say} ${c.pic}`).toContain(c.pic)
          if (c.feeling) expect(FEELINGS).toContain(c.feeling)
        }
        expect(pages[page], say).toBeDefined()
        expect(say).toMatch(/\?$/)
        expect(tell).toMatch(/[.!]$/)
        // What will happen next is asked in front of the last page, about the one that is open.
        if (kind === 'next') expect(page, say).toBe(pages.length - 2)
        // The one who did it, or the thing, is in the picture of that page.
        if (kind === 'where') expect(pages[page].place, say).toBe(right.place)
      }
    }
  })

  it('show who it was on the page that is looked back at', () => {
    for (const { asks, pages } of BOOKS)
      for (const { kind, right, page, say } of asks) {
        if (kind !== 'who') continue
        const there = pages[page].cast.map((c) => c.id)
        expect(there, say).toContain(right.pic)
      }
  })
})

describe('a round', () => {
  it('has five or six things to do, and every answer among its choices', () => {
    for (const level of LEVELS)
      for (const seed of SEEDS) {
        const round = makeStoryRound(level, seededRng(seed))
        expect(jobsIn(round), `level ${level}`).toBeGreaterThanOrEqual(5)
        expect(jobsIn(round), `level ${level}`).toBeLessThanOrEqual(6)
        for (const { book, guess, jobs } of round)
          for (const job of guess ? [guess, ...jobs] : jobs) {
            if (job.kind === 'order') {
              expect([...job.mixed].sort()).toEqual(book.pages.map((_, i) => i))
              continue
            }
            const ask = book.asks.find((a) => a.say === job.say)!
            expect(job.choices[job.answer]).toBe(ask.right)
          }
        // Not the same question twice.
        for (const { jobs } of round) {
          const says = jobs.map((job) => (job.kind === 'order' ? 'order' : job.say))
          expect(new Set(says).size).toBe(says.length)
        }
      }
  })

  it('takes the books that were told least', () => {
    const told = (id: string) => (id === 'moon' || id === 'race' ? 0 : 2)
    for (const seed of SEEDS)
      expect(
        makeStoryRound(1, seededRng(seed), undefined, told)
          .map((t) => t.book.id)
          .sort(),
      ).toEqual(['moon', 'race'])
  })

  it('asks more about what she finds hard', () => {
    const count = (key: string) =>
      SEEDS.flatMap((seed) =>
        makeStoryRound(5, seededRng(seed), (k) => (k === key ? SHAKY_WEIGHT + 2 : 1)).flatMap((t) => t.jobs),
      ).filter((job) => job.key === key).length
    expect(count('book:feel')).toBeGreaterThanOrEqual(SEEDS.length * 0.9)
  })

  it('never leaves a page where it belongs', () => {
    for (const seed of SEEDS)
      for (const n of [3, 4]) expect(mixUp(n, seededRng(seed)).some((page, at) => page === at)).toBe(false)
  })
})

it('cuts a page into its sentences', () => {
  expect(sentencesOf('So he gave it to the elephant. “Thank you!” said the elephant.')).toEqual([
    'So he gave it to the elephant.',
    '“Thank you!” said the elephant.',
  ])
  expect(sentencesOf('“Come in!” said the bear. They played.')).toEqual(['“Come in!” said the bear.', 'They played.'])
})
