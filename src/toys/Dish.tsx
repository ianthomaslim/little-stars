/** The dish on the table, drawn: a cake, a pizza or an ice cream, with everything she put on it. */
import { memo } from 'react'
import { emojiUrl } from '../data/emoji'
import { baseOf, DEPTH, isDrawn, PIZZA, SCOOP, scoopAt, tierBox, type Drawn, type Made, type Top } from './kitchen'

const SPRINKLES: [x: number, y: number, turn: number, colour: string][] = [
  [-3, -2, 20, '#e8394a'],
  [1, -3.4, 100, '#3b7de0'],
  [3.4, -0.6, 60, '#f2c500'],
  [-1, 0.6, 150, '#12a37f'],
  [2, 2.6, 10, '#c0408f'],
  [-3.4, 2.4, 80, '#f58220'],
]

/** One of the things without a picture of its own, around 0, 0. */
export function DrawnTop({ id, lit = true }: { id: Drawn; lit?: boolean }) {
  switch (id) {
    case 'sprinkles':
      return (
        <g strokeWidth={1.1} strokeLinecap="round">
          {SPRINKLES.map(([x, y, turn, colour]) => (
            <path key={colour} d="M-0.9 0h1.8" stroke={colour} transform={`translate(${x} ${y}) rotate(${turn})`} />
          ))}
        </g>
      )
    case 'candle':
      return (
        <g>
          <rect x={-1.1} y={-7} width={2.2} height={8.5} rx={0.7} fill="#fff" stroke="#d9d3ea" strokeWidth={0.2} />
          <path d="M-1.1 -4.4 1.1 -5.6v1.5L-1.1 -2.9zM-1.1 -1.4 1.1 -2.6v1.5L-1.1 0.1z" fill="#ff7fa5" />
          <path d="M0 -7v-1.2" stroke="#5b4a3a" strokeWidth={0.4} />
          {lit ? (
            <g className="kitchen-flame">
              <circle cy={-9.6} r={3.6} fill="#ffd95a" opacity={0.28} />
              <path d="M0 -12.2q2.1 2.3 1.3 3.8a1.5 1.5 0 0 1-2.6 0q-.8-1.5 1.3-3.8z" fill="#ff9a2e" />
              <path d="M0 -10.2q.9 1.1.5 1.8a.6.6 0 0 1-1 0q-.4-.7.5-1.8z" fill="#fff3b0" />
            </g>
          ) : (
            <path d="M0 -8.4q-1-1 0-2t0-2" fill="none" stroke="#b9b6c9" strokeWidth={0.5} strokeLinecap="round" />
          )}
        </g>
      )
    case 'sausage':
      return (
        <g>
          <circle r={4.2} fill="#c2452d" stroke="#9c301c" strokeWidth={0.5} />
          <g fill="#e07f63">
            <circle cx={-1.5} cy={-1.3} r={0.6} />
            <circle cx={1.4} cy={0.6} r={0.7} />
            <circle cx={-0.7} cy={1.9} r={0.5} />
            <circle cx={1.3} cy={-2} r={0.4} />
          </g>
        </g>
      )
    case 'tomatoslice':
      return (
        <g>
          <circle r={4.6} fill="#d6301f" />
          <circle r={3.9} fill="#f0604a" />
          {[0, 72, 144, 216, 288].map((turn) => (
            <g key={turn} transform={`rotate(${turn})`}>
              <ellipse cy={-2.3} rx={1} ry={1.3} fill="#d6301f" />
              <circle cx={-0.3} cy={-2.4} r={0.25} fill="#ffe3a0" />
              <circle cx={0.35} cy={-2} r={0.25} fill="#ffe3a0" />
            </g>
          ))}
        </g>
      )
    case 'champignon':
      return (
        <g stroke="#b9a07c" strokeWidth={0.45} strokeLinejoin="round">
          <path d="M-1.3 0.2h2.6l.5 4q-1.8 1-3.6 0z" fill="#fdf6e6" />
          <path d="M-4.6 0.6C-4.6 -5.8 4.6 -5.8 4.6 0.6 3.6 1.6 1.8 0.6 0 0.6S-3.6 1.6 -4.6 0.6z" fill="#efe0c4" />
          <path d="M-3.2 0q3.2-1.5 6.4 0" fill="none" stroke="#a98d66" />
        </g>
      )
    case 'kernels':
      return (
        <g fill="#ffd22e" stroke="#e0a100" strokeWidth={0.35}>
          {[
            [-2.2, -1.2, 20],
            [1.5, -2, -30],
            [2.4, 1.4, 60],
            [-1, 2, -15],
          ].map(([x, y, turn]) => (
            <path
              key={x}
              d="M-1.1 1Q-1.4-1.2 0-1.3 1.4-1.2 1.1 1 0 1.7-1.1 1z"
              transform={`translate(${x} ${y}) rotate(${turn})`}
            />
          ))}
        </g>
      )
    case 'pepperring':
      return (
        <path
          d="M0-4.2C1.5-5 3.6-4 3.7-2.2 5 -1.5 4.8 1.2 3.3 1.9 3.2 3.8 1 4.5 0 3.5-1 4.5-3.2 3.8-3.3 1.9-4.8 1.2-5-1.5-3.7-2.2-3.6-4-1.5-5 0-4.2z"
          fill="none"
          stroke="#3f9d3a"
          strokeWidth={1.3}
          strokeLinejoin="round"
        />
      )
    case 'pineapplebit':
      return (
        <g>
          <path
            d="M-3.8 2.4 -1.5-3.4q1.5-.8 3 0L3.8 2.4Q0 4.4-3.8 2.4z"
            fill="#ffdc4a"
            stroke="#e0a81c"
            strokeWidth={0.5}
            strokeLinejoin="round"
          />
          <path
            d="M-1.8 1.8-.6-2.2M0 2.3V-2.5M1.8 1.8.6-2.2"
            stroke="#eebd2c"
            strokeWidth={0.5}
            strokeLinecap="round"
          />
        </g>
      )
    case 'friedegg':
      return (
        <g>
          <path
            d="M-5 .5C-5.6-2.5-3-5 0-4.3 2.5-5.6 5.6-3 4.9-.3 6 2.2 3.4 4.7 1 3.9-1.4 5.6-4.8 3.7-5 .5z"
            fill="#fff"
            stroke="#e8e2d2"
            strokeWidth={0.35}
          />
          <circle cx={-0.2} cy={-0.2} r={2.1} fill="#ffc42e" />
          <ellipse cx={-0.9} cy={-1} rx={0.6} ry={0.4} fill="#fff" opacity={0.7} />
        </g>
      )
    case 'onionring':
      return (
        <g fill="none">
          <circle r={3.9} stroke="#a7528f" strokeWidth={0.9} />
          <circle r={3.1} stroke="#f3dcec" strokeWidth={0.9} />
          <circle r={1.8} stroke="#c98bb8" strokeWidth={0.5} />
        </g>
      )
    case 'basil':
      return (
        <g>
          <path d="M0 4.6C-4.4 2-4-3 0-5 4-3 4.4 2 0 4.6z" fill="#3f9a3c" />
          <path
            d="M0 4.6V-3M0 2.2-1.9.6M0 2.2 1.9.6M0-.2-1.6-1.6M0-.2 1.6-1.6"
            stroke="#7cc46a"
            strokeWidth={0.45}
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )
    case 'olive':
      return (
        <g>
          <circle r={2.7} fill="#3c4a2c" />
          <circle r={1.1} fill="#d8402b" />
        </g>
      )
  }
}

