/** A rhythm as it is written here: big footprints, pairs of small ones, and an owl that is asleep. */
import type { Beat } from '../../games/drums'

/** The foot of an elephant. */
const Big = () => (
  <svg viewBox="0 0 60 60" aria-hidden="true">
    <ellipse cx={30} cy={33} rx={23} ry={22} fill="currentColor" />
    <g fill="#fff" opacity={0.85}>
      <ellipse cx={15} cy={17} rx={4.6} ry={3.6} transform="rotate(-38 15 17)" />
      <ellipse cx={25} cy={12} rx={4.8} ry={3.6} transform="rotate(-12 25 12)" />
      <ellipse cx={36} cy={12} rx={4.8} ry={3.6} transform="rotate(14 36 12)" />
      <ellipse cx={45.5} cy={17.5} rx={4.6} ry={3.6} transform="rotate(40 45.5 17.5)" />
    </g>
  </svg>
)

/** One of the two quick feet of a mouse. */
const Paw = ({ x, y, lit }: { x: number; y: number; lit: boolean }) => (
  <g className={lit ? 'drums-lit' : ''} transform={`translate(${x} ${y})`} fill="currentColor">
    <ellipse cx={0} cy={6} rx={7.4} ry={7} />
    <circle cx={-8} cy={-4} r={3.3} />
    <circle cx={-2.9} cy={-8} r={3.4} />
    <circle cx={2.9} cy={-8} r={3.4} />
    <circle cx={8} cy={-4} r={3.3} />
  </g>
)

const Owl = () => (
  <svg viewBox="0 0 60 60" aria-hidden="true">
    <path d="M12 52V30C12 16 19 9 30 9s18 7 18 21v22q-9 5-18 5t-18-5z" fill="#a98467" />
    <path d="M13 20L10 6l11 6zM47 20L50 6l-11 6z" fill="#8d6b50" />
    <ellipse cx={30} cy={43} rx={11} ry={12} fill="#e6d2bd" />
    <circle cx={21} cy={26} r={8} fill="#f4e7d8" />
    <circle cx={39} cy={26} r={8} fill="#f4e7d8" />
    <path d="M16 26q5 5 10 0M34 26q5 5 10 0" stroke="#4d3626" strokeWidth={2.4} strokeLinecap="round" fill="none" />
    <path d="M27 31h6l-3 6z" fill="#f2a53a" />
  </svg>
)

export function BeatArt({ beat, lit = null }: { beat: Beat; lit?: 0 | 1 | null }) {
  if (beat === 'big') return <Big />
  if (beat === 'hush') return <Owl />
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true">
      <Paw x={16} y={36} lit={lit === 0} />
      <Paw x={44} y={26} lit={lit === 1} />
    </svg>
  )
}

/** The hit that is heard just now: its beat, and for quick ones which of the two. */
export type Now = { beat: number; half: 0 | 1 } | null

const NAMES: Record<Beat, string> = { big: 'slow', small: 'quick quick', hush: 'quiet' }

type Props = {
  /** What is not there yet is null. */
  rhythm: readonly (Beat | null)[]
  now?: Now
  /** So many beats are done: she has drummed them. */
  done?: number
  /** The box that waits for something. */
  open?: number
  /** Taken out again with a tap. */
  onTake?: (at: number) => void
}

export function Steps({ rhythm, now = null, done = 0, open = -1, onTake }: Props) {
  const looks = (beat: Beat | null, i: number) =>
    `drums-step ${beat ?? 'empty'} ${now?.beat === i ? 'now' : ''} ${i < done ? 'done' : ''} ${i === open ? 'open' : ''}`
  const art = (beat: Beat | null, i: number) =>
    beat ? <BeatArt beat={beat} lit={now?.beat === i ? now.half : null} /> : <b>?</b>
  const long = rhythm.length > 5 ? 'long' : ''
  if (onTake)
    return (
      <span className={`drums-steps ${long}`}>
        {rhythm.map((beat, i) => (
          <button
            key={i}
            className={looks(beat, i)}
            disabled={!beat}
            onClick={() => onTake(i)}
            aria-label={beat ? `Take away: ${NAMES[beat]}` : 'Empty'}
          >
            {art(beat, i)}
          </button>
        ))}
      </span>
    )
  return (
    <span
      className={`drums-steps ${long}`}
      role="img"
      aria-label={rhythm.map((beat) => (beat ? NAMES[beat] : 'something is missing')).join(', ')}
    >
      {rhythm.map((beat, i) => (
        <i key={i} className={looks(beat, i)}>
          {art(beat, i)}
        </i>
      ))}
    </span>
  )
}
