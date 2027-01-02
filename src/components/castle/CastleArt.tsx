/** The castle on its hill: every task that is done adds a part of it. */
import { Fragment, type ReactNode } from 'react'

const STONE = { front: '#e9ddc8', side: '#cdbd9f', dark: '#b7a582' }

const Teeth = ({ x, y, count, size = 8 }: { x: number; y: number; count: number; size?: number }) => (
  <>
    {Array.from({ length: count }, (_, i) => (
      <rect key={i} x={x + i * size * 1.75} y={y - size * 0.8} width={size} height={size} fill={STONE.front} />
    ))}
  </>
)
const Window = ({ x, y }: { x: number; y: number }) => (
  <path d={`M${x - 4} ${y + 7}V${y - 2}A4 4.6 0 0 1 ${x + 4} ${y - 2}V${y + 7}Z`} fill="#5d5a86" />
)
const Round = ({ x, top, roof, wide = 30 }: { x: number; top: number; roof: string; wide?: number }) => (
  <>
    <path d={`M${x} ${top}V134A${wide / 2} 5 0 0 0 ${x + wide} 134V${top}Z`} fill={STONE.front} />
    <path d={`M${x + wide * 0.68} ${top}V138.6A${wide / 2} 5 0 0 0 ${x + wide} 134V${top}Z`} fill={STONE.side} />
    <path
      d={`M${x - 5} ${top + 1}L${x + wide / 2} ${top - 40}L${x + wide + 5} ${top + 1}Q${x + wide / 2} ${top + 9} ${x - 5} ${top + 1}Z`}
      fill={roof}
    />
    <path
      d={`M${x + wide / 2} ${top - 40}L${x + wide + 5} ${top + 1}Q${x + wide * 0.8} ${top + 4.6} ${x + wide * 0.62} ${top + 5}Z`}
      fill="#10102a"
      opacity={0.16}
    />
    <Window x={x + wide / 2 - 2} y={top + 22} />
  </>
)
const Flag = ({ x, y, color }: { x: number; y: number; color: string }) => (
  <>
    <path d={`M${x} ${y}V${y - 20}`} stroke="#7a6a50" strokeWidth={1.8} strokeLinecap="round" />
    <path className="castle-flag" d={`M${x} ${y - 20}L${x + 15} ${y - 15}L${x} ${y - 10}Z`} fill={color} />
  </>
)

const PARTS = [
  // The wall, with its gate.
  <g key="wall">
    <rect x={38} y={98} width={124} height={40} fill={STONE.front} />
    <rect x={38} y={98} width={124} height={5} fill={STONE.side} />
    <Teeth x={41} y={98} count={9} />
    <path d="M86 138V122A14 15 0 0 1 114 122V138Z" fill="#8a5a32" />
    <path d="M93 138V111M100 138V107.400M107 138V111" stroke="#6d4524" strokeWidth={1.8} />
  </g>,
  <g key="left">
    <Round x={18} top={80} roof="#e5484d" />
  </g>,
  <g key="right">
    <Round x={152} top={80} roof="#3b82d6" />
  </g>,
  // The keep stands behind the wall: it is drawn first, see below.
  <g key="keep">
    <rect x={72} y={52} width={56} height={50} fill={STONE.front} />
    <rect x={112} y={52} width={16} height={50} fill={STONE.side} />
    <Teeth x={72} y={52} count={4} size={8} />
    <path d="M78 46L100 16L122 46Z" fill="#7c5cc4" />
    <path d="M100 16L122 46H106Z" fill="#10102a" opacity={0.16} />
    <Window x={88} y={72} />
    <Window x={108} y={72} />
  </g>,
  <g key="flags">
    <Flag x={33} y={41} color="#ffc531" />
    <Flag x={167} y={41} color="#ffc531" />
    <Flag x={100} y={17} color="#e5484d" />
  </g>,
]
/** What stands behind comes first. */
const ORDER = [3, 0, 1, 2, 4]

type Props = {
  parts: number
  className?: string
  /** Somebody who looks out over the wall. */
  inside?: ReactNode
}

export function CastleArt({ parts, className = '', inside }: Props) {
  return (
    <svg viewBox="0 -8 200 152" className={`castle-art ${className}`} aria-hidden="true">
      {ORDER.map((part) => (
        <Fragment key={part}>
          <g className={part < parts ? 'is-built' : 'is-planned'}>{PARTS[part]}</g>
          {part === 3 && inside}
        </Fragment>
      ))}
    </svg>
  )
}
