/** The board of Snakes and Ladders with everybody on it. Ten units are one square. */
import type { CSSProperties } from 'react'
import { lastOf, placeOf, type Board, type Jump } from './snakes'
import { PieceArt } from './TogetherParts'
import type { Seat } from './together'

const TINTS = ['#ffe3e8', '#fff3cf', '#dff3d8', '#dcecfb', '#ece2fb']
const SKINS = [
  ['#5cb85c', '#3d8f43'],
  ['#ec6fa4', '#c24a7e'],
  ['#4fa3e3', '#2f7cb8'],
  ['#f2a33a', '#c97c17'],
] as const

const middle = (board: Board, square: number): [number, number] => {
  const { col, row } = placeOf(board, square)
  return [col * 10 + 5, row * 10 + 5]
}

function Ladder({ board, jump }: { board: Board; jump: Jump }) {
  const [x1, y1] = middle(board, jump[0])
  const [x2, y2] = middle(board, jump[1])
  const long = Math.hypot(x2 - x1, y2 - y1)
  const [ax, ay] = [(x2 - x1) / long, (y2 - y1) / long]
  const wide = 2
  const rungs = Math.max(3, Math.round(long / 4.2))
  const rail = (side: number) =>
    `M${x1 - ay * wide * side} ${y1 + ax * wide * side}L${x2 - ay * wide * side} ${y2 + ax * wide * side}`
  return (
    <g strokeLinecap="round" fill="none">
      <path
        d={Array.from({ length: rungs }, (_, i) => {
          const along = ((i + 0.5) / rungs) * long
          const [x, y] = [x1 + ax * along, y1 + ay * along]
          return `M${x - ay * wide} ${y + ax * wide}L${x + ay * wide} ${y - ax * wide}`
        }).join('')}
        stroke="#d79a4b"
        strokeWidth={1.1}
      />
      <path d={rail(1) + rail(-1)} stroke="#9c6226" strokeWidth={1.3} />
    </g>
  )
}

/** A friendly one: its head is on the square where the slide begins. */
function Snake({ board, jump, n }: { board: Board; jump: Jump; n: number }) {
  const [x1, y1] = middle(board, jump[0])
  const [x2, y2] = middle(board, jump[1])
  const long = Math.hypot(x2 - x1, y2 - y1)
  const [ax, ay] = [(x2 - x1) / long, (y2 - y1) / long]
  const bends = Math.max(2, Math.round(long / 13))
  // It winds as far as there is room for beside it, and never off the board.
  const room = (here: number, there: number, size: number, share: number) =>
    (Math.min(here, there, size - here, size - there) - 1.9) / (1.125 * Math.max(share, 0.01))
  const out =
    Math.min(4.4, long / 5, room(x1, x2, board.cols * 10, Math.abs(ay)), room(y1, y2, board.rows * 10, Math.abs(ax))) *
    (n % 2 ? -1 : 1)
  const point = (along: number, aside: number) =>
    `${(x1 + ax * along - ay * aside).toFixed(2)} ${(y1 + ay * along + ax * aside).toFixed(2)}`
  const body = Array.from({ length: bends }, (_, i) => {
    const step = long / bends
    const side = i % 2 ? -out : out
    return `C${point(step * (i + 0.35), side * 1.5)} ${point(step * (i + 0.65), side * 1.5)} ${point(step * (i + 1), 0)}`
  }).join('')
  const [plain, deep] = SKINS[n % SKINS.length]
  const turned = (Math.atan2(ay, ax) * 180) / Math.PI - 90
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${x1} ${y1}${body}`} stroke={deep} strokeWidth={3.3} />
      <path d={`M${x1} ${y1}${body}`} stroke={plain} strokeWidth={2.4} />
      <path d={`M${x1} ${y1}${body}`} stroke="#fff" strokeWidth={0.9} strokeDasharray="0.1 3.2" opacity={0.8} />
      <g transform={`translate(${x1} ${y1}) rotate(${turned})`}>
        <path d="M0 -3.4V-5.2M0 -5.2L-0.8 -6.1M0 -5.2L0.8 -6.1" stroke="#e5484d" strokeWidth={0.55} />
        <ellipse rx={2.8} ry={3.3} fill={plain} stroke={deep} strokeWidth={0.5} />
        <g fill="#fff">
          <circle cx={-1.25} cy={-0.9} r={1} />
          <circle cx={1.25} cy={-0.9} r={1} />
        </g>
        <g fill="#2b2a4c">
          <circle cx={-1.15} cy={-1.1} r={0.52} />
          <circle cx={1.15} cy={-1.1} r={0.52} />
        </g>
      </g>
    </g>
  )
}

type Props = {
  board: Board
  /** Only the picture of it, to choose from. */
  plain?: boolean
  seats?: readonly Seat[]
  at?: readonly number[]
  turn?: number | null
}

export function SnakeBoard({ board, plain, seats = [], at = [], turn = null }: Props) {
  const { cols, rows } = board
  const last = lastOf(board)
  return (
    <div
      className={`snakes-stage ${plain ? 'is-plain' : ''}`}
      style={{ '--cols': cols, '--rows': rows } as CSSProperties}
    >
      <div className="snakes-board">
        <svg viewBox={`0 0 ${cols * 10} ${rows * 10}`} aria-hidden="true">
          {Array.from({ length: last }, (_, i) => {
            const { col, row } = placeOf(board, i + 1)
            return (
              <rect
                key={i}
                x={col * 10 + 0.25}
                y={row * 10 + 0.25}
                width={9.5}
                height={9.5}
                rx={1.4}
                fill={i + 1 === last ? '#ffd449' : TINTS[i % TINTS.length]}
              />
            )
          })}
          {board.ladders.map((jump) => (
            <Ladder key={jump[0]} board={board} jump={jump} />
          ))}
          {board.snakes.map((jump, n) => (
            <Snake key={jump[0]} board={board} jump={jump} n={n} />
          ))}
          {/* On top, so that no snake lies on a number. */}
          {Array.from({ length: last }, (_, i) => {
            const { col, row } = placeOf(board, i + 1)
            return (
              <text key={i} x={col * 10 + 0.9} y={row * 10 + 3.7} className="snakes-number">
                {i + 1}
              </text>
            )
          })}
        </svg>
        {seats.map((seat, i) => {
          const square = at[i] ?? 0
          const { col, row } = placeOf(board, square)
          // Several on one square stand beside each other.
          const here = seats.filter((_, other) => (at[other] ?? 0) === square)
          const aside = here.length > 1 ? (here.indexOf(seat) - (here.length - 1) / 2) * 0.3 : 0
          return (
            <span
              key={seat}
              className={`snakes-piece ${square === 0 ? 'is-waiting' : ''} ${turn === i ? 'is-next' : ''}`}
              style={{ '--col': col + aside, '--row': row, '--nth': i } as CSSProperties}
            >
              {/* A new square, a new hop. */}
              <PieceArt key={square} seat={seat} className="is-hopping" />
            </span>
          )
        })}
      </div>
    </div>
  )
}
