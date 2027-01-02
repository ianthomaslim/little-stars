/** Teacher Owl's desk: the sheet in the middle, the owl behind it, and the finished ones as paper planes beside it. */
import type { ReactNode } from 'react'
import { getState, playerName } from '../../lib/store'
import { sfx, unlockAudio } from '../../lib/sfx'
import type { useJob } from '../../lib/task'
import { Hand } from '../Hand'
import { Icon } from '../Icon'
import { TopBar } from '../TopBar'
import { Owl, PlaneArt, type OwlMood } from './Owl'
import { inkPath, type Pencil } from './usePencil'

type TopProps = ReturnType<typeof useJob>['bar']
type Props = {
  bar: Partial<TopProps> & Pick<TopProps, 'onHome'>
  text: string
  /** What she has to read by herself: it is written on the sheet. */
  read?: string
  mood: OwlMood
  /** So many sheets are finished. */
  planes: number
  look?: string
  tray?: ReactNode
  children: ReactNode
}

export const Desk = ({ bar, text, read, mood, planes, look = '', tray, children }: Props) => (
  <div className={`screen sheet ${look}`}>
    <TopBar prompt={text} {...bar} />
    <main className="sheet-desk">
      <div className="sheet-back">
        <div className="sheet-planes">
          {Array.from({ length: planes }, (_, n) => (
            <PlaneArt key={n} n={n} />
          ))}
        </div>
        <Owl mood={mood} />
      </div>
      <div className="sheet-board">
        <i className="sheet-clip" />
        <p className="sheet-name">{playerName(getState())}</p>
        {read && <p className="sheet-read">{read}</p>}
        {children}
      </div>
      {tray && <div className="sheet-tray">{tray}</div>}
    </main>
  </div>
)

/** What she draws on, with everything that is on the sheet. */
export const Paper = ({
  pencil,
  label,
  className = '',
  children,
}: {
  pencil: Pencil
  label: string
  className?: string
  children: ReactNode
}) => (
  <div ref={pencil.sheet} className={`sheet-paper ${className}`} role="img" aria-label={label} {...pencil.handlers}>
    {children}
    <svg className="sheet-ink" aria-hidden="true">
      {pencil.inks.map(({ id, points, look }) => (
        <path key={id} className={`is-${look}`} d={inkPath(points)} />
      ))}
      <path ref={pencil.live} className="is-wet" />
      <path ref={pencil.trail} className="is-shown" />
    </svg>
    <div ref={pencil.hand} className="sheet-hand">
      <Hand />
    </div>
  </div>
)

/** She says that it is finished. */
export const Done = ({ awake, pointed, onDone }: { awake: boolean; pointed: boolean; onDone: () => void }) => (
  <button
    className={`sheet-done ${awake ? 'is-awake' : ''}`}
    aria-label="Done"
    onClick={() => {
      unlockAudio()
      sfx.tap()
      onDone()
    }}
  >
    <Icon name="check" />
    {pointed && <Hand className="sheet-points" />}
  </button>
)
