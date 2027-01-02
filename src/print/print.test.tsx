import { newCard } from '../toys/cards'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { STROKES } from '../data/strokes'
import { DOT_PICTURE_LIST, makeDotRound } from '../games/dots'
import { seededRng } from '../lib/random'
import { GLYPHS } from '../tracing/glyphs'
import { THINGS, type ThingId } from '../toys/dressup'
import { bookLeaves, LEAVES, LITTLE_BOOKS } from './booklet'
import { labelPlaces } from './labels'
import { saysOf } from './says'
import { SheetArt } from './SheetArt'
import {
  CHOICES,
  DOLLS,
  makeSheet,
  pagesForToday,
  papersOf,
  PATTERNS,
  SHEET_KINDS,
  type Child,
  type Sheet,
  type SheetKind,
} from './sheets'
import { asName, patternPath, RULES, turnsIn, write } from './writing'

const child: Child = {
  greetings: [newCard('birthday', 'mama', 'en'), newCard('imlek', 'grandpa', 'zh')],
  name: 'Mia',
  weigh: () => 1,
  traced: {},
  levels: { dots: 1, maze: 1, sums: 1 },
}
const choicesOf = (kind: SheetKind) => (CHOICES[kind].length > 0 ? CHOICES[kind].map(({ id }) => id) : [undefined])
const every = (kind: SheetKind, seeds = 12): Sheet[] =>
  choicesOf(kind).flatMap((choice) =>
    Array.from({ length: seeds }, (_, seed) => makeSheet(kind, choice, seededRng(seed * 37 + 5), child)),
  )
type Of<K extends SheetKind> = Extract<Sheet, { kind: K }>

describe('every page to print', () => {
  it('can be drawn, with a title and something to do, for everything that can be chosen', () => {
    for (const kind of SHEET_KINDS)
      for (const sheet of every(kind, 2)) {
        if (sheet.kind !== 'book' && sheet.kind !== 'greeting') {
          const { title, text } = saysOf(sheet)
          expect(title, kind).toBeTruthy()
          expect(text, text).toMatch(/^[A-Z].*[^.][.!?]$/)
        }
        if (sheet.kind === 'dots') expect(sheet.puzzle.labels.length).toBeGreaterThanOrEqual(8)
        expect(renderToStaticMarkup(<SheetArt sheet={sheet} />), kind).not.toMatch(/NaN|undefined/)
      }
  })

  it('is the same page again for the same number, and another one for another', () => {
    for (const kind of ['words', 'sums', 'cards', 'letters'] as const) {
      const make = (seed: number) => JSON.stringify(makeSheet(kind, undefined, seededRng(seed), child))
      expect(make(4)).toBe(make(4))
      expect(new Set([1, 2, 3, 4, 5].map(make)).size, kind).toBeGreaterThan(1)
    }
  })

  it('goes together with others that are not of the same kind', () => {
    for (let seed = 0; seed < 40; seed++) {
      const pages = pagesForToday(seededRng(seed))
      expect(new Set(pages).size).toBe(4)
      expect(pages).toContain('sums')
    }
  })
})

describe('pages to write on', () => {
  it('have only letters that can be written', () => {
    for (const sheet of [...every('words'), ...every('kata')] as (Of<'words'> | Of<'kata'>)[]) {
      const words =
        sheet.kind === 'words' ? sheet.words.map(({ word }) => word) : sheet.words.map(({ written }) => written)
      expect(new Set(words).size).toBe(6)
      for (const word of words) for (const letter of word) expect(GLYPHS[letter], word).toBeTruthy()
    }
    for (const { words } of every('hanzi') as Of<'hanzi'>[])
      for (const { hanzi } of words) expect(STROKES[hanzi], hanzi).toBeTruthy()
  })

  it('bring what she misses first, then what she has written least', () => {
    const hard: Child = {
      ...child,
      weigh: (key) => (key === 'L:Q' || key === 'n:8' ? 3 : 1),
      traced: { a: 9, b: 9, '1': 4 },
    }
    const letters = makeSheet('letters', 'her', seededRng(1), hard) as Of<'letters'>
    expect(letters.letters.map(({ letter }) => letter)).toEqual(['Q', 'C', 'D', 'E'])
    expect((makeSheet('numbers', 'her', seededRng(1), hard) as Of<'numbers'>).numbers).toEqual([8, 2, 3, 4, 5])
  })

  it('stand on the line, tall letters as high as capitals, and no letter in another one', () => {
    for (const word of ['Mia', 'jam', 'baju', 'frog', 'keju', '10', 'Anna Lee']) {
      const { strokes, width } = write(word)
      const all = strokes.flat()
      expect(Math.min(...all.map(({ x }) => x))).toBeGreaterThanOrEqual(-0.01)
      expect(Math.max(...all.map(({ x }) => x))).toBeCloseTo(width, 1)
      expect(Math.min(...all.map(({ y }) => y))).toBeGreaterThanOrEqual(RULES.top - 0.1)
      expect(Math.max(...all.map(({ y }) => y))).toBeLessThanOrEqual(RULES.low + 0.1)
    }
    expect(write('Mia').strokes[0][0].y).toBeCloseTo(RULES.top)
  })

  it('write a name as it is written', () => {
    expect(asName('mia')).toBe('Mia')
    expect(asName('  ANNA-lee 2')).toBe('Anna Lee')
    expect(asName('小明')).toBe('')
  })

  it('always leave something to go over, and room to write alone where there is space', () => {
    for (let places = 1; places < 12; places++) {
      const turns = turnsIn(places)
      expect(turns).toContain('trace')
      expect(turns).toHaveLength(places)
      if (places > 1) expect(turns.at(-1)).toBe('alone')
    }
  })

  it('have roads that stay in their place', () => {
    for (const pattern of PATTERNS) {
      const numbers = patternPath(pattern, 130, 16)
      expect(numbers).toMatch(/^M0 /)
      expect(numbers).not.toContain('NaN')
    }
  })
})

