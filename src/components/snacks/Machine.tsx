/** The machine: a face, a window with snacks in it, a display, a slot for the money, and a flap where things drop out. */
import type { ReactNode, Ref } from 'react'
import { emojiUrl, type EmojiId } from '../../data/emoji'
import { writeMoney } from '../../games/snacks'

type Props = {
  /** What is behind the glass. */
  children: ReactNode
  /** On the display: what it costs, and what is in there. */
  price?: number | null
  inside?: number | null
  /** What it shows when there is nothing to pay. */
  sign?: string
  glad?: boolean
  cross?: boolean
  /** It has dropped. */
  out?: ReactNode
  slot?: Ref<HTMLSpanElement>
  /** Gives the money back. */
  onBack?: () => void
}

export function Machine({ children, price = null, inside = null, sign = '?', glad, cross, out, slot, onBack }: Props) {
  return (
    <div className={`snack-machine ${glad ? 'is-glad' : ''} ${cross ? 'is-cross' : ''}`}>
      <div className="snack-top" aria-hidden="true">
        <svg viewBox="0 0 120 40">
          <g className="snack-eyes">
            <circle cx={38} cy={18} r={12} fill="#fff" />
            <circle cx={82} cy={18} r={12} fill="#fff" />
            <circle cx={41} cy={20} r={6} fill="#2b2a4c" />
            <circle cx={79} cy={20} r={6} fill="#2b2a4c" />
            <circle cx={43} cy={17.5} r={2} fill="#fff" />
            <circle cx={81} cy={17.5} r={2} fill="#fff" />
          </g>
          <path
            d={glad ? 'M48 26Q60 42 72 26Z' : cross ? 'M52 33Q60 27 68 33' : 'M51 29Q60 36 69 29'}
            fill={glad ? '#7c1f2c' : 'none'}
            stroke="#7c1f2c"
            strokeWidth={3.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="snack-glass">{children}</div>
      <div className="snack-panel">
        <div className="snack-display" aria-live="off">
          {price !== null && <b className="is-price">{writeMoney(price)}</b>}
          {inside !== null && <b key={inside}>{inside === 0 ? '0' : writeMoney(inside)}</b>}
          {price === null && inside === null && <b>{sign}</b>}
        </div>
        <span ref={slot} className="snack-slit" aria-hidden="true" />
        {onBack && (
          <button className="snack-back" onClick={onBack} aria-label="Give the money back">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M9 7 4.500 11.500 9 16M5 11.500h9a5 5 0 0 1 0 10h-2"
                transform="translate(0 -2)"
                fill="none"
                stroke="currentColor"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </div>
      <div className="snack-flap">{out}</div>
    </div>
  )
}

/** One of the places behind the glass, with a price on it. */
export function Shelf({
  snack,
  price,
  look = '',
  onTap,
  children,
}: {
  snack: EmojiId
  price?: number
  look?: string
  onTap?: () => void
  children?: ReactNode
}) {
  const art = (
    <>
      <img src={emojiUrl(snack)} alt="" draggable={false} />
      {price !== undefined && <b>{writeMoney(price)}</b>}
      {children}
    </>
  )
  return onTap ? (
    <button
      className={`snack-place ${look}`}
      onClick={onTap}
      aria-label={price === undefined ? snack : writeMoney(price)}
    >
      {art}
    </button>
  ) : (
    <span className={`snack-place ${look}`}>{art}</span>
  )
}

/** It falls down behind the glass and lies in the flap. */
export const Dropped = ({ snack }: { snack: EmojiId }) => (
  <img src={emojiUrl(snack)} alt="" className="snack-dropped" draggable={false} />
)
