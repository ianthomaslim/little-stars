/** Where she builds: a meadow, the castle on its hill, and the little dragon who waits for it. */
import type { ReactNode } from 'react'
import { emojiUrl, type EmojiId } from '../../data/emoji'
import { unlockAudio } from '../../lib/sfx'
import type { useJob } from '../../lib/task'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { CastleArt } from './CastleArt'
import { LittleDragon } from './LittleDragon'

type TopProps = ReturnType<typeof useJob>['bar']
type Props = {
  bar: Partial<TopProps> & Pick<TopProps, 'onHome'>
  text: string
  look?: string
  /** So many parts of the castle stand already. */
  parts: number
  happy?: boolean
  tray?: ReactNode
  children: ReactNode
}

export const Yard = ({ bar, text, look = '', parts, happy = false, tray, children }: Props) => (
  <div className={`screen castle ${look}`}>
    <TopBar prompt={text} {...bar} />
    <main className="castle-yard">
      <div className="castle-scene">
        <svg viewBox="0 0 400 200" preserveAspectRatio="none" className="castle-sky" aria-hidden="true">
          <rect width={400} height={200} fill="#cdeefc" />
          <path d="M0 104Q70 78 150 82Q235 86 290 46Q335 22 400 34V200H0Z" fill="#c3e8b2" />
          <path d="M0 126Q120 96 240 118T400 108V200H0Z" fill="#a8da90" />
        </svg>
        <CastleArt parts={parts} className="castle-far" />
        <LittleDragon className={happy ? 'is-happy' : ''} />
        {children}
      </div>
      {tray && <div className="castle-tray">{tray}</div>}
    </main>
  </div>
)

type CardsProps<T> = {
  cards: readonly T[]
  labelOf: (card: T, i: number) => string
  render: (card: T, i: number) => ReactNode
  look?: string
  asleep?: boolean
  right?: number | null
  wrong?: number | null
  pointed?: number | null
  onPick: (i: number) => void
}
/** What she answers with, or builds with. */
export const Cards = <T,>({
  cards,
  labelOf,
  render,
  look = '',
  asleep = false,
  right = null,
  ...of
}: CardsProps<T>) => (
  <div className={`castle-cards ${look} ${asleep ? 'is-asleep' : ''}`}>
    {cards.map((card, i) => (
      <button
        key={i}
        className={[
          'castle-card',
          right === i ? 'is-right' : right !== null ? 'is-left' : '',
          of.wrong === i ? 'is-no' : '',
        ].join(' ')}
        aria-label={labelOf(card, i)}
        aria-disabled={asleep}
        onClick={() => {
          unlockAudio()
          of.onPick(i)
        }}
      >
        {render(card, i)}
        {of.pointed === i && <Hand className="castle-hand" />}
      </button>
    ))}
  </div>
)

/** Who looks at the building, and from where. */
export const Watcher = ({ who, className }: { who: EmojiId; className: string }) => (
  <img src={emojiUrl(who)} alt="" draggable={false} className={`castle-watcher ${className}`} />
)
