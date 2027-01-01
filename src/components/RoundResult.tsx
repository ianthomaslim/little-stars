/** The celebration at the end of every round: stars, a new sticker, and the choice of going home or keeping going. */
import { useEffect, useState } from 'react'
import { emojiName, oneOf } from '../data/emoji'
import { GAMES, type GameId } from '../data/games'
import { PLACES } from '../data/places'
import { cheer } from '../games/phrases'
import { useLater } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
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
  /** The game just played, the one that comes next, and whether that one is new to her. */
  game: GameId
  next: GameId
  fresh: boolean
  onNext: () => void
  onHome: () => void
}

/** Said, and shown for a grown-up, after a round that was tapped through rather than worked out. */
const NEXT_TIME = 'Look and listen first. Then choose.'
/** And after one that needed a lot of help: nothing went wrong there. */
const TOGETHER = 'We did it together!'
/** The buttons sleep this long: a last tap in the game must not land on them. */
const AWAKE_MS = 1100
/** Some games end with something to drum or to throw, and she goes on for a while: the buttons wait until she has stopped. */
const STOPPED_MS = 650
/** But not longer than this. */
const LATEST_MS = 3600

export function RoundResult({ reward, outOf, picture, game, next, fresh, onNext, onHome }: Props) {
  const [shown, setShown] = useState(0)
  const [gate, setGate] = useState(false)
  const [awake, setAwake] = useState(false)
  /** How often the new sticker was tapped: it jumps each time. */
  const [jumps, setJumps] = useState(0)
  const later = useLater()
  const levelUp = reward.levelAfter > reward.levelBefore
  const [place] = useState(() => (reward.sticker && !reward.golden ? placeJustOpened(getState()) : null))

  useEffect(() => {
    if (reward.earned) {
      sfx.win()
      const name = playerName(getState())
      const sticker = reward.sticker
        ? ` You won a ${reward.golden ? 'golden sticker' : 'sticker'}: ${oneOf(reward.sticker)}!`
        : ''
      const somewhere = place ? ` You can play with your stickers ${PLACES[place].where} now!` : ''
      const after = next === game ? '' : fresh ? ` A new game: ${GAMES[next].say}!` : ` Next: ${GAMES[next].say}!`
      void speak(`${cheer(Math.random)} Well done, ${name}!${sticker}${somewhere}${after} Shall we keep going?`)
    } else if (!reward.wild) {
      sfx.star()
      void speak(
        `${TOGETHER} Well done, ${playerName(getState())}!${next === game ? " Let's play again!" : ` Next: ${GAMES[next].say}!`}`,
      )
    } else {
      // No cheering for a round of guesses: only what will win the sticker next time.
      sfx.tap()
      void speak(next === game ? `Let's play again. ${NEXT_TIME}` : `Next: ${GAMES[next].say}! ${NEXT_TIME}`)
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
  }, [reward, place, later, game, next, fresh])

  useEffect(() => {
    const begun = performance.now()
    let timer = setTimeout(() => setAwake(true), AWAKE_MS)
    const tapped = () => {
      const since = performance.now() - begun
      const wait = Math.min(Math.max(AWAKE_MS - since, STOPPED_MS), LATEST_MS - since)
      clearTimeout(timer)
      timer = setTimeout(() => setAwake(true), Math.max(0, wait))
    }
    window.addEventListener('pointerdown', tapped, true)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pointerdown', tapped, true)
    }
  }, [])

  return (
    <div className="result" role="dialog" aria-label="Round finished">
      {reward.earned && <Confetti />}
      <div className={picture ? 'result-card with-picture' : 'result-card'}>
        {picture ? (
          <img className="result-picture" src={picture} alt="Your painting" draggable={false} />
        ) : (
          <Mascot mood={reward.earned ? 'cheer' : reward.wild ? 'think' : 'happy'} className="result-mascot" />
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
        {!reward.earned && <p className="result-note">{reward.wild ? NEXT_TIME : TOGETHER}</p>}
        {reward.sticker && (
          <button
            className={reward.golden ? 'result-sticker golden' : 'result-sticker'}
            onClick={() => {
              unlockAudio()
              sfx.pop()
              setJumps((n) => n + 1)
              void speak(oneOf(reward.sticker!), { slow: true })
            }}
            disabled={!awake}
            aria-label={`Your new sticker: ${emojiName(reward.sticker)}`}
          >
            <div key={jumps} className={jumps > 0 ? 'result-jumps' : ''}>
              <VisualView visual={{ kind: 'emoji', id: reward.sticker }} />
            </div>
            <span>
              {reward.golden ? 'Golden sticker!' : 'New sticker!'}
              {place && <small>{`Play ${PLACES[place].where}: see your sticker book`}</small>}
            </span>
          </button>
        )}
        <div className={awake ? 'result-actions' : 'result-actions resting'}>
          <button className="result-home" onClick={onHome} disabled={!awake}>
            <Icon name="home" />
            <span>Home</span>
          </button>
          <button
            className={`result-next tile-${next}`}
            style={{ ['--game' as string]: GAMES[next].color, ['--game-shade' as string]: GAMES[next].shade }}
            onClick={onNext}
            disabled={!awake}
          >
            <GameIcon game={next} />
            <span>
              <b>Keep going</b>
              <small>
                {fresh && <em>New</em>}
                {GAMES[next].title}
              </small>
            </span>
            <span className="result-arrow">
              <Icon name="play" filled />
            </span>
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
