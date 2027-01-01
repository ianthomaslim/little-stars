/** The top of the counter: a cloth to lay the money on, the bell, and below it her purse or the drawer of the shop. */
import { useRef, type CSSProperties } from 'react'
import { isCoin, type Money } from '../../data/warung'
import { Hand } from '../Hand'
import { Amount, Beads } from './Amount'
import { against } from './beads'
import { MoneyArt } from './MoneyArt'
import { Piece } from './Piece'
import type { Spot } from './spot'
import { Bell } from './Things'
import type { Pay } from './usePay'

/** A note is so much wider than it is high. */
const WIDE = 2.04
/** A coin is round, with a little room beside it. */
const COIN = 1.08
const wide = (money: Money) => (isCoin(money) ? COIN : WIDE)

/** Where each piece lies: one row for two of them, and two rows for more. The rest is done by the styles. */
function places(pieces: readonly Money[]): CSSProperties[] {
  const rows = pieces.length > 2 ? 2 : 1
  const perRow = Math.ceil(pieces.length / rows)
  return pieces.map((money, i) => {
    const row = Math.floor(i / perRow)
    const mates = pieces.slice(row * perRow, (row + 1) * perRow)
    const before = (n: number) => mates.slice(0, n).reduce((sum, one) => sum + wide(one) + 0.06, 0)
    return {
      '--row': row,
      '--rows': rows,
      // One or two may be large.
      '--cap': pieces.length === 1 ? 40 : 23.5,
      '--x': before(i % perRow),
      // Where the last one of the row begins, and how wide it is.
      '--end': Math.max(0.01, before(mates.length - 1)),
      '--last': wide(mates[mates.length - 1]),
      '--wide': wide(money),
      zIndex: i + 1,
    } as CSSProperties
  })
}

const inside = (box: DOMRect | undefined, { x, y }: Spot, room = 0): boolean =>
  !!box && x > box.left - room && x < box.right + room && y > box.top - room && y < box.bottom + room

type Props = {
  pay: Pay
  /** Whose money it is: her own purse, or the drawer of the shop. */
  drawer?: boolean
}

export function Till({ pay, drawer = false }: Props) {
  const { purse, placed, flight, move, counted, sum, due, from } = pay
  const tray = useRef<HTMLDivElement>(null)
  const pocket = useRef<HTMLDivElement>(null)
  const spots = places(placed.map((i) => purse[i]))
  // The pieces of one kind lie on top of each other.
  const kinds = [...new Set(purse)]
  const taking = move && move !== 'ring' && 'take' in move ? move.take : -1
  const putting = move && move !== 'ring' && 'put' in move ? purse[move.put] : null
  return (
    <section className={`warung-till ${drawer ? 'is-drawer' : ''} ${counted !== null ? 'counts' : ''}`}>
      <div className="warung-tray" ref={tray}>
        <div className="warung-cloth">
          {placed.length === 0 && <span className="warung-here" aria-hidden="true" />}
          {placed.map((piece, at) => (
            <Piece
              key={piece}
              money={purse[piece]}
              className={`laid ${counted === null ? '' : at < counted ? 'lit' : 'dim'}`}
              style={spots[at]}
              from={flight?.piece === piece ? flight.from : null}
              onTap={(spot) => pay.take(piece, spot)}
              onDrop={(spot) => {
                if (!inside(tray.current?.getBoundingClientRect(), spot, 10)) pay.take(piece, spot)
              }}
            >
              {taking === piece && <Hand className="warung-pointer" />}
            </Piece>
          ))}
        </div>
        {!pay.single && (
          <div className="warung-side">
            <output className={`warung-sum ${sum > 0 ? '' : 'none'}`}>
              <Amount of={sum} />
            </output>
            <button className={`warung-bell ${pay.nudge ? 'nudge' : ''}`} onClick={pay.ring} aria-label="Ring the bell">
              <Bell />
              {move === 'ring' && <Hand className="warung-pointer" />}
            </button>
          </div>
        )}
        {pay.beads && (
          <Beads
            runs={
              from > 0
                ? [{ as: 'price' as const, amount: from }, ...against(countedOr(pay), due)]
                : against(countedOr(pay), due)
            }
          />
        )}
      </div>
      <div className={`warung-purse of-${kinds.length}`} ref={pocket}>
        {kinds.map((kind) => {
          const left = purse.flatMap((money, i) => (money === kind && !placed.includes(i) ? [i] : []))
          return (
            <div key={kind} className={`warung-pocket ${isCoin(kind) ? 'is-coin' : 'is-note'}`}>
              {/* What lies under the top one. */}
              {left.slice(1).map((i, n) => (
                <span key={i} className="warung-under" style={{ '--n': left.length - 1 - n } as CSSProperties}>
                  <MoneyArt money={kind} />
                </span>
              ))}
              {left.length > 0 && (
                <Piece
                  key={left[0]}
                  money={kind}
                  from={flight?.piece === left[0] ? flight.from : null}
                  onTap={(spot) => pay.put(left[0], spot)}
                  onDrop={(spot) => {
                    if (!inside(pocket.current?.getBoundingClientRect(), spot, -6)) pay.put(left[0], spot)
                  }}
                >
                  {putting === kind && <Hand className="warung-pointer" />}
                </Piece>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

/** While it is being counted again, the beads grow with it. */
const countedOr = ({ counted, placed, purse, sum, value }: Pay): number =>
  counted === null || purse.length === 0 ? sum : placed.slice(0, counted).reduce((all, piece) => all + value(piece), 0)
