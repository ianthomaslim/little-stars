/** The plant in its pot, and how it looks when it is well and when something is missing. */
import type { ReactNode } from 'react'

/** How a plant is doing: small and well, dried out, pale from the dark, or grown big. */
export type Health = 'young' | 'dry' | 'pale' | 'strong'

/** A leaf, drawn to the right from where it hangs on the stem. */
const leaf = (x: number, y: number, turn: number, fill: string, size = 1) => (
  <g key={`${x},${y},${turn}`} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
    <path d="M0 0q14 -17 38 -8q-9 21 -38 8z" fill={fill} />
    <path d="M2 -1q14 -6 27 -6" fill="none" stroke="#000" strokeOpacity={0.14} strokeWidth={2} strokeLinecap="round" />
  </g>
)

const STEMS: Record<Health, ReactNode> = {
  young: (
    <>
      <path d="M80 186q-3 -24 1 -46" fill="none" stroke="#3f9c48" strokeWidth={6} strokeLinecap="round" />
      {leaf(80, 166, -24, '#5cbf5b', 0.9)}
      {leaf(80, 158, 204, '#4bae50', 0.9)}
      {leaf(81, 142, -58, '#74d06c', 0.8)}
      {leaf(81, 142, 232, '#5cbf5b', 0.8)}
    </>
  ),
  dry: (
    <>
      <path
        d="M80 186q-8 -44 2 -62q10 -20 30 -12q12 6 12 22"
        fill="none"
        stroke="#a98a45"
        strokeWidth={6}
        strokeLinecap="round"
      />
      {leaf(77, 158, 112, '#b29148', 1)}
      {leaf(78, 148, 66, '#c4a557', 1)}
      {leaf(84, 122, 128, '#d2b56a', 0.9)}
      <path d="M124 128q-13 4 -13 20q0 10 5 15l4 -8 5 11 5 -11 5 7q5 -8 2 -19q-3 -13 -13 -15z" fill="#d79aa6" />
      <path d="M124 127q-10 1 -12 11q12 -5 24 1q-3 -11 -12 -12z" fill="#a98a45" />
    </>
  ),
  pale: (
    <>
      <path d="M80 186q-12 -46 5 -84q7 -18 -3 -36" fill="none" stroke="#cbd58a" strokeWidth={4} strokeLinecap="round" />
      {leaf(76, 146, 30, '#e6ecb4', 0.8)}
      {leaf(79, 122, 160, '#dfe7a6', 0.76)}
      {leaf(88, 96, 34, '#e6ecb4', 0.7)}
      {leaf(85, 78, 156, '#eef3c6', 0.6)}
      <ellipse cx={81} cy={60} rx={5.5} ry={9} fill="#f3e3c4" />
      <path d="M75.5 62q5.5 8 11 0l-1 6q-4.5 4 -9 0z" fill="#cbd58a" />
    </>
  ),
  strong: (
    <>
      <path d="M80 186q-5 -60 0 -118" fill="none" stroke="#2f8a3f" strokeWidth={9} strokeLinecap="round" />
      {leaf(80, 170, -14, '#4bae50', 1.25)}
      {leaf(80, 162, 196, '#3f9c48', 1.25)}
      {leaf(79, 138, -26, '#5cbf5b', 1.15)}
      {leaf(79, 130, 206, '#4bae50', 1.15)}
      {leaf(79, 106, -34, '#74d06c', 1)}
      {leaf(79, 100, 214, '#5cbf5b', 1)}
      {Array.from({ length: 10 }, (_, i) => (
        <ellipse
          key={i}
          cx={80}
          cy={18}
          rx={10}
          ry={17}
          fill={i % 2 ? '#ff8fb8' : '#ffa8c8'}
          transform={`rotate(${i * 36} 80 44)`}
        />
      ))}
      <circle cx={80} cy={44} r={18} fill="#ffd23f" />
      <circle cx={74} cy={41} r={2.4} fill="#2b2a4c" />
      <circle cx={86} cy={41} r={2.4} fill="#2b2a4c" />
      <path d="M73 48q7 7 14 0" fill="none" stroke="#2b2a4c" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
}

/** A pot, with wet earth or dry, and the plant in it. The plant it was fades out as the one it becomes grows up. */
export function PlantPot({ health, was, wet }: { health: Health; was?: Health; wet: boolean }) {
  return (
    <svg className="lab-plant" viewBox="0 0 160 250" aria-hidden="true" focusable="false">
      {was && was !== health && <g className="lab-was">{STEMS[was]}</g>}
      <g key={health} className={was && was !== health ? `lab-grows ${health}` : ''}>
        {STEMS[health]}
      </g>
      <path d="M34 184h92l-10 54q-2 9 -11 9H55q-9 0 -11 -9z" fill="#d9744a" />
      <path d="M100 184h26l-10 54q-2 9 -11 9h-14z" fill="#b95a35" />
      <rect x={28} y={176} width={104} height={17} rx={6} fill="#ec8a5f" />
      <ellipse cx={80} cy={178} rx={44} ry={6.5} fill={wet ? '#5a3a28' : '#c9a57c'} />
      {!wet && (
        <path
          d="M52 177l9 3 6 -4M78 175l5 6 9 -2M100 180l8 -4"
          fill="none"
          stroke="#8f6c49"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      )}
    </svg>
  )
}
