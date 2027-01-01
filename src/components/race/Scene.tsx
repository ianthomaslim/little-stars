/** The bar on top, the race track, and below it what she answers with. */
import type { ReactNode } from 'react'
import { unlockAudio } from '../../lib/sfx'
import type { useJob } from '../../lib/task'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import type { Phase } from './useLaps'

type Bar = ReturnType<typeof useJob>['bar']
type Props = {
  bar: Partial<Bar> & Pick<Bar, 'onHome'>
  text: string
  look?: string
  /** While they race there is nothing to explain yet. */
  racing?: () => boolean
  stage: ReactNode
  children?: ReactNode
}

export function Scene({ bar, text, look = '', racing, stage, children }: Props) {
  const quiet = (then: (() => void) | undefined) => then && (() => (racing?.() ? unlockAudio() : then()))
  return (
    <div className="screen race">
      <TopBar prompt={text} {...bar} onReplay={quiet(bar.onReplay)} onShowMe={quiet(bar.onShowMe)} />
      <main className={`race-room ${look} ${children ? 'has-tray' : ''}`}>
        {stage}
        {children && <div className="race-tray">{children}</div>}
      </main>
    </div>
  )
}

/** Red, amber, green. */
export const Lights = ({ phase }: { phase: Phase }) =>
  phase === 'lights' ? (
    <div className="race-lights" aria-hidden="true">
      <i />
      <i />
      <i />
    </div>
  ) : null

type ChoiceProps = {
  asleep: boolean
  choices: readonly number[]
  label: (choice: number) => ReactNode
  say: (choice: number) => string
  /** Found, and the others step back. */
  right: number | null
  wrong: number | null
  pointed: number | null
  look?: string
  onPick: (choice: number) => void
}

/** Signs or numbers to choose from. */
export function Choices({ asleep, choices, label, say, right, wrong, pointed, look = '', onPick }: ChoiceProps) {
  return (
    <div className={`race-choices ${look} ${asleep ? 'is-asleep' : ''}`}>
      {choices.map((choice) => (
        <button
          key={choice}
          className={`race-choice ${right === choice ? 'is-right' : right !== null ? 'is-left' : ''} ${wrong === choice ? 'is-wrong' : ''}`}
          aria-label={say(choice)}
          aria-disabled={asleep}
          onClick={() => {
            unlockAudio()
            onPick(choice)
          }}
        >
          {label(choice)}
          {pointed === choice && <Hand className="race-hand" />}
        </button>
      ))}
    </div>
  )
}
