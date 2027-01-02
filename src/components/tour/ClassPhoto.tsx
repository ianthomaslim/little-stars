/** Everybody knows the way now: a picture of all the new pupils, in front of their school. */
import { useState } from 'react'
import { Figure } from '../../books/Figure'
import type { Who } from '../../books/people'
import { TOUR_THANKS } from '../../games/tour'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useSay } from '../../lib/talk'
import { Confetti } from '../Confetti'
import { TopBar } from '../TopBar'

const FLASH_MS = 2600
const SHOW_MS = 5200

type Props = { pupils: readonly Who[]; marks: (boolean | null)[]; onHome: () => void; onDone: () => void }

export function ClassPhoto({ pupils, marks, onHome, onDone }: Props) {
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const [taken, setTaken] = useState(false)
  useMount(() => {
    const told = say(TOUR_THANKS, true)
    later(() => {
      sfx.shutter()
      setTaken(true)
    }, FLASH_MS)
    later(sfx.win, FLASH_MS + 500)
    later(() => void told.then(() => alive() && onDone()), SHOW_MS)
  })
  return (
    <div className="screen tour">
      <TopBar
        prompt={TOUR_THANKS}
        marks={marks}
        onHome={onHome}
        talking={talking}
        caption={caption}
        onReplay={() => void say(TOUR_THANKS, true)}
      />
      <main className="tour-main is-photo">
        <div className={`tour-photo ${taken ? 'is-taken' : ''}`}>
          <div className="tour-view">
            <svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
              <path d="M0 0H300V200H0Z" fill="#bfe8fb" />
              <path d="M0 128H300V200H0Z" fill="#9ed683" />
              <path d="M40 50H260V136H40Z" fill="#ffe6b8" />
              <path d="M30 52L52 26H248L270 52Z" fill="#e4684f" />
              <path d="M118 52L150 18L182 52V136H118Z" fill="#fff1d2" />
              <path
                d="M110 54L150 12L190 54"
                fill="none"
                stroke="#c94f38"
                strokeWidth={8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M134 136V104Q134 90 150 90T166 104V136Z" fill="#8a5a3a" />
              <circle cx={150} cy={58} r={12} fill="#fff" stroke="#c94f38" strokeWidth={3} />
              <path d="M150 58V50M150 58H156" stroke="#3a3550" strokeWidth={2.4} strokeLinecap="round" />
              <g fill="#8fd0f5" stroke="#fff" strokeWidth={4}>
                <path d="M52 66H76V90H52ZM86 66H110V90H86ZM190 66H214V90H190ZM224 66H248V90H224Z" />
                <path d="M52 100H76V122H52ZM86 100H110V122H86ZM190 100H214V122H190ZM224 100H248V122H224Z" />
              </g>
              <path d="M134 136H166L192 200H108Z" fill="#eddcb4" />
            </svg>
            {pupils.map((who, i) => (
              <div key={i} className="tour-posing" style={{ animationDelay: `${i * 0.12}s` }}>
                <Figure who={who} pose={i % 2 ? 'wave' : 'cheer'} wears="shirt-white" />
              </div>
            ))}
          </div>
          {taken && <i className="tour-flash" />}
        </div>
        {taken && <Confetti />}
      </main>
    </div>
  )
}
