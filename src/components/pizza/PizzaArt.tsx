/** A pizza, cut by straight lines. Its pieces can be pulled apart, eaten, and have something put on them. */
import { useId } from 'react'
import { emojiUrl } from '../../data/emoji'
import type { Topping } from '../../games/pizza'
import { piecesOf, type Cuts, type Piece } from '../../games/pizzacuts'

/** Where things lie on a piece: how far from the middle of the pizza, and how many degrees beside the middle of the piece. */
const SPOTS: Record<2 | 4, readonly [far: number, beside: number][]> = {
  2: [
    [64, -22],
    [64, 22],
    [60, -64],
    [60, 64],
    [27, -32],
    [27, 32],
  ],
  4: [
    [66, -23],
    [66, 23],
    [33, 0],
  ],
}

type Props = {
  cuts: Cuts
  /** What lies on each piece, as many of them as there is room for, or so many of it. */
  tops?: readonly (Topping | null)[]
  counts?: readonly number[]
  gone?: readonly boolean[]
  /** How far the pieces are pulled apart. */
  apart?: number
  baked?: boolean
  onSlice?: (at: number) => void
  /** The hand points at this piece. */
  pointed?: number
}

const pathOf = ({ outline }: Piece) => `M${outline.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`

/** Wavy, and the same all around: nothing but the cuts may make a piece look larger than another. */
const CHEESE = `M${Array.from({ length: 120 }, (_, i) => {
  const turn = (i * 3 * Math.PI) / 180
  const r = 78.5 + 0.9 * Math.cos(16 * turn)
  return `${(r * Math.cos(turn)).toFixed(1)} ${(r * Math.sin(turn)).toFixed(1)}`
}).join('L')}Z`

/** The whole pizza, of which each piece shows its own part. */
const Whole = () => (
  <>
    <circle r={97} fill="#d68a3c" />
    <circle r={97} fill="none" stroke="#b96f27" strokeWidth={3} />
    <circle r={85} fill="#d9432f" />
    <path d={CHEESE} fill="#ffd166" />
    <g fill="#ffe29a">
      <ellipse cx={-32} cy={-34} rx={17} ry={10} transform="rotate(-20)" />
      <ellipse cx={30} cy={18} rx={19} ry={9} transform="rotate(25)" />
      <ellipse cx={-22} cy={42} rx={13} ry={8} />
      <ellipse cx={34} cy={-38} rx={10} ry={7} />
    </g>
  </>
)

export function PizzaArt({ cuts, tops, counts, gone, apart = 0, baked, onSlice, pointed }: Props) {
  const id = useId()
  const pieces = piecesOf(cuts)
  const spots = SPOTS[pieces.length === 2 ? 2 : 4]
  return (
    <svg
      className={`pizza-art ${baked ? 'baked' : ''}`}
      viewBox="-122 -122 244 244"
      aria-hidden={onSlice ? undefined : true}
    >
      <circle r={112} fill="#c9ced8" />
      <circle r={112} fill="none" stroke="#aab1bf" strokeWidth={3} />
      <circle r={101} fill="#e4e8ef" />
      <clipPath id={`${id}round`}>
        <circle r={98} />
      </clipPath>
      {pieces.map((piece, i) => {
        const { middle } = piece
        const far = Math.hypot(middle.x, middle.y) || 1
        const way = Math.atan2(middle.y, middle.x)
        const top = tops?.[i] ?? null
        const many = counts ? counts[i] : spots.length
        const path = pathOf(piece)
        return (
          <g
            key={i}
            className={`pizza-piece ${gone?.[i] ? 'gone' : ''} ${pointed === i ? 'pointed' : ''}`}
            style={{ transform: `translate(${(middle.x / far) * apart}px, ${(middle.y / far) * apart}px)` }}
          >
            <clipPath id={`${id}${i}`}>
              <path d={path} />
            </clipPath>
            <g clipPath={`url(#${id}${i})`}>
              <Whole />
              <g clipPath={`url(#${id}round)`}>
                <path d={path} className="pizza-cut" />
              </g>
            </g>
            {top &&
              spots.slice(0, many).map(([r, beside], k) => {
                const turn = way + (beside * Math.PI) / 180
                const size = pieces.length === 2 ? 37 : 40
                return (
                  <image
                    key={`${top}-${k}`}
                    className="pizza-top"
                    href={emojiUrl(top)}
                    x={Math.cos(turn) * r - size / 2}
                    y={Math.sin(turn) * r - size / 2}
                    width={size}
                    height={size}
                  />
                )
              })}
            {onSlice && (
              <g clipPath={`url(#${id}${i})`}>
                <circle
                  r={100}
                  className="pizza-touch"
                  role="button"
                  tabIndex={0}
                  aria-label={`Piece ${i + 1}${top ? `, ${top}` : ''}`}
                  data-slice={i}
                  onClick={() => onSlice(i)}
                  onKeyDown={(event) => {
                    if (event.key !== 'Enter' && event.key !== ' ') return
                    event.preventDefault()
                    onSlice(i)
                  }}
                />
              </g>
            )}
          </g>
        )
      })}
    </svg>
  )
}
