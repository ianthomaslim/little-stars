/** The bar at the top of every game: home, what to do (tap to hear it again), and progress. */
import type { ReactNode } from 'react'
import { Icon, Star } from './Icon'
import { Mascot } from './Mascot'

type Props = {
  onHome: () => void
  /** The instruction shown in the bubble. Tapping it says it again. */
  prompt?: string
  onReplay?: () => void
  /** One entry per step of the round: true = right first time, false = needed help, null = still to come. */
  marks?: (boolean | null)[]
  /** Which step is in play (gets a ring). */
  current?: number
  children?: ReactNode
}

export function TopBar({ onHome, prompt, onReplay, marks, current, children }: Props) {
  return (
    <header className="topbar">
      <button className="round-btn" onClick={onHome} aria-label="Home">
        <Icon name="home" />
      </button>
      {marks && (
        <div className="marks" role="img" aria-label={`Question ${(current ?? 0) + 1} of ${marks.length}`}>
          {marks.map((mark, i) => (
            <Star
              key={i}
              on={mark !== null}
              className={`${mark === false ? 'star-pale' : ''} ${i === current ? 'star-current' : ''}`}
            />
          ))}
        </div>
      )}
      {children}
      {prompt !== undefined && (
        <button className="prompt" onClick={onReplay} aria-label={`${prompt}. Tap to hear it again.`}>
          <Mascot className="prompt-mascot" />
          <span className="prompt-text">{prompt}</span>
          <span className="prompt-speaker">
            <Icon name="speaker" />
          </span>
        </button>
      )}
    </header>
  )
}
