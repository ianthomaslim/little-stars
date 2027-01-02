/**
 * My Own Books. She makes a picture book page by page: who it is about, where they are, what happens, who comes along
 * and what they say. Every choice changes the sentence and the picture together, and the sentence is said. Things can be
 * put into the picture and dragged about. Then the book is read aloud to her, like those of the bookshelf.
 */
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { Backdrop } from '../books/Backdrop'
import { named } from '../books/named'
import { PageArt } from '../books/PageArt'
import { Reader, type How } from '../books/Reader'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { emojiName, emojiUrl, type EmojiId } from '../data/emoji'
import { useAlive, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { useSay } from '../lib/talk'
import {
  asBook,
  AUTHOR_SAYS,
  BY,
  cleanBooks,
  COVERS,
  DEED_IDS,
  DEEDS,
  deedSaid,
  friendSaid,
  HERO_IDS,
  HEROES,
  isBehind,
  MOOD_IDS,
  MOODS,
  MOST_BOOKS,
  MOST_LEAVES,
  MOST_THINGS,
  nextLeaf,
  piecesOn,
  SPEECH_IDS,
  SPEECHES,
  SPOT_IDS,
  SPOTS,
  THING_IDS,
  THINGS,
  titleOf,
  type HeroId,
  type Leaf,
  type Own,
  type Tab,
} from './author'
import { keepToy, loadToy } from './keep'
import type { ToyProps } from './types'
import '../styles/books.css'
import '../styles/author.css'
import { holdOn } from '../lib/hold'

const PAGE_TABS = ['where', 'who', 'what', 'friend', 'says', 'things'] as const satisfies readonly Tab[]
const COVER_TABS = ['who', 'mood', 'colour'] as const satisfies readonly Tab[]
/** A new book leads her through the first choices, one after the other. */
const NEXT_TAB: Partial<Record<Tab, Tab>> = { who: 'mood', where: 'what' }

/** Page 0 is the cover. */
type View =
  { at: 'shelf' } | { at: 'make'; id: number; page: number; tab: Tab } | { at: 'read'; id: number; page: number }

const faceOf = (who: HeroId): string => emojiUrl(HEROES[who].art)

/** What is on a tab: what has been chosen, or a plus. */
function TabArt({ tab, own, leaf }: { tab: Tab; own: Own; leaf: Leaf | undefined }) {
  const picture = (id: EmojiId) => <img src={emojiUrl(id)} alt="" draggable={false} />
  if (tab === 'colour') return <i className="own-dot" style={{ background: COVERS[own.cover] }} />
  if (tab === 'mood') return picture(MOODS[own.mood].picture)
  if (!leaf) return <img src={faceOf(own.hero)} alt="" draggable={false} />
  if (tab === 'who') return <img src={faceOf(leaf.who)} alt="" draggable={false} />
  if (tab === 'where')
    return (
      <span className="own-spot">
        <Backdrop place={SPOTS[leaf.spot].place} />
      </span>
    )
  if (tab === 'what') return picture(DEEDS[leaf.deed].picture)
  if (tab === 'friend') return leaf.friend ? <img src={faceOf(leaf.friend)} alt="" draggable={false} /> : <Plus />
  if (tab === 'says')
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M5 4h22a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H15l-7 7v-7H5a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" fill="#fff" />
        {leaf.says ? (
          <image href={emojiUrl(SPEECHES[leaf.says].picture)} x={8} y={5} width={16} height={16} />
        ) : (
          <path d="M16 8v10M11 13h10" stroke="#8a86a3" strokeWidth={3} strokeLinecap="round" />
        )}
      </svg>
    )
  return picture('rainbow')
}
const Plus = () => (
  <span className="own-plus">
    <Icon name="plus" />
  </span>
)

