/** What Twinkle can be told to do, as little pictures. */
import type { Boss } from '../../games/says'
import { STAR } from '../starPath'

const Little = ({ at, turn = 0 }: { at: [number, number]; turn?: number }) => (
  <g transform={`translate(${at[0]} ${at[1]}) rotate(${turn}) scale(0.52) translate(-50 -50)`}>
    <path d={STAR} fill="#FFC531" stroke="#FFC531" strokeWidth={9} strokeLinejoin="round" />
    <g fill="#2B2A4C">
      <ellipse cx={40} cy={47} rx={4.2} ry={5} />
      <ellipse cx={60} cy={47} rx={4.2} ry={5} />
      <path d="M40 57q10 13 20 0z" />
    </g>
  </g>
)

export function BossArt({ what }: { what: Boss }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      {what === 'jump' && (
        <>
          <ellipse cx={50} cy={90} rx={20} ry={5} fill="#2b2a4c" opacity={0.18} />
          <path
            d="M24 84V62M17 69l7 -8 7 8M76 84V62M69 69l7 -8 7 8"
            fill="none"
            stroke="#3f8cf0"
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Little at={[50, 38]} />
        </>
      )}
      {what === 'spin' && (
        <>
          <Little at={[50, 50]} turn={-22} />
          <path
            d="M14 64A38 38 0 0 1 32 16M86 36A38 38 0 0 1 68 84"
            fill="none"
            stroke="#43b65a"
            strokeWidth={6}
            strokeLinecap="round"
          />
          <path d="M26 8l14 5 -10 11zM74 92l-14 -5 10 -11z" fill="#43b65a" />
        </>
      )}
      {what === 'hide' && (
        <>
          <Little at={[50, 40]} />
          <path d="M8 52q7 -8 14 0t14 0 14 0 14 0 14 0 14 0V94H8z" fill="#b184e0" />
          <path d="M22 62V92M36 62V92M50 62V92M64 62V92M78 62V92" stroke="#9766cc" strokeWidth={3} />
        </>
      )}
      {what === 'dance' && (
        <>
          <Little at={[46, 56]} turn={14} />
          <g fill="#f2554f">
            <ellipse cx={74} cy={34} rx={6} ry={4.6} />
            <ellipse cx={90} cy={29} rx={6} ry={4.6} />
            <path d="M77 34V12L95 7V29h-4V14l-10 3v17z" />
            <ellipse cx={13} cy={28} rx={6} ry={4.6} />
            <path d="M15 28V8h4v20z" />
          </g>
        </>
      )}
    </svg>
  )
}
