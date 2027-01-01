/** The corner where the machine stands, and who wants something from it. Below it is what she answers with. */
import type { CSSProperties, ReactNode } from 'react'
import { emojiUrl, type EmojiId } from '../../data/emoji'
import { writeMoney } from '../../games/snacks'
import { unlockAudio } from '../../lib/sfx'
import type { useJob } from '../../lib/task'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'

type TopProps = ReturnType<typeof useJob>['bar']
type Props = {
  bar: Partial<TopProps> & Pick<TopProps, 'onHome'>
  text: string
  look?: string
  guest?: EmojiId
  /** What it thinks of. */
  wish?: EmojiId | null
  /** It has got it, and eats. */
  eats?: EmojiId | null
  tray?: ReactNode
  children: ReactNode
}

export function Room({ bar, text, look = '', guest, wish, eats, tray, children }: Props) {
  return (
    <div className="screen snacks">
      <TopBar prompt={text} {...bar} />
      <main className={`snack-room ${look} ${tray ? 'has-tray' : ''}`}>
        <div className="snack-stage">
          <div className="snack-wall" aria-hidden="true" />
          <Lamp />
          {children}
          {guest && <Customer who={guest} wish={wish} eats={eats} />}
        </div>
        {tray && <div className="snack-tray">{tray}</div>}
      </main>
    </div>
  )
}

const Lamp = () => (
  <svg viewBox="0 0 80 70" className="snack-lamp" aria-hidden="true">
    <path d="M40 0V22" stroke="#7a6a58" strokeWidth={4} />
    <path d="M12 50Q14 22 40 22Q66 22 68 50Z" fill="#f2a33a" />
    <ellipse cx={40} cy={51} rx={12} ry={7} fill="#fff6cf" />
  </svg>
)

const SHIRTS: Partial<Record<EmojiId, string>> = {
  ...{ dog: '#f6a5b5', frog: '#f6a5b5', pig: '#8fb8ee', rabbit: '#8fb8ee', fox: '#8fb8ee' },
  ...{ bear: '#ffd36e', koala: '#ffd36e', panda: '#b9a2e8', cat: '#b9a2e8' },
}

export function Customer({ who, wish, eats }: { who: EmojiId; wish?: EmojiId | null; eats?: EmojiId | null }) {
  return (
    <span
      className={`snack-guest ${eats ? 'is-eating' : ''}`}
      style={{ '--body': SHIRTS[who] } as CSSProperties}
      aria-hidden="true"
    >
      {wish && !eats && (
        <span className="snack-wish">
          <img src={emojiUrl(wish)} alt="" draggable={false} />
        </span>
      )}
      <i />
      <img src={emojiUrl(who)} alt="" draggable={false} />
      {eats && <img src={emojiUrl(eats)} alt="" className="snack-bite" draggable={false} />}
    </span>
  )
}

type AmountProps = {
  asleep: boolean
  choices: readonly number[]
  right: number | null
  wrong: number | null
  pointed: number | null
  onPick: (choice: number) => void
}

/** Three amounts to choose from. */
export function Amounts({ asleep, choices, right, wrong, pointed, onPick }: AmountProps) {
  return (
    <div className={`snack-amounts ${asleep ? 'is-asleep' : ''}`}>
      {choices.map((choice) => (
        <button
          key={choice}
          className={`snack-amount ${right === choice ? 'is-right' : right !== null ? 'is-left' : ''} ${wrong === choice ? 'is-wrong' : ''}`}
          aria-disabled={asleep}
          onClick={() => {
            unlockAudio()
            onPick(choice)
          }}
        >
          <b>{writeMoney(choice)}</b>
          {pointed === choice && <Hand className="snack-hand" />}
        </button>
      ))}
    </div>
  )
}
