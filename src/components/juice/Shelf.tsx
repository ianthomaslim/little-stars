/** A jug on a shelf, and next to it the cups that it fills. */
import type { ReactNode } from 'react'
import type { Jug, Juice } from '../../games/juice'
import { unlockAudio } from '../../lib/sfx'
import { JugArt } from './JugArt'
import type { Shape } from './shapes'
import { Vessel } from './Vessel'

type Props = {
  jug: Pick<Jug, 'look' | 'colour'>
  juice: Juice
  cups: number
  shape?: Shape
  /** So many of them are full. */
  poured: number
  /** The empty ones can be seen as well. */
  open?: boolean
  /** Counted aloud: the number over each cup, beginning after this one. */
  numbers?: number | null
  pouring?: boolean
  look?: string
  onTap?: () => void
  children?: ReactNode
}

export function Shelf({
  jug,
  juice,
  cups,
  shape = 'cup',
  poured,
  open,
  numbers = null,
  pouring,
  look = '',
  onTap,
  children,
}: Props) {
  const art = <JugArt look={jug.look} colour={jug.colour} />
  return (
    <div className={`juice-shelf ${look}`}>
      {onTap ? (
        <button
          className={`juice-jug ${pouring ? 'is-pouring' : ''}`}
          aria-label={`The ${jug.colour} jug`}
          onClick={() => {
            unlockAudio()
            onTap()
          }}
        >
          {art}
          {children}
        </button>
      ) : (
        <span className={`juice-jug ${pouring ? 'is-pouring' : ''}`}>{art}</span>
      )}
      <span className="shelf-cups">
        {Array.from({ length: cups }, (_, i) =>
          i < poured || open ? (
            <span key={i} className="shelf-cup">
              {numbers !== null && i < poured && <span className="juice-plate">{numbers + i + 1}</span>}
              <Vessel shape={shape} layers={[{ juice, fill: i < poured ? 0.92 : 0 }]} />
            </span>
          ) : null,
        )}
      </span>
    </div>
  )
}
