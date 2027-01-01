/** What is round the Marble Run and does not fall: the cloud, the bath, the lamps and the way through the tunnels. */
import { memo } from 'react'
import { BasketFront, Glass, PartArt } from './MarbleArt'
import { HOLE, MOST_MARBLES, SHAPES, type Part } from './marbles'
import { RIMS, type Wall } from './marblewall'

type PartProps = {
  part: Part
  /** Is given what can be made to swing or jump. */
  hold?: (id: number, element: HTMLElement | null, front?: boolean) => void
  /** Only the front of a basket, over the marbles in it. */
  front?: boolean
  /** It falls off the wall. */
  falls?: boolean
}
/** One part in its place. The others are not drawn again when one of them changes. */
export const PartView = memo(function PartView({ part, hold, front, falls }: PartProps) {
  const { id, kind, x, y, turn, pair } = part
  const { w, h } = SHAPES[kind]
  return (
    <span
      className={`mar-part ${kind} ${falls ? 'falls' : ''}`}
      style={{
        left: `calc(var(--l) + var(--c) * ${x})`,
        top: `calc(var(--t) + var(--c) * ${y})`,
        width: `calc(var(--c) * ${w})`,
        height: `calc(var(--c) * ${h})`,
        ...(falls ? { ['--way' as string]: ((id * 7) % 5) - 2, animationDelay: `${(id % 6) * 45}ms` } : {}),
      }}
    >
      <span ref={(element) => hold?.(id, element, front)} className="mar-act">
        <span className={`mar-flip ${turn ? 'turned' : ''}`}>
          {front ? <BasketFront /> : <PartArt kind={kind} x={x} y={y} pair={pair} />}
        </span>
      </span>
    </span>
  )
})

/** The cloud lies over the whole width; the marbles hang from it like drops. Sizes are in cells. */
export const Cloud = memo(function Cloud({
  wide,
  high,
  onDrop,
}: {
  wide: number
  high: number
  /** For the keyboard. A finger is dealt with by the wall, which knows where it is. */
  onDrop: () => void
}) {
  const [w, h] = [wide * 100, high * 100]
  const many = Math.max(5, Math.round(wide / 1.3))
  const puff = w / many
  const edge = h - 40
  // Round and round from left to right, a big one after a small one.
  const puffs = (down: number) =>
    Array.from({ length: many }, (_, i) => {
      const deep = (i % 2 ? 15 : 25) + down
      return `q${puff / 2} ${deep * 2} ${puff} 0`
    }).join('')
  return (
    <button className="mar-cloud" aria-label="Let a marble fall" onClick={({ detail }) => detail === 0 && onDrop()}>
      <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false">
        <path d={`M0 -10V${edge + 4}${puffs(4)}V-10z`} fill="#b9d8ee" />
        <path d={`M0 -10V${edge - 2}${puffs(0)}V-10z`} fill="#fff" />
        <g transform={`translate(${w / 2} ${edge - 33})`}>
          <ellipse cx={-30} cy={8} rx={8} ry={5} fill="#ffc4d2" />
          <ellipse cx={30} cy={8} rx={8} ry={5} fill="#ffc4d2" />
          <circle cx={-16} cy={0} r={4.6} fill="#3d4a6b" />
          <circle cx={16} cy={0} r={4.6} fill="#3d4a6b" />
          <circle cx={-14.5} cy={-1.8} r={1.6} fill="#fff" />
          <circle cx={17.5} cy={-1.8} r={1.6} fill="#fff" />
          <path d="M-8 6q8 8 16 0" stroke="#3d4a6b" strokeWidth={3} strokeLinecap="round" fill="none" />
        </g>
      </svg>
    </button>
  )
})

