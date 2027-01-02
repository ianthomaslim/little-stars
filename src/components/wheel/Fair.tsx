/** The fair: the wheel under a sky in which it gets dark, tents, and the queue in front. */
import type { CSSProperties, ReactNode } from 'react'
import { Figure } from '../../books/Figure'
import type { Guest } from '../../games/wheel'
import { inPairs, mats, mixedUp } from './places'

const Tent = ({ className, one, two }: { className: string; one: string; two: string }) => (
  <svg viewBox="0 0 120 120" className={`fair-tent ${className}`} aria-hidden="true">
    <path d="M60 6V20" stroke="#7a86a8" strokeWidth={4} />
    <path d="M60 6L80 12L60 18Z" fill={two} />
    <path d="M14 62H106V118H14Z" fill="#fff6e0" />
    <path d="M14 62H32V118H14ZM50 62H70V118H50ZM88 62H106V118H88Z" fill={one} />
    <path d="M60 18L116 58Q106 70 96 60Q84 72 72 60Q60 72 48 60Q36 72 24 60Q14 70 4 58Z" fill={one} />
    <path d="M60 18L72 60Q60 72 48 60ZM60 18L116 58Q106 70 96 60ZM60 18L4 58Q14 70 24 60Z" fill="#fff6e0" />
  </svg>
)

/** How dark it is: the sun goes down while they ride. */
export const Sky = ({ late }: { late: number }) => (
  <div className={`fair-sky late-${late}`}>
    <i className="fair-sun" />
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="fair-stars" aria-hidden="true">
      <g fill="#fff6cf">
        {[
          [30, 40, 2.4],
          [78, 92, 1.8],
          [120, 28, 2],
          [180, 60, 1.6],
          [236, 24, 2.2],
          [290, 76, 1.8],
          [338, 34, 2.4],
          [372, 110, 2],
          [22, 150, 1.8],
          [352, 180, 1.6],
        ].map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} />
        ))}
      </g>
    </svg>
    <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="fair-hill" aria-hidden="true">
      <path d="M0 20Q90 0 200 14T400 8V120H0Z" fill="var(--far)" />
      <path d="M0 66Q120 42 240 62T400 56V120H0Z" fill="var(--near)" />
    </svg>
    <Tent className="is-left" one="#ef5b5b" two="#ffcf3f" />
    <Tent className="is-right" one="#3fa9d6" two="#ef5b5b" />
  </div>
)

type QueueProps = {
  who: readonly Guest[]
  /** So many have got in already. */
  gone: number
  paired: boolean
  happy?: boolean
}
export function Queue({ who, gone, paired, happy = false }: QueueProps) {
  const spots = paired ? inPairs(who.length) : mixedUp(who.length)
  return (
    <div className={`fair-queue ${paired ? 'is-paired' : ''}`}>
      {paired &&
        mats(who.length).map(({ x, y, alone }, i) => (
          <i
            key={i}
            className={`fair-mat ${alone ? 'is-alone' : ''} ${gone > i * 2 ? 'is-gone' : ''}`}
            style={{ ['--x' as string]: x, ['--y' as string]: y, animationDelay: `${i * 0.12}s` } as CSSProperties}
          />
        ))}
      {who.map((one, i) => (
        <span
          key={i}
          className={`fair-guest ${i < gone ? 'is-gone' : ''}`}
          style={
            {
              ['--x' as string]: spots[i].x,
              ['--y' as string]: spots[i].y,
              rotate: `${spots[i].lean}deg`,
              zIndex: Math.round(spots[i].y * 20),
              transitionDelay: paired ? `${Math.floor(i / 2) * 0.12}s` : undefined,
            } as CSSProperties
          }
        >
          <Figure who={one} pose={happy ? 'cheer' : 'stand'} />
        </span>
      ))}
    </div>
  )
}

export const Fair = ({ late, wheel, front }: { late: number; wheel: ReactNode; front?: ReactNode }) => (
  <div className="fair-scene">
    <Sky late={late} />
    <div className="fair-place">
      {wheel}
      {front}
    </div>
  </div>
)
