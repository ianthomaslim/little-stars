/** Twinkle's tip for a level that was too hard the last time: heard before the round starts. */
import { useRef } from 'react'
import { GAMES, type GameId } from '../data/games'
import { useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { useSay } from '../lib/talk'
import { GameIcon } from './GameIcon'
import { Icon } from './Icon'
import { Mascot } from './Mascot'
import '../styles/tip.css'

type Props = {
  game: GameId
  tip: string
  onGo: () => void
  onHome: () => void
}

/** The way into the game opens after this: long enough for a stray tap to be over. */
const AWAKE_MS = 900

const HERE_IS_A_TIP = 'Here is a tip!'

export function Tip({ game, tip, onGo, onHome }: Props) {
  const { say, talking } = useSay()
  const later = useLater()
  const awake = useRef(false)
  const tell = () => void say(`${HERE_IS_A_TIP} ${tip}`)

  useMount(() => {
    sfx.star()
    tell()
    later(() => {
      awake.current = true
    }, AWAKE_MS)
  })

  const go = () => {
    if (!awake.current) return
    unlockAudio()
    sfx.tap()
    onGo()
  }

  return (
    <div className="screen tip">
      <button className="round-btn tip-home" onClick={onHome} aria-label="Home">
        <Icon name="home" />
      </button>
      <div className="tip-who">
        <svg viewBox="0 0 60 78" className={`tip-bulb ${talking ? 'talking' : ''}`} aria-hidden="true">
          <g className="tip-rays" stroke="#ffb300" strokeWidth={4} strokeLinecap="round">
            <path d="M30 4v7M8 13l5 5M52 13l-5 5M2 34h6M52 34h6" />
          </g>
          <path
            d="M30 17a17 17 0 0 0 -9.5 31q2.5 2.2 2.5 7h14q0 -4.8 2.5 -7A17 17 0 0 0 30 17z"
            fill="#ffe066"
            stroke="#e0a100"
            strokeWidth={2.5}
          />
          <path d="M23 59h14M24.5 65h11" stroke="#6b6a85" strokeWidth={4} strokeLinecap="round" />
        </svg>
        <Mascot mood="happy" className="tip-mascot" />
      </div>
      <button className="tip-words" onClick={tell} aria-label={`${tip} Tap to hear it again.`}>
        <span>{tip}</span>
        <span className={`prompt-speaker ${talking ? 'talking' : ''}`}>
          <Icon name="speaker" />
        </span>
      </button>
      <button className={`tip-go ${talking ? '' : 'ready'}`} onClick={go} aria-label={`Play ${GAMES[game].title}`}>
        <GameIcon game={game} />
        <span className="result-arrow">
          <Icon name="play" filled />
        </span>
      </button>
    </div>
  )
}
