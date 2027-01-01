/**
 * The race track: hills and a stand full of people behind it, and on the road the karts, each in its place. It is the
 * land that moves, and not the karts: they only change places.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { emojiName, emojiUrl, type EmojiId } from '../../data/emoji'
import { sfx, unlockAudio } from '../../lib/sfx'
import { Hand } from '../Hand'
import { replay } from '../seesaw/sway'
import { KartArt } from './Kart'
import { bendSpot, ROWS, type Spot } from './spots'

export type Seat = {
  who: EmojiId
  spot: Spot
  /** Over its head. */
  sign?: ReactNode
  className?: string
  pointed?: boolean
  /** It can be tapped for an answer, and not only to hear its horn. */
  onTap?: (toot: () => void) => void
}

/** What grows between the bends. */
const WOODS: Record<'wide' | 'high', [x: number, y: number, what: EmojiId][]> = {
  high: [
    [10, 90, 'tree'],
    [24, 92, 'tulip'],
    [40, 90.5, 'tree'],
    [58, 92, 'sunflower'],
    [72, 59, 'tree'],
    [45, 59, 'tulip'],
    [22, 28.5, 'tree'],
    [50, 28.5, 'sunflower'],
  ],
  wide: [
    [20, 90, 'tulip'],
    [45, 90, 'sunflower'],
    [70, 90, 'tulip'],
  ],
}

type Props = {
  seats: Seat[]
  /** How it looks: `is-racing`, `is-driving`, `is-over` … */
  look?: string
  road?: 'straight' | 'bends'
  /** The chequered flag is there. */
  flag?: boolean
  /** How big a kart is, in hundredths of the width and of the height. */
  size?: [number, number]
  children?: ReactNode
}

const Crowd = () => (
  <svg viewBox="0 0 400 130" preserveAspectRatio="xMidYMax slice" className="race-hills" aria-hidden="true">
    <path d="M0 130V74Q50 34 104 66T214 58T318 62T400 74V130Z" fill="#A9DE8C" />
    <path d="M0 130V98Q70 70 140 94T276 90T400 98V130Z" fill="#8ED06F" />
    <g transform="translate(232 44)">
      <path d="M0 52V16L100 2V52Z" fill="#E7ECF6" />
      <path d="M-4 17L104 1V9L-4 25Z" fill="#F2545B" />
      {[0, 1, 2].map((row) =>
        Array.from({ length: 9 }, (_, i) => (
          <circle
            key={`${row}-${i}`}
            className={`race-fan fan-${(row + i) % 3}`}
            cx={7 + i * 10.8}
            cy={47 - row * 10 - i * 0.9}
            r={3.7}
            fill={['#FFC531', '#F26BB0', '#4D96FF', '#3FB56B', '#FF8E3C'][(row * 2 + i) % 5]}
          />
        )),
      )}
    </g>
    {[26, 62, 168, 204, 362].map((x, i) => (
      <g key={x} transform={`translate(${x} ${84 + (i % 2) * 8})`}>
        <rect x={-2} y={0} width={4} height={13} fill="#9B6B43" />
        <circle cy={-6} r={11} fill={i % 2 ? '#4FAE58' : '#5FBD64'} />
      </g>
    ))}
  </svg>
)

const Bends = ({ wide }: { wide: boolean }) => {
  const rows = ROWS[wide ? 1 : 0].map((y) => 100 - y - (wide ? 6 : 3.5))
  const d = wide
    ? `M110 ${rows[1]}H10Q-3 ${rows[1]} -3 ${(rows[0] + rows[1]) / 2}T10 ${rows[0]}H110`
    : `M-10 ${rows[2]}H90Q103 ${rows[2]} 103 ${(rows[1] + rows[2]) / 2}T90 ${rows[1]}H10Q-3 ${rows[1]} -3 ${(rows[0] + rows[1]) / 2}T10 ${rows[0]}H110`
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="race-bends" aria-hidden="true">
      <path d={d} className="bend-kerb" />
      <path d={d} className="bend-road" />
      <path d={d} className="bend-line" />
    </svg>
  )
}

