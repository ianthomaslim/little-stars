/**
 * The home screen. There is one game to play, the one that comes next, as a
 * big picture to tap: the app chooses it (see journey.ts), so there is
 * nothing to choose from and nothing to miss. Painting, the toy box and the
 * sticker book are always beside it, and a small door for grown-ups. On a
 * special day it wears its best, with something to celebrate with.
 */
import { useState } from 'react'
import { Festoon } from '../components/Festoon'
import { GameIcon } from '../components/GameIcon'
import { Icon, Star } from '../components/Icon'
import { Mascot } from '../components/Mascot'
import { SmallScene } from '../components/SmallScene'
import { ToyBoxIcon, ToyIcon } from '../components/ToyIcon'
import { emojiUrl } from '../data/emoji'
import type { Festive } from '../data/festive'
import { GAMES, MAX_LEVEL } from '../data/games'
import { PLACE_IDS, PLACES, prizeSaid, stickersToOpen } from '../data/places'
import { STICKERS } from '../data/stickers'
import { stopClips } from '../lib/clips'
import { isNew, nextUp } from '../lib/journey'
import { go } from '../lib/router'
import { sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { copyDue, festiveToday, getState, playerName, useStore, useUnsaved } from '../lib/store'

export function Home() {
  const name = useStore(playerName)
  const stars = useStore((s) => s.stars)
  const stickers = useStore((s) => s.stickers)
  const golden = useStore((s) => s.golden)
  const allOpen = useStore((s) => s.settings.allOpen)
  const unsaved = useUnsaved()
  const [today] = useState(() => festiveToday())
  // Everything else is worked out from the whole save, which does not change while this screen is up.
  const save = getState()
  const next = nextUp(save)
  const fresh = isNew(save, next)
  const { level } = save.games[next]
  const info = GAMES[next]

  const open = (path: `/${string}`, say: string) => {
    unlockAudio()
    sfx.tap()
    // The greeting of a special day may still be going on.
    stopClips()
    void speak(say)
    go(path)
  }

  /** Something for a grown-up to see to. */
  const due = unsaved || copyDue(save)

  return (
    <div className="screen home">
      {today && <Festoon day={today.id} />}
      <header className="home-header">
        <Mascot className="home-mascot" />
        <h1 className="home-hello">{today ? `${today.title}, ${name}!` : `Hi, ${name}!`}</h1>
        <div className="home-stars" role="img" aria-label={`${stars} stars`}>
          <Star />
          <span>{stars}</span>
        </div>
        <button
          className={`round-btn home-parents ${due ? 'due' : ''}`}
          onClick={() => go('/parents')}
          aria-label={due ? 'For grown-ups: time to save a copy' : 'For grown-ups'}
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
        {today ? (
          <Celebrate today={today} onClick={() => open(`/toy/${today.toy}`, today.invite)} />
        ) : (
          <Prize won={stickers.length} golden={golden.length} allOpen={allOpen} />
        )}
        <div className="home-always">
          <button className="tile tile-paint" onClick={() => open('/play/paint', GAMES.paint.say)}>
            <GameIcon game="paint" />
            <span className="tile-title">{GAMES.paint.title}</span>
          </button>
          <button className="tile tile-toys" onClick={() => open('/toys', 'Toy box')}>
            <ToyBoxIcon />
            <span className="tile-title">Toy box</span>
          </button>
          <button className="tile tile-stickers" onClick={() => open('/stickers', 'Sticker book')}>
            <img src={emojiUrl(stickers.at(-1) ?? 'glowstar')} alt="" draggable={false} />
            <span className="tile-title">Stickers</span>
          </button>
        </div>
      </main>
    </div>
  )
}

/** On a special day: what there is to celebrate with. It takes the place of the prize, which is back tomorrow. */
function Celebrate({ today, onClick }: { today: Festive; onClick: () => void }) {
  return (
    <button className="home-prize home-party" onClick={onClick}>
      <ToyIcon toy={today.toy} />
      <span>{today.invite}</span>
      <Icon name="play" filled />
    </button>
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
    void speak(prizeSaid(place ?? (full ? 'gold' : 'book'), more))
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
