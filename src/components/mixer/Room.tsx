/** The workshop around the machine: what stands in it, the sign with the gap, and below it what she answers with. */
import type { ReactNode } from 'react'
import { picUrl, type Pic } from '../../data/mixer'
import { MIXES, type MixTask } from '../../games/mixer'
import { unlockAudio } from '../../lib/sfx'
import type { JobProps, useJob } from '../../lib/task'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'

type TopProps = ReturnType<typeof useJob>['bar']
type Props = {
  bar: Partial<TopProps> & Pick<TopProps, 'onHome'>
  text: string
  look?: string
  /** What was made before this one. */
  kept?: readonly MixTask['made'][]
  tray?: ReactNode
  children: ReactNode
}

export const Room = ({ bar, text, look = '', kept, tray, children }: Props) => (
  <div className="screen mixer">
    <TopBar prompt={text} {...bar} />
    <main className={`mixer-room ${look} ${tray ? 'has-tray' : ''}`}>
      <div className="mixer-stage">
        <i className="mixer-wall" aria-hidden="true" />
        {kept && (
          <>
            <Window />
            <div className="mixer-kept" aria-hidden="true">
              {Array.from({ length: MIXES }, (_, i) => (
                <span key={i} className={i === kept.length - 1 ? 'is-new' : ''}>
                  {kept[i] && <img src={picUrl(kept[i].pic)} alt="" draggable={false} />}
                </span>
              ))}
            </div>
          </>
        )}
        {children}
      </div>
      {tray && <div className="mixer-tray">{tray}</div>}
    </main>
  </div>
)

/** Where there is room beside the machine: a look outside. */
const Window = () => (
  <svg viewBox="0 0 100 110" className="mixer-window" aria-hidden="true">
    <rect x={3} y={3} width={94} height={98} rx={10} fill="#B97B3C" />
    <rect x={10} y={10} width={80} height={84} rx={5} fill="#BFE6FA" />
    <circle cx={70} cy={30} r={10} fill="#FFD23F" />
    <path d="M10 70Q34 52 58 66T90 62V89A5 5 0 0 1 85 94H15A5 5 0 0 1 10 89Z" fill="#8FD07A" />
    <path d="M18 40a8 8 0 0 1 14-5 7 7 0 0 1 10 8H20a4 4 0 0 1-2-3Z" fill="#fff" />
    <path d="M50 10V94M10 50H90" stroke="#B97B3C" strokeWidth={5} />
    <rect x={0} y={98} width={100} height={9} rx={4.5} fill="#D79F5C" />
  </svg>
)

/** What every job of this game is given. */
export type MixProps<T> = JobProps & { task: T; kept: readonly MixTask['made'][] }

export type Card = { pic?: Pic; word: string; label: string }
type CardsProps = {
  cards: readonly Card[]
  asleep: boolean
  /** In the machine already. */
  used?: readonly number[]
  right?: number | null
  wrong?: number | null
  /** Being read out. */
  lit?: number | null
  pointed?: number | null
  onPick: (card: number) => void
}

export const Cards = ({ cards, asleep, used = [], right = null, wrong, lit, pointed, onPick }: CardsProps) => (
  <div className={`mixer-cards of-${cards.length} ${asleep ? 'is-asleep' : ''}`}>
    {cards.map((card, i) => {
      const state = right === i ? 'is-right' : right !== null ? 'is-left' : ''
      return (
        <button
          key={i}
          className={`mixer-card ${card.pic ? '' : 'is-word'} ${state} ${wrong === i ? 'is-wrong' : ''} ${
            used.includes(i) ? 'is-used' : ''
          } ${lit === i ? 'is-lit' : ''}`}
          aria-label={card.label}
          aria-disabled={asleep}
          onClick={() => {
            unlockAudio()
            onPick(i)
          }}
        >
          {card.pic ? <img src={picUrl(card.pic)} alt="" draggable={false} /> : <b>{card.word}</b>}
          {pointed === i && <Hand className="mixer-hand" />}
        </button>
      )
    })}
  </div>
)
