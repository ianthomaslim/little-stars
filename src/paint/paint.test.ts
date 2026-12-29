import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EMOJI_IDS } from '../data/emoji'
import { NUMBER_WORDS } from '../data/letters'
import { COLOR_IDS } from '../data/shapes'
import { seededRng } from '../lib/random'
import type { Op } from './ink'
import { cleanOps, loadPictures, savePicture } from './keep'
import { PAGES, PAGE_BY_ID } from './pages'
import { makeTask, PAINT_LEVELS, pagesFor, stepSay, stepText, togetherSay, wrongSay } from './task'

describe('pictures to colour', () => {
  it('have unique ids and can be looked up', () => {
    expect(new Set(PAGES.map((p) => p.id)).size).toBe(PAGES.length)
    for (const page of PAGES) expect(PAGE_BY_ID[page.id]).toBe(page)
  })

  it.each(PAGES.map((p) => [p.id, p] as const))(
    '%s: every colour is used and every part has a number spot',
    (_, page) => {
      expect(page.regions.length).toBeGreaterThanOrEqual(page.slots.length)
      expect(new Set(page.slots).size).toBe(page.slots.length)
      for (const colour of page.slots) expect(COLOR_IDS).toContain(colour)
      expect(new Set(page.regions.map((r) => r.slot))).toEqual(new Set(page.slots.map((_, i) => i)))
      for (const region of page.regions) {
        expect(region.d).toMatch(/^M[\d\s.,a-zA-Z-]+Z$/)
        // Room for the number, and for the hand that points at it, inside the page.
        expect(region.at[0]).toBeGreaterThanOrEqual(8)
        expect(region.at[0]).toBeLessThanOrEqual(92)
        expect(region.at[1]).toBeGreaterThanOrEqual(8)
        expect(region.at[1]).toBeLessThanOrEqual(93)
      }
      // No two numbers on top of each other.
      page.regions.forEach((a, i) =>
        page.regions.slice(i + 1).forEach((b) => {
          expect(Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1])).toBeGreaterThan(9)
        }),
      )
    },
  )
})

