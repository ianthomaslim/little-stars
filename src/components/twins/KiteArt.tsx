/** A kite for the twins: its colour, what is on it, its face, and the bows on its tail. */
import { useId } from 'react'
import type { Kite } from '../../games/twins'
import { INK, PAINT } from './paints'

const BODY = 'M50 3L89 42L50 92L11 42Z'
/** Where the bows sit on the tail, one below the other, and always the same way apart. */
const BOWS = [
  [55, 102, -12],
  [46, 116, 12],
  [54, 130, -12],
  [46, 144, 12],
]

function Face({ mood }: { mood: Kite['mood'] }) {
  return (
    <g fill="none" stroke={INK} strokeWidth={3.2} strokeLinecap="round">
      <ellipse cx={50} cy={45} rx={20} ry={17} fill="#fff" stroke="none" />
      {mood === 'sleep' ? (
        <path d="M37 42Q41 46 45 42M55 42Q59 46 63 42" />
      ) : (
        <g fill={INK} stroke="none">
          <circle cx={42} cy={41} r={3.4} />
          <circle cx={58} cy={41} r={3.4} />
        </g>
      )}
      {mood === 'smile' && <path d="M41 50Q50 60 59 50" />}
      {mood === 'wow' && <ellipse cx={50} cy={53.5} rx={4.4} ry={5.4} fill={INK} stroke="none" />}
      {mood === 'sleep' && <path d="M46 53H54" />}
    </g>
  )
}

const STAR = 'M0 -6L1.8 -1.9L6 -1.5L2.8 1.400L3.800 5.600L0 3.300L-3.800 5.600L-2.800 1.400L-6 -1.500L-1.800 -1.900Z'

export function KiteArt({ kite: { tone, print, bows, mood } }: { kite: Kite }) {
  const { main, dark } = PAINT[tone]
  const clip = useId()
  return (
    <svg className="twins-kite" viewBox="0 0 100 154" aria-hidden="true" focusable="false">
      <clipPath id={clip}>
        <path d={BODY} />
      </clipPath>
      <path
        d="M50 92Q60 100 51 109T46 123T51 137T46 152"
        fill="none"
        stroke={dark}
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      <g clipPath={`url(#${clip})`}>
        <path d={BODY} fill={main} />
        {print === 'stripes' && (
          <path d="M0 14H100M0 31H100M0 48H100M0 65H100M0 82H100" stroke="#fff" strokeWidth={6.5} opacity={0.9} />
        )}
        {print === 'spots' && (
          <g fill="#fff" opacity={0.92}>
            {[
              [50, 16],
              [33, 26],
              [67, 26],
              [21, 41],
              [79, 41],
              [30, 61],
              [70, 61],
              [50, 69],
              [50, 83],
            ].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={4.8} />
            ))}
          </g>
        )}
        {print === 'stars' && (
          <g fill="#fff">
            {[
              [50, 18],
              [24, 42],
              [76, 42],
              [50, 73],
            ].map(([x, y]) => (
              <path key={`${x}-${y}`} d={STAR} transform={`translate(${x} ${y}) scale(1.35)`} />
            ))}
          </g>
        )}
      </g>
      <path d={BODY} fill="none" stroke={dark} strokeWidth={4} strokeLinejoin="round" />
      <Face mood={mood} />
      {BOWS.slice(0, bows).map(([x, y, turn]) => (
        <g key={y} transform={`translate(${x} ${y}) rotate(${turn})`}>
          <path
            d="M0 0L-12 -5.5V5.5ZM0 0L12 -5.5V5.5Z"
            fill="#35b58a"
            stroke="#1f8a66"
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <circle r={3} fill="#1f8a66" />
        </g>
      ))}
    </svg>
  )
}
