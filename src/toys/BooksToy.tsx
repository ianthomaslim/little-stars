/**
 * The Bookshelf: picture books to be read to her, to read by herself, and to tell. A bookmark stays where she stopped.
 * There is nothing to win here: a book ends with The End.
 */
import { useState } from 'react'
import { named } from '../books/named'
import { PageArt } from '../books/PageArt'
import { Reader, type How } from '../books/Reader'
import { BOOKS } from '../books/shelf'
import { SPOKEN_IN } from '../books/useReading'
import { TopBar } from '../components/TopBar'
import { useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { useSay } from '../lib/talk'
import { BOARDS, boardOf, cleanShelf, type Shelf } from './bookmarks'
import { keepToy, loadToy } from './keep'
import type { ToyProps } from './types'
import { BOARD_NAMES, BOOK_SAYS } from './words'
import '../styles/books.css'

export function BooksToy({ onBack }: ToyProps) {
  const [shelf, setShelf] = useState<Shelf>(() => cleanShelf(loadToy('books')))
  const [open, setOpen] = useState<{ id: string; page: number; telling: boolean } | null>(null)
  const { say, talking } = useSay()
  useMount(() => {
    void say(BOOK_SAYS.which)
  })
  const keep = (next: Shelf) => {
    setShelf(next)
    keepToy('books', next)
  }

  const book = open && BOOKS.find(({ id }) => id === open.id)
  if (open && book)
    return (
      <Reader
        key={book.id}
        book={book}
        page={open.page}
        how={open.telling ? 'tell' : shelf.how[book.row]}
        onTurn={(page) => {
          setOpen((now) => now && { ...now, page })
          // The bookmark comes out at the end of the book, and on its first pages there is no need for one.
          const { [book.id]: _, ...others } = shelf.marks
          keep({ ...shelf, marks: page > 1 && page <= book.pages.length ? { ...others, [book.id]: page } : others })
        }}
        onHow={(how: How) => {
          setOpen((now) => now && { ...now, telling: how === 'tell' })
          if (how !== 'tell') keep({ ...shelf, how: { ...shelf.how, [book.row]: how } })
        }}
        onBack={() => {
          setOpen(null)
          void say(BOOK_SAYS.which)
        }}
      />
    )
  return (
    <div className="screen tale-shelf-screen">
      <TopBar
        onHome={onBack}
        back
        prompt={BOOK_SAYS.which}
        talking={talking}
        onReplay={() => void say(BOOK_SAYS.which)}
      >
        <div className="tale-rows" role="group" aria-label="Which books?">
          {BOARDS.map((row) => (
            <button
              key={row}
              className={`${row} ${row === shelf.row ? 'on' : ''}`}
              aria-pressed={row === shelf.row}
              aria-label={BOARD_NAMES[row][1]}
              onClick={() => {
                unlockAudio()
                sfx.tap()
                keep({ ...shelf, row })
                void say(BOARD_NAMES[row][1])
              }}
            >
              {BOARD_NAMES[row][0]}
            </button>
          ))}
        </div>
      </TopBar>
      <main className="tale-shelf">
        {BOOKS.filter((book) => boardOf(book) === shelf.row).map(({ id, lang, title, colour, cover }) => (
          <button
            key={id}
            className="tale-cover"
            style={{ ['--cover' as string]: colour }}
            onClick={() => {
              unlockAudio()
              sfx.flip()
              setOpen({ id, page: shelf.marks[id] ?? 0, telling: false })
            }}
          >
            <span className="tale-binding">
              <PageArt place={cover.place} items={cover.items} still />
              <strong className={lang} lang={SPOKEN_IN[lang]}>
                {named(title.text)}
                {title.pinyin && <small>{title.pinyin.join(' ')}</small>}
              </strong>
              {shelf.marks[id] && <i className="tale-ribbon" aria-hidden="true" />}
            </span>
          </button>
        ))}
      </main>
    </div>
  )
}
