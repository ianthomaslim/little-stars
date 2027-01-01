/** Twinkle herself, next to the picture: as a magician with a hat and a wand, or looking through her magnifying glass. */
import { useState } from 'react'
import { sfx, unlockAudio } from '../../lib/sfx'
import { Mascot, type Mood } from '../Mascot'
import { TopHat } from './art'

type Props = { with: 'wand' | 'lens'; mood?: Mood; casts?: boolean }

export function Twinkle({ with: holds, mood = 'happy', casts }: Props) {
  const [hops, setHops] = useState(0)
  return (
    <button
      className="twins-twinkle"
      onClick={() => {
        unlockAudio()
        sfx.giggle()
        setHops(hops + 1)
      }}
      aria-label="Twinkle"
    >
      <span key={hops} className={`twins-star ${hops > 0 ? 'hops' : ''}`}>
        <Mascot mood={mood} />
        <svg className="twins-prop" viewBox="0 0 100 96" aria-hidden="true" focusable="false">
          {holds === 'wand' ? (
            <TopHat x={50} y={16} s={1.9} />
          ) : (
            <>
              {/* Her eye is very big behind it. */}
              <path d="M79 54L92 71" stroke="#7a4fd0" strokeWidth={7} strokeLinecap="round" />
              <circle cx={68} cy={41} r={16} fill="#ffe9a8" stroke="#7a4fd0" strokeWidth={4.5} />
              <ellipse cx={67} cy={42} rx={7.5} ry={9} fill="#2b2a4c" />
              <circle cx={70} cy={38} r={2.8} fill="#fff" />
              <circle cx={64.5} cy={45.5} r={1.4} fill="#fff" />
            </>
          )}
        </svg>
        {holds === 'wand' && (
          <svg
            className={`twins-wand ${casts ? 'casts' : ''}`}
            viewBox="0 0 60 60"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M10 52L38 22" stroke="#2b2a4c" strokeWidth={6} strokeLinecap="round" />
            <path d="M35 25L41 19" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
            {casts &&
              [
                [50, 10, 1],
                [30, 7, 0.7],
                [54, 30, 0.7],
              ].map(([x, y, s]) => (
                <path
                  key={`${x}-${y}`}
                  d="M0 -8L2.200 -2.200L8 0L2.200 2.200L0 8L-2.200 2.200L-8 0L-2.200 -2.200Z"
                  transform={`translate(${x} ${y}) scale(${s})`}
                  fill="#ffc531"
                  stroke="#fff"
                  strokeWidth={1.4}
                />
              ))}
          </svg>
        )}
      </span>
    </button>
  )
}
