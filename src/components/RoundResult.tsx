/** The celebration at the end of every round: stars, a new sticker, and what to do next. */
import { useEffect, useState } from 'react'
import { oneOf } from '../data/emoji'
import { GAMES } from '../data/games'
import { PLACES } from '../data/places'
import { cheer } from '../games/phrases'
import { useLater } from '../lib/hooks'
import { sfx } from '../lib/sfx'
import { speak } from '../lib/speech'
import { sharePicture } from '../paint/ink'
import { getState, placeJustOpened, playerName, type RoundReward } from '../lib/store'
import { Confetti } from './Confetti'
import { GameIcon } from './GameIcon'
import { Icon, Star } from './Icon'
import { Mascot } from './Mascot'
import { ParentGate } from './ParentGate'
import { VisualView } from './Visual'

type Props = {
  reward: RoundReward
  /** How many stars the round could have earned. */
  outOf: number
  /** The painting just finished (a PNG), shown in place of the mascot and offered to a grown-up to keep. */
  picture?: string
  onAgain: () => void
  onHome: () => void
}

/** Said, and shown for a grown-up, after a round that was tapped through rather than worked out. */
const NEXT_TIME = 'Look and listen first. Then choose.'

export function RoundResult({ reward, outOf, picture, onAgain, onHome }: Props) {
  const [shown, setShown] = useState(0)
  const [gate, setGate] = useState(false)
  const later = useLater()
  const levelUp = reward.levelAfter > reward.levelBefore
  const [place] = useState(() => (reward.sticker ? placeJustOpened(getState()) : null))

  useEffect(() => {
    if (reward.earned) {
      sfx.win()
      const name = playerName(getState())
      const sticker = reward.sticker ? ` You won a sticker: ${oneOf(reward.sticker)}!` : ''
      const opened = reward.opened ? ` And a new game is open: ${GAMES[reward.opened].say}!` : ''
      const somewhere = place ? ` You can play with your stickers ${PLACES[place].where} now!` : ''
      void speak(`${cheer(Math.random)} Well done, ${name}!${sticker}${somewhere}${opened}`)
    } else {
      // No cheering for a round of guesses: only what will win the sticker next time.
      sfx.tap()
      void speak(`Let's play again. ${NEXT_TIME}`)
    }
    // Pop the stars in one at a time.
    for (let i = 1; i <= reward.stars; i++) {
      later(
        () => {
          setShown(i)
          sfx.star()
        },
        500 + i * 220,
      )
    }
  }, [reward, place, later])

  return (
    <div className="result" role="dialog" aria-label="Round finished">
      {reward.earned && <Confetti />}
      <div className={picture ? 'result-card with-picture' : 'result-card'}>
        {picture ? (
          <img className="result-picture" src={picture} alt="Your painting" draggable={false} />
        ) : (
          <Mascot mood={reward.earned ? 'cheer' : 'think'} className="result-mascot" />
        )}
        <div
          className="result-stars"
          style={{ ['--n' as string]: outOf }}
          role="img"
          aria-label={`${reward.stars} stars`}
        >
          {Array.from({ length: outOf }, (_, i) => (
            <Star key={i} on={i < shown} className={i < shown ? 'star-pop' : ''} />
          ))}
        </div>
        {levelUp && <p className="result-level">Level {reward.levelAfter}!</p>}
        {!reward.earned && <p className="result-note">{NEXT_TIME}</p>}
        {reward.sticker && (
          <div className="result-sticker">
            <VisualView visual={{ kind: 'emoji', id: reward.sticker }} />
            <span>
              New sticker!
              {place && <small>{`Play ${PLACES[place].where}: see your sticker book`}</small>}
            </span>
          </div>
        )}
        {reward.opened && (
          <div
            className="result-opened"
            style={{
              ['--game' as string]: GAMES[reward.opened].color,
              ['--game-shade' as string]: GAMES[reward.opened].shade,
            }}
          >
            <GameIcon game={reward.opened} />
            <span>
              New game!
              <b>{GAMES[reward.opened].title}</b>
            </span>
          </div>
        )}
        <div className="result-actions">
          <button className="big-btn big-btn-quiet" onClick={onHome} aria-label="Home">
            <Icon name="home" />
          </button>
          <button className="big-btn big-btn-go" onClick={onAgain} aria-label="Play again">
            <Icon name="replay" />
          </button>
        </div>
        {picture && (
          <button className="result-keep" onClick={() => setGate(true)}>
            <Icon name="save" />
            <span>Keep this picture (grown-ups)</span>
          </button>
        )}
      </div>
      {gate && picture && (
        <ParentGate
          title="Keep this picture"
          onPass={() => {
            setGate(false)
            void sharePicture(picture)
          }}
          onCancel={() => setGate(false)}
        />
      )}
    </div>
  )
}
