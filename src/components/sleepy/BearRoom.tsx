/** Little Bear's room: the bed, the window with the sun or the moon in it, and the lamp that she turns off. */
import type { ReactNode } from 'react'
import { emojiUrl, type EmojiId } from '../../data/emoji'

type Props = {
  night: boolean
  /** Turns the lamp off, or the night on. */
  onLamp: () => void
  /** What Little Bear thinks of. */
  dream?: EmojiId | null
  glad?: boolean
  /** The hand that points at the lamp. */
  children?: ReactNode
}

const STARS = [
  [44, 46, 2.6],
  [66, 76, 2],
  [122, 52, 2.2],
  [58, 108, 1.8],
  [104, 104, 2.4],
  [130, 84, 1.8],
] as const

const Sky = () => (
  <>
    <rect x={32} y={30} width={112} height={96} rx={8} fill="#ffc9a8" />
    <circle cx={112} cy={104} r={17} fill="#ff9a3d" />
    <path d="M44 100c0-9 11-13 17-7 5-9 20-6 20 4 8 0 9 11 1 11H50c-5 0-6-4-6-8z" fill="#ffe9dd" />
    <path d="M32 126v-12c22-10 40-4 56-1 18 4 36 0 56-9v14a8 8 0 0 1-8 8z" fill="#6fa77c" />
    <g className="sleepy-dark">
      <rect x={32} y={30} width={112} height={96} rx={8} fill="#25306b" />
      <path d="M106 44a20 20 0 1 0 18 30 16 16 0 0 1-18-30z" fill="#ffe08a" />
      {STARS.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff3bf" />
      ))}
    </g>
    <path d="M88 30v96M32 78h112" stroke="#fff" strokeWidth={5} />
    <rect x={32} y={30} width={112} height={96} rx={8} fill="none" stroke="#fff" strokeWidth={8} />
    <rect x={24} y={124} width={128} height={9} rx={4} fill="#fff" />
  </>
)

/** Awake: sitting up, with the arms in the air. Asleep: the head on the pillow. */
const Bear = ({ night, glad }: { night: boolean; glad?: boolean }) => (
  <g className={`sleepy-bear ${night ? 'asleep' : ''} ${glad ? 'glad' : ''}`}>
    {!night && (
      <g stroke="#a06a3c" strokeWidth={15} strokeLinecap="round">
        <path d={glad ? 'M196 204L176 168' : 'M196 206L182 190'} />
        <path d={glad ? 'M246 204L266 168' : 'M246 206L260 190'} />
      </g>
    )}
    <g fill="#a06a3c">
      <circle cx={194} cy={134} r={15} />
      <circle cx={248} cy={134} r={15} />
      <ellipse cx={221} cy={163} rx={41} ry={37} />
    </g>
    <g fill="#e3b587">
      <circle cx={194} cy={135} r={8} />
      <circle cx={248} cy={135} r={8} />
      <ellipse cx={221} cy={176} rx={21} ry={16} />
    </g>
    <ellipse cx={221} cy={168} rx={7.5} ry={5.5} fill="#4a2c17" />
    {night ? (
      <g fill="none" stroke="#4a2c17" strokeWidth={3.4} strokeLinecap="round">
        <path d="M198 158q7 6 14 0M230 158q7 6 14 0M215 181q6 4 12 0" />
      </g>
    ) : (
      <>
        <circle cx={205} cy={156} r={5} fill="#4a2c17" />
        <circle cx={237} cy={156} r={5} fill="#4a2c17" />
        <circle cx={206.6} cy={154.2} r={1.6} fill="#fff" />
        <circle cx={238.6} cy={154.2} r={1.6} fill="#fff" />
        <path
          d={glad ? 'M210 178q11 15 22 0z' : 'M212 179q9 8 18 0'}
          fill={glad ? '#8c3b2e' : 'none'}
          stroke="#4a2c17"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    )}
  </g>
)

export function BearRoom({ night, onLamp, dream, glad, children }: Props) {
  return (
    <section className="sleepy-room">
      <div className={`sleepy-scene ${night ? 'night' : ''}`}>
        <svg viewBox="0 0 400 300" aria-hidden="true">
          <rect width={400} height={300} fill="#ffe6c9" />
          <g fill="#ffdab2">
            {[30, 110, 190, 270, 350].map((x) => (
              <rect key={x} x={x - 14} width={28} height={250} />
            ))}
          </g>
          <rect y={246} width={400} height={54} fill="#c98f5a" />
          <rect y={246} width={400} height={6} fill="#b27a47" />
          <Sky />
          <ellipse cx={90} cy={278} rx={66} ry={14} fill="#8fc7e8" />
          <ellipse cx={90} cy={278} rx={44} ry={8} fill="#b8def2" />
          {/* the bed */}
          <rect x={150} y={118} width={150} height={120} rx={22} fill="#7a5233" />
          <rect x={160} y={128} width={130} height={100} rx={16} fill="#936440" />
          <ellipse cx={222} cy={178} rx={62} ry={27} fill="#fff" />
          <Bear night={night} glad={glad} />
          <path d="M146 212c24-10 50-12 76-12s56 2 82 12v56H146z" fill="#5c8fd6" />
          <path d="M146 212c24-10 50-12 76-12s56 2 82 12v14c-26-10-54-12-82-12s-52 2-76 12z" fill="#dbe9fb" />
          <g fill="#ffd43b">
            <path d="M186 234l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" />
            <path d="M262 234l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" />
            <path d="M224 240l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" />
          </g>
          <rect x={138} y={196} width={12} height={82} rx={5} fill="#7a5233" />
          <rect x={300} y={196} width={12} height={82} rx={5} fill="#7a5233" />
          {/* the little table with the lamp */}
          <rect x={326} y={206} width={62} height={9} rx={4} fill="#8a5a34" />
          <rect x={333} y={214} width={48} height={58} rx={4} fill="#a87242" />
          <circle cx={357} cy={236} r={3.4} fill="#6b4423" />
          <g className="sleepy-lamp">
            <circle className="sleepy-glow" cx={357} cy={160} r={46} fill="#fff3a6" />
            <rect x={353} y={174} width={8} height={28} fill="#6b7a99" />
            <rect x={341} y={200} width={32} height={6} rx={3} fill="#6b7a99" />
            <path d="M344 136h26l13 40h-52z" fill="#ff922b" />
          </g>
          <rect className="sleepy-dark sleepy-shade" width={400} height={300} fill="#141b4d" />
          {night && (
            <g className="sleepy-zzz" fill="#fff" fontWeight={700}>
              <text x={268} y={130} fontSize={22}>
                z
              </text>
              <text x={286} y={108} fontSize={28}>
                z
              </text>
              <text x={308} y={80} fontSize={36}>
                z
              </text>
            </g>
          )}
        </svg>
        {dream && !night && (
          <span className="sleepy-dream">
            <img src={emojiUrl(dream)} alt="" draggable={false} />
          </span>
        )}
        <button
          className="sleepy-switch"
          onClick={onLamp}
          aria-label={night ? 'Turn on the lamp' : 'Turn off the lamp'}
        >
          {children}
        </button>
      </div>
    </section>
  )
}
