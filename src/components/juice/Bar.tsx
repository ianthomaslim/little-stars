/** The juice bar on the beach: who waits behind the counter, what stands on it, and below it what she answers with. */
import type { ReactNode } from 'react'
import { emojiUrl, type EmojiId } from '../../data/emoji'
import { unlockAudio } from '../../lib/sfx'
import type { useJob } from '../../lib/task'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'

type TopProps = ReturnType<typeof useJob>['bar']
type Props = {
  bar: Partial<TopProps> & Pick<TopProps, 'onHome'>
  text: string
  look?: string
  guests?: readonly EmojiId[]
  /** They are glad. */
  glad?: boolean
  /** While a story is told there is nothing to explain yet. */
  telling?: () => boolean
  tray?: ReactNode
  children: ReactNode
}

export function Bar({ bar, text, look = '', guests = [], glad, telling, tray, children }: Props) {
  const quiet = (then: (() => void) | undefined) => then && (() => (telling?.() ? unlockAudio() : then()))
  return (
    <div className="screen juice">
      <TopBar prompt={text} {...bar} onReplay={quiet(bar.onReplay)} onShowMe={quiet(bar.onShowMe)} />
      <main className={`juice-room ${look} ${tray ? 'has-tray' : ''}`}>
        <div className="juice-stage">
          <div className="juice-sky" aria-hidden="true" />
          <div className="juice-sea" aria-hidden="true" />
          <Beach />
          <div className="juice-awning" aria-hidden="true" />
          {guests.length > 0 && (
            <div className={`juice-guests ${glad ? 'are-glad' : ''}`} aria-hidden="true">
              {guests.map((who) => (
                <Guest key={who} who={who} />
              ))}
            </div>
          )}
          <div className="juice-counter" aria-hidden="true" />
          {children}
        </div>
        {tray && <div className="juice-tray">{tray}</div>}
      </main>
    </div>
  )
}

/** A sailing boat far out, two gulls, and a palm tree at the side. */
const Beach = () => (
  <>
    <svg viewBox="0 0 60 50" className="juice-boat" aria-hidden="true">
      <path d="M29 4V34H8Z" fill="#fff" />
      <path d="M33 10V34H52Z" fill="#F2545B" />
      <path d="M4 37H56L48 47H13Z" fill="#8A5A34" />
    </svg>
    <svg viewBox="0 0 100 40" className="juice-gulls" aria-hidden="true">
      <path
        d="M4 18Q14 6 22 17Q30 6 40 16M62 32Q69 23 75 31Q81 23 88 30"
        fill="none"
        stroke="#fff"
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    <svg viewBox="0 0 120 200" className="juice-palm" aria-hidden="true">
      <path d="M44 200Q34 120 62 62L72 66Q52 124 64 200Z" fill="#B98248" />
      <path
        d="M42 170L61 166M41 148L58 144M42 126L58 123M47 104L61 102M53 84L65 82"
        stroke="#94622F"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <path d="M66 62Q36 30 4 52Q36 48 66 66Z" fill="#3FA35B" />
      <path d="M66 62Q46 8 14 10Q46 26 62 68Z" fill="#57BF70" />
      <path d="M66 62Q72 12 104 6Q84 28 72 68Z" fill="#3FA35B" />
      <path d="M66 62Q98 34 118 60Q94 52 68 70Z" fill="#57BF70" />
      <path d="M66 62Q32 62 18 92Q42 72 70 70Z" fill="#57BF70" />
      <path d="M66 62Q100 66 106 98Q90 74 66 70Z" fill="#3FA35B" />
      <circle cx={60} cy={72} r={7} fill="#8A5A34" />
      <circle cx={74} cy={74} r={7} fill="#9C6A40" />
    </svg>
  </>
)

export const Guest = ({ who }: { who: EmojiId }) => (
  <span className={`juice-guest guest-${who}`}>
    <img src={emojiUrl(who)} alt="" draggable={false} />
    <i />
  </span>
)

type ChoiceProps = {
  asleep: boolean
  choices: readonly number[]
  label?: (choice: number) => ReactNode
  say?: (choice: number) => string
  /** Found, and the others step back. */
  right: number | null
  wrong: number | null
  pointed: number | null
  onPick: (choice: number) => void
}

export function Choices({ asleep, choices, label, say = String, right, wrong, pointed, onPick }: ChoiceProps) {
  return (
    <div className={`juice-choices ${asleep ? 'is-asleep' : ''}`}>
      {choices.map((choice) => (
        <button
          key={choice}
          className={`juice-choice ${right === choice ? 'is-right' : right !== null ? 'is-left' : ''} ${wrong === choice ? 'is-wrong' : ''}`}
          aria-label={say(choice)}
          aria-disabled={asleep}
          onClick={() => {
            unlockAudio()
            onPick(choice)
          }}
        >
          {label ? label(choice) : <b>{choice}</b>}
          {pointed === choice && <Hand className="juice-hand" />}
        </button>
      ))}
    </div>
  )
}
