/**
 * The home screen. There is one game to play, the one that comes next, as a
 * big picture to tap: the app chooses it (see journey.ts), so there is
 * nothing to choose from and nothing to miss. Painting and the sticker book
 * are always beside it, and a small door for grown-ups.
 */
import { GameIcon } from '../components/GameIcon'
import { Icon, Star } from '../components/Icon'
import { Mascot } from '../components/Mascot'
import { SmallScene } from '../components/SmallScene'
import { emojiUrl } from '../data/emoji'
import { GAMES, MAX_LEVEL } from '../data/games'
import { PLACE_IDS, PLACES, stickersToOpen } from '../data/places'
import { STICKERS } from '../data/stickers'
import { isNew, nextUp } from '../lib/journey'
import { go } from '../lib/router'
import { sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { copyDue, getState, playerName, useStore } from '../lib/store'

export function Home() {
  const name = useStore(playerName)
  const stars = useStore((s) => s.stars)
  const stickers = useStore((s) => s.stickers)
  const golden = useStore((s) => s.golden)
  const allOpen = useStore((s) => s.settings.allOpen)
  // Everything else is worked out from the whole save, which does not change while this screen is up.
  const save = getState()
  const next = nextUp(save)
  const fresh = isNew(save, next)
  const { level } = save.games[next]
  const info = GAMES[next]

  const open = (path: `/${string}`, say: string) => {
    unlockAudio()
    sfx.tap()
    void speak(say)
    go(path)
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
        <button
          className={`round-btn home-parents ${copyDue(save) ? 'due' : ''}`}
          onClick={() => go('/parents')}
          aria-label={copyDue(save) ? 'For grown-ups: time to save a copy' : 'For grown-ups'}
        >
          <Icon name="lock" />
        </button>
      </header>
      <main className="home-main">
        <button
          className={`home-next tile-${next}`}
          style={{ ['--game' as string]: info.color, ['--game-shade' as string]: info.shade }}
          onClick={() => open(`/play/${next}`, info.say)}
          aria-label={`Play ${info.title}`}
        >
          {fresh ? (
            <span className="home-new">New!</span>
          ) : (
            MAX_LEVEL[next] > 1 && <span className="home-level">Level {level}</span>
          )}
          <GameIcon game={next} />
          <span className="home-title">{info.title}</span>
          <span className="home-play">
            <Icon name="play" filled />
          </span>
        </button>
        <Prize won={stickers.length} golden={golden.length} allOpen={allOpen} />
        <button className="tile tile-paint" onClick={() => open('/play/paint', GAMES.paint.say)}>
          <GameIcon game="paint" />
          <span className="tile-title">{GAMES.paint.title}</span>
        </button>
        <button className="tile tile-stickers" onClick={() => open('/stickers', 'Sticker book')}>
          <img src={emojiUrl('books')} alt="" draggable={false} />
          <span className="tile-title">Stickers</span>
        </button>
      </main>
    </div>
  )
}

/** What she is playing towards: the next place for her stickers, then a full sticker book, and then a golden one. */
function Prize({ won, golden, allOpen }: { won: number; golden: number; allOpen: boolean }) {
  const place = PLACE_IDS.find((id) => stickersToOpen(id, won, allOpen) > 0)
  const full = won >= STICKERS.length
  const have = full ? golden : won
  const goal = place ? won + stickersToOpen(place, won, allOpen) : STICKERS.length
  const more = goal - have
  if (more <= 0) return null
  const from = place ? Math.max(0, ...PLACE_IDS.map((id) => PLACES[id].opens).filter((n) => n <= won)) : 0
  const kind = full ? 'golden sticker' : 'sticker'
  const count = more === 1 ? `one more ${kind}` : `${more} more ${kind}s`
  const tell = () => {
    unlockAudio()
    sfx.pop()
    if (place) void speak(`Win ${count} to open the ${PLACES[place].name}!`)
    else void speak(full ? `Win ${count}, and your whole book is gold!` : `Win ${count} to fill your sticker book!`)
  }
  return (
    <button className="home-prize" onClick={tell} aria-label={`${count} to go`}>
      <span className="prize-road">
        <i style={{ width: `${Math.round(((have - from) / (goal - from)) * 100)}%` }}>
          <Star />
        </i>
      </span>
      <span className={place ? 'prize-end' : 'prize-end whole-book'}>
        {place ? <SmallScene place={place} placed={[]} /> : <img src={emojiUrl('books')} alt="" draggable={false} />}
        <span className="place-lock">
          {place && <Icon name="lock" />}
          {more}
        </span>
      </span>
    </button>
  )
}
