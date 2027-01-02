/** The clearing in the wood where the camp is, in any weather, and what she answers with below it. */
import type { ReactNode } from 'react'
import { emojiUrl, type EmojiId } from '../../data/emoji'
import { unlockAudio } from '../../lib/sfx'
import type { useJob } from '../../lib/task'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'

export type Weather = 'fine' | 'rain' | 'sun' | 'cold' | 'night' | 'lake' | 'water'
type TopProps = ReturnType<typeof useJob>['bar']
type Props = {
  bar: Partial<TopProps> & Pick<TopProps, 'onHome'>
  text: string
  look?: string
  weather?: Weather
  tray?: ReactNode
  children: ReactNode
}

export function Camp({ bar, text, look = '', weather = 'fine', tray, children }: Props) {
  return (
    <div className="screen camp">
      <TopBar prompt={text} {...bar} />
      <main className={`camp-room ${look} ${tray ? 'has-tray' : ''}`}>
        <div className={`camp-stage camp-in-${weather}`}>
          {weather !== 'water' && <Clearing weather={weather} />}
          {children}
        </div>
        {tray && <div className="camp-tray">{tray}</div>}
      </main>
    </div>
  )
}

const Pine = ({ x, y, size }: { x: number; y: number; size: number }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <rect x={-4} y={-14} width={8} height={16} fill="#8a5a33" />
    <path className="camp-pine" d="M0 -92L24 -52H14L31 -12H-31L-14 -52H-24Z" />
  </g>
)

/** Wide and high enough for every screen: what stands at the sides is cut off on a narrow one. */
function Clearing({ weather }: { weather: Weather }) {
  return (
    <>
      <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMax slice" className="camp-clearing" aria-hidden="true">
        {weather === 'night' ? (
          <>
            <g fill="#fff6cf">
              {[
                [90, 70],
                [190, 150],
                [300, 60],
                [420, 120],
                [520, 50],
                [690, 90],
                [610, 180],
                [350, 210],
                [250, 260],
                [480, 230],
              ].map(([x, y], i) => (
                <circle key={x} cx={x} cy={y} r={2 + (i % 3)} />
              ))}
            </g>
            <path d="M560 96A42 42 0 1 0 604 156A36 36 0 1 1 560 96Z" fill="#ffe9a3" />
          </>
        ) : (
          weather !== 'rain' &&
          weather !== 'cold' && (
            <g className={weather === 'sun' ? 'camp-sun is-hot' : 'camp-sun'}>
              <circle cx={560} cy={120} r={42} fill="#ffd23d" />
            </g>
          )
        )}
        <g className="camp-clouds">
          <path d="M210 170a26 26 0 0 1 48 -14a22 22 0 0 1 36 14a17 17 0 0 1 -4 33h-82a17 17 0 0 1 2 -33Z" />
          <path d="M440 84a20 20 0 0 1 37 -10a17 17 0 0 1 28 10a13 13 0 0 1 -3 25h-62a13 13 0 0 1 0 -25Z" />
        </g>
        <path className="camp-hill is-far" d="M0 420Q140 330 290 392T560 372T800 400V600H0Z" />
        <Pine x={70} y={440} size={1.1} />
        <Pine x={150} y={428} size={0.8} />
        <Pine x={268} y={424} size={0.9} />
        <Pine x={532} y={420} size={0.95} />
        <Pine x={640} y={430} size={1.2} />
        <Pine x={736} y={430} size={0.9} />
        <path className="camp-hill" d="M0 440Q200 404 400 426T800 424V600H0Z" />
        {weather === 'lake' && (
          <>
            <path d="M0 470Q240 440 470 462T800 456V560Q560 590 330 566T0 560Z" fill="#6cc4ee" />
            <path
              d="M90 500q14 -9 28 0t28 0M320 490q14 -9 28 0t28 0M560 510q14 -9 28 0t28 0M210 540q14 -9 28 0t28 0M450 545q14 -9 28 0t28 0"
              stroke="#fff"
              strokeWidth={4}
              strokeLinecap="round"
              fill="none"
              opacity={0.7}
            />
          </>
        )}
      </svg>
      {(weather === 'rain' || weather === 'cold') && (
        <i className={`camp-falls ${weather === 'cold' ? 'is-snow' : ''}`} aria-hidden="true" />
      )}
    </>
  )
}

/** A picture of something, standing where its parent is. */
export const Thing = ({ id }: { id: EmojiId }) => (
  <img src={emojiUrl(id)} alt="" draggable={false} className="camp-pic" />
)

export type Card = { art: ReactNode; label: string; named?: boolean }
type CardsProps = {
  cards: readonly Card[]
  asleep: boolean
  wrong: number | null
  right: number | null
  /** These have been used up. */
  gone?: readonly number[]
  pointed: number | null
  onPick: (n: number) => void
}

export function Cards({ cards, asleep, wrong, right, gone = [], pointed, onPick }: CardsProps) {
  return (
    <div className={`camp-cards of-${cards.length} ${asleep ? 'is-asleep' : ''}`}>
      {cards.map(({ art, label, named }, n) => (
        <button
          key={label}
          className={`camp-card ${right === n ? 'is-right' : right !== null ? 'is-left' : ''} ${wrong === n ? 'is-wrong' : ''} ${gone.includes(n) ? 'is-gone' : ''}`}
          aria-label={label}
          aria-disabled={asleep}
          disabled={gone.includes(n)}
          onClick={() => {
            unlockAudio()
            onPick(n)
          }}
        >
          {art}
          {named && <b>{label}</b>}
          {pointed === n && <Hand className="camp-hand" />}
        </button>
      ))}
    </div>
  )
}
