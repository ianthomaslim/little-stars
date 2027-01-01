import { describe, expect, it } from 'vitest'
import { linesOf } from '../books/book'
import {
  asBook,
  cleanBooks,
  COVERS,
  DEED_IDS,
  HERO_IDS,
  linesOn,
  MOOD_IDS,
  MOST_LEAVES,
  nextLeaf,
  SPEECH_IDS,
  SPOT_IDS,
  THING_IDS,
  titleOf,
  type Leaf,
  type Own,
} from './author'

const leaf = (more: Partial<Leaf> = {}): Leaf => ({ who: 'bear', spot: 'garden', deed: 'kite', things: [], ...more })
const own = (leaves: Leaf[], more: Partial<Own> = {}): Own => ({
  id: 1,
  hero: 'bear',
  mood: 'brave',
  cover: 0,
  leaves,
  ...more,
})

describe('a book of her own', () => {
  it('is written like a story', () => {
    const leaves = [
      leaf(),
      leaf({ deed: 'icecream', friend: 'frog' }),
      leaf({ spot: 'beach', who: 'grandma', deed: 'run', says: 'hooray' }),
    ]
    expect(leaves.map((_, i) => linesOn(leaves, i))).toEqual([
      ['One day, in the garden...', 'The bear flew a kite.'],
      ['The bear had a big ice cream.', 'Along came the frog!'],
      ['Off to the beach!', 'Grandma ran as fast as the wind.', 'grandma: Hip, hip, hooray!'],
    ])
    expect(titleOf(own([]))).toBe('The Brave Bear')
    expect(titleOf(own([], { hero: 'me', mood: 'sleepy' }))).toBe('Sleepy {name}')
  })

  it('can be drawn and read, whatever she chooses', () => {
    // bookOf throws when there is a picture or a pose that is not there.
    for (const who of HERO_IDS) {
      const leaves = DEED_IDS.map((deed, i) =>
        leaf({
          who,
          deed,
          spot: SPOT_IDS[i % SPOT_IDS.length],
          friend: HERO_IDS[i % HERO_IDS.length],
          says: SPEECH_IDS[i % SPEECH_IDS.length],
          things: [{ id: THING_IDS[i % THING_IDS.length], x: 50, y: 50 }],
        }),
      )
      const book = asBook(own(leaves, { hero: who }))
      expect(book.pages).toHaveLength(DEED_IDS.length)
      expect(linesOf(book).every(({ words }) => words.length <= 9)).toBe(true)
    }
  })

  it('goes on where it stopped, with something new', () => {
    const leaves: Leaf[] = []
    while (leaves.length < MOST_LEAVES) leaves.push(nextLeaf(leaves, 'fox'))
    expect(new Set(leaves.map(({ deed }) => deed)).size).toBe(MOST_LEAVES)
    expect(nextLeaf([leaf({ who: 'cat', spot: 'moon', friend: 'dog' })], 'bear')).toEqual(
      leaf({ who: 'cat', spot: 'moon', deed: 'walk' }),
    )
  })
})

describe('what is kept', () => {
  it('comes back as it was', () => {
    const books = [
      own([leaf({ friend: 'cat', says: 'yum', things: [{ id: 'sun', x: 12, y: 30 }] })]),
      own([leaf(), leaf()], { id: 2, hero: 'me', mood: MOOD_IDS[3], cover: COVERS.length - 1 }),
    ]
    expect(cleanBooks(JSON.parse(JSON.stringify({ books })))).toEqual(books)
  })

  it('is not put off by what makes no sense', () => {
    for (const raw of [null, 5, 'x', {}, { books: 7 }, { books: [null, 3, {}, { id: 1, leaves: [] }] }])
      expect(cleanBooks(raw)).toEqual([])
    const odd = { id: 4, hero: 'troll', mood: 1, cover: 99, leaves: [leaf(), { who: 'bear' }, null] }
    const things = [{ id: 'sun', x: 900, y: -4 }, { id: 'bomb', x: 1, y: 1 }, null]
    expect(cleanBooks({ books: [odd, odd, { ...odd, id: 5, leaves: [{ ...leaf(), things }] }] })).toEqual([
      own([leaf()], { id: 4, mood: 'happy', cover: 5 }),
      own([leaf({ things: [{ id: 'sun', x: 100, y: 5 }] })], { id: 5, mood: 'happy', cover: 5 }),
    ])
  })
})
