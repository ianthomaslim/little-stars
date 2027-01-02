/** The street in front of the school: the crossing in the middle, the cars, the guard, and who wants to get across. */
import type { CSSProperties, ReactNode } from 'react'
import { Figure } from '../../books/Figure'
import type { Outfit } from '../../books/people'
import { emojiUrl } from '../../data/emoji'
import type { Child, Side } from '../../games/road'
import { unlockAudio } from '../../lib/sfx'
import type { JobProps, useJob } from '../../lib/task'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { Guard, type Arms } from './RoadArt'
import type { Cars } from './useCars'

export type RoadJobProps = JobProps & {
  /** Who is at school already, one for each task that is done. */
  inside: readonly Child[]
}

/** Everybody has the same white shirt on, and a scarf or a bag in a colour of their own. */
const WEARS: Outfit = 'shirt-white'
export const ChildArt = ({ who, pose }: { who: Child; pose: 'stand' | 'walk' | 'cheer' | 'head' }) => (
  <Figure who={who} pose={pose} wears={WEARS} />
)

/** The school, and who looks out of its windows. */
export const School = ({ inside, ringing = false }: { inside: readonly Child[]; ringing?: boolean }) => (
  <div className="road-school">
    <svg viewBox="0 0 240 120" aria-hidden="true">
      <path d="M8 48H232V120H8Z" fill="#ffe6b8" />
      <path d="M0 50L24 26H216L240 50Z" fill="#e4684f" />
      <path d="M86 50L120 14L154 50V120H86Z" fill="#fff1d2" />
      <path
        d="M78 52L120 8L162 52"
        fill="none"
        stroke="#c94f38"
        strokeWidth={8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M103 120V88Q103 74 120 74T137 88V120Z" fill="#8a5a3a" />
      <path d="M120 75V120" stroke="#6d4429" strokeWidth={2} />
      <g fill="#8fd0f5" stroke="#fff" strokeWidth={4}>
        <rect x={17} y={62} width={27} height={31} rx={4} />
        <rect x={52} y={62} width={27} height={31} rx={4} />
        <rect x={161} y={62} width={27} height={31} rx={4} />
        <rect x={196} y={62} width={27} height={31} rx={4} />
      </g>
      <circle cx={120} cy={48} r={14} fill="#8fd0f5" stroke="#fff" strokeWidth={4} />
      <g className={`road-bell ${ringing ? 'is-ringing' : ''}`}>
        <path d="M113 30Q114 21 120 21T127 30L130 34H110Z" fill="#ffc531" />
        <circle cx={120} cy={35} r={2.6} fill="#b57d0a" />
      </g>
    </svg>
    {inside.map((who, i) => (
      <div key={i} className={`road-window is-${i}`}>
        <ChildArt who={who} pose="head" />
      </div>
    ))}
  </div>
)

type TopProps = ReturnType<typeof useJob>['bar']
type Props = {
  bar: Partial<TopProps> & Pick<TopProps, 'onHome'>
  text: string
  cars?: Cars
  inside: readonly Child[]
  arms?: Arms
  looks?: 'front' | Side
  happy?: boolean
  /** She looks along the road: the picture moves to this side. */
  pan?: Side | null
  className?: string
  /** The bell of the school. */
  ringing?: boolean
  /** The light, the signs, the fog. */
  front?: ReactNode
  walkers: ReactNode
  tray: ReactNode
}
export const Street = ({
  bar,
  text,
  cars,
  inside,
  arms = 'rest',
  looks = 'front',
  happy = false,
  pan = null,
  ...of
}: Props) => (
  <div className={`screen road ${of.className ?? ''}`}>
    <TopBar prompt={text} {...bar} />
    <main className="road-main">
      <div ref={cars?.scene} className="road-scene">
        <div className={`road-world ${pan ? `looks-${pan}` : ''}`}>
          <i className="road-lawn" />
          <img src={emojiUrl('tree')} alt="" draggable={false} className="road-tree is-1" />
          <img src={emojiUrl('tree')} alt="" draggable={false} className="road-tree is-2" />
          <img src={emojiUrl('tree')} alt="" draggable={false} className="road-tree is-3" />
          <img src={emojiUrl('tree')} alt="" draggable={false} className="road-tree is-4" />
          <School inside={inside} ringing={of.ringing} />
          <i className="road-tar" />
          <i className="road-stripes" />
          <i className="road-measure-car" />
          {cars?.art}
          <Guard arms={arms} looks={looks} happy={happy} />
          {of.walkers}
          {of.front}
        </div>
      </div>
      {of.tray && <div className="road-tray">{of.tray}</div>}
    </main>
  </div>
)

export type Going = 'wait' | 'walk' | 'gone'
/** Who wants to get across: on this side, on the way, or at the gate. */
export const Walkers = ({
  who,
  going,
  row = false,
}: {
  who: readonly Child[]
  going: readonly Going[]
  row?: boolean
}) => (
  <>
    {who.map((child, i) => {
      const middle = i - (who.length - 1) / 2
      return (
        <div
          key={i}
          className={`road-child does-${going[i]} ${row ? 'in-row' : ''}`}
          style={{ '--i': i, '--x': row ? i / Math.max(1, who.length - 1) - 0.5 : middle } as CSSProperties}
        >
          <ChildArt who={child} pose={going[i] === 'walk' ? 'walk' : going[i] === 'gone' ? 'cheer' : 'stand'} />
        </div>
      )
    })}
  </>
)

/** A big round button. */
export const RoadButton = ({
  look,
  label,
  asleep = false,
  pointed = false,
  onTap,
  children,
}: {
  look: string
  label: string
  asleep?: boolean
  pointed?: boolean
  onTap: () => void
  children: ReactNode
}) => (
  <button
    className={`road-button is-${look} ${asleep ? 'is-asleep' : ''}`}
    aria-label={label}
    aria-disabled={asleep}
    onClick={() => {
      unlockAudio()
      if (!asleep) onTap()
    }}
  >
    {children}
    {pointed && <Hand className="road-points" />}
  </button>
)