const SIZE = 9.5

export const TopOn = memo(function TopOn({ top }: { top: Top }) {
  return (
    <g transform={`translate(${top.x} ${top.y}) rotate(${top.turn})`}>
      {isDrawn(top.id) ? (
        <DrawnTop id={top.id} lit={top.lit} />
      ) : (
        <image href={emojiUrl(top.id)} x={-SIZE / 2} y={-SIZE / 2} width={SIZE} height={SIZE} />
      )}
    </g>
  )
})

function Cake({ parts }: { parts: string[] }) {
  return (
    <>
      {parts.map((part, i) => {
        const { x0, x1, top, bottom } = tierBox(i)
        const { colour, deep } = baseOf(part)
        const half = (x1 - x0) / 2
        const beads = Math.round(half / 2.2)
        return (
          <g key={i}>
            <path d={`M${x0} ${top}V${bottom}a${half} ${DEPTH} 0 0 0 ${half * 2} 0V${top}z`} fill={deep} />
            {/* The icing runs down the side. */}
            <path
              d={`M${x0} ${top}v${(bottom - top) * 0.42}${Array.from({ length: 6 }, (_, k) => {
                const w = (half * 2) / 6
                const down = k % 2 === 0 ? 5.2 : 2.6
                return `q${w * 0.08} ${down} ${w / 2} ${down}t${w / 2} -${down}`
              }).join('')}V${top}z`}
              fill={colour}
            />
            <ellipse cx={50} cy={top} rx={half} ry={DEPTH} fill={colour} />
            <ellipse cx={50} cy={top - 0.5} rx={half * 0.9} ry={DEPTH * 0.76} fill="#fff" opacity={0.28} />
            {Array.from({ length: beads + 1 }, (_, k) => {
              const a = Math.PI * (k / beads)
              return (
                <circle key={k} cx={50 - Math.cos(a) * half} cy={bottom + Math.sin(a) * DEPTH} r={1.5} fill="#fffaf0" />
              )
            })}
          </g>
        )
      })}
    </>
  )
}

