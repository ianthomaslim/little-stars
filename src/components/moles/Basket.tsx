/** Her basket. What the moles bring up flies into it, and stays there until the round is over. */
import { useLayoutEffect, useRef } from 'react'
import { PropArt } from '../../books/PropArt'
import { emojiUrl } from '../../data/emoji'
import type { Treat } from '../../games/moles'
import { sfx, unlockAudio } from '../../lib/sfx'
import { calm, replay, spotOf, type Spot } from './play'

function TreatArt({ id }: { id: Treat }) {
  return id === 'turnip' ? <PropArt id="turnip" /> : <img src={emojiUrl(id)} alt="" draggable={false} />
}

/** What lies in the basket, and where the last of them came from while it is on its way. */
export type Harvest = { treats: readonly Treat[]; from: Spot | null }

/** Comes flying in from where the mole threw it up. */
function Landing({ id, from }: { id: Treat; from: Spot | null }) {
  const me = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const el = me.current
    const to = spotOf(el)
    if (!el || !from || !to || calm()) return
    el.style.setProperty('--dx', `${from.x - to.x}px`)
    el.style.setProperty('--dy', `${from.y - to.y}px`)
    el.dataset.flying = ''
  }, [from])
  return (
    <span ref={me} className="moles-landing">
      <span className="moles-arc">
        <TreatArt id={id} />
      </span>
    </span>
  )
}

export function Basket({ treats, from }: Harvest) {
  const me = useRef<HTMLButtonElement>(null)
  return (
    <button
      ref={me}
      className="moles-basket"
      tabIndex={-1}
      aria-label="Basket"
      onClick={() => {
        unlockAudio()
        sfx.knock()
        replay(me.current, 'played')
      }}
    >
      <svg viewBox="0 0 160 120" aria-hidden="true">
        <path d="M26 62C26 4 134 4 134 62" fill="none" stroke="#b9772f" strokeWidth={9} strokeLinecap="round" />
        <ellipse cx={80} cy={62} rx={68} ry={15} fill="#7c4a1c" />
      </svg>
      {treats.map((id, i) => (
        <span key={id} className={`moles-treat nth-${i}`}>
          <Landing id={id} from={i === treats.length - 1 ? from : null} />
        </span>
      ))}
      <svg viewBox="0 0 160 120" aria-hidden="true">
        <path d="M12 62c10 18 126 18 136 0l-13 46a9 9 0 0 1-8.7 6.5H33.7A9 9 0 0 1 25 108z" fill="#d9963f" />
        <path
          d="M20 82c30 13 90 13 120 0M25 99c30 11 80 11 110 0M44 73l6 41M80 76v38M116 73l-6 41"
          fill="none"
          stroke="#b9772f"
          strokeWidth={4.5}
          strokeLinecap="round"
        />
        <path d="M12 62c10 18 126 18 136 0" fill="none" stroke="#f0b869" strokeWidth={8} strokeLinecap="round" />
      </svg>
    </button>
  )
}