describe('paint by numbers', () => {
  it('has pictures for every level, simplest first', () => {
    for (let level = 1; level <= PAINT_LEVELS; level++) expect(pagesFor(level).length).toBeGreaterThanOrEqual(2)
    for (const page of pagesFor(1)) expect(page.slots.length).toBeLessThanOrEqual(3)
    for (const page of pagesFor(2)) expect(page.slots.length).toBeGreaterThanOrEqual(4)
    // A sum has to fit on every part, and a long one has a size to be written in.
    expect(pagesFor(3).length).toBeGreaterThanOrEqual(PAGES.length - 2)
    expect(pagesFor(6).length).toBeGreaterThanOrEqual(8)
    for (const page of pagesFor(6)) expect(makeTask(page, 6, seededRng(1)).longSize).toBeGreaterThan(4.5)
  })

  it('numbers every part, one colour per number, smallest first', () => {
    for (const page of PAGES) {
      for (const level of [1, 2]) {
        for (let seed = 1; seed <= 25; seed++) {
          const task = makeTask(page, level, seededRng(seed))
          expect(task.sums).toBe(false)
          expect(task.steps.map((s) => s.number)).toEqual(page.slots.map((_, i) => i + 1))
          expect(new Set(task.steps.map((s) => s.colour))).toEqual(new Set(page.slots))
          expect(task.steps.flatMap((s) => s.regions).sort((a, b) => a - b)).toEqual(page.regions.map((_, i) => i))
          page.regions.forEach((region, i) => {
            const step = task.steps[task.stepOf[i]]
            expect(step.regions).toContain(i)
            expect(step.colour).toBe(page.slots[region.slot])
            expect(task.labels[i]).toBe(String(step.number))
            expect(task.spoken[i]).toBe(NUMBER_WORDS[step.number])
          })
        }
      }
    }
  })

  it('does not always give a colour the same number', () => {
    const page = PAGE_BY_ID.fish
    const seen = new Set<number>()
    for (let seed = 1; seed <= 40; seed++) {
      const task = makeTask(page, 1, seededRng(seed))
      seen.add(task.steps.find((s) => s.colour === page.slots[0])!.number)
    }
    expect(seen.size).toBe(page.slots.length)
  })

  it('writes sums that make the right number on the sums level', () => {
    for (const page of PAGES) {
      for (let seed = 1; seed <= 40; seed++) {
        const task = makeTask(page, 3, seededRng(seed))
        expect(task.sums).toBe(true)
        const numbers = task.steps.map((s) => s.number)
        expect(new Set(numbers).size).toBe(numbers.length)
        expect([...numbers].sort((a, b) => a - b)).toEqual(numbers)
        for (const n of numbers) {
          expect(n).toBeGreaterThanOrEqual(2)
          expect(n).toBeLessThanOrEqual(6)
        }
        page.regions.forEach((_, i) => {
          const step = task.steps[task.stepOf[i]]
          const match = /^(\d)\+(\d)$/.exec(task.labels[i])
          expect(match).not.toBeNull()
          const [a, b] = [Number(match![1]), Number(match![2])]
          expect(a).toBeGreaterThanOrEqual(1)
          expect(b).toBeGreaterThanOrEqual(1)
          expect(a + b).toBe(step.number)
          expect(task.spoken[i]).toBe(`${NUMBER_WORDS[a]} plus ${NUMBER_WORDS[b]} makes ${NUMBER_WORDS[step.number]}`)
        })
      }
    }
  })

  it('writes sums to 10, taking away, and tens and ones on the levels after that', () => {
    const levels: [number, RegExp][] = [
      [4, /^([1-9])(\+)([1-9])$/],
      [5, /^([2-9])(−)([1-9])$/],
      [6, /^([1-4]0|[1-4])(\+)([1-4]0|[1-4])$/],
    ]
    for (const [level, looks] of levels)
      for (const page of PAGES)
        for (let seed = 1; seed <= 20; seed++) {
          const task = makeTask(page, level, seededRng(seed))
          expect(new Set(task.steps.map((s) => s.number)).size).toBe(page.slots.length)
          page.regions.forEach((_, i) => {
            const { number } = task.steps[task.stepOf[i]]
            const [, a, sign, b] = looks.exec(task.labels[i])!
            expect(sign === '+' ? Number(a) + Number(b) : Number(a) - Number(b)).toBe(number)
            expect(number).toBeGreaterThanOrEqual(1)
            expect(number).toBeLessThanOrEqual(level === 6 ? 43 : 10)
            expect(task.spoken[i]).not.toMatch(/undefined/)
          })
        }
    const [take] = [makeTask(PAGE_BY_ID.fish, 5, seededRng(1))]
    expect(togetherSay(take, 0)).toMatch(/^[A-Z][a-z]+ take away [a-z]+ makes [a-z]+\. Tap it to paint it [a-z]+\.$/)
    const tens = makeTask(PAGE_BY_ID.fish, 6, seededRng(1))
    expect(stepSay(tens, 0)).toMatch(/^Find the sums that make \d\d\. /)
    expect(new Set([1, 4, 5, 6].map((level) => makeTask(PAGE_BY_ID.fish, level, seededRng(1)).guide)).size).toBe(4)
  })

  it('says what to look for, and explains a wrong part', () => {
    const page = PAGE_BY_ID.fish
    const plain = makeTask(page, 1, seededRng(3))
    const first = plain.steps[0]
    expect(stepSay(plain, 0)).toBe(`Find the number one. Tap every one to paint it ${first.colour}.`)
    expect(stepText(plain, 0)).toBe(`Number 1 is ${first.colour}`)
    const other = plain.stepOf.findIndex((s) => s === 1)
    expect(wrongSay(plain, other, 0)).toBe('That is the number two. Look for the number one.')

    const sums = makeTask(page, 3, seededRng(3))
    const want = NUMBER_WORDS[sums.steps[0].number]
    expect(stepSay(sums, 0)).toBe(`Find the sums that make ${want}. Tap them to paint them ${sums.steps[0].colour}.`)
    expect(stepText(sums, 0)).toBe(`Sums that make ${sums.steps[0].number} are ${sums.steps[0].colour}`)
    const wrong = sums.stepOf.findIndex((s) => s === 1)
    expect(wrongSay(sums, wrong, 0)).toMatch(
      new RegExp(`^[A-Z][a-z]+ plus [a-z]+ makes [a-z]+\\. Look for sums that make ${want}\\.$`),
    )
  })
})

