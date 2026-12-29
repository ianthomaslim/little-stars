/** Twinkle, the little star who cheers the child on. Drawn in SVG so it is crisp at any size. */
import { useBlink } from '../lib/hooks'

export type Mood = 'happy' | 'cheer' | 'think' | 'sleep'

const STAR = 'M50 9 L61.8 35.5 L90.5 38.3 L68.9 57.4 L75.3 85.6 L50 70.9 L24.7 85.6 L31.1 57.4 L9.5 38.3 L38.2 35.5 Z'

type Props = {
  mood?: Mood
  className?: string
}

export function Mascot({ mood = 'happy', className }: Props) {
  const eyes = useBlink(mood !== 'sleep')
  return (
    <svg
      className={`mascot mascot-${mood} ${className ?? ''}`}
      viewBox="0 0 100 96"
      aria-hidden="true"
      focusable="false"
    >
      <g className="mascot-body">
        <path d={STAR} fill="#FFC531" stroke="#FFC531" strokeWidth={9} strokeLinejoin="round" />
        <path
          d={STAR}
          fill="none"
          stroke="#E9A400"
          strokeWidth={2}
          strokeLinejoin="round"
          opacity={0.35}
          transform="translate(50 50) scale(1.1) translate(-50 -50)"
        />
        <ellipse cx={33} cy={56} rx={5.5} ry={3.6} fill="#FF8FA3" opacity={0.75} />
        <ellipse cx={67} cy={56} rx={5.5} ry={3.6} fill="#FF8FA3" opacity={0.75} />
        {mood === 'sleep' ? (
          <g fill="none" stroke="#2B2A4C" strokeWidth={3} strokeLinecap="round">
            <path d="M36 48 q4 4 8 0" />
            <path d="M56 48 q4 4 8 0" />
            <path d="M46 59 q4 3 8 0" />
          </g>
        ) : (
          <>
            <g ref={eyes} className="mascot-eyes" fill="#2B2A4C">
              <ellipse cx={40} cy={47} rx={3.6} ry={mood === 'cheer' ? 4.6 : 4.2} />
              <ellipse cx={60} cy={47} rx={3.6} ry={mood === 'cheer' ? 4.6 : 4.2} />
              <circle cx={41.3} cy={45.4} r={1.2} fill="#fff" />
              <circle cx={61.3} cy={45.4} r={1.2} fill="#fff" />
            </g>
            {mood === 'cheer' ? (
              <path d="M41 56 q9 12 18 0 z" fill="#2B2A4C" />
            ) : mood === 'think' ? (
              <path d="M44 60 q6 -3 12 0" fill="none" stroke="#2B2A4C" strokeWidth={3} strokeLinecap="round" />
            ) : (
              <path d="M42 57 q8 8 16 0" fill="none" stroke="#2B2A4C" strokeWidth={3} strokeLinecap="round" />
            )}
          </>
        )}
      </g>
    </svg>
  )
}