const BLOBS: [number, number, number][] = [
  [-18, -14, 7],
  [6, -22, 6],
  [20, -6, 7.5],
  [-6, 2, 8],
  [-24, 8, 5.5],
  [12, 16, 7],
  [-8, 22, 6.5],
  [26, 14, 4],
  [-2, -10, 4],
]

function Pizza({ parts, baked }: { parts: string[]; baked: boolean }) {
  const { colour, deep } = baseOf(parts[0])
  const { x, y, r, sauce } = PIZZA
  return (
    <>
      <circle cx={x} cy={y} r={r} fill={baked ? '#d08d3f' : '#efc584'} />
      <circle cx={x} cy={y} r={sauce + 2} fill={baked ? '#e2a653' : '#f7d9a5'} />
      <circle cx={x} cy={y} r={sauce} fill={colour} />
      {BLOBS.map(([bx, by, br]) => (
        <ellipse
          key={bx}
          cx={x + bx}
          cy={y + by}
          rx={br}
          ry={br * 0.8}
          fill={baked ? '#ffe7a0' : '#fff6dc'}
          opacity={0.75}
        />
      ))}
      <circle cx={x} cy={y} r={sauce} fill="none" stroke={deep} strokeWidth={0.8} />
    </>
  )
}

function IceCream({ parts }: { parts: string[] }) {
  return (
    <>
      <path d="M37 66 50 98.5 63 66z" fill="#e6ab5c" />
      <g stroke="#c2813a" strokeWidth={0.7}>
        <path d="M41 66 55.5 84.5M47 66 58.3 78M53 66 60.8 71.5M59 66 44.5 84.5M53 66 41.7 78M47 66 39.2 71.5" />
      </g>
      {parts.map((part, i) => {
        const at = scoopAt(i)
        const { colour, deep } = baseOf(part)
        return (
          <g key={i}>
            <circle cx={at.x} cy={at.y} r={SCOOP} fill={deep} />
            <circle cx={at.x} cy={at.y - 0.9} r={SCOOP - 0.5} fill={colour} />
            {/* The frilly edge of a scoop. */}
            {Array.from({ length: 7 }, (_, k) => (
              <circle key={k} cx={at.x - 11.4 + k * 3.8} cy={at.y + 6.9 + (k % 2) * 1.4} r={2.5} fill={colour} />
            ))}
            <ellipse
              cx={at.x - 4.5}
              cy={at.y - 6}
              rx={3.6}
              ry={2.3}
              fill="#fff"
              opacity={0.42}
              transform={`rotate(-28 ${at.x - 4.5} ${at.y - 6})`}
            />
          </g>
        )
      })}
      <path d="M35.5 65.5h29l-1.8 4.6H37.3z" fill="#f0bd74" />
    </>
  )
}

/** What the dish stands on: it is still there when everything is eaten. */
export function Plate({ dish }: { dish: Made['dish'] }) {
  if (dish === 'cake')
    return (
      <>
        <ellipse cx={50} cy={89} rx={46} ry={6} fill="#cfd8ec" />
        <ellipse cx={50} cy={88} rx={43} ry={4.8} fill="#fff" />
      </>
    )
  if (dish === 'pizza')
    return (
      <>
        <circle cx={50} cy={50} r={49} fill="#b97f45" />
        <circle cx={50} cy={50} r={47.5} fill="#dcab70" />
      </>
    )
  return null
}

/** Everything but what is on it. */
export const Base = memo(function Base({
  dish,
  parts,
  baked = false,
}: {
  dish: Made['dish']
  parts: string[]
  baked?: boolean
}) {
  if (dish === 'cake') return <Cake parts={parts} />
  if (dish === 'pizza') return <Pizza parts={parts} baked={baked} />
  return <IceCream parts={parts} />
})
