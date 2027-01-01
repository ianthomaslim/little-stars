/** The end of the round: Twinkle has a kart as well, and drives a lap in front of everybody. */
import { useRef } from 'react'
import { LAP } from '../../games/race'
import type { EmojiId } from '../../data/emoji'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useSay } from '../../lib/talk'
import { Confetti } from '../Confetti'
import { Mascot } from '../Mascot'
import { KartArt } from './Kart'
import { Scene } from './Scene'
import { straightSpot } from './spots'
import { Track } from './Track'
import { replay } from '../seesaw/sway'

const LAP_MS = 4600

type Props = { cast: EmojiId[]; marks: (boolean | null)[]; onHome: () => void; onDone: () => void }

export function Lap({ cast, marks, onHome, onDone }: Props) {
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const star = useRef<HTMLButtonElement>(null)
  useMount(() => {
    sfx.win()
    const told = say(LAP, true)
    later(() => void told.then(() => alive() && onDone()), LAP_MS)
  })
  const toot = () => {
    unlockAudio()
    sfx.toot()
    replay(star.current, 'toots')
  }
  const { x, y } = straightSpot(0, cast.length + 1)
  return (
    <Scene
      bar={{ marks, onHome, talking, caption, onReplay: () => void say(LAP, true) }}
      text={LAP}
      look="is-lap"
      stage={
        <Track
          seats={cast.map((who, i) => ({ who, spot: straightSpot(i + 1, cast.length + 1), className: 'is-glad' }))}
          look="is-driving"
          size={[28, 44]}
        >
          <button
            ref={star}
            className="race-kart is-star"
            style={{ left: `${x}%`, bottom: `${y}%`, zIndex: 41 }}
            aria-label="Twinkle"
            onClick={toot}
          >
            <span className="kart-box">
              <Mascot mood="cheer" className="kart-star" />
              <KartArt who={null} />
            </span>
          </button>
          <Confetti />
        </Track>
      }
    />
  )
}
