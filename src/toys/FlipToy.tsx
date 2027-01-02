/**
 * The flip book: she draws something, takes a new page with the same on it, and changes a little bit. Turned fast, the
 * pages are a film. Or she lets what she drew hop, fly or grow by itself. Her books have a place on a shelf. There is
 * nothing to win, and a film comes to an end by itself.
 */
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import { calm, useLater, useMount } from '../lib/hooks'
import { hiss, sfx, unlockAudio } from '../lib/sfx'
import { markGuided, needsGuide } from '../lib/store'
import { useIdle, useSay } from '../lib/talk'
import {
  ACTORS,
  blank,
  bookOf,
  boxOf,
  doing,
  farFrom,
  heldAt,
  INKS,
  isBlank,
  isFull,
  keptOf,
  MOST_BOOKS,
  MOST_PAGES,
  MOVES,
  PENS,
  PICTURE,
  plain,
  SCENES,
  shiftAt,
  SIDE,
  turnedOver,
  withPage,
  without,
  type Actor,
  type Book,
  type Ink,
  type Line,
  type Move,
  type Page,
  type Pen,
} from './flip'
import { FlipIcon, Leaf, MoveIcon } from './FlipArt'
import { INK, loadActors, paintPage } from './flippaint'
import { ACTOR_SAYS, FLIP_SAYS, INK_SAYS, MOVE_SAYS, PEN_SAYS, SCENE_SAYS } from './flipwords'
import { keepToy, loadToy } from './keep'
import type { ToyProps } from './types'
import '../styles/flip.css'
import { holdOn } from '../lib/hold'

type Stage = 'draw' | 'film' | 'shelf'
type Tool = Pen | 'rubber' | 'hand'
type Tray = 'pictures' | 'magic' | null
const TOOLS = ['thin', 'thick', 'rubber', 'hand'] as const
const UNDOS = 40
const KEEP_MS = 600
/** How long a page is seen, and how long a film goes on before it stops. */
const PACE = { snail: 360, rabbit: 160 } as const
const FILM_MS = 7000
const RUB = 20

type Finger = {
  pointer: number
  x: number
  y: number
  line: Line | null
  held: readonly number[]
  felt: number
  did: boolean
}
type Before = { book: Book; at: number }

