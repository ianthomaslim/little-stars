/** Something to drink from, or to pour from, with the juice in it. */
import { useId, type ReactNode } from 'react'
import type { Juice } from '../../games/juice'
import { inside, PAINT, SHAPES, surface, type Shape } from './shapes'

type Layer = { juice: Juice; fill: number }
type Props = {
  shape: Shape
  /** From the bottom up. One on its own, most of the time. */
  layers: readonly Layer[]
  /** A dotted line to stop at. */
  line?: number
  /** Marks on the side, as many as there are cups in it, with or without their numbers. */
  marks?: { count: number; numbers: boolean }
  straw?: boolean
  /** While she pours herself: no easing, or the juice would lag behind her finger. */
  live?: boolean
  className?: string
  children?: ReactNode
}

const BUBBLES = [
  [0.28, 0.3],
  [0.6, 0.55],
  [0.42, 0.78],
  [0.74, 0.24],
]

export function Vessel({ shape, layers, line, marks, straw, live, className = '', children }: Props) {
  const id = useId()
  const body = SHAPES[shape]
  const { w, h, x, y, wide, high } = body
  const bottom = y + high
  // The highest one is drawn first, and those below it cover the rest.
  const stacked = layers.map(({ juice }, i) => ({
    juice,
    top: surface(
      body,
      layers.slice(0, i + 1).reduce((sum, { fill }) => sum + fill, 0),
    ),
    is: i,
  }))
  const all = layers.reduce((sum, { fill }) => sum + fill, 0)
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={`juice-vessel is-${shape} ${live ? 'is-live' : ''} ${className}`}
      style={{ width: `calc(var(--u) * ${w})` }}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={id}>
          <path d={inside(body)} />
        </clipPath>
      </defs>
      {shape === 'jug' && (
        <>
          <path d="M98 44H112Q124 44 124 58V92Q124 108 108 108H98" className="vessel-handle" />
          <path d={`M${x} ${y}L3 ${y - 7}Q2 ${y - 10} 6 ${y - 10}H${x + 12}Z`} className="vessel-spout" />
        </>
      )}
      {shape === 'cup' && <path d="M47 18H54Q60 18 60 25V31Q60 39 52 39H47" className="vessel-handle" />}
      <path d={inside(body)} className="vessel-back" />
      {straw && <path d={`M${x + wide * 0.45} ${bottom - 8}L${x + wide * 0.8} ${y - 18}`} className="vessel-straw" />}
      <g clipPath={`url(#${id})`}>
        {[...stacked].reverse().map(({ juice, top, is }) => (
          <g key={is} className="vessel-juice" style={{ transform: `translateY(${top}px)` }}>
            <rect x={x - 2} y={0} width={wide + 4} height={h} fill={PAINT[juice][0]} />
            <ellipse cx={x + wide / 2} cy={0} rx={wide / 2} ry={Math.min(5, wide / 14)} fill={PAINT[juice][1]} />
          </g>
        ))}
        {all > 0.2 && (
          <g className="vessel-bubbles">
            {BUBBLES.map(([bx, by]) => (
              <circle
                key={bx}
                cx={x + wide * bx}
                cy={bottom - high * 0.95 * all * by}
                r={wide > 60 ? 2.4 : 1.9}
                fill="#fff"
                opacity={0.45}
              />
            ))}
          </g>
        )}
      </g>
      <path d={inside(body)} className="vessel-front" />
      <path d={`M${x + wide * 0.16} ${y + high * 0.12}V${bottom - high * 0.3}`} className="vessel-shine" />
      {line !== undefined && (
        <path d={`M${x - 6} ${surface(body, line)}H${x + wide + 6}`} className="vessel-line" strokeDasharray="5 4" />
      )}
      {marks &&
        Array.from({ length: marks.count }, (_, i) => {
          const at = surface(body, (i + 1) / marks.count)
          return (
            <g key={i}>
              <path d={`M${x + wide} ${at}H${x + wide - (marks.numbers ? 15 : 24)}`} className="vessel-mark" />
              {marks.numbers && (
                <text x={x + wide - 19} y={at + 4.6} className="vessel-number">
                  {i + 1}
                </text>
              )}
            </g>
          )
        })}
      {children}
    </svg>
  )
}
