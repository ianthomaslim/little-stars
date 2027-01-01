/** The small things that come and go in a maze: lights, hearts, the firefly, the stars. */
import type { CSSProperties } from 'react'
import { emojiUrl, type EmojiId } from '../../data/emoji'
import type { Point } from '../../games/mazeGrid'

/** Little lights along the way, one after the other. */
export function Lights({ at }: { at: readonly Point[] }) {
  return at.map(({ x, y }, i) => (
    <i
      key={`${x} ${y}`}
      className="maze-light"
      style={{
        left: `calc(var(--cell) * ${x})`,
        top: `calc(var(--cell) * ${y})`,
        animationDelay: `${i * 90}ms`,
      }}
    />
  ))
}

export function Cheer({ picture, at }: { picture: EmojiId; at: CSSProperties }) {
  return (
    <div className="maze-cheer" style={at}>
      {[0, 1, 2, 3, 4].map((i) => (
        <img key={i} src={emojiUrl(picture)} alt="" draggable={false} />
      ))}
    </div>
  )
}

export function Firefly() {
  return (
    <svg viewBox="-20 -20 40 40" aria-hidden="true">
      <circle r={19} fill="#ffe96b" opacity={0.35} />
      <circle r={12} fill="#fff3a0" opacity={0.6} />
      <ellipse cx={-7} cy={-6} rx={7.5} ry={4.6} fill="#eaf8ff" stroke="#9fcfe6" transform="rotate(28 -7 -6)" />
      <ellipse cx={7} cy={-6} rx={7.5} ry={4.6} fill="#eaf8ff" stroke="#9fcfe6" transform="rotate(-28 7 -6)" />
      <ellipse cy={6} rx={6} ry={7.5} fill="#ffd21f" />
      <circle cy={-2} r={6.4} fill="#6a4a2c" />
      <circle cx={-2.5} cy={-2.5} r={1.5} fill="#fff" />
      <circle cx={2.5} cy={-2.5} r={1.5} fill="#fff" />
      <path d="M-2.5 1q2.5 2 5 0" fill="none" stroke="#fff" strokeLinecap="round" />
    </svg>
  )
}

export function NightSky() {
  return STARS.map(([x, y, size], i) => (
    <i
      key={i}
      className="maze-star"
      style={{ left: `${x}%`, top: `${y}%`, width: `${size}rem`, height: `${size}rem` }}
    />
  ))
}
const STARS = [
  [6, 12, 0.5],
  [14, 30, 0.3],
  [23, 8, 0.35],
  [34, 20, 0.5],
  [46, 6, 0.3],
  [55, 24, 0.4],
  [66, 10, 0.55],
  [77, 27, 0.3],
  [87, 9, 0.4],
  [95, 24, 0.5],
]