/** Little coloured lamps on a string. They light up when many marbles are on their way. */
export const Lamps = memo(function Lamps({ cols }: { cols: number }) {
  return (
    <div className="mar-lamps" aria-hidden="true">
      <svg viewBox={`0 0 ${cols * 100} 30`} preserveAspectRatio="none" focusable="false">
        <path
          d={`M0 0${Array.from({ length: cols }, () => 'q50 26 100 0').join('')}`}
          fill="none"
          stroke="#5f8f86"
          strokeWidth={2.4}
        />
      </svg>
      {Array.from({ length: cols }, (_, i) => (
        <i key={i} style={{ left: `${((i + 0.5) / cols) * 100}%`, ['--n' as string]: i }} />
      ))}
    </div>
  )
})

/** A dotted line from one end of each tunnel to the other. */
export const Links = memo(function Links({ wall, hidden }: { wall: Wall; hidden: readonly (number | undefined)[] }) {
  const { cols, rows, parts } = wall
  return (
    <svg className="mar-links" viewBox={`0 0 ${cols} ${rows}`} aria-hidden="true" focusable="false">
      {RIMS.map((rim, pair) => {
        const [a, b] = parts.filter((part) => part.pair === pair)
        if (!a || !b || hidden.includes(pair)) return null
        const [x1, y1, x2, y2] = [a.x + HOLE.x, a.y + HOLE.y, b.x + HOLE.x, b.y + HOLE.y]
        const bend = Math.min(1.2, Math.hypot(x2 - x1, y2 - y1) * 0.22)
        return (
          <path
            key={rim}
            d={`M${x1} ${y1}Q${(x1 + x2) / 2 + bend} ${(y1 + y2) / 2 - bend} ${x2} ${y2}`}
            stroke={rim}
            strokeWidth={0.085}
            strokeDasharray="0.001 0.2"
            strokeLinecap="round"
            fill="none"
          />
        )
      })}
    </svg>
  )
})

/** All of them, always: where each one is, the show says (see marbleshow.ts). */
export const Marbles = memo(function Marbles() {
  return (
    <div className="mar-marbles">
      {Array.from({ length: MOST_MARBLES }, (_, id) => (
        <span key={id} className="mar-ball">
          <span>
            <Glass id={id} />
          </span>
        </span>
      ))}
    </div>
  )
})

/** Warm water with foam on it, for a soft landing. */
export const Bath = memo(function Bath({ wide }: { wide: number }) {
  const many = Math.round(wide * 2.4)
  return (
    <div className="mar-bath" aria-hidden="true">
      <svg viewBox={`0 0 ${many * 40} 40`} preserveAspectRatio="none" focusable="false">
        {Array.from({ length: many }, (_, i) => (
          <circle key={i} cx={i * 40 + 20} cy={28 + (i % 3) * 3} r={24 - (i % 3) * 3} fill="#fff" />
        ))}
        {Array.from({ length: many }, (_, i) => (
          <circle key={i} cx={i * 40 + 12} cy={22 + (i % 3) * 3} r={6 - (i % 2) * 2} fill="#d5effb" />
        ))}
      </svg>
    </div>
  )
})

/** A rubber duck. */
export const Duck = () => (
  <span className="mar-duck">
    <svg viewBox="0 0 100 90" aria-hidden="true" focusable="false">
      <path
        d="M10 50q-8 -12 4 -14 10 10 26 8 14 -2 18 -6c-16 -10 -12 -34 8 -35 22 0 28 22 16 34 12 8 12 24 4 33 -8 9 -50 11 -62 2 -8 -6 -12 -14 -14 -22z"
        fill="#ffd233"
      />
      <path d="M14 58q10 20 34 21t38 -10q-6 11 -14 12 -32 5 -46 -4 -8 -6 -12 -19z" fill="#eeb100" opacity={0.7} />
      <path d="M26 54q14 12 30 0 -2 16 -14 16t-16 -16z" fill="#f3bd12" />
      <path d="M82 20q16 -2 17 4t-15 8q-6 -6 -2 -12z" fill="#ff8a2b" />
      <circle cx={70} cy={18} r={5} fill="#35281f" />
      <circle cx={71.5} cy={16.3} r={1.8} fill="#fff" />
    </svg>
  </span>
)
