/** The home screen: eight big picture tiles, the sticker book, and a small door for grown-ups. */
import { GameIcon } from '../components/GameIcon'
import { Icon, Star } from '../components/Icon'
import { Mascot } from '../components/Mascot'
import { emojiUrl } from '../data/emoji'
import { GAMES, GAME_IDS, MAX_LEVEL, type GameId } from '../data/games'
import { STICKERS } from '../data/stickers'
import { go } from '../lib/router'
import { sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { useStore } from '../lib/store'

export function Home() {
  const name = useStore((s) => s.profile.name)
  const stars = useStore((s) => s.stars)
  const stickers = useStore((s) => s.stickers)
  const games = useStore((s) => s.games)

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
        <h1 className="home-hello">{name ? `Hi, ${name}!` : 'Hi there!'}</h1>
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
        <button className="round-btn home-parents" onClick={() => go('/parents')} aria-label="For grown-ups">
          <Icon name="lock" />
        </button>
      </header>
      <main className="home-grid">
        {GAME_IDS.map((id: GameId) => {
          const info = GAMES[id]
          const level = games[id].level
          const levels = MAX_LEVEL[id]
          return (
            <button
              key={id}
              className="tile"
              style={{ ['--game' as string]: info.color, ['--game-shade' as string]: info.shade }}
              onClick={() => open(`/play/${id}`, info.say)}
            >
              <GameIcon game={id} />
              <span className="tile-title">{info.title}</span>
              {levels > 1 && (
                <span className="tile-level" role="img" aria-label={`Level ${level} of ${levels}`}>
                  {Array.from({ length: levels }, (_, i) => (
                    <i key={i} className={i < level ? 'on' : ''} />
                  ))}
                </span>
              )}
            </button>
          )
        })}
      </main>
    </div>
  )
}
