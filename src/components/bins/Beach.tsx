/** The beach, with the sea behind it. With everything that she picks up, somebody comes back to the water. */
import type { ReactNode, Ref } from 'react'
import { emojiUrl, type EmojiId } from '../../data/emoji'

/** Who comes back, and where they swim: in parts of the width, and how high. */
const BACK: readonly { id: EmojiId; x: number; y: number }[] = [
  { id: 'fish', x: 0.16, y: 0.62 },
  { id: 'dolphin', x: 0.76, y: 0.4 },
  { id: 'octopus', x: 0.4, y: 0.52 },
  { id: 'sailboat', x: 0.58, y: 0.12 },
  { id: 'whale', x: 0.9, y: 0.56 },
]

type Props = {
  /** So many have come back. */
  back: number
  /** A wave rolls in with the next thing. */
  wave?: number
  className?: string
  children: ReactNode
  ref?: Ref<HTMLDivElement>
}

export const Beach = ({ back, wave, className = '', children, ref }: Props) => (
  <div className={`bins-beach ${className}`} ref={ref}>
    <div className="bins-sea" />
    <svg viewBox="0 0 400 40" preserveAspectRatio="none" className="bins-surf" aria-hidden="true" key={wave}>
      <path d="M0 21H400V29Q375 37 350 30T300 30T250 30T200 30T150 30T100 30T50 30T0 30Z" fill="#fff" />
      <path d="M0 0H400V25Q375 33 350 26T300 26T250 26T200 26T150 26T100 26T50 26T0 26Z" fill="url(#bins-deep)" />
      <defs>
        <linearGradient id="bins-deep" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fd0ee" stopOpacity="0" />
          <stop offset="0.3" stopColor="#7fd0ee" />
        </linearGradient>
      </defs>
    </svg>
    <div className="bins-water">
      {BACK.slice(0, back).map(({ id, x, y }) => (
        <img
          key={id}
          src={emojiUrl(id)}
          alt=""
          draggable={false}
          className="bins-swims"
          style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
        />
      ))}
    </div>
    {children}
  </div>
)