/** In the sky, where there is room for it. */
const Balloon = () => (
  <svg viewBox="0 0 80 120" className="race-balloon">
    <path d="M28 82L34 102H46L52 82" fill="none" stroke="#8A5A34" strokeWidth={2} />
    <path d="M40 2C14 2 4 22 6 42C8 60 24 74 30 84H50C56 74 72 60 74 42C76 22 66 2 40 2Z" fill="#F2545B" />
    <path d="M40 2C28 2 22 22 23 42C24 60 32 74 35 84H45C48 74 56 60 57 42C58 22 52 2 40 2Z" fill="#FFD94A" />
    <path d="M6 46Q40 60 74 46L72 55Q40 68 8 55Z" fill="#fff" opacity={0.75} />
    <rect x={31} y={100} width={18} height={14} rx={3} fill="#B97442" />
    <path d="M31 105H49" stroke="#8A5A34" strokeWidth={2} />
  </svg>
)

/** A chequered flag on its pole, and the line across the road. */
const Finish = () => (
  <div className="race-finish" aria-hidden="true">
    <span className="race-line" />
    <svg viewBox="0 0 60 100" className="race-flag">
      <rect x={4} y={4} width={5} height={96} rx={2.5} fill="#8A5A34" />
      <g className="race-cloth">
        <rect x={9} y={8} width={48} height={34} fill="#fff" stroke="#2B2A4C" strokeWidth={2} />
        {Array.from({ length: 12 }, (_, i) => (
          <rect
            key={i}
            x={9 + (i % 4) * 12}
            y={8 + Math.floor(i / 4) * 11.3}
            width={12}
            height={11.3}
            fill={(i + Math.floor(i / 4)) % 2 ? 'none' : '#2B2A4C'}
          />
        ))}
      </g>
    </svg>
  </div>
)

export function Track({ seats, look = '', road = 'straight', flag, size = [25, 36], children }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const [wide, setWide] = useState(false)
  useEffect(() => {
    const el = box.current!
    const measure = () => setWide(el.clientWidth > el.clientHeight * 1.5)
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  const at = (seat: Seat, place: number) => (road === 'bends' ? bendSpot(place, wide) : seat.spot)
  return (
    <div
      ref={box}
      className={`race-stage on-${road} ${look}`}
      style={{ '--kart-w': size[0], '--kart-h': size[1] } as CSSProperties}
    >
      <div className="race-sky" aria-hidden="true">
        <span className="race-sun" />
        <span className="race-cloud" />
        <span className="race-cloud small" />
        <Balloon />
      </div>
      {road === 'straight' && (
        <>
          <div className="race-land" aria-hidden="true">
            {/* One after the other, as many as the widest screen needs, and one more: they slide along by one. */}
            {[0, 1, 2, 3, 4].map((i) => (
              <Crowd key={i} />
            ))}
          </div>
          <div className="race-road" aria-hidden="true">
            <i />
          </div>
        </>
      )}
      {road === 'bends' && (
        <>
          <Bends wide={wide} />
          {(wide ? WOODS.wide : WOODS.high).map(([x, y, what]) => (
            <img
              key={`${x}-${y}`}
              className="race-wood"
              style={{ left: `${x}%`, bottom: `${y}%` }}
              src={emojiUrl(what)}
              alt=""
              draggable={false}
            />
          ))}
        </>
      )}
      {flag && <Finish />}
      {seats.map((seat, place) => {
        const { x, y, flip } = at(seat, place)
        return (
          <button
            key={seat.who}
            className={`race-kart ${flip ? 'is-back' : ''} ${seat.className ?? ''}`}
            style={{ left: `${x}%`, bottom: `${y}%`, zIndex: 40 - Math.round(y / 3) }}
            aria-label={emojiName(seat.who)}
            onClick={(event) => {
              const el = event.currentTarget
              unlockAudio()
              const toot = () => {
                sfx.beep()
                replay(el, 'toots')
              }
              if (seat.onTap) seat.onTap(toot)
              else toot()
            }}
          >
            <span className="kart-box">
              <KartArt who={seat.who} />
            </span>
            {seat.sign !== undefined && seat.sign !== null && <span className="race-over">{seat.sign}</span>}
            {seat.pointed && <Hand className="race-hand" />}
          </button>
        )
      })}
      {children}
    </div>
  )
}

/** A place on a small sign. */
export const Plate = ({ children, look = '' }: { children: ReactNode; look?: string }) => (
  <span className={`race-plate ${look}`}>{children}</span>
)
