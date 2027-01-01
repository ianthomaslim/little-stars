import { describe, expect, it } from 'vitest'
import notes from '../assets/books/notes.json'
import { cleanShelf } from '../toys/bookmarks'
import { bare, bookOf, firstLine, heardAlone, linesOf, signOf, type RawBook } from './book'
import { BOOK_IDS, BOOKS } from './shelf'
import { ID_CLIPS } from '../data/bahasa'
import { soundsOf, syllablesOf, TRICKY, WHOLE } from './soundout'

/** The recordings themselves, written as text. */
const files = import.meta.glob<string>('../assets/books/*.bin', { eager: true, query: '?inline', import: 'default' })
const sizeOf = (id: string): number => atob((files[`../assets/books/${id}.bin`] ?? ',').split(',')[1]).length

const RAW: RawBook = {
  id: 'one',
  title: 'One Hen',
  colour: '#fff',
  cast: { hen: { called: 'Hen', art: 'hen', voice: 'kind' } },
  cover: ['meadow', 'hen 50 90 40'],
  pages: [
    ['meadow', '<hen 50 90 40 hop, tree 20 80 50', 'A hen: one, two.', 'hen: Hello, you!'],
    ['night', 'nian:asleep 50 90 40', 'The end.'],
  ],
}

describe('how a book is written down', () => {
  it('knows who is talking, and what is in the picture', () => {
    const book = bookOf(RAW)
    expect(book.pages[0].lines.map(({ by, text, voice }) => [by, text, voice])).toEqual([
      [null, 'A hen: one, two.', 'twinkle'],
      ['hen', 'Hello, you!', 'kind'],
    ])
    expect(book.pages[0].items[0]).toMatchObject({ called: 'Hen', art: 'hen', flip: true, act: 'hop', size: 40 })
    expect(book.pages[0].items[1]).toMatchObject({ called: 'tree', art: 'tree', flip: false })
    expect(book.pages[1].items[0].art).toBe('nianasleep')
    expect([0, 1].map((page) => firstLine(book, page))).toEqual([1, 3])
  })

  it('stops at what it cannot draw, and at a voice nobody has', () => {
    const withPage = (...page: RawBook['pages'][number]) => bookOf({ ...RAW, pages: [page] })
    expect(() => withPage('meadow', 'dodo 50 90 40')).toThrow('dodo')
    expect(() => withPage('meadow', 'tree:run 50 90 40')).toThrow('tree:run')
    expect(() => withPage('meadow', 'hen 50 90 40 fly')).toThrow('fly')
    expect(() => withPage('meadow', 'hen 50 90 40', 'cow: Moo!')).toThrow('cow')
  })
})

describe.each(BOOKS.map((book) => [book.id, book] as const))('the book "%s"', (_, book) => {
  it('is short enough for one sitting, and every page for a small screen', () => {
    expect(book.pages.length).toBeGreaterThanOrEqual(8)
    expect(book.pages.length).toBeLessThanOrEqual(13)
    for (const { lines } of book.pages) {
      expect(lines.length).toBeGreaterThan(0)
      expect(lines.length).toBeLessThanOrEqual(4)
      expect(lines.reduce((sum, { words }) => sum + words.length, 0)).toBeLessThanOrEqual(30)
    }
  })

  it('shows whoever is talking', () => {
    for (const { items, lines } of book.pages)
      for (const { by, text } of lines)
        if (by)
          expect(
            items.map(({ name }) => name),
            text,
          ).toContain(by)
  })

  it('keeps everybody within the picture', () => {
    for (const { items } of [book.cover, ...book.pages])
      for (const { x, y, size, name } of items) {
        expect(x, name).toBeGreaterThanOrEqual(4)
        expect(x, name).toBeLessThanOrEqual(96)
        expect(y, name).toBeLessThanOrEqual(98)
        expect(y - size, name).toBeGreaterThan(-8)
      }
  })

  it('has every line read aloud as it is written, and knows when each word begins', () => {
    const read = (notes.books as unknown as Record<string, [string, ...number[]][]>)[book.id] ?? []
    const lines = linesOf(book)
    expect(read.map(([sign]) => sign)).toEqual(lines.map(signOf))
    read.forEach(([, , ...at], i) => {
      expect(at.length, lines[i].text).toBe(lines[i].words.length + 1)
      at.slice(1).forEach((time, k) => expect(time, `${lines[i].text} ${k}`).toBeGreaterThan(at[k]))
    })
    expect(read.reduce((sum, [, bytes]) => sum + bytes, 0)).toBe(sizeOf(book.id))
  })
})

