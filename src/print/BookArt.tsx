/**
 * A little book to cut out and staple: one of the first books from the shelf, four small pages to a sheet. The pictures
 * are those of the app, standing still, and the words are printed large, for her own finger to go under.
 */
import { THE_END, type Book, type Line } from '../books/book'
import { named } from '../books/named'
import { PageArt } from '../books/PageArt'
import { BOOKS } from '../books/shelf'
import { bookLeaves, LEAVES, type Leaf } from './booklet'

/** What a page says. In Mandarin the pinyin stands over every word. */
function Words({ lines }: { lines: readonly Line[] }) {
  return lines.map(({ text, words, pinyin }, i) => (
    <p key={i} className={pinyin ? 'kai' : ''}>
      {pinyin
        ? words.map((word, k) => (
            <ruby key={k}>
              {word}
              <rt>{pinyin[k]}</rt>
            </ruby>
          ))
        : named(text)}
    </p>
  ))
}

const ADDS = { next: 'Draw what happens next!', best: 'The part I like best:', words: 'Words I can write:' }
/** What is written and drawn by hand in a book, in each of the languages. */
const BY_HAND = {
  en: { reads: 'This book belongs to', ...ADDS },
  id: {
    reads: 'Buku ini milik',
    next: 'Gambar kelanjutannya!',
    best: 'Bagian yang paling kusuka:',
    words: 'Kata yang bisa kutulis:',
  },
  zh: { reads: 'This book belongs to', ...ADDS },
} as const

function LeafArt({ leaf, book, number }: { leaf: Leaf; book: Book; number: number }) {
  const { reads, ...adds } = BY_HAND[book.lang]
  if (leaf === 'cover')
    return (
      <div className="booklet-cover" style={{ background: book.colour }}>
        <h2 className={book.lang === 'zh' ? 'kai' : ''}>{book.title.words.join(book.lang === 'zh' ? '' : ' ')}</h2>
        <PageArt place={book.cover.place} items={book.cover.items} still />
        <p>{reads}</p>
        <i />
      </div>
    )
  if (leaf === 'next' || leaf === 'best' || leaf === 'words')
    return (
      <div className="booklet-page">
        <span className="booklet-frame" />
        <div className="booklet-words">
          <p>{adds[leaf]}</p>
        </div>
      </div>
    )
  if (leaf === 'end')
    return (
      <div className="booklet-page booklet-end">
        <strong className={book.lang === 'zh' ? 'kai' : ''}>{THE_END[book.lang].split('|')[0]}</strong>
      </div>
    )
  const { place, items, lines } = leaf
  return (
    <div className="booklet-page">
      <PageArt place={place} items={items} still />
      <div className="booklet-words">
        <Words lines={lines} />
      </div>
      <small>{number}</small>
    </div>
  )
}

/** One sheet of a book: the first has the cover on it. */
export function BookletArt({ id, sheet }: { id: string; sheet: number }) {
  const book = BOOKS.find((one) => one.id === id)!
  const first = sheet * LEAVES
  return (
    <div className="sheet-page booklet" role="img" aria-label={book.title.text}>
      <div className="booklet-sheet">
        {bookLeaves(book)
          .slice(first, first + LEAVES)
          .map((leaf, i) => (
            <section key={i}>
              <LeafArt leaf={leaf} book={book} number={first + i} />
            </section>
          ))}
      </div>
    </div>
  )
}