describe('a saved painting', () => {
  it('keeps whole steps and drops damaged ones', () => {
    const good = [
      { t: 's', c: 'red', w: 4, p: [1, 2, 3, 4] },
      { t: 's', c: 'rainbow', w: 8.5, p: [10, 10] },
      { t: 'e', w: 6.8, p: [5, 5, 9, 9] },
      { t: 'm', id: EMOJI_IDS[0], x: 20, y: 30, s: 20 },
    ]
    const bad = [
      null,
      'paint',
      { t: 's', c: 'mauve', w: 4, p: [1, 2] },
      { t: 's', c: 'red', w: 4, p: [1, 2, 3] },
      { t: 's', c: 'red', w: 'wide', p: [1, 2] },
      { t: 'e', w: 4, p: [] },
      { t: 'e', w: 4, p: [1, Number.NaN] },
      { t: 'm', id: 'not-a-sticker', x: 1, y: 1, s: 20 },
      { t: 'x' },
    ]
    expect(cleanOps([...bad, ...good, ...bad])).toEqual(good)
    expect(cleanOps('nonsense')).toEqual([])
    expect(cleanOps(undefined)).toEqual([])
  })
})

describe('pictures that are only partly coloured', () => {
  const kept = new Map<string, string>()
  beforeEach(() => {
    kept.clear()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => kept.get(key) ?? null,
      setItem: (key: string, value: string) => void kept.set(key, value),
      removeItem: (key: string) => void kept.delete(key),
    })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })
  const line = (length = 2): Op => ({ t: 's', c: 'red', w: 4, p: Array.from({ length }, () => 1.5) })
  const pages = () => loadPictures().map((picture) => picture.page)

  it('are still there as they were, the latest first', () => {
    savePicture({ page: 'castle', ops: [line()], fills: ['blue', null] })
    savePicture({ page: 'robot', ops: [], fills: [null, 'green'] })
    expect(loadPictures()).toEqual([
      { page: 'robot', ops: [], fills: [null, 'green'] },
      { page: 'castle', ops: [line()], fills: ['blue', null] },
    ])
    savePicture({ page: 'castle', ops: [line()], fills: ['blue', 'red'] })
    expect(pages()).toEqual(['castle', 'robot'])
  })

  it('are let go once finished or empty again', () => {
    savePicture({ page: 'castle', ops: [line()], fills: [] })
    savePicture({ page: 'robot', ops: [line()], fills: [] })
    savePicture({ page: 'castle', ops: [line()], fills: [] }, true)
    expect(pages()).toEqual(['robot'])
    savePicture({ page: 'robot', ops: [], fills: [null] })
    expect(pages()).toEqual([])
    expect(kept.size).toBe(0)
  })

  it('are only the few she worked on last, and never fill up the device', () => {
    for (const page of ['a', 'b', 'c', 'd', 'e']) savePicture({ page, ops: [line()], fills: [] })
    expect(pages()).toEqual(['e', 'd', 'c', 'b'])
    savePicture({ page: 'f', ops: [line(150_000)], fills: [] })
    savePicture({ page: 'g', ops: [line(100_000)], fills: [] })
    expect(pages()).toEqual(['g'])
  })

  it('survive a damaged save', () => {
    kept.set('little-stars/pictures', JSON.stringify([null, { page: 'a' }, { page: 'b', fills: ['mauve', 'red'] }]))
    expect(loadPictures()).toEqual([{ page: 'b', ops: [], fills: [null, 'red'] }])
    kept.set('little-stars/pictures', '{')
    expect(loadPictures()).toEqual([])
  })
})
