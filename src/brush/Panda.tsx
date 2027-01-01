/**
 * The panda with the ink pot, in a painter's smock. It is delighted with everything she writes. A tickle makes it
 * giggle, and each time there is another spot of ink on its face.
 */
import { useState } from 'react'
import { useBlink } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'

/** Where the ink gets to, one spot after the other. */
const SPOTS = [
  [39, 50, 4.2],
  [83, 62, 3.4],
  [60, 18, 3.6],
  [45, 66, 2.6],
  [76, 27, 2.8],
] as const

export function Panda({ happy }: { happy: boolean }) {
  const eyes = useBlink()
  const [tickled, setTickled] = useState(0)
  const tickle = () => {
    unlockAudio()
    sfx.giggle()
    setTickled((n) => n + 1)
  }
  const spots = Math.min(SPOTS.length, tickled)
  return (
    <button className={`brush-panda ${happy ? 'happy' : ''}`} onClick={tickle} aria-label="The panda with the ink">
      <svg key={tickled} className={tickled ? 'tickled' : ''} viewBox="0 0 120 130" aria-hidden="true">
        {/* Ears */}
        <circle cx={31} cy={19} r={13} fill="#2B2A36" />
        <circle cx={89} cy={19} r={13} fill="#2B2A36" />
        <circle cx={31} cy={20} r={6} fill="#57536B" />
        <circle cx={89} cy={20} r={6} fill="#57536B" />
        {/* The body, in its smock with a round collar */}
        <path d="M30 78q30-16 60 0 15 18 15 50H15q0-32 15-50z" fill="#5E9BD6" />
        <path d="M30 78q30-16 60 0 15 18 15 50H84q2-30-24-46-26 16-24 46H15q0-32 15-50z" fill="#4B86C2" />
        <path d="M38 76q22 15 44 0l-4 11q-18 9-36 0z" fill="#F4F7FB" />
        <circle cx={60} cy={98} r={2.6} fill="#F4F7FB" />
        <circle cx={60} cy={110} r={2.6} fill="#F4F7FB" />
        <path d="M78 104q6-3 8 2t-3 7-9-1 4-8zM31 112q4-2 5 1t-3 4-4-3z" fill="#26222F" opacity={0.85} />
        {/* The head */}
        <ellipse cx={60} cy={44} rx={42} ry={36} fill="#FFFDF8" />
        <ellipse cx={60} cy={44} rx={42} ry={36} fill="none" stroke="#DCD3C2" strokeWidth={1.6} />
        <ellipse cx={42} cy={43} rx={11} ry={13.5} transform="rotate(24 42 43)" fill="#2B2A36" />
        <ellipse cx={78} cy={43} rx={11} ry={13.5} transform="rotate(-24 78 43)" fill="#2B2A36" />
        {happy ? (
          <path d="M37 44q6-8 11 0M72 44q6-8 11 0" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" />
        ) : (
          <g ref={eyes} className="brush-eyes">
            <circle cx={43.5} cy={43} r={5.4} fill="#fff" />
            <circle cx={76.5} cy={43} r={5.4} fill="#fff" />
            <circle cx={44.6} cy={43.6} r={3.3} fill="#1C1A26" />
            <circle cx={75.4} cy={43.6} r={3.3} fill="#1C1A26" />
            <circle cx={45.8} cy={42} r={1.2} fill="#fff" />
            <circle cx={76.6} cy={42} r={1.2} fill="#fff" />
          </g>
        )}
        <ellipse cx={30} cy={57} rx={6} ry={4} fill="#FFB3B8" opacity={0.75} />
        <ellipse cx={90} cy={57} rx={6} ry={4} fill="#FFB3B8" opacity={0.75} />
        {/* The nose, with ink on it */}
        <path d="M53 54q7-4 14 0-2 7-7 7t-7-7z" fill="#2B2A36" />
        <path d="M62 50q8-4 11 2t-5 8-9-3 3-7z" fill="#26222F" />
        <circle cx={76} cy={47.5} r={1.7} fill="#26222F" />
        {happy ? (
          <path
            d="M49 63q11 15 22 0-11 4-22 0z"
            fill="#C94B4B"
            stroke="#2B2A36"
            strokeWidth={2}
            strokeLinejoin="round"
          />
        ) : (
          <path d="M50 64q5 6 10 1 5 5 10-1" fill="none" stroke="#2B2A36" strokeWidth={2.6} strokeLinecap="round" />
        )}
        {SPOTS.slice(0, spots).map(([x, y, r]) => (
          <g key={`${x} ${y}`} fill="#26222F">
            <circle cx={x} cy={y} r={r} />
            <circle cx={x + r * 1.3} cy={y + r * 0.9} r={r * 0.36} />
          </g>
        ))}
        {/* The pot of ink between its paws */}
        <path d="M38 98h44q4 26-10 30H48q-14-4-10-30z" fill="#F4F0E6" stroke="#8C7B62" strokeWidth={2} />
        <path d="M40 108q10 6 20 0t20 0" fill="none" stroke="#4D96C9" strokeWidth={3} strokeLinecap="round" />
        <ellipse cx={60} cy={98} rx={22} ry={6.4} fill="#E6DECB" stroke="#8C7B62" strokeWidth={2} />
        <ellipse cx={60} cy={98.6} rx={17.5} ry={4.3} fill="#1F1B29" />
        <path d="M52 97.4q5-2 10-1" stroke="#6A6480" strokeWidth={1.8} strokeLinecap="round" fill="none" />
        <g fill="#2B2A36">
          <ellipse cx={34} cy={110} rx={9} ry={11.5} transform="rotate(-20 34 110)" />
          <ellipse cx={86} cy={110} rx={9} ry={11.5} transform="rotate(20 86 110)" />
        </g>
      </svg>
    </button>
  )
}
