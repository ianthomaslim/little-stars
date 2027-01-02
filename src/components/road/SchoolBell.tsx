/** Everybody is there: the bell rings, and they all wave from the yard. */
import { useState } from 'react'
import { ROAD_THANKS, type Child } from '../../games/road'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useSay } from '../../lib/talk'
import { Confetti } from '../Confetti'
import { ChildArt, Street } from './Street'

const SHOW_MS = 4600

type Props = { inside: readonly Child[]; marks: (boolean | null)[]; onHome: () => void; onDone: () => void }

export function SchoolBell({ inside, marks, onHome, onDone }: Props) {
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const [jumps, setJumps] = useState<number | null>(null)
  useMount(() => {
    for (const ms of [0, 500, 1000, 1500]) later(() => sfx.bell(ms % 1000 ? 2 : 4), ms)
    const told = say(ROAD_THANKS, true)
    later(sfx.win, 2100)
    later(() => void told.then(() => alive() && onDone()), SHOW_MS)
  })
  return (
    <Street
      bar={{ marks, onHome, talking, caption, onReplay: () => void say(ROAD_THANKS, true) }}
      text={ROAD_THANKS}
      inside={[]}
      ringing
      happy
      className="is-finish"
      walkers={
        <div className="road-yard">
          {inside.map((who, i) => (
            <button
              key={i}
              className={`road-pupil ${jumps === i ? 'is-jumping' : ''}`}
              style={{ animationDelay: `${i * 0.13}s` }}
              aria-label={who}
              onClick={() => {
                sfx.giggle()
                setJumps(i)
                later(() => setJumps(null), 600)
              }}
            >
              <ChildArt who={who} pose="cheer" />
            </button>
          ))}
          <Confetti />
        </div>
      }
      tray={null}
    />
  )
}
