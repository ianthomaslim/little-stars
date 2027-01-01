/** The bar on top, and under it the park with the seesaw. */
import type { CSSProperties, ReactNode } from 'react'
import { sfx, unlockAudio } from '../../lib/sfx'
import type { useJob } from '../../lib/task'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { Park } from './Park'
import { replay } from './sway'

type Bar = ReturnType<typeof useJob>['bar']
type Props = {
  bar: Partial<Bar> & Pick<Bar, 'onHome'>
  text: string
  /** Class names for how it is laid out, and for what is going on. */
  look: string
  children: ReactNode
}

export function Scene({ bar, text, look, children }: Props) {
  const done = (bar.marks ?? []).filter((mark) => mark !== null).length
  return (
    <div className="screen seesaw">
      <TopBar prompt={text} {...bar} />
      <div className="seesaw-body">
        <div className={`seesaw-stage ${look}`}>
          <Park blooms={done} />
          {children}
        </div>
      </div>
    </div>
  )
}

type SignProps = { look: string; style: CSSProperties; children: ReactNode }

/** A wooden sign that hangs in the sky from two ropes. It swings when it is touched. */
export function Sign({ look, style, children }: SignProps) {
  return (
    <button
      className={`seesaw-sign ${look}`}
      style={style}
      tabIndex={-1}
      aria-label="Sign"
      onClick={(e) => {
        unlockAudio()
        sfx.knock()
        replay(e.currentTarget, 'played')
      }}
    >
      {children}
    </button>
  )
}

/** The hand, on what is to be tapped next. */
export const Pointer = () => <Hand className="seesaw-hand" />
