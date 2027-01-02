/** The school, cut open: three floors with three rooms each, a lift at the side, and everybody who is in it. */
import type { CSSProperties, ReactNode } from 'react'
import { Figure } from '../../books/Figure'
import type { Who } from '../../books/people'
import { emojiUrl } from '../../data/emoji'
import { ACROSS, ROOMS, type RoomId } from '../../games/tour'
import { unlockAudio } from '../../lib/sfx'
import { Hand } from '../Hand'
import { POSE_IN, WALLS } from './arrive'
import { RoomArt } from './RoomArt'
import { spotOf, type Spot, type Trip } from './useTrip'

/** Somebody who has found the way already. */
export type Settled = { who: Who; cell: number }

const place = ({ x, floor }: Spot): CSSProperties =>
  ({ '--x': `${x}cqw`, '--y': `${((floor + 1) * 100) / ACROSS}cqh` }) as CSSProperties

type Props = {
  rooms: readonly RoomId[]
  settled: readonly Settled[]
  /** Who is on the way. */
  who: Who
  trip: Trip
  happy: boolean
  closed: boolean
  /** Closed doors that are open by now. */
  open: readonly number[]
  lit: number | null
  wrong: number | null
  pointed: number | null
  onRoom: (cell: number) => void
  children?: ReactNode
}
export function School({
  rooms,
  settled,
  who,
  trip,
  happy,
  closed,
  open,
  lit,
  wrong,
  pointed,
  onRoom,
  children,
}: Props) {
  return (
    <div className="tour-school">
      <div className="tour-top">
        <svg viewBox="0 0 90 100" className="tour-tower" aria-hidden="true">
          <path d="M22 44H68V100H22Z" fill="#fff1d2" />
          <path d="M14 46L45 14L76 46Z" fill="#e4684f" />
          <path d="M45 15V2" stroke="#8a93ad" strokeWidth={2.4} strokeLinecap="round" />
          <path d="M46 2Q56 0 64 4V14Q56 10 46 12Z" fill="#ffc531" />
          <path d="M33 78V64Q33 52 45 52T57 64V78Z" fill="#8fd0f5" stroke="#fff" strokeWidth={3} />
          <path d="M38 71Q39 58 45 58T52 71L54 74H36Z" fill="#ffc531" />
          <circle cx={45} cy={76} r={2.6} fill="#b57d0a" />
        </svg>
        <svg viewBox="0 0 400 44" preserveAspectRatio="none" className="tour-roof" aria-hidden="true">
          <path d="M0 44L26 6Q29 2 34 2H366Q371 2 374 6L400 44Z" fill="#e4684f" />
          <path d="M18 18H382M10 31H390" stroke="#c94f38" strokeWidth={2.4} opacity={0.6} />
        </svg>
      </div>
      <div className="tour-house">
        <div className="tour-shaft">
          <i
            className="tour-lift"
            style={{ '--y': `${((trip.lift + 1) * 100) / ACROSS}cqh`, '--ms': `${trip.ms}ms` } as CSSProperties}
          />
        </div>
        {rooms.map((id, cell) => (
          <button
            key={id}
            className={`tour-room ${closed && !open.includes(cell) ? 'is-shut' : ''} ${lit === cell ? 'is-lit' : ''} ${wrong === cell ? 'is-wrong' : ''}`}
            style={
              {
                '--wall': WALLS[id][0],
                '--floor': WALLS[id][1],
                gridRow: Math.floor(cell / ACROSS) + 1,
                gridColumn: (cell % ACROSS) + 2,
              } as CSSProperties
            }
            aria-label={ROOMS[id].name}
            data-cell={cell}
            onClick={() => {
              unlockAudio()
              onRoom(cell)
            }}
          >
            <RoomArt id={id} />
            {closed && (
              <span className="tour-doors">
                <i />
                <i />
              </span>
            )}
            <span className="tour-plate">{ROOMS[id].sign}</span>
            {lit === cell && (
              <span className="tour-joy">
                {[0, 1, 2].map((i) => (
                  <img key={i} src={emojiUrl(ROOMS[id].icon)} alt="" draggable={false} />
                ))}
              </span>
            )}
            {pointed === cell && <Hand className="tour-points" />}
          </button>
        ))}
        {settled.map(({ who: one, cell }, i) => {
          // Behind a shut door nobody is to be seen.
          if (closed && !open.includes(cell)) return null
          const before = settled.slice(0, i).filter((other) => other.cell === cell).length
          return (
            <div key={i} className="tour-pupil is-settled" style={place(spotOf(cell, [0.24, 0.45, 0.84][before % 3]))}>
              <Figure who={one} pose={POSE_IN[rooms[cell]]} wears="shirt-white" />
            </div>
          )
        })}
        <div
          className={`tour-pupil ${trip.walks ? 'is-walking' : ''} ${trip.left ? 'is-left' : ''}`}
          style={{ ...place(trip), '--ms': `${trip.ms}ms` } as CSSProperties}
        >
          <Figure who={who} pose={trip.walks ? 'walk' : happy ? 'cheer' : 'stand'} wears="shirt-white" />
        </div>
        {children}
      </div>
      <i className="tour-ground" />
    </div>
  )
}
