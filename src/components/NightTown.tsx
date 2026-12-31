/** The town at night, by the water: roofs with lit windows, and the tall monument with its golden flame. */
import type { CSSProperties } from 'react'

/** Houses and towers from left to right: where, how wide, how high, and what is on the roof. */
const ROOFS: [x: number, w: number, h: number, top: 'flat' | 'roof' | 'mast' | 'dome'][] = [
  [0, 46, 60, 'flat'],
  [44, 34, 92, 'mast'],
  [80, 50, 48, 'roof'],
  [132, 40, 74, 'flat'],
  [174, 30, 108, 'dome'],
  [206, 52, 56, 'roof'],
  [330, 48, 54, 'roof'],
  [380, 34, 96, 'mast'],
  [416, 46, 66, 'flat'],
  [464, 32, 118, 'mast'],
  [498, 52, 50, 'roof'],
  [552, 38, 84, 'dome'],
  [592, 48, 58, 'flat'],
]

/** Which windows are lit: the same ones every time, with no pattern to be seen. */
const lit = (i: number, row: number, col: number) => (i * 7 + row * 5 + col * 11 + ((row * col) % 3)) % 5 < 3

function House({ i }: { i: number }) {
  const [x, w, h, top] = ROOFS[i]
  const y = 150 - h
  const cols = Math.floor((w - 8) / 9)
  const rows = Math.floor((h - 12) / 13)
  return (
    <g>
      {top === 'roof' && <path d={`M${x - 3} ${y + 1} ${x + w / 2} ${y - 18} ${x + w + 3} ${y + 1}z`} />}
      {top === 'dome' && <path d={`M${x + 3} ${y + 1}a${w / 2 - 3} ${w / 2 - 3} 0 0 1 ${w - 6} 0z`} />}
      {top === 'mast' && <path d={`M${x + w / 2 - 1} ${y - 22}h2v24h-2z`} />}
      <rect x={x} y={y} width={w} height={h} rx={2} />
      <g className="town-windows">
        {Array.from({ length: rows }, (_, row) =>
          Array.from({ length: cols }, (_, col) =>
            lit(i, row, col) ? (
              <rect
                key={`${row}-${col}`}
                x={x + (w - cols * 9 + 4) / 2 + col * 9}
                y={y + 8 + row * 13}
                width={5}
                height={7}
                rx={1}
              />
            ) : null,
          ),
        )}
      </g>
    </g>
  )
}

/** A part of the town. The one in the middle has the monument; those beside it, seen on wide screens, more houses. */
function Part({ beside }: { beside?: boolean }) {
  return (
    <svg className={beside ? 'town-part beside' : 'town-part'} viewBox="0 0 640 150">
      <g fill="#1b1d52">
        {ROOFS.map((_, i) => (
          <House key={i} i={i} />
        ))}
        {beside && <path d="M258 150V96h34V82h40v68z" />}
      </g>
      {!beside && (
        // The monument: a cup, a tall pillar, and a flame of gold.
        <g>
          <path d="M268 150v-12h56v12z" fill="#2c2f78" />
          <path d="M274 138q4 -14 14 -16h16q10 2 14 16z" fill="#3a3e92" />
          <path d="M291 124 294 34h4l3 90z" fill="#c9cdf5" />
          <path d="M288 34h16l-3 -7h-10z" fill="#e6e8ff" />
          <path d="M296 8q8 9 4.5 15 -1.5 4 -4.5 4t-4.5 -4q-3.5 -6 4.5 -15z" fill="#ffc531" />
        </g>
      )}
    </svg>
  )
}

export function NightTown({ water }: { water: number }) {
  return (
    <div className="town-night" style={{ '--water': `${(1 - water) * 100}%` } as CSSProperties} aria-hidden="true">
      <div className="town-stars" />
      <svg className="town-moon" viewBox="0 0 60 60">
        <path d="M38 6a25 25 0 1 0 16 36A21 21 0 0 1 38 6z" fill="#fff3c4" />
      </svg>
      <div className="town-roofs">
        <Part beside />
        <Part />
        <Part beside />
      </div>
      <div className="town-water" />
    </div>
  )
}