export function FlipToy({ onBack }: ToyProps) {
  const [stage, setStage] = useState<Stage>('draw')
  const [book, setBook] = useState<Book>(blank)
  /** The page that lies open. */
  const [at, setAt] = useState(0)
  const [shelf, setShelf] = useState<readonly Book[]>([])
  /** The place on the shelf of the book she is at: past the last one while it is new. */
  const [mine, setMine] = useState(0)
  const [tool, setTool] = useState<Tool>('thick')
  const [ink, setInk] = useState<Ink>('blue')
  const [tray, setTray] = useState<Tray>(null)
  const [actor, setActor] = useState<Actor | null>(null)
  const [undos, setUndos] = useState(0)
  const [guide, setGuide] = useState<'draw' | 'next' | 'play' | null>(null)
  const [pace, setPace] = useState<keyof typeof PACE>('rabbit')
  /** The film: which page is seen, and whether it goes on. */
  const [turned, setTurned] = useState(0)
  const [running, setRunning] = useState(false)
  const [sure, setSure] = useState(false)
  const [seen, setSeen] = useState(0)
  const { say, talking, caption } = useSay()
  const { watch, rest } = useIdle()
  const later = useLater()
  const canvas = useRef<HTMLCanvasElement>(null)
  const s = useRef({
    past: [] as Before[],
    finger: null as Finger | null,
    frame: 0,
    saving: undefined as ReturnType<typeof setTimeout> | undefined,
    praised: false,
  })
  const now = useRef({ stage, book, at, shelf, mine, tool, ink, actor })
  useEffect(() => {
    now.current = { stage, book, at, shelf, mine, tool, ink, actor }
  })

  // ---------------------------------------------------------------- what is kept

  /** The shelf with the book she is at in its place. */
  const allBooks = (): readonly Book[] => {
    const { shelf: others, mine: place, book: own } = now.current
    if (place < others.length) return others.map((one, n) => (n === place ? own : one))
    return isBlank(own) ? others : [...others, own]
  }
  const keepNow = () => keepToy('flip', { mine: now.current.mine, books: allBooks().map(keptOf) })
  const keep = () => {
    clearTimeout(s.current.saving)
    s.current.saving = setTimeout(keepNow, KEEP_MS)
  }
  /** Known at once: were she to leave this very moment, all of it must still be there. */
  const change = (next: Book, page = now.current.at) => {
    const open = Math.max(0, Math.min(page, next.pages.length - 1))
    now.current.book = next
    now.current.at = open
    setBook(next)
    setAt(open)
    keep()
  }
  const remember = () => {
    const here = s.current
    here.past = [...here.past, { book: now.current.book, at: now.current.at }].slice(-UNDOS)
    setUndos(here.past.length)
  }

  useMount(() => {
    const kept = loadToy('flip') as { mine?: unknown; books?: unknown } | null
    const books = (Array.isArray(kept?.books) ? kept.books : [])
      .map(bookOf)
      .filter((one) => one !== null)
      .slice(0, MOST_BOOKS)
    const place = Math.max(0, Math.min(typeof kept?.mine === 'number' ? Math.floor(kept.mine) : 0, books.length))
    const own = books[place] ?? blank()
    setShelf(books)
    setMine(place)
    setBook(own)
    now.current = { ...now.current, shelf: books, mine: place, book: own }
    if (isBlank(own)) {
      if (needsGuide('toy-flip')) setGuide('draw')
      void say(FLIP_SAYS.how)
    } else void say(own.pages.length > 1 ? FLIP_SAYS.play : FLIP_SAYS.next)
    const stop = loadActors(() => setSeen((n) => n + 1))
    const here = s.current
    return () => {
      stop()
      clearTimeout(here.saving)
      cancelAnimationFrame(here.frame)
      keepNow()
    }
  })

  // ---------------------------------------------------------------- what is seen

  const filming = stage === 'film'
  const draw = () => {
    const here = s.current
    cancelAnimationFrame(here.frame)
    here.frame = requestAnimationFrame(() => {
      const { book: own, at: open, stage: where } = now.current
      if (!canvas.current || where !== 'draw') return
      paintPage(canvas.current, own.scene, own.pages[open], own.pages[open - 1], here.finger?.line)
    })
  }

  useEffect(() => {
    const cv = canvas.current
    if (stage === 'shelf' || !cv) return
    const fit = () => {
      const size = Math.round(Math.min(2, window.devicePixelRatio || 1) * cv.clientWidth)
      if (size > 2 && size !== cv.width) cv.width = cv.height = size
      const own = now.current.book
      if (filming) paintPage(cv, own.scene, own.pages[turned] ?? own.pages[0])
      else paintPage(cv, own.scene, own.pages[now.current.at], own.pages[now.current.at - 1])
    }
    fit()
    const watcher = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null
    watcher?.observe(cv)
    return () => watcher?.disconnect()
  }, [stage, filming, book, at, turned, seen])

  // ---------------------------------------------------------------- the film

  const length = book.pages.length
  useEffect(() => {
    if (!running) return
    const ms = PACE[pace]
    const whole = Math.max(3, Math.round(FILM_MS / (ms * length))) * length
    let count = 0
    const turning = setInterval(() => {
      count++
      if (count >= whole) {
        // It ends on its last page, where something that grows is big.
        setTurned(length - 1)
        setRunning(false)
        return
      }
      setTurned(count % length)
      hiss([{ freq: 3200, to: 1500, dur: 0.045, gain: 0.035, tight: 0.7 }])
    }, ms)
    return () => clearInterval(turning)
  }, [running, pace, length])

  const play = () => {
    unlockAudio()
    rest()
    setTray(null)
    const own = now.current.book
    if (isBlank(own)) {
      sfx.tap()
      void say(FLIP_SAYS.first, true)
      return
    }
    if (own.pages.length < 2) {
      sfx.tap()
      if (needsGuide('toy-flip-next')) setGuide('next')
      void say(FLIP_SAYS.one, true)
      return
    }
    sfx.flip()
    markGuided('toy-flip-play')
    setGuide(null)
    go('film')
    setTurned(0)
    setRunning(true)
    if (!s.current.praised) {
      s.current.praised = true
      later(() => now.current.stage === 'film' && void say(FLIP_SAYS.moves), 1900)
    }
  }

  // ---------------------------------------------------------------- what her finger does

  const spotOf = (event: PointerEvent): [number, number] => {
    const box = canvas.current!.getBoundingClientRect()
    return [
      Math.round(((event.clientX - box.left) / box.width) * SIDE),
      Math.round(((event.clientY - box.top) / box.height) * SIDE),
    ]
  }

  const setPage = (page: Page) => change(withPage(now.current.book, now.current.at, page))

  const rub = (x: number, y: number) => {
    const page = now.current.book.pages[now.current.at]
    const left = page.filter((one) => farFrom(one, x, y) > RUB)
    if (left.length === page.length) return
    const { finger } = s.current
    if (finger && !finger.did) {
      finger.did = true
      remember()
    }
    sfx.pop()
    setPage(left)
  }

  const down = (event: PointerEvent<HTMLCanvasElement>) => {
    const here = s.current
    const { stage: where, book: own, at: open, tool: holding, ink: colour, actor: who } = now.current
    if (where !== 'draw' || here.finger || (event.pointerType === 'mouse' && event.button !== 0)) return
    unlockAudio()
    rest()
    setTray(null)
    const [x, y] = spotOf(event)
    const page = own.pages[open]
    if ((who || holding === 'thin' || holding === 'thick') && isFull(page)) {
      void say(own.pages.length < MOST_PAGES ? FLIP_SAYS.much : FLIP_SAYS.full, true)
      return
    }
    if (guide === 'draw') {
      markGuided('toy-flip')
      setGuide(null)
    }
    holdOn(event.currentTarget, event.pointerId)
    const finger: Finger = { pointer: event.pointerId, x, y, line: null, held: [], felt: 0, did: false }
    here.finger = finger
    if (who) {
      // It is put down, and she can go on pushing it to its place.
      remember()
      finger.did = true
      finger.held = [page.length]
      setPage([...page, { k: 'pic', is: who, x, y, s: PICTURE, r: 0 }])
      setActor(null)
      setTool('hand')
      sfx.pop()
    } else if (holding === 'hand') {
      finger.held = heldAt(page, x, y)
      if (finger.held.length > 0) sfx.tap()
    } else if (holding === 'rubber') rub(x, y)
    else {
      finger.line = { k: 'line', ink: colour, w: PENS[holding], p: [x, y] }
      sfx.brushing(0.2)
      draw()
    }
  }

  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    const { finger } = s.current
    if (finger?.pointer !== event.pointerId) return
    const [x, y] = spotOf(event)
    const far = Math.hypot(x - finger.x, y - finger.y)
    if (finger.line) {
      if (far < 5 || finger.line.p.length > 900) return
      finger.line.p.push(x, y)
      draw()
      if (event.timeStamp - finger.felt > 180) {
        finger.felt = event.timeStamp
        sfx.brushing(Math.min(1, far / 50))
      }
    } else if (finger.held.length > 0) {
      if (far < 2) return
      if (!finger.did) {
        finger.did = true
        remember()
      }
      const page = now.current.book.pages[now.current.at]
      // It never goes all the way out of the page, where no finger could fetch it back.
      const box = boxOf(finger.held.map((i) => page[i]))
      const dx = Math.max(40 - box.x1, Math.min(SIDE - 40 - box.x0, x - finger.x))
      const dy = Math.max(40 - box.y1, Math.min(SIDE - 40 - box.y0, y - finger.y))
      setPage(shiftAt(page, finger.held, { dx, dy }))
    } else if (now.current.tool === 'rubber') rub(x, y)
    finger.x = x
    finger.y = y
  }

  const up = (event: PointerEvent<HTMLCanvasElement>) => {
    const here = s.current
    const { finger } = here
    if (finger?.pointer !== event.pointerId) return
    here.finger = null
    if (finger.line) {
      remember()
      setPage([...now.current.book.pages[now.current.at], { ...finger.line, p: plain(finger.line.p) }])
    }
    suggest()
  }

  /** She may go on as long as she likes. When she stops, she hears what comes next, until she knows it. */
  const suggest = () => {
    const want = now.current.book.pages.length < 2 ? 'next' : now.current.book.pages.length > 2 ? 'play' : null
    if (!want || isBlank(now.current.book) || !needsGuide(want === 'next' ? 'toy-flip-next' : 'toy-flip-play')) return
    watch(() => {
      if (now.current.stage !== 'draw') return
      setGuide(want)
      void say(FLIP_SAYS[want])
    }, 3400)
  }

  // ---------------------------------------------------------------- pages and books

  const go = (next: Stage) => {
    rest()
    now.current.stage = next
    s.current.finger = null
    setStage(next)
    setRunning(false)
    setSure(false)
    setTray(null)
    setGuide(null)
  }

  const nextPage = () => {
    unlockAudio()
    rest()
    setTray(null)
    setGuide(null)
    const { book: own, at: open } = now.current
    if (isBlank(own)) {
      sfx.tap()
      void say(FLIP_SAYS.first, true)
      return
    }
    sfx.flip()
    markGuided('toy-flip-next')
    remember()
    const next = turnedOver(own, open)
    change(next, open + 1)
    if (next.pages.length === MOST_PAGES) void say(FLIP_SAYS.full)
    else suggest()
  }

  const open = (n: number) => {
    unlockAudio()
    rest()
    sfx.tap()
    setTray(null)
    change(now.current.book, n)
    suggest()
  }

  const throwPage = () => {
    unlockAudio()
    rest()
    sfx.pop()
    remember()
    const { book: own, at: here } = now.current
    change(without(own, here), Math.max(0, here - (here === own.pages.length - 1 ? 1 : 0)))
  }

  const undo = () => {
    const here = s.current
    const before = here.past.at(-1)
    if (!before || here.finger) return
    unlockAudio()
    sfx.flip()
    rest()
    here.past = here.past.slice(0, -1)
    setUndos(here.past.length)
    change(before.book, before.at)
  }

  const act = (what: Move) => {
    unlockAudio()
    rest()
    remember()
    markGuided('toy-flip-next')
    change(doing(now.current.book, what), 0)
    setTray(null)
    sfx.star()
    void say(MOVE_SAYS[what])
    go('film')
    setTurned(0)
    setRunning(true)
    s.current.praised = true
  }

  const elsewhere = () => {
    unlockAudio()
    sfx.tap()
    const own = now.current.book
    const scene = SCENES[(SCENES.indexOf(own.scene) + 1) % SCENES.length]
    change({ ...own, scene })
    void say(SCENE_SAYS[scene])
  }

  const toShelf = () => {
    unlockAudio()
    sfx.flip()
    const all = allBooks()
    now.current.shelf = all
    setShelf(all)
    go('shelf')
    keep()
    void say(all.length >= MOST_BOOKS ? FLIP_SAYS.many : FLIP_SAYS.shelf)
  }

  /** A book from the shelf, or a new one: what could be undone in the other is no longer asked for. */
  const take = (n: number) => {
    unlockAudio()
    const own = shelf[n] ?? blank()
    now.current.mine = n
    setMine(n)
    s.current.past = []
    setUndos(0)
    change(own, 0)
    if (shelf[n] && own.pages.length > 1) {
      sfx.flip()
      go('film')
      setTurned(0)
      setRunning(true)
    } else {
      sfx.flip()
      go('draw')
      void say(shelf[n] ? FLIP_SAYS.next : FLIP_SAYS.fresh)
    }
  }

  const ask = () => {
    unlockAudio()
    sfx.tap()
    setRunning(false)
    setSure(true)
    void say(FLIP_SAYS.sure, true)
  }

  const throwBook = () => {
    unlockAudio()
    sfx.whoosh()
    const left = allBooks().filter((_, n) => n !== now.current.mine)
    now.current.shelf = left
    now.current.mine = left.length
    setShelf(left)
    setMine(left.length)
    s.current.past = []
    setUndos(0)
    change(blank(), 0)
    go('shelf')
    void say(FLIP_SAYS.gone)
  }

  const page = book.pages[at] ?? []
  const pick = (id: Tool) => () => {
    unlockAudio()
    sfx.tap()
    rest()
    setTool(id)
    setActor(null)
    void say(id === 'rubber' ? FLIP_SAYS.rubber : id === 'hand' ? FLIP_SAYS.hand : PEN_SAYS[id])
  }
  const toTray = (next: Exclude<Tray, null>) => () => {
    unlockAudio()
    sfx.tap()
    rest()
    setGuide(null)
    if (next === 'magic' && isBlank(book)) {
      void say(FLIP_SAYS.first, true)
      return
    }
    setTray(tray === next ? null : next)
    if (tray !== next) void say(FLIP_SAYS[next])
  }

  return (
    <div className={`screen flip at-${stage}`}>
      <TopBar
        back
        onHome={onBack}
        prompt="Flip Book"
        caption={caption}
        talking={talking}
        onReplay={() => {
          unlockAudio()
          void say(
            stage === 'shelf'
              ? shelf.length >= MOST_BOOKS
                ? FLIP_SAYS.many
                : FLIP_SAYS.shelf
              : stage === 'film'
                ? sure
                  ? FLIP_SAYS.sure
                  : FLIP_SAYS.moves
                : isBlank(book)
                  ? FLIP_SAYS.how
                  : length < 2
                    ? FLIP_SAYS.next
                    : FLIP_SAYS.play,
          )
        }}
      >
        <div className="flip-acts">
          {stage === 'draw' && (
            <>
              <button className="round-btn" onClick={undo} disabled={undos === 0} aria-label="Undo">
                <Icon name="undo" />
              </button>
              <button
                className="round-btn"
                onClick={throwPage}
                disabled={length < 2 && page.length === 0}
                aria-label="Throw this page away"
              >
                <FlipIcon name="bin" />
              </button>
            </>
          )}
          {stage === 'film' && (
            <button className="round-btn" onClick={ask} disabled={sure} aria-label="Throw this book away">
              <FlipIcon name="bin" />
            </button>
          )}
          {stage !== 'shelf' && (
            <button className="round-btn" onClick={toShelf} aria-label="My flip books">
              <FlipIcon name="books" />
            </button>
          )}
        </div>
      </TopBar>
      {stage === 'shelf' ? (
        <main className="flip-shelf">
          {Array.from({ length: MOST_BOOKS }, (_, n) => (
            <div key={n} className="flip-place">
              {n < shelf.length ? (
                <button className="flip-cover" onClick={() => take(n)} aria-label={`Flip book number ${n + 1}`}>
                  <Leaf scene={shelf[n].scene} page={shelf[n].pages[0]} size={280} seen={seen} />
                  <i>
                    <Icon name="play" filled />
                  </i>
                </button>
              ) : (
                n === shelf.length && (
                  <button className="flip-cover is-new" onClick={() => take(n)} aria-label="A new flip book">
                    <Icon name="plus" />
                  </button>
                )
              )}
            </div>
          ))}
        </main>
      ) : (
        <main className="flip-body">
          <div className="flip-desk">
            <div className={`flip-paper ${filming ? 'is-film' : ''}`}>
              <canvas
                ref={canvas}
                className="flip-canvas"
                data-draw
                onPointerDown={down}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={up}
              />
              {running && !calm() && <i key={turned} className="flip-turn" />}
              {guide === 'draw' && <Hand className="flip-hand" />}
              {sure && (
                <div className="flip-sure">
                  <button
                    className="flip-big is-no"
                    onClick={() => (sfx.tap(), setSure(false))}
                    aria-label="No, keep it"
                  >
                    <Icon name="back" />
                  </button>
                  <button className="flip-big is-yes" onClick={throwBook} aria-label="Yes, throw it away">
                    <FlipIcon name="bin" />
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="flip-go">
            {filming ? (
              <>
                <button
                  className="flip-big"
                  onClick={() => (unlockAudio(), sfx.flip(), go('draw'))}
                  aria-label="Go on drawing"
                >
                  <FlipIcon name="pencil" />
                </button>
                {(['snail', 'rabbit'] as const).map((id) => (
                  <button
                    key={id}
                    className={`flip-big ${pace === id ? 'on' : ''}`}
                    onClick={() => {
                      unlockAudio()
                      sfx.tap()
                      setPace(id)
                      void say(id === 'snail' ? FLIP_SAYS.slow : FLIP_SAYS.fast)
                      if (!sure) setRunning(true)
                    }}
                    aria-label={id === 'snail' ? 'Slowly' : 'Fast'}
                    aria-pressed={pace === id}
                  >
                    <FlipIcon name={id} />
                  </button>
                ))}
                <button
                  className={`flip-big is-play ${running ? 'is-on' : ''}`}
                  onClick={play}
                  disabled={sure}
                  aria-label="Watch it again"
                >
                  <Icon name="play" filled />
                </button>
              </>
            ) : (
              <>
                <button className="flip-big" onClick={elsewhere} aria-label="Another place">
                  <FlipIcon name="scene" />
                </button>
                <button
                  className={`flip-big ${tray === 'magic' ? 'on' : ''}`}
                  onClick={toTray('magic')}
                  aria-label="Let it move by itself"
                  aria-expanded={tray === 'magic'}
                >
                  <FlipIcon name="magic" />
                </button>
                <button className="flip-big is-play" onClick={play} aria-label="Watch the film">
                  <Icon name="play" filled />
                  {guide === 'play' && <Hand className="flip-nods" />}
                </button>
              </>
            )}
          </div>
          <ol className="flip-strip" aria-label="The pages">
            {Array.from({ length: MOST_PAGES }, (_, n) => (
              <li key={n}>
                {n < length ? (
                  <button
                    className={`flip-leaf ${(filming ? turned : at) === n ? 'on' : ''}`}
                    onClick={() => open(n)}
                    disabled={filming}
                    aria-label={`Page ${n + 1}`}
                    aria-current={!filming && at === n}
                  >
                    <Leaf scene={book.scene} page={book.pages[n]} size={112} seen={seen} />
                  </button>
                ) : (
                  n === length &&
                  !filming && (
                    <button className="flip-leaf is-new" onClick={nextPage} aria-label="A new page">
                      <Icon name="plus" />
                      {guide === 'next' && <Hand className="flip-nods" />}
                    </button>
                  )
                )}
              </li>
            ))}
          </ol>
          {!filming && (
            <div className={`flip-tools ${tray ? 'has-tray' : ''}`}>
              {tray === 'magic' ? (
                <div className="flip-row is-magic" role="group" aria-label="What it does">
                  {MOVES.map((id) => (
                    <button key={id} className="flip-pick" onClick={() => act(id)} aria-label={MOVE_SAYS[id]}>
                      <MoveIcon move={id} />
                    </button>
                  ))}
                </div>
              ) : tray === 'pictures' ? (
                <div className="flip-row is-pictures" role="group" aria-label="Pictures">
                  {ACTORS.map((id) => (
                    <button
                      key={id}
                      className={`flip-pick ${actor === id ? 'on' : ''}`}
                      onClick={() => {
                        unlockAudio()
                        sfx.tap()
                        setActor(id)
                        void say(ACTOR_SAYS[id])
                      }}
                      aria-label={ACTOR_SAYS[id]}
                      aria-pressed={actor === id}
                    >
                      <img src={emojiUrl(id)} alt="" draggable={false} />
                    </button>
                  ))}
                </div>
              ) : (
                <>
                  <div className="flip-row" role="group" aria-label="Tools">
                    {TOOLS.map((id) => (
                      <button
                        key={id}
                        className={`flip-pick ${tool === id && !actor ? 'on' : ''}`}
                        onClick={pick(id)}
                        aria-label={id === 'rubber' ? 'Rubber' : id === 'hand' ? 'Move it' : PEN_SAYS[id]}
                        aria-pressed={tool === id && !actor}
                      >
                        <FlipIcon name={id} ink={ink === 'white' ? '#e4e0f2' : INK[ink]} />
                      </button>
                    ))}
                    <button
                      className={`flip-pick ${actor ? 'on' : ''}`}
                      onClick={toTray('pictures')}
                      aria-label="Pictures"
                    >
                      <FlipIcon name="pictures" />
                    </button>
                  </div>
                  <div className="flip-row is-inks" role="group" aria-label="Colours">
                    {INKS.map((id) => (
                      <button
                        key={id}
                        className={`flip-ink ${ink === id ? 'on' : ''}`}
                        style={{ ['--ink-is' as string]: INK[id] }}
                        onClick={() => {
                          unlockAudio()
                          sfx.tap()
                          setInk(id)
                          setActor(null)
                          if (tool === 'hand' || tool === 'rubber') setTool('thick')
                          void say(INK_SAYS[id])
                        }}
                        aria-label={INK_SAYS[id]}
                        aria-pressed={ink === id}
                      >
                        <i />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </main>
      )}
    </div>
  )
}
