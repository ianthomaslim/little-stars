/**
 * The home screen: big picture tiles for a few games at a time, the sticker
 * book, and a small door for grown-ups.
 *
 * The games open one after another: a tile wears a lock until a round of the
 * game before it has been won. Each page holds five games and painting, and
 * a page appears only once its first game has opened, so there is never
 * much to take in.
 */
import { useRef, useState } from 'react'
import { GameIcon } from '../components/GameIcon'
import { Icon, Star } from '../components/Icon'
import { Mascot } from '../components/Mascot'
import { emojiUrl } from '../data/emoji'
import { GAMES, HOME_PAGES, MAX_LEVEL, PATH, type GameId } from '../data/games'
import { STICKERS } from '../data/stickers'
import { useLater } from '../lib/hooks'
import { go } from '../lib/router'
import { sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import {
  copyDue,
  getState,
  homePageOf,
  lockedBy,
  nextToWin,
  pagesReached,
  playerName,
  setSetting,
  useStore,
} from '../lib/store'

/** A sideways stroke at least this long (px) turns the page. */
const SWIPE = 56
/** How long the words under a locked tile stay up. */
const NOTE_MS = 3600

export function Home() {
  const name = useStore(playerName)
  const stars = useStore((s) => s.stars)
  const stickers = useStore((s) => s.stickers)
  const games = useStore((s) => s.games)
  // Read so that the locks are drawn again when a grown-up opens every game.
  useStore((s) => s.settings.allOpen)
  const saved = useStore((s) => s.settings.homePage)
  /** A locked tile was tapped: it shakes, and the game to win first lights up. */
  const [knock, setKnock] = useState<{ locked: GameId; first: GameId; n: number } | null>(null)
  const [from, setFrom] = useState<'left' | 'right' | null>(null)
  const later = useLater()
  const stroke = useRef<{ x: number; y: number } | null>(null)
  const swiped = useRef(false)

  const save = getState()
  const pages = pagesReached(save)
  const page = Math.min(pages - 1, Math.max(0, Math.round(saved) || 0))
  const next = nextToWin(save)

  const open = (path: `/${string}`, say: string) => {
    unlockAudio()
    sfx.tap()
    void speak(say)
    go(path)
  }

  const turn = (by: number) => {
    const to = Math.min(pages - 1, Math.max(0, page + by))
    if (to === page) return
    unlockAudio()
    sfx.flip()
    setKnock(null)
    setFrom(by > 0 ? 'right' : 'left')
    setSetting('homePage', to)
    void speak(by > 0 ? 'More games' : 'Back')
  }

  const tap = (id: GameId) => {
    const first = lockedBy(getState(), id)
    if (!first) {
      open(`/play/${id}`, GAMES[id].say)
      return
    }
    unlockAudio()
    sfx.wrong()
    const n = (knock?.n ?? 0) + 1
    setKnock({ locked: id, first, n })
    later(() => setKnock((k) => (k && k.n === n ? null : k)), NOTE_MS)
    // Only promise that this one opens next when it really is the next one.
    const opensNext = PATH[PATH.indexOf(id) - 1] === first
    void speak(`First win a round of ${GAMES[first].say}.${opensNext ? ' Then this one opens.' : ''}`)
    // The game to win is lit up: if it is on another page, show that page.
    const there = homePageOf(first)
    if (there !== page) {
      setFrom(there > page ? 'right' : 'left')
      setSetting('homePage', there)
    }
  }

  return (
    <div className="screen home">
      <header className="home-header">
        <Mascot className="home-mascot" />
        <h1 className="home-hello">{`Hi, ${name}!`}</h1>
        <div className="home-stars" role="img" aria-label={`${stars} stars`}>
          <Star />
          <span>{stars}</span>
        </div>
        <button className="home-stickers" onClick={() => open('/stickers', 'Sticker book')} aria-label="Sticker book">
          <img src={emojiUrl('books')} alt="" draggable={false} />
          <span>
            {stickers.length}
            <span className="of">/{STICKERS.length}</span>
          </span>
        </button>
        <button
          className={`round-btn home-parents ${copyDue(save) ? 'due' : ''}`}
          onClick={() => go('/parents')}
          aria-label={copyDue(save) ? 'For grown-ups: time to save a copy' : 'For grown-ups'}
        >
          <Icon name="lock" />
        </button>
      </header>
      <div className={pages > 1 ? 'home-main' : 'home-main one-page'}>
        <main
          key={page}
          className={`home-grid ${HOME_PAGES[page].length <= 2 ? 'two' : ''} ${from ? `from-${from}` : ''}`}
          onPointerDown={(e) => {
            swiped.current = false
            stroke.current = { x: e.clientX, y: e.clientY }
          }}
          onPointerUp={(e) => {
            const began = stroke.current
            stroke.current = null
            if (!began) return
            const dx = e.clientX - began.x
            const dy = e.clientY - began.y
            if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(dy) * 1.5) return
            swiped.current = true
            turn(dx < 0 ? 1 : -1)
          }}
          onPointerCancel={() => (stroke.current = null)}
          onClickCapture={(e) => {
            // The end of a page-turning stroke is not a tap on the tile under it.
            if (!swiped.current) return
            swiped.current = false
            e.stopPropagation()
          }}
        >
          {HOME_PAGES[page].map((id: GameId) => {
            const info = GAMES[id]
            const level = games[id].level
            const levels = MAX_LEVEL[id]
            const locked = lockedBy(save, id) !== null
            const state = [
              locked ? 'locked' : '',
              knock?.locked === id ? 'knocked' : '',
              knock?.first === id ? 'play-first' : '',
              next === id ? 'tile-next' : '',
            ].join(' ')
            return (
              <button
                key={knock?.locked === id ? `${id}-${knock.n}` : id}
                className={`tile tile-${id} ${state}`}
                style={{ ['--game' as string]: info.color, ['--game-shade' as string]: info.shade }}
                onClick={() => tap(id)}
                aria-label={locked ? `${info.title}: locked` : info.title}
              >
                <GameIcon game={id} />
                <span className="tile-title">{info.title}</span>
                {levels > 1 && !locked && (
                  <span className="tile-level" role="img" aria-label={`Level ${level} of ${levels}`}>
                    <i style={{ width: `${(level / levels) * 100}%` }} />
                  </span>
                )}
                {locked && (
                  <span className="tile-lock">
                    <Icon name="lock" />
                  </span>
                )}
              </button>
            )
          })}
        </main>
        {pages > 1 && (
          <nav className="home-pager" aria-label="Pages of games">
            <button className="round-btn pager-arrow" onClick={() => turn(-1)} disabled={page === 0} aria-label="Back">
              <Icon name="back" />
            </button>
            <span className="pager-dots" role="img" aria-label={`Page ${page + 1} of ${pages}`}>
              {Array.from({ length: pages }, (_, i) => (
                <i key={i} className={i === page ? 'on' : ''} />
              ))}
            </span>
            <button
              className="round-btn pager-arrow"
              onClick={() => turn(1)}
              disabled={page === pages - 1}
              aria-label="More games"
            >
              <Icon name="next" />
            </button>
          </nav>
        )}
        {knock && (
          <p className="home-note" role="status">
            <Icon name="lock" />
            <span>
              Win a round of <b>{GAMES[knock.first].title}</b> first
            </span>
          </p>
        )}
      </div>
    </div>
  )
}
