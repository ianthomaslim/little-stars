/** A bin with a face. The lid is its mouth: it opens for what comes, chews, and spits out what is not for it. */
import { BINS } from '../../data/rubbish'
import type { Eater } from '../../games/bins'
import { Thing } from './ThingArt'

export type Face = 'calm' | 'open' | 'chew' | 'yuck' | 'ill' | 'glad'
const SACK = { color: '#8d73cf', shade: '#6a51ab', lid: '#7c62c0' }

type Props = { bin: Eater; face: Face; plain?: boolean; children?: React.ReactNode }

export function Bin({ bin, face, plain = false, children }: Props) {
  const { color, shade, lid } = bin === 'sack' ? SACK : BINS[bin]
  return (
    <span className={`bins-bin is-${face}`}>
      <svg viewBox="0 0 100 140" aria-hidden="true">
        <ellipse cx={50} cy={136} rx={40} ry={4} fill="#000" opacity={0.14} />
        {/* What is to be seen when the mouth is open. */}
        <g className="bins-mouth">
          <path d="M8 56L4 50L87 15Q97 30 93 56Z" fill="#4a2436" />
          <path d="M34 56Q40 40 62 38T88 56Z" fill="#f2747f" />
        </g>
        <path d="M8 56H92L84 130Q83 136 77 136H23Q17 136 16 130Z" fill={color} />
        <path d="M84 56H92L84 130Q83 136 77 136H69Q75 136 76 130Z" fill={shade} opacity={0.55} />
        <path d="M6 54H94V62Q94 64 92 64H8Q6 64 6 62Z" fill={shade} />
        <g className="bins-lid">
          <path d="M5 54Q5 24 50 24T95 54Z" fill={lid} />
          <path d="M14 46Q20 32 42 29" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.35} />
          {[33, 67].map((x, i) => (
            <g key={x}>
              <circle cx={x} cy={22} r={15} fill="#fff" stroke={shade} strokeWidth={2} />
              {face === 'glad' || face === 'chew' ? (
                <path
                  d={`M${x - 7} 24Q${x} 14 ${x + 7} 24`}
                  stroke="#2d2a4a"
                  strokeWidth={3.6}
                  strokeLinecap="round"
                  fill="none"
                />
              ) : face === 'yuck' ? (
                <path
                  d={i ? `M${x + 6} 16L${x - 5} 22L${x + 6} 28` : `M${x - 6} 16L${x + 5} 22L${x - 6} 28`}
                  stroke="#2d2a4a"
                  strokeWidth={3.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              ) : face === 'ill' ? (
                <path
                  d={`M${x - 7} 26Q${x} 20 ${x + 7} 26M${x - 8} ${i ? 11 : 16}L${x + 8} ${i ? 16 : 11}`}
                  stroke="#2d2a4a"
                  strokeWidth={3.2}
                  strokeLinecap="round"
                  fill="none"
                />
              ) : (
                <circle
                  cx={x + (i ? -1.5 : 1.5)}
                  cy={face === 'open' ? 17 : 20}
                  r={6.4}
                  fill="#2d2a4a"
                  className="bins-pupil"
                />
              )}
            </g>
          ))}
        </g>
      </svg>
      {children ?? (
        <span className={`bins-label ${plain ? 'is-plain' : ''}`}>
          {bin === 'sack' ? (
            <svg viewBox="0 0 40 40" aria-hidden="true" className="bins-star">
              <path d="M20 3L25 14L37 15.5L28 23.5L30.5 35.5L20 29.5L9.5 35.5L12 23.5L3 15.5L15 14Z" fill="#ffcf3f" />
            </svg>
          ) : (
            <>
              {!plain && <Thing id={BINS[bin].badge} />}
              <b>{bin}</b>
            </>
          )}
        </span>
      )}
    </span>
  )
}
