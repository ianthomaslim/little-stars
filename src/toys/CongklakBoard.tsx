/**
 * The congklak board: two rows of holes, and a big one at each end. Lying down it is seen as on the floor, standing up
 * it is turned by a quarter; the shells go round like the hand of a clock either way.
 */
import type { CSSProperties } from 'react'
import { Hand } from '../components/Hand'
import { homeOf, isHome, sideOf, type Holes, type Side } from './congklak'
import { PieceArt } from './TogetherParts'
import { SEAT_COLOURS, type Seat } from './together'

/** As many as can be told apart in a hole. */
const DRAWN = 18
const GOLDEN = 2.39996

/** Shells lying in a hole, the first in the middle and the others round it. */
export function Shells({ n }: { n: number }) {
  const many = Math.min(n, DRAWN)
  return (
    <svg className="cong-shells" viewBox="-50 -50 100 100" aria-hidden="true">
      {Array.from({ length: many }, (_, i) => {
        const far = many === 1 ? 0 : 33 * Math.sqrt((i + 0.35) / many)
        const [x, y] = [Math.cos(i * GOLDEN) * far, Math.sin(i * GOLDEN) * far]
        return (
          <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(i * 67) % 180})`}>
            <ellipse rx={13} ry={9.5} cy={1.6} fill="rgba(60, 30, 10, 0.35)" />
            <ellipse rx={13} ry={9.5} fill={i % 3 === 1 ? '#ffe7c2' : '#fff6e6'} stroke="#d2a86a" strokeWidth={1.4} />
            <path d="M-8.5 0H8.5M-5 -2v4M0 -2.4v4.8M5 -2v4" stroke="#b9844a" strokeWidth={1.5} strokeLinecap="round" />
          </g>
        )
      })}
    </svg>
  )
}

/** Where a hole is: how far along the board, and on which side. A big one is in the middle of its end. */
const spot = (holes: number, board: Holes, at: number) => {
  if (isHome(board, at)) return { '--p': at === homeOf(board, 0) ? 0 : holes + 1, '--s': 0.5 }
  const side = sideOf(board, at)
  return { '--p': side === 0 ? holes - at : at - holes, '--s': side }
}

type Props = {
  board: Holes
  seats: readonly Seat[]
  /** Whose turn it is, and whether a hole can be taken now. */
  turn?: Side | null
  free?: boolean
  /** The hand over a hole, with what is in it. */
  hand?: { at: number; n: number } | null
  /** A hole that something has just happened to. */
  lit?: number | null
  guide?: number | null
  plain?: boolean
  onTake?: (at: number) => void
}

export function CongklakBoard({ board, seats, turn = null, free, hand, lit, guide, plain, onTake }: Props) {
  const holes = board.length / 2 - 1
  const inHole = (at: number) => (
    <>
      <Shells n={board[at]} />
      {!plain && <b className="cong-count">{board[at]}</b>}
    </>
  )
  return (
    <div className={`cong-stage ${plain ? 'is-plain' : ''}`} style={{ '--holes': holes } as CSSProperties}>
      <div className="cong-board">
        {board.map((n, at) => {
          const home = isHome(board, at)
          const side: Side = home ? (at === homeOf(board, 0) ? 0 : 1) : sideOf(board, at)
          const style = { ...spot(holes, board, at), '--plain': SEAT_COLOURS[seats[side]][0] } as CSSProperties
          const look = `cong-hole side-${side} ${home ? 'is-home' : ''} ${lit === at ? 'is-lit' : ''}`
          const can = Boolean(free && !home && turn === side && n > 0)
          return home || !onTake ? (
            <span key={at} className={`${look} ${turn === side && home ? 'is-next' : ''}`} style={style}>
              {inHole(at)}
              {home && <PieceArt seat={seats[side]} className="cong-owner" />}
            </span>
          ) : (
            <button
              key={at}
              className={`${look} ${can ? 'can' : ''}`}
              style={style}
              disabled={!can}
              aria-label={`A hole with ${n}`}
              onClick={() => onTake(at)}
            >
              {inHole(at)}
              {guide === at && can && <Hand className="cong-point" />}
            </button>
          )
        })}
        {hand && (
          <span className="cong-hand" style={spot(holes, board, hand.at) as CSSProperties}>
            <Shells n={hand.n} />
            <b>{hand.n}</b>
          </span>
        )}
      </div>
    </div>
  )
}