const TAB_NAMES: Record<Tab, string> = {
  who: AUTHOR_SAYS.who,
  where: AUTHOR_SAYS.where,
  what: AUTHOR_SAYS.what,
  friend: AUTHOR_SAYS.friend,
  says: AUTHOR_SAYS.says,
  things: AUTHOR_SAYS.things,
  mood: AUTHOR_SAYS.mood,
  colour: AUTHOR_SAYS.colour,
}

type CellProps = { on: boolean; label: string; onTap: () => void; children: ReactNode; off?: boolean }
const Cell = ({ on, label, onTap, children, off = false }: CellProps) => (
  <button className={on ? 'on' : ''} aria-pressed={on} aria-label={label} disabled={off} onClick={onTap}>
    {children}
  </button>
)

export function AuthorToy({ onBack }: ToyProps) {
  const [books, setBooks] = useState<Own[]>(() => cleanBooks(loadToy('author')))
  const [view, setView] = useState<View>({ at: 'shelf' })
  const [how, setHow] = useState<How>('listen')
  /** The book is new: the next choice opens by itself. */
  const [led, setLed] = useState(false)
  /** Something happens on this page now: the plus for the next one waves. */
  const [done, setDone] = useState(false)
  const [asking, setAsking] = useState(false)
  /** What is being dragged about in the picture. */
  const [held, setHeld] = useState<{ index: number; x: number; y: number; out: boolean } | null>(null)
  const { say, caption, talking } = useSay()
  const alive = useAlive()
  const frame = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const drag = useRef<{ pointer: number; dx: number; dy: number } | null>(null)
  const turn = useRef(0)

  useMount(() => {
    void say(AUTHOR_SAYS.shelf)
  })
  // The page she is on is always to be seen in the row of pages.
  const page = view.at === 'make' ? view.page : -1
  useEffect(() => {
    strip.current?.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [page, books])

  const keep = (next: Own[]) => {
    setBooks(next)
    keepToy('author', { books: next })
  }
  const own = view.at === 'shelf' ? undefined : books.find(({ id }) => id === view.id)

  const toShelf = () => {
    turn.current++
    setAsking(false)
    setView({ at: 'shelf' })
    void say(AUTHOR_SAYS.shelf)
  }

  if (view.at === 'read' && own)
    return (
      <Reader
        key={own.id}
        book={asBook(own)}
        page={view.page}
        how={how}
        onTurn={(to) => setView({ ...view, page: to })}
        onHow={setHow}
        onBack={toShelf}
      />
    )

  const readIt = (id: number) => {
    unlockAudio()
    turn.current++
    sfx.flip()
    setHow('listen')
    setView({ at: 'read', id, page: 0 })
  }

  if (view.at !== 'make' || !own) {
    const create = () => {
      unlockAudio()
      sfx.pop()
      const id = Math.max(0, ...books.map((one) => one.id)) + 1
      keep([
        ...books,
        {
          id,
          hero: 'me',
          mood: 'happy',
          cover: books.length % COVERS.length,
          leaves: [{ who: 'me', spot: 'garden', deed: 'walk', things: [] }],
        },
      ])
      setLed(true)
      setDone(false)
      setView({ at: 'make', id, page: 0, tab: 'who' })
      void say(AUTHOR_SAYS.who)
    }
    return (
      <div className="screen tale-shelf-screen">
        <TopBar
          onHome={onBack}
          back
          prompt={AUTHOR_SAYS.shelf}
          caption={caption}
          talking={talking}
          onReplay={() => void say(AUTHOR_SAYS.shelf, true)}
        />
        <main className="tale-shelf own-shelf">
          {books.map((one) => {
            const { cover } = asBook(one)
            return (
              <div key={one.id} className="tale-cover" style={{ ['--cover' as string]: COVERS[one.cover] }}>
                <button className="own-open" onClick={() => readIt(one.id)} aria-label={`Read ${named(titleOf(one))}`}>
                  <span className="tale-binding">
                    <PageArt place={cover.place} items={cover.items} still />
                    <strong>
                      {named(titleOf(one))}
                      <small className="own-by">{named(BY)}</small>
                    </strong>
                  </span>
                </button>
                <button
                  className="own-pencil"
                  aria-label={`Go on with ${named(titleOf(one))}`}
                  onClick={() => {
                    unlockAudio()
                    sfx.pop()
                    setLed(false)
                    setDone(true)
                    setView({ at: 'make', id: one.id, page: one.leaves.length, tab: 'what' })
                    void say(AUTHOR_SAYS.what)
                  }}
                >
                  <img src={emojiUrl('pencil')} alt="" draggable={false} />
                </button>
              </div>
            )
          })}
          {books.length < MOST_BOOKS && (
            <button className="tale-cover own-new" onClick={create} aria-label="A new book">
              <span className="tale-binding own-blank">
                <i>
                  <Icon name="plus" />
                </i>
              </span>
            </button>
          )}
        </main>
      </div>
    )
  }

  // ---------------------------------------------------------------- making a book

  const { tab } = view
  const at = page - 1
  const leaf = at >= 0 ? own.leaves[at] : undefined
  const change = (next: Own) => keep(books.map((one) => (one.id === own.id ? next : one)))
  const changeLeaf = (more: Partial<Leaf>) =>
    change({ ...own, leaves: own.leaves.map((one, i) => (i === at ? { ...one, ...more } : one)) })

  const go = (to: number, next: Tab, prompt: string) => {
    turn.current++
    setHeld(null)
    setView({ at: 'make', id: own.id, page: to, tab: next })
    void say(prompt)
  }
  const openTab = (next: Tab) => {
    unlockAudio()
    sfx.tap()
    go(page, next, TAB_NAMES[next])
  }
  const turnTo = (to: number) => {
    unlockAudio()
    sfx.flip()
    setDone(true)
    setLed(false)
    go(to, to === 0 ? 'who' : 'what', to === 0 ? AUTHOR_SAYS.who : AUTHOR_SAYS.what)
  }

  /** Says what she has chosen. In a new book the next question comes after it. */
  const chosen = async (...texts: (string | null)[]) => {
    const mine = ++turn.current
    for (const text of texts) if (text && turn.current === mine) await say(named(text))
    if (!alive() || turn.current !== mine) return
    if (tab === 'what' && at >= 0) setDone(true)
    if (!led) return
    const next = NEXT_TAB[tab]
    if (next) return go(page, next, TAB_NAMES[next])
    if (tab === 'mood') return go(1, 'where', AUTHOR_SAYS.where)
    setLed(false)
  }
  const pick = () => {
    unlockAudio()
    sfx.pop()
  }

  const addLeaf = () => {
    unlockAudio()
    if (own.leaves.length >= MOST_LEAVES) {
      sfx.tap()
      return void say(AUTHOR_SAYS.full)
    }
    sfx.flip()
    setLed(false)
    setDone(false)
    change({ ...own, leaves: [...own.leaves, nextLeaf(own.leaves, own.hero)] })
    go(own.leaves.length + 1, 'what', AUTHOR_SAYS.more)
  }

  const away = () => {
    sfx.whoosh()
    setAsking(false)
    if (at < 0 || own.leaves.length === 1) {
      keep(books.filter(({ id }) => id !== own.id))
      return toShelf()
    }
    change({ ...own, leaves: own.leaves.filter((_, i) => i !== at) })
    go(Math.min(page, own.leaves.length - 1), 'what', AUTHOR_SAYS.what)
  }

  // ---------------------------------------------------------------- dragging

  /** Where a finger is, in hundredths of the picture. */
  const spotOf = ({ clientX, clientY }: PointerEvent) => {
    const box = frame.current!.getBoundingClientRect()
    return { x: ((clientX - box.left) / box.width) * 100, y: ((clientY - box.top) / box.height) * 100 }
  }
  const things = leaf?.things ?? []
  const down = (event: PointerEvent) => {
    if (drag.current) return
    unlockAudio()
    const { x, y } = spotOf(event)
    // The one on top is meant, and a small one is easier to take than it looks.
    const order = things
      .map((_, i) => i)
      .sort((a, b) => Number(isBehind(things[b].id)) - Number(isBehind(things[a].id)))
    const index = order.findLast((i) => {
      const size = Math.max(THINGS[things[i].id], 14)
      const middle = things[i].y - THINGS[things[i].id] / 2
      return Math.abs(x - things[i].x) < size * 0.4 && Math.abs(y - middle) < size * 0.55
    })
    if (index === undefined) {
      sfx.pop()
      void chosen(...(leaf ? piecesOn(own.leaves, at).map(({ said }) => said) : [titleOf(own)]))
      return
    }
    holdOn(event.currentTarget, event.pointerId)
    drag.current = { pointer: event.pointerId, dx: things[index].x - x, dy: things[index].y - y }
    sfx.tap()
    setHeld({ index, x: things[index].x, y: things[index].y, out: false })
  }
  const move = (event: PointerEvent) => {
    if (!held || drag.current?.pointer !== event.pointerId) return
    const { x, y } = spotOf(event)
    const out = x < -4 || x > 104 || y < -5 || y > 106 || (x > 84 && y < 24)
    setHeld({ ...held, x: x + drag.current.dx, y: y + drag.current.dy, out })
  }
  const up = (event: PointerEvent) => {
    if (drag.current?.pointer !== event.pointerId) return
    drag.current = null
    if (!held) return
    const { index, out } = held
    const x = Math.round(Math.min(100, Math.max(0, held.x)))
    const y = Math.round(Math.min(105, Math.max(8, held.y)))
    setHeld(null)
    if (out) sfx.whoosh()
    else sfx.pop()
    changeLeaf({ things: things.flatMap((one, i) => (i !== index ? [one] : out ? [] : [{ ...one, x, y }])) })
  }

  // ---------------------------------------------------------------- what there is to choose

  const tray = () => {
    if (tab === 'who')
      return (
        <div key="who" className="own-tray faces">
          {HERO_IDS.map((id) => (
            <Cell
              key={id}
              on={id === (leaf?.who ?? own.hero)}
              label={named(HEROES[id].called)}
              onTap={() => {
                pick()
                if (leaf) {
                  const { friend, ...others } = leaf
                  const next = { ...others, who: id, ...(friend && friend !== id ? { friend } : {}) }
                  change({ ...own, leaves: own.leaves.map((one, i) => (i === at ? next : one)) })
                  return void chosen(deedSaid(id, leaf.deed))
                }
                // Whoever the book is about changes on every page.
                const leaves = own.leaves.map((one) => (one.who === own.hero ? { ...one, who: id } : one))
                change({ ...own, hero: id, leaves })
                void chosen(titleOf({ ...own, hero: id }))
              }}
            >
              <img src={faceOf(id)} alt="" draggable={false} />
            </Cell>
          ))}
        </div>
      )
    if (tab === 'mood')
      return (
        <div key="mood" className="own-tray words">
          {MOOD_IDS.map((id) => (
            <Cell
              key={id}
              on={id === own.mood}
              label={MOODS[id].text}
              onTap={() => {
                pick()
                change({ ...own, mood: id })
                void chosen(titleOf({ ...own, mood: id }))
              }}
            >
              <img src={emojiUrl(MOODS[id].picture)} alt="" draggable={false} />
              <span>{MOODS[id].text}</span>
            </Cell>
          ))}
        </div>
      )
    if (tab === 'colour')
      return (
        <div key="colour" className="own-tray faces">
          {COVERS.map((colour, i) => (
            <Cell
              key={colour}
              on={i === own.cover}
              label={`Colour ${i + 1}`}
              onTap={() => {
                pick()
                change({ ...own, cover: i })
              }}
            >
              <i className="own-dot" style={{ background: colour }} />
            </Cell>
          ))}
        </div>
      )
    if (!leaf) return null
    if (tab === 'where')
      return (
        <div key="where" className="own-tray lands">
          {SPOT_IDS.map((id) => (
            <Cell
              key={id}
              on={id === leaf.spot}
              label={SPOTS[id].goes}
              onTap={() => {
                pick()
                changeLeaf({ spot: id })
                const before = at > 0 ? own.leaves[at - 1].spot : null
                void chosen(before === null ? SPOTS[id].begins : before === id ? null : SPOTS[id].goes)
              }}
            >
              <span className="own-spot">
                <Backdrop place={SPOTS[id].place} />
              </span>
            </Cell>
          ))}
        </div>
      )
    if (tab === 'what')
      return (
        <div key="what" className="own-tray words">
          {DEED_IDS.map((id) => (
            <Cell
              key={id}
              on={id === leaf.deed}
              label={deedSaid(leaf.who, id)}
              onTap={() => {
                pick()
                changeLeaf({ deed: id })
                void chosen(deedSaid(leaf.who, id))
              }}
            >
              <img src={emojiUrl(DEEDS[id].picture)} alt="" draggable={false} />
              <span>{DEEDS[id].text.slice(0, -1)}</span>
            </Cell>
          ))}
        </div>
      )
    if (tab === 'friend')
      return (
        <div key="friend" className="own-tray faces">
          <Cell on={!leaf.friend} label="Nobody" onTap={() => (pick(), changeLeaf({ friend: undefined }))}>
            <Icon name="close" />
          </Cell>
          {HERO_IDS.filter((id) => id !== leaf.who).map((id) => (
            <Cell
              key={id}
              on={id === leaf.friend}
              label={named(HEROES[id].called)}
              onTap={() => {
                pick()
                changeLeaf({ friend: id })
                void chosen(friendSaid(id))
              }}
            >
              <img src={faceOf(id)} alt="" draggable={false} />
            </Cell>
          ))}
        </div>
      )
    if (tab === 'says')
      return (
        <div key="says" className="own-tray words">
          <Cell on={!leaf.says} label="Nothing" onTap={() => (pick(), changeLeaf({ says: undefined }))}>
            <Icon name="close" />
          </Cell>
          {SPEECH_IDS.map((id) => (
            <Cell
              key={id}
              on={id === leaf.says}
              label={SPEECHES[id].text}
              onTap={() => {
                pick()
                changeLeaf({ says: id })
                void chosen(SPEECHES[id].text)
              }}
            >
              <img src={emojiUrl(SPEECHES[id].picture)} alt="" draggable={false} />
              <span>{SPEECHES[id].text}</span>
            </Cell>
          ))}
        </div>
      )
    return (
      <div key="things" className="own-tray things">
        {THING_IDS.map((id, i) => (
          <Cell
            key={id}
            on={things.some((one) => one.id === id)}
            off={things.length >= MOST_THINGS}
            label={emojiName(id)}
            onTap={() => {
              pick()
              // Each one comes to another place, so that they do not lie on top of each other.
              const x = [60, 16, 48, 86, 30, 70][(things.length + i) % 6]
              const flies = ['sun', 'rainbow', 'cloud', 'star', 'moon', 'butterfly', 'bird', 'bee', 'heart'].includes(
                id,
              )
              changeLeaf({ things: [...things, { id, x, y: flies ? 36 : 96 }] })
              void chosen(emojiName(id))
            }}
          >
            <img src={emojiUrl(id)} alt="" draggable={false} />
          </Cell>
        ))}
      </div>
    )
  }

  const shown =
    held && leaf
      ? { ...own, leaves: own.leaves.map((one, i) => (i !== at ? one : { ...one, things: heldAt(one.things, held) })) }
      : own
  const book = asBook(shown)
  const picture = at >= 0 ? book.pages[at] : book.cover
  const tabs: readonly Tab[] = at >= 0 ? PAGE_TABS : COVER_TABS
  return (
    <div className="screen own-screen" style={{ ['--cover' as string]: COVERS[own.cover] }}>
      <TopBar
        onHome={() => {
          sfx.tap()
          toShelf()
        }}
        back
        prompt={TAB_NAMES[tab]}
        caption={caption}
        talking={talking}
        onReplay={() => (unlockAudio(), void say(TAB_NAMES[tab], true))}
      >
        <div className="own-acts">
          <button
            className="round-btn"
            aria-label={at >= 0 && own.leaves.length > 1 ? 'Throw this page away' : 'Throw this book away'}
            onClick={() => {
              unlockAudio()
              sfx.tap()
              turn.current++
              setAsking(true)
              void say(AUTHOR_SAYS.away)
            }}
          >
            <img src={emojiUrl('bin')} alt="" draggable={false} />
          </button>
          <button className="round-btn own-read" aria-label="Read my book to me" onClick={() => readIt(own.id)}>
            <Icon name="play" filled />
          </button>
        </div>
      </TopBar>
      <main className="own-main">
        <div className="own-left">
          <div className="own-pages" ref={strip} role="group" aria-label="The pages">
            <button
              className={`own-front ${page === 0 ? 'on' : ''}`}
              aria-label="The cover"
              onClick={() => turnTo(0)}
              style={{ background: COVERS[own.cover] }}
            >
              <img src={faceOf(own.hero)} alt="" draggable={false} />
            </button>
            {own.leaves.map((one, i) => (
              <button
                key={i}
                className={page === i + 1 ? 'on' : ''}
                aria-label={`Page ${i + 1}`}
                onClick={() => turnTo(i + 1)}
              >
                <span className="own-spot">
                  <Backdrop place={SPOTS[one.spot].place} />
                </span>
                <img src={faceOf(one.who)} alt="" draggable={false} />
              </button>
            ))}
            {own.leaves.length < MOST_LEAVES && (
              <button
                className={`own-more ${done && !talking ? 'waves' : ''}`}
                aria-label="A new page"
                onClick={addLeaf}
              >
                <Icon name="plus" />
              </button>
            )}
          </div>
          <div className="own-frame" ref={frame}>
            <PageArt place={picture.place} items={picture.items} />
            <div
              className="own-hands"
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
            />
            {held && (
              <span className={`own-bin ${held.out ? 'open' : ''}`}>
                <img src={emojiUrl('bin')} alt="" draggable={false} />
              </span>
            )}
          </div>
          <p className="own-text">
            {leaf ? (
              piecesOn(own.leaves, at).map(({ tab: of, text }) => (
                <span key={of} className={`${of} ${of === tab ? 'on' : ''}`} onClick={() => openTab(of)}>
                  {named(text)}
                </span>
              ))
            ) : (
              <span className="title">{named(titleOf(own))}</span>
            )}
          </p>
        </div>
        <div className="own-right">
          <div className={`own-tabs ${at >= 0 ? '' : 'few'}`} role="group" aria-label="What to change">
            {tabs.map((one) => (
              <button
                key={one}
                className={`${one} ${one === tab ? 'on' : ''}`}
                aria-pressed={one === tab}
                aria-label={TAB_NAMES[one]}
                onClick={() => openTab(one)}
              >
                <TabArt tab={one} own={own} leaf={leaf} />
              </button>
            ))}
          </div>
          {tray()}
        </div>
      </main>
      {asking && (
        <div className="own-ask" role="dialog" aria-label={AUTHOR_SAYS.away}>
          <div>
            <img src={emojiUrl('bin')} alt="" draggable={false} />
            <p>{AUTHOR_SAYS.away}</p>
            <span>
              <button className="own-no" aria-label="No, keep it" onClick={() => (sfx.pop(), setAsking(false))}>
                <Icon name="close" />
              </button>
              <button className="own-yes" aria-label="Yes, away with it" onClick={away}>
                <Icon name="check" />
              </button>
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

const heldAt = (things: Leaf['things'], held: { index: number; x: number; y: number }): Leaf['things'] =>
  things.map((one, i) =>
    i === held.index ? { ...one, x: Math.round(held.x * 10) / 10, y: Math.round(held.y * 10) / 10 } : one,
  )
