/**
 * An open book. It is read to her, with every word lighting up as it is said; or she reads by herself and taps a word
 * she does not know; or she tells the story to the pictures alone. Whatever she taps in a picture says what it is.
 */
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { settle } from '../lib/fingers'
import { useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { voiceOn } from '../lib/speech'
import { useSay } from '../lib/talk'
import { BOOK_SAYS } from '../toys/words'
import { firstLine, splitWord, THE_END, type Book, type Item, type Lang, type Line } from './book'
import { named } from './named'
import { PageArt } from './PageArt'
import { SpeakerFace } from './SpeakerFace'
import { partsOf } from './soundout'
import { useFits } from './useFits'
import { SPOKEN_IN, useReading, type Lit } from './useReading'

export type How = 'listen' | 'self' | 'tell'

/** The page is turned before the reading begins. */
const TURN_MS = 520
const TAG_MS = 1700
/** A finger that moves this far sideways, in pixels, turns the page. */
const SWIPE = 48

type Props = {
  book: Book
  /** The title page is 0, and after the last page comes The End. */
  page: number
  how: How
  onTurn: (page: number) => void
  onHow: (how: How) => void
  onBack: () => void
}

export function Reader({ book, page, how, onTurn, onHow, onBack }: Props) {
  const { lit, read, readWord, readName, hush } = useReading(book)
  const { say, talking } = useSay()
  const later = useLater()
  const [forward, setForward] = useState(true)
  /** The page that has been read to its end: the way on is waving. */
  const [heard, setHeard] = useState(-1)
  const [tapped, setTapped] = useState<{ index: number; count: number } | null>(null)
  const swipe = useRef<{ pointer: number; x: number; y: number } | null>(null)

  const end = book.pages.length + 1
  const open = page > 0 && page < end ? book.pages[page - 1] : null
  const words = useFits<HTMLDivElement>(`${book.id} ${page} ${how}`)
  const lines = page === 0 ? [book.title] : (open?.lines ?? [])
  const first = page === 0 ? 0 : firstLine(book, page - 1)
  const voice = voiceOn()
  const inEnglish = book.lang === 'en'
  const [theEnd, theEndPinyin] = splitWord(THE_END[book.lang])

  const readPage = () => read(first, lines.length).then((done) => done && setHeard(page))

  // Every page is read as it is opened, once it has been turned.
  const start = useRef(() => {})
  useEffect(() => {
    start.current = () => {
      if (page === end) void (inEnglish ? say(BOOK_SAYS.end) : readName(theEnd))
      else if (how === 'listen') void readPage()
      else if (page === 0 && how === 'tell') void say(BOOK_SAYS.tell)
    }
  })
  useEffect(() => {
    const timer = setTimeout(() => start.current(), TURN_MS)
    return () => clearTimeout(timer)
  }, [page])

  const turn = (to: number) => {
    if (to < 0 || to > end || to === page) return
    hush()
    setTapped(null)
    setForward(to > page)
    // On the last page the way back to the shelf comes up in the same place.
    if (to === end) settle()
    sfx.flip()
    onTurn(to)
  }
  const choose = (next: How) => {
    unlockAudio()
    sfx.tap()
    hush()
    onHow(next)
    if (next === 'listen') void say(BOOK_SAYS.listen).then((said) => said && page < end && void readPage())
    else void say(next === 'self' ? BOOK_SAYS.self : BOOK_SAYS.tell)
  }

  // The keys of a keyboard turn the pages, too.
  const keys = useRef<(event: KeyboardEvent) => void>(() => {})
  useEffect(() => {
    keys.current = ({ key }) => {
      if (key === 'ArrowRight') turn(page + 1)
      else if (key === 'ArrowLeft') turn(page - 1)
    }
  })
  useMount(() => {
    const press = (event: KeyboardEvent) => keys.current(event)
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  })

  const tap = (item: Item, index: number) => {
    unlockAudio()
    const count = (tapped?.count ?? 0) + 1
    setTapped({ index, count })
    later(() => setTapped((now) => (now?.count === count ? null : now)), TAG_MS)
    sfx.pop()
    // While the page is being read it only jumps: the story is not interrupted.
    if (!lit) void (inEnglish ? say(named(item.called)) : readName(item.called))
  }

  const swiping = {
    onPointerDown: ({ pointerId, clientX, clientY }: PointerEvent) => {
      swipe.current = { pointer: pointerId, x: clientX, y: clientY }
    },
    onPointerUp: ({ pointerId, clientX, clientY }: PointerEvent) => {
      const from = swipe.current
      swipe.current = null
      if (from?.pointer !== pointerId) return
      const [dx, dy] = [clientX - from.x, clientY - from.y]
      if (Math.abs(dx) > SWIPE && Math.abs(dx) > 2 * Math.abs(dy)) turn(dx < 0 ? page + 1 : page - 1)
    },
    onPointerCancel: () => {
      swipe.current = null
    },
  }
  const items = open?.items ?? book.cover.items
  const speaker = lit && lit.word !== null ? (lines[lit.line - first]?.by ?? null) : null
  const tagged = tapped && open ? items[tapped.index] : null

  return (
    <div className="screen tale-screen" style={{ ['--game' as string]: book.colour }}>
      <TopBar onHome={onBack} back>
        <div className="tale-bar">
          <div className="tale-dots" role="img" aria-label={`Page ${Math.min(page, end - 1)} of ${end - 1}`}>
            {book.pages.map((_, i) => (
              <i key={i} className={i + 1 === page ? 'here' : i + 1 < page ? 'past' : ''} />
            ))}
          </div>
          {how !== 'tell' && voice && (
            <div className="tale-how" role="group" aria-label="Who reads?">
              <button
                className={how === 'listen' ? 'on' : ''}
                aria-pressed={how === 'listen'}
                aria-label="Read to me"
                onClick={() => choose('listen')}
              >
                <Icon name="speaker" />
              </button>
              <button
                className={how === 'self' ? 'on' : ''}
                aria-pressed={how === 'self'}
                aria-label="I read by myself"
                onClick={() => choose('self')}
              >
                <Icon name="book" />
              </button>
            </div>
          )}
        </div>
      </TopBar>
      <main className={`tale-main ${open ? '' : 'tale-ends'} ${how === 'tell' ? 'tale-tell' : ''}`}>
        <div key={page} className={`tale-page ${forward ? 'from-right' : 'from-left'}`} {...swiping}>
          <span className="tale-frame">
            <PageArt
              place={open?.place ?? book.cover.place}
              items={items}
              talking={speaker}
              onTap={tap}
              tapped={tapped}
            />
            {tagged && (
              <span
                className="tale-tag"
                style={{ left: `clamp(16%, ${tagged.x}%, 84%)`, top: `${Math.max(12, tagged.y - tagged.size)}%` }}
              >
                {named(tagged.called)}
                {tagged.pinyin && <small>{tagged.pinyin}</small>}
              </span>
            )}
          </span>
          {page === 0 && how !== 'tell' && (
            <h1 className={`tale-title ${book.lang}`} lang={SPOKEN_IN[book.lang]}>
              <Words book={book} line={book.title} lit={lit} onWord={(word) => void readWord(0, word)} />
            </h1>
          )}
          {open && how !== 'tell' && (
            <div ref={words} className={`tale-words ${book.row} ${book.lang}`} lang={SPOKEN_IN[book.lang]}>
              {lines.map((line, i) => (
                <TaleLine
                  key={i}
                  book={book}
                  line={line}
                  lit={lit?.line === first + i ? lit : null}
                  onWord={(word) => void readWord(first + i, word)}
                />
              ))}
            </div>
          )}
          {page === end && (
            <div className="tale-end">
              <strong className={book.lang} lang={SPOKEN_IN[book.lang]}>
                {theEnd}
                {theEndPinyin && <small>{theEndPinyin}</small>}
              </strong>
              <span>
                <button className="tale-button" onClick={() => (onHow(how === 'tell' ? 'listen' : how), turn(0))}>
                  <Icon name="replay" />
                  Again
                </button>
                {how !== 'tell' && (
                  <button
                    className="tale-button soft"
                    onClick={() => (onHow('tell'), turn(1), void later(() => void say(BOOK_SAYS.tell), 60))}
                  >
                    <Icon name="book" />
                    You tell it
                  </button>
                )}
              </span>
            </div>
          )}
        </div>
        <nav className="tale-turn">
          <button className="round-btn" disabled={page === 0} aria-label="Page back" onClick={() => turn(page - 1)}>
            <Icon name="back" />
          </button>
          {how !== 'tell' && voice && page < end && (
            <button
              className={`round-btn tale-again ${lit ? 'talking' : ''}`}
              aria-label="Read it again"
              onClick={() => (unlockAudio(), void readPage())}
            >
              <Icon name="speaker" />
            </button>
          )}
          {page < end ? (
            <button
              className={`round-btn tale-next ${heard === page && !talking ? 'waving' : ''}`}
              aria-label="Next page"
              onClick={() => (unlockAudio(), turn(page + 1))}
            >
              <Icon name="next" />
            </button>
          ) : (
            <button className="round-btn tale-next waving" aria-label="Back to the shelf" onClick={onBack}>
              <Icon name="check" />
            </button>
          )}
        </nav>
      </main>
    </div>
  )
}

/** A word cut into its sounds, with the comma or the dot after it: "Fish!" is f, i, sh and "!". */
function cut(text: string, lang: Lang): { letters: string; part: number | null }[] | null {
  const sounds = partsOf(text, lang)
  if (!sounds) return null
  const from = text.search(/\p{L}/u)
  const length = sounds.reduce((sum, { letters }) => sum + letters.length, 0)
  const places = sounds.map((_, i) => sounds.slice(0, i).reduce((sum, { letters }) => sum + letters.length, from))
  return [
    { letters: text.slice(0, from), part: null },
    ...sounds.map(({ letters, magic }, part) => ({
      letters: text.slice(places[part], places[part] + letters.length),
      part: magic ?? part,
    })),
    { letters: text.slice(from + length), part: null },
  ]
}

type WordProps = { text: string; lang: Lang; pinyin?: string; lit: Lit | null; first: boolean; onTap: () => void }

/** A word. While it is sounded out its letters light up one after the other. */
function Word({ text, lang, pinyin, lit, first, onTap }: WordProps) {
  const pieces = lit?.part !== undefined && first ? cut(text, lang) : null
  return (
    <span className={`tale-word ${lit ? 'lit' : ''}`} onClick={onTap}>
      {pinyin && <small>{pinyin}</small>}
      {pieces
        ? pieces.map(({ letters, part }, i) => (
            <i key={i} className={part !== null && part === lit?.part ? 'sounding' : ''}>
              {letters}
            </i>
          ))
        : text}
    </span>
  )
}

type LineProps = { book: Book; line: Line; lit: Lit | null; onWord: (word: number) => void }

/** The words of a line. Without a word being read by itself, it is all of them. */
const Words = ({ book, line, lit, onWord }: LineProps) =>
  line.words.map((word, i) => (
    <span key={i}>
      {line.by && i === 0 && '“'}
      <Word
        text={named(word)}
        lang={book.lang}
        pinyin={line.pinyin?.[i]}
        first={book.row === 'first'}
        lit={lit && (lit.word === null || lit.word === i) ? lit : null}
        onTap={() => onWord(i)}
      />
      {line.by && i === line.words.length - 1 ? '”' : line.pinyin ? '' : ' '}
    </span>
  ))

function TaleLine(props: LineProps) {
  const { book, line, lit } = props
  return (
    <p className={`tale-line ${line.by ? 'said' : ''} ${lit ? 'now' : ''}`}>
      {line.by && <SpeakerFace someone={book.cast[line.by]} />}
      <span>
        <Words {...props} />
      </span>
    </p>
  )
}
