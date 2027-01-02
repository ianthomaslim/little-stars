/** A picture, a word or some dots on a sheet. */
import type { CSSProperties } from 'react'
import { emojiUrl } from '../../data/emoji'
import type { Item } from '../../games/sheet'

/** As on a dice, and for the six two rows of three. */
const DOTS: Record<number, readonly (readonly [number, number])[]> = {
  2: [
    [30, 30],
    [70, 70],
  ],
  3: [
    [24, 24],
    [50, 50],
    [76, 76],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [26, 26],
    [74, 26],
    [50, 50],
    [26, 74],
    [74, 74],
  ],
  6: [
    [30, 22],
    [70, 22],
    [30, 50],
    [70, 50],
    [30, 78],
    [70, 78],
  ],
}

export const ItemArt = ({ item: { pic, text, dots, size = 1 }, at }: { item: Item; at: string }) =>
  pic ? (
    <img
      data-at={at}
      src={emojiUrl(pic)}
      alt=""
      draggable={false}
      className="sheet-pic"
      style={{ '--size': size } as CSSProperties}
    />
  ) : dots ? (
    <svg data-at={at} viewBox="0 0 100 100" className="sheet-pic sheet-dots">
      <rect x={3} y={3} width={94} height={94} rx={16} />
      {DOTS[dots].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={9} />
      ))}
    </svg>
  ) : (
    <span data-at={at} className="sheet-word">
      {text}
    </span>
  )