describe('the page of maths', () => {
  it('has sums that are right, each with one number to find', () => {
    for (const { frames, fill, bonds, sums } of every('sums', 40) as Of<'sums'>[]) {
      for (const dots of frames) expect(dots).toBeGreaterThan(0)
      for (const dots of frames) expect(dots).toBeLessThan(20)
      for (const dots of fill) expect(dots).toBeLessThan(10)
      for (const { whole, parts } of bonds) {
        expect([whole, ...parts].filter((n) => n === null)).toHaveLength(1)
        const known = parts.filter((n) => n !== null)
        if (whole !== null) expect(known[0]).toBeLessThan(whole)
        for (const part of known) expect(part).toBeGreaterThan(0)
      }
      for (const { a, sign, b, c } of sums) {
        expect([a, b, c].filter((n) => n === null)).toHaveLength(1)
        // What is missing is a whole number from 1 to 20.
        const answer = c === null ? (sign === '+' ? a! + b! : a! - b!) : sign === '+' ? c - a! : a! - c
        expect(answer).toBeGreaterThan(0)
        expect(answer).toBeLessThanOrEqual(20)
      }
      expect(new Set(sums.map((sum) => JSON.stringify(sum))).size).toBe(6)
    }
  })

  it('has a sum on each part of a picture that makes the number of its pencil', () => {
    for (const { page, labels } of every('colour', 60) as Of<'colour'>[])
      labels?.forEach((label, i) => {
        const [a, b] = label.split(/[+−]/).map(Number)
        const makes = b === undefined ? a : label.includes('+') ? a + b : a - b
        expect(makes, label).toBe(page.regions[i].slot + 1)
      })
  })
})

describe('little books', () => {
  it('fill whole sheets, with the cover first and the end last', () => {
    expect(LITTLE_BOOKS.length).toBeGreaterThan(25)
    for (const book of LITTLE_BOOKS) {
      const leaves = bookLeaves(book)
      expect(leaves.length % LEAVES, book.id).toBe(0)
      expect(leaves[0]).toBe('cover')
      expect(leaves.at(-1)).toBe('end')
      expect(leaves.filter((leaf) => typeof leaf === 'object')).toEqual(book.pages)
      const papers = papersOf({ kind: 'book', id: book.id, sheet: 0 })
      expect(papers).toHaveLength(leaves.length / LEAVES)
      for (const sheet of papers) expect(renderToStaticMarkup(<SheetArt sheet={sheet} />)).not.toContain('undefined')
    }
  })
})

describe('pages to play with', () => {
  it('have the number of each dot beside it, and not on a line or on another number', () => {
    for (let level = 3; level <= 11; level++) {
      const labels = makeDotRound(level, seededRng(level))[0].labels
      for (const { id, points } of DOT_PICTURE_LIST) {
        if (points.length > labels.length + 4) continue
        const names = points.map((_, i) => labels[i] ?? '100')
        const places = labelPlaces(points, names)
        places.forEach(([x, y], i) => {
          for (const [px, py] of points) expect(Math.hypot(px - x, py - y), `${id} ${i}`).toBeGreaterThan(2)
          places.slice(i + 1).forEach(([ox, oy], k) => {
            const apart =
              Math.abs(ox - x) > (names[i].length + names[i + 1 + k].length) * 0.95 || Math.abs(oy - y) > 2.6
            expect(apart, `${id}: ${names[i]} and ${names[i + 1 + k]}`).toBe(true)
          })
        })
      }
    }
  })

  it('have clothes that fit whoever is to wear them', () => {
    for (const { who, clothes } of Object.values(DOLLS)) {
      expect(new Set(clothes).size).toBe(6)
      for (const id of clothes) {
        const only = (THINGS[id as ThingId] as { only?: string }).only
        expect(only === undefined || only === who, `${who} ${id}`).toBe(true)
      }
    }
  })

  it('have six different pairs', () => {
    for (const { cards } of every('cards', 30) as Of<'cards'>[]) {
      expect(new Set(cards.map(({ picture }) => picture)).size).toBe(6)
      expect(new Set(cards.map(({ word }) => word)).size).toBe(6)
    }
  })
})