it('every word of every book can be tapped and heard by itself', () => {
  for (const lang of new Set(BOOKS.map((book) => book.lang))) {
    const words = new Set(BOOKS.filter((book) => book.lang === lang).flatMap(heardAlone))
    const read = (notes.words as unknown as Record<string, [string, number][]>)[lang] ?? []
    expect([...words].filter((word) => !read.some(([one]) => one === word))).toEqual([])
    expect(read.reduce((sum, [, bytes]) => sum + bytes, 0)).toBe(sizeOf(`words-${lang}`))
  }
})

describe('the first readers', () => {
  const first = BOOKS.filter(({ row }) => row === 'first')

  it('have only words that she can sound out, or knows by heart', () => {
    for (const { title, pages } of first.filter(({ lang }) => lang === 'en'))
      for (const { text, words } of [title, ...pages.flatMap(({ lines }) => lines)])
        for (const word of words) expect(TRICKY.has(bare(word)) || soundsOf(word), `${word} in "${text}"`).toBeTruthy()
  })

  it('are read syllable by syllable in Bahasa, and each of them can be heard', () => {
    const clips = new Set(ID_CLIPS)
    for (const { title, pages } of first.filter(({ lang }) => lang === 'id'))
      for (const { text, words } of [title, ...pages.flatMap(({ lines }) => lines)])
        for (const word of words) {
          const parts = syllablesOf(word)
          expect(WHOLE.has(bare(word)) || parts, `${word} in "${text}"`).toBeTruthy()
          if (!parts) continue
          expect(parts.map(({ letters }) => letters).join(''), word).toBe(bare(word))
          for (const { sound } of parts) expect(clips.has(sound), `${sound} of ${word}`).toBe(true)
        }
  })

  it('have the pinyin above every word in Mandarin, and the same words again and again', () => {
    for (const book of first.filter(({ lang }) => lang === 'zh')) {
      const lines = linesOf(book)
      for (const { text, pinyin } of lines) expect(pinyin!.every(Boolean), text).toBe(true)
      const words = lines.flatMap(({ words }) => words.map(bare))
      expect(new Set(words).size).toBeLessThan(words.length / 1.6)
    }
  })

  it('have a few words to a page', () => {
    for (const { pages } of first)
      for (const { lines } of pages) expect(lines.reduce((sum, { words }) => sum + words.length, 0)).toBeLessThan(12)
  })

  it('take a word apart as it is taught', () => {
    const heard = (word: string) =>
      soundsOf(word)
        ?.map(({ letters, sound }) => `${letters}:${sound}`)
        .join(' ')
    expect(heard('Fish!')).toBe('f:f i:i sh:sh')
    expect(heard('Duck')).toBe('d:d u:u ck:k')
    expect(heard('Quack,')).toBe('qu:qu a:a ck:k')
    expect(heard('hens')).toBe('h:h e:e n:n s:z')
    expect(heard('chips')).toBe('ch:ch i:i p:p s:s')
    expect(heard('eggs')).toBe('e:e gg:g s:z')
    expect(heard('off')).toBe('o:o ff:f')
    // The magic e is not heard.
    expect(heard('cake.')).toBe('c:k a:ai k:k e:')
    expect(heard('likes')).toBe('l:l i:ie k:k e: s:s')
    expect(heard('times')).toBe('t:t i:ie m:m e: s:z')
    expect(heard('nose!')).toBe('n:n o:oa s:z e:')
    expect(soundsOf('the')).toBeNull()
  })
})

describe('the bookmarks', () => {
  it('are kept for books that are on the shelf, at pages that they have', () => {
    const [one, two] = BOOK_IDS
    const kept = cleanShelf({ how: { stories: 'self' }, row: 'first', marks: { [one]: 3, [two]: 99, dodo: 2 } })
    expect(cleanShelf({ row: 'zh' }).row).toBe('zh')
    expect(kept).toEqual({ how: { stories: 'self', first: 'self' }, row: 'first', marks: { [one]: 3 } })
  })

  it('make sense whatever was in the storage', () => {
    for (const raw of [null, 7, 'x', [], { marks: null }, { how: 'tell', marks: { hare: '2' } }])
      expect(cleanShelf(raw)).toEqual({ how: { stories: 'listen', first: 'self' }, row: 'stories', marks: {} })
  })
})
