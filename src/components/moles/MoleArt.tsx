/** How a mole looks, and the hill it comes out of. */
import type { ReactNode } from 'react'
import type { MoleHat } from '../../games/moles'
import { useBlink } from '../../lib/hooks'

/** What each of them has on, drawn over the head of the mole. */
const HAT_ART: Record<MoleHat, ReactNode> = {
  straw: (
    <>
      <path d="M29 17C29-3 71-3 71 17z" fill="#f7d26b" />
      <path d="M28.5 12.5c14 4 29 4 43 0l.5 6H28z" fill="#e2574c" />
      <ellipse cx={50} cy={19} rx={38} ry={6.5} fill="#f2c24b" />
    </>
  ),
  flower: (
    <g transform="translate(77 17)">
      {[0, 72, 144, 216, 288].map((turn) => (
        <ellipse key={turn} cy={-8} rx={5.6} ry={7.6} fill="#fff" transform={`rotate(${turn})`} />
      ))}
      <circle r={5} fill="#ffc83d" />
    </g>
  ),
  glasses: (
    <g fill="#dff3ff" fillOpacity={0.45} stroke="#41366e" strokeWidth={3}>
      <path d="M45 36h10M25 35l-13-4M75 35l13-4" fill="none" strokeLinecap="round" />
      <circle cx={34.5} cy={36.5} r={10} />
      <circle cx={65.5} cy={36.5} r={10} />
    </g>
  ),
  helmet: (
    <>
      <path d="M20 24C20-4 80-4 80 24z" fill="#ffb21c" />
      <path d="M44 1.5h12V24H44z" fill="#ffd166" />
      <rect x={13} y={21} width={74} height={7} rx={3.5} fill="#f29c0c" />
      <circle cx={50} cy={13} r={7.5} fill="#fff" stroke="#6b6b7b" strokeWidth={2.6} />
    </>
  ),
  bow: (
    <g transform="translate(50 9)">
      <path d="M0 0C-8-11-20-11-20-1S-8 11 0 0C8-11 20-11 20-1S8 11 0 0z" fill="#ff5f8a" />
      <circle r={4.6} fill="#e03a6c" />
    </g>
  ),
  none: <path d="M50 12C48 4 43 2 39 2M50 12c0-9 3-12 7-13M50 12c4-6 9-7 13-5" className="moles-hair" />,
}

export function MoleArt({ hat, awake }: { hat: MoleHat; awake: boolean }) {
  const eyes = useBlink(awake)
  return (
    <svg viewBox="0 0 100 116" className="moles-mole" aria-hidden="true">
      <g className="moles-arms">
        <path d="M16 84C4 78-3 66-2 54M84 84c12-6 19-18 18-30" />
        <circle cx={-3} cy={50} r={8} />
        <circle cx={103} cy={50} r={8} />
      </g>
      <g fill="#ffab9f">
        <ellipse cx={33} cy={113} rx={12} ry={6.5} />
        <ellipse cx={67} cy={113} rx={12} ry={6.5} />
      </g>
      <path d="M10 88V58C10 28 27 10 50 10s40 18 40 48v30c0 19-17 26-40 26S10 107 10 88z" fill="#85695b" />
      <path
        d="M14.6 34C11.6 41 10 49 10 58v30c0 13 8 20.5 20 23.8C17 92 17 56 14.6 34zM85.4 34C88.4 41 90 49 90 58v30c0 13-8 20.5-20 23.8C83 92 83 56 85.4 34z"
        fill="#775c4f"
      />
      <g className="moles-head">
        <path d="M23 62c0-14 11-22 27-22s27 8 27 22-12 24-27 24-27-10-27-24z" fill="#f8e2d4" />
        <path d="M27 58l-13-3M27 64l-13 2M73 58l13-3M73 64l13 2" className="moles-whiskers" />
        <g ref={eyes} className="moles-eyes">
          <circle cx={34.5} cy={36.5} r={5} fill="#2b211d" />
          <circle cx={65.5} cy={36.5} r={5} fill="#2b211d" />
          <circle cx={36.3} cy={34.6} r={1.7} fill="#fff" />
          <circle cx={67.3} cy={34.6} r={1.7} fill="#fff" />
        </g>
        <path d="M28 39q6.5-9 13 0M59 39q6.5-9 13 0" className="moles-laughing" />
        <circle cx={27} cy={50} r={4.6} fill="#ffb1a6" />
        <circle cx={73} cy={50} r={4.6} fill="#ffb1a6" />
        <path d="M46.4 67.5h7.2v5.4a1.6 1.6 0 0 1-1.6 1.6h-4a1.6 1.6 0 0 1-1.6-1.6z" fill="#fff" />
        <path d="M50 60v6.5M38 65.5c2.5 4.5 9 5 12 1 3 4 9.5 3.5 12-1" className="moles-mouth" />
        <g className="moles-nose">
          <ellipse cx={50} cy={52} rx={12.5} ry={9.8} fill="#ff7d95" />
          <ellipse cx={46} cy={48.4} rx={4.4} ry={2.5} fill="#ffd3dc" />
        </g>
        {HAT_ART[hat]}
      </g>
    </svg>
  )
}

/** A hill with its hole. The mole comes up between the two parts of it. */
export function HillBack() {
  return (
    <svg viewBox="0 0 200 80" className="moles-mound" aria-hidden="true">
      <path d="M4 76C22 74 32 42 54 28 74 15 126 15 146 28c22 14 32 46 50 48z" fill="#8a5a38" />
      <ellipse cx={100} cy={33} rx={62} ry={14.5} fill="#3a2114" />
    </svg>
  )
}

export function HillFront() {
  return (
    <svg viewBox="0 0 200 80" className="moles-mound front" aria-hidden="true">
      <path d="M38 33c8 19 116 19 124 0 10 12 18 40 34 43q-96 8-192 0c16-3 24-31 34-43z" fill="#a06c44" />
      <path d="M38 33c8 19 116 19 124 0 2 2.4 4 5.5 6 9-16 18-120 18-136 0 2-3.5 4-6.6 6-9z" fill="#b57f54" />
      <g fill="#7f5233">
        <circle cx={56} cy={63} r={3.4} />
        <circle cx={84} cy={69} r={2.6} />
        <circle cx={126} cy={65} r={3.6} />
        <circle cx={150} cy={69} r={2.4} />
      </g>
    </svg>
  )
}

/** A paw over the edge of the sign. */
export function Paw({ side }: { side: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 30 24" className={`moles-paw ${side}`} aria-hidden="true">
      <path d="M3 9a5 5 0 0 1 8-3.5 5 5 0 0 1 8 0 5 5 0 0 1 8 3.5v6a8 8 0 0 1-8 8h-8a8 8 0 0 1-8-8z" fill="#ffab9f" />
      <path d="M11 6v6M19 6v6" stroke="#ee8377" strokeWidth={2} strokeLinecap="round" />
    </svg>
  )
}
