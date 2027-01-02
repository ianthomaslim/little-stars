/** The castle stands, and the little dragon moves in. */
import { useState } from 'react'
import { CASTLE_TASKS, THANKS } from '../../games/castle'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useSay } from '../../lib/talk'
import { Confetti } from '../Confetti'
import { CastleArt } from './CastleArt'
import { DragonParts } from './LittleDragon'
import { Yard } from './Yard'

const SHOW_MS = 5200

type Props = { marks: (boolean | null)[]; onHome: () => void; onDone: () => void }

export function Finish({ marks, onHome, onDone }: Props) {
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const [home, setHome] = useState(false)
  useMount(() => {
    sfx.win()
    const told = say(THANKS, true)
    later(() => {
      setHome(true)
      sfx.boing()
    }, 1500)
    later(() => void told.then(() => alive() && onDone()), SHOW_MS)
  })
  return (
    <Yard
      bar={{ marks, onHome, talking, caption, onReplay: () => void say(THANKS, true) }}
      text={THANKS}
      look="is-finish"
      parts={CASTLE_TASKS}
    >
      <div className="castle-big">
        <CastleArt
          parts={CASTLE_TASKS}
          inside={
            <g transform="translate(64 44) scale(0.72)">
              <g className={`castle-owner ${home ? 'is-home' : ''}`}>
                <DragonParts />
              </g>
            </g>
          }
        />
      </div>
      <Confetti />
    </Yard>
  )
}
