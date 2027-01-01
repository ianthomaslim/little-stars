/** What is delivered: a parcel with an address on it, or a letter without a name whose lines can be tapped to hear them. */
import { useState, type ReactNode } from 'react'
import { useCarry } from './ride'
import type { StreetTask } from '../../games/post'

/** "left" and "right" have an arrow with them. */
function Arrow({ to }: { to: 'left' | 'right' }) {
  return (
    <svg className={`post-arrow to-${to}`} viewBox="0 0 40 28" aria-hidden="true" focusable="false">
      <path d="M38 9H18V2L2 14L18 26V19H38Z" fill="#E5484D" stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
    </svg>
  )
}

/** The brown paper, the string, and a label with room for what is written there. */
export function ParcelPaper({ children }: { children?: ReactNode }) {
  return (
    <>
      <span className="post-string down" aria-hidden="true" />
      <span className="post-string across" aria-hidden="true" />
      <svg className="post-knot" viewBox="0 0 60 36" aria-hidden="true" focusable="false">
        <g fill="none" stroke="#E5484D" strokeWidth={5} strokeLinecap="round">
          <path d="M30 20C18 2 4 4 6 14S22 24 30 20C42 2 56 4 54 14S38 24 30 20" />
          <path d="M28 22L18 33M32 22L42 33" />
        </g>
      </svg>
      {children}
    </>
  )
}

type Props = {
  task: StreetTask
  first: boolean
  /** It is on its way already. */
  gone: boolean
  onShake: () => void
  onDrop: (x: number, y: number) => void
}

export function Parcel({ task, first, gone, onShake, onDrop }: Props) {
  const [shakes, setShakes] = useState(0)
  const { wasDrag, handlers } = useCarry(onDrop)
  const arrow = task.place?.clue === 'next' ? task.place.side : null
  return (
    <button
      className={`post-parcel lines-${task.card.length} ${gone ? 'gone' : ''}`}
      aria-label={`The parcel. On it: ${task.card.join(', ')}`}
      onClick={() => {
        if (wasDrag() || gone) return
        setShakes(shakes + 1)
        onShake()
      }}
      {...handlers}
    >
      <span key={shakes} className={`post-box ${shakes > 0 ? 'shakes' : ''}`}>
        <ParcelPaper>
          <span className="post-label">
            {task.card.map((line, i) => (
              <span key={line} className="post-line">
                {i === 0 && arrow && <Arrow to={arrow} />}
                {first && i === 0 ? (
                  <>
                    <b className="post-first">{line[0]}</b>
                    {line.slice(1)}
                  </>
                ) : (
                  line
                )}
              </span>
            ))}
          </span>
        </ParcelPaper>
      </span>
    </button>
  )
}

export function Letter({
  lines,
  lit,
  onLine,
  children,
}: {
  lines: readonly string[]
  lit: number
  onLine: (at: number) => void
  children?: ReactNode
}) {
  return (
    <div className="post-letter">
      {lines.map((line, i) => (
        <button key={line} className={`post-letter-line ${lit === i ? 'lit' : ''}`} onClick={() => onLine(i)}>
          {line}
        </button>
      ))}
      <span className="post-nobody" aria-hidden="true">
        {children ?? '?'}
      </span>
    </div>
  )
}
