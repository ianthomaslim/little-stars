/** The night of Firefly Night: the sky and the hills, the path with its five lamps, the small house, and the fireflies. */
import type { ReactNode } from 'react'
import { Figure } from '../../books/Figure'
import { FIELD, TEN, type Spot } from '../../games/fireflies'

/** So much of the width is between two lamps, and where the first one stands. */
const LAMPS = [17, 32, 47, 62, 77] as const
const HOUSE = 91
/** Where the two stand when they are home: close together, however wide the meadow is. */
const TOGETHER = ['calc(76% - min(17cqw, 13cqh))', '76%'] as const

const STARS = [
  [6, 12, 0.9],
  [15, 30, 0.6],
  [24, 8, 0.7],
  [35, 20, 0.5],
  [47, 7, 0.9],
  [58, 17, 0.6],
  [66, 6, 0.6],
  [73, 27, 0.8],
  [95, 34, 0.7],
  [4, 46, 0.5],
  [97, 9, 0.5],
] as const

const Lamp = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 40 90" className={`fly-lamp ${on ? 'is-on' : ''}`} aria-hidden="true">
    <circle cx={20} cy={22} r={19} className="fly-lamp-light" />
    <path d="M20 34V88" stroke="#6a5570" strokeWidth={4} strokeLinecap="round" />
    <path d="M12 88H28" stroke="#6a5570" strokeWidth={5} strokeLinecap="round" />
    <path d="M12 11H28L31 31H9Z" className="fly-lamp-glass" stroke="#6a5570" strokeWidth={2.6} strokeLinejoin="round" />
    <path d="M10 11L20 3L30 11Z" fill="#6a5570" />
  </svg>
)

/** A house in a tree stump, with a round door. */
const Home = ({ open }: { open: boolean }) => (
  <svg viewBox="0 0 100 110" className="fly-home" aria-hidden="true">
    <path d="M14 108Q22 74 20 42H80Q78 74 88 108Z" fill="#7a5340" />
    <path d="M24 104Q30 76 28 46M73 104Q70 78 72 46M58 52Q60 40 56 44" stroke="#64412f" strokeWidth={2.4} fill="none" />
    <path d="M8 48Q12 12 50 8Q88 12 92 48Q50 60 8 48Z" fill="#c2475b" />
    {[
      [30, 30, 6],
      [52, 20, 5],
      [70, 34, 6.5],
      [46, 40, 4],
    ].map(([x, y, r]) => (
      <circle key={x} cx={x} cy={y} r={r} fill="#ffe9dc" />
    ))}
    <path d="M34 108V84A16 16 0 0 1 66 84V108Z" fill={open ? '#ffdf7e' : '#4a2f25'} />
    {!open && <circle cx={60} cy={92} r={2.2} fill="#e9b44c" />}
    <g className={open ? 'fly-lit' : ''}>
      <circle cx={31} cy={68} r={6.4} fill={open ? '#ffdf7e' : '#4a2f25'} stroke="#64412f" strokeWidth={2} />
      <circle cx={69} cy={68} r={6.4} fill={open ? '#ffdf7e' : '#4a2f25'} stroke="#64412f" strokeWidth={2} />
    </g>
  </svg>
)

type NightProps = {
  /** So many lamps are on. The mouse stands at the last of them. */
  lamps: number
  glad: boolean
  /** The mouse has come home. */
  home?: boolean
  children: ReactNode
}

export function Night({ lamps, glad, home = false, children }: NightProps) {
  const at = home ? TOGETHER[0] : `${lamps === 0 ? 5 : LAMPS[lamps - 1] - 5}%`
  return (
    <div className={`fly-night ${home ? 'is-home' : ''}`}>
      <svg viewBox="0 0 100 50" preserveAspectRatio="none" className="fly-stars" aria-hidden="true">
        <path d="M0 50V36Q18 24 38 34T76 31Q90 27 100 33V50Z" fill="#26386f" />
      </svg>
      {STARS.map(([x, y, size]) => (
        <i key={x} className="fly-star" style={{ left: `${x}%`, top: `${y}%`, scale: String(size) }} />
      ))}
      <i className="fly-moon" />
      <div className="fly-sky">{children}</div>
      <div className="fly-ground">
        <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="fly-path" aria-hidden="true">
          <path d="M0 18.5Q24 14.5 48 17.5T84 16L95 12V15L90 25.5Q70 23 48 25.5T0 27Z" fill="#b99a6b" />
          <path d="M0 20.5Q24 16.5 48 19.5T86 18" stroke="#cdb184" strokeWidth={0.9} fill="none" />
        </svg>
        {LAMPS.map((x, i) => (
          <span key={x} className="fly-post" style={{ left: `${x}%` }}>
            <Lamp on={home || i < lamps} />
          </span>
        ))}
        <span className="fly-post is-house" style={{ left: `${HOUSE}%` }}>
          <Home open={home} />
        </span>
        {home && (
          <span className="fly-who is-mother" style={{ left: TOGETHER[1] }}>
            <Figure who="mouse" pose="cheer" wears="dress-purple" />
          </span>
        )}
        <span className={`fly-who ${glad ? 'is-glad' : ''}`} style={{ left: at }}>
          <Figure who="mouse" pose={glad || home ? 'cheer' : 'stand'} wears="scarf-red" />
        </span>
      </div>
    </div>
  )
}

/** One firefly: a small warm light with a beetle in it. */
export const Fly = ({ at: [x, y], i = 0, size = 1 }: { at: Spot; i?: number; size?: number }) => (
  <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${size})`}>
    <g className="fly-one" style={{ animationDelay: `${-((i * 0.37) % 2.4)}s` }}>
      <circle r={6.4} fill="url(#fly-glow)" />
      <ellipse cx={-1.5} cy={-1.5} rx={2.3} ry={1.1} fill="#dfeaff" opacity={0.75} transform="rotate(38 -1.5 -1.5)" />
      <ellipse cx={1.5} cy={-1.5} rx={2.3} ry={1.1} fill="#dfeaff" opacity={0.75} transform="rotate(-38 1.5 -1.5)" />
      <ellipse cy={-0.9} rx={1.15} ry={1.7} fill="#4a3a52" />
      <ellipse cy={1.5} rx={1.5} ry={1.9} fill="#fff6a8" />
    </g>
  </g>
)

const Glow = () => (
  <radialGradient id="fly-glow">
    <stop offset="0" stopColor="#fff3a0" stopOpacity={0.95} />
    <stop offset="0.35" stopColor="#ffe45c" stopOpacity={0.6} />
    <stop offset="1" stopColor="#ffd83a" stopOpacity={0} />
  </radialGradient>
)

type SwarmProps = {
  flies: readonly (readonly Spot[])[]
  /** Which of the groups shine: each of them, or all. */
  lit: readonly boolean[]
  /** A ring around each group: around the first one only, or around all of them. */
  rings?: readonly Spot[]
  ringed?: number
  /** How large each of them is. */
  size?: number
  label: string
}

/** The piece of sky in which they light up. */
export const Swarm = ({ flies, lit, rings = [], ringed = 0, size, label }: SwarmProps) => (
  <svg viewBox={`0 0 ${FIELD.width} ${FIELD.height}`} className="fly-swarm" role="img" aria-label={label}>
    <defs>
      <Glow />
    </defs>
    {rings.slice(0, ringed).map(([x, y]) => (
      <circle
        key={`${x} ${y}`}
        cx={x}
        cy={y}
        r={19}
        fill="#ffffff12"
        stroke="#ffe27a"
        strokeWidth={1}
        strokeDasharray="3 2.4"
        className="fly-ring"
      />
    ))}
    {flies.map((group, g) => (
      <g key={g} className={`fly-group ${lit[g] ? 'is-lit' : ''}`}>
        {group.map((at, i) => (
          <Fly key={i} at={at} i={i * 3 + g} size={size} />
        ))}
      </g>
    ))}
  </svg>
)

/** The house with ten windows, two rows of five. */
export const TenWindows = ({ lit, on, marked }: { lit: number; on: boolean; marked: boolean }) => (
  <svg
    viewBox={`0 0 ${FIELD.width} ${FIELD.height}`}
    className="fly-swarm"
    role="img"
    aria-label="A house with ten windows"
  >
    <defs>
      <Glow />
    </defs>
    <path d="M2 27L17 5H103L118 27Z" fill="#8c4a63" />
    <path d="M10 16H110M6 22H114" stroke="#793c54" strokeWidth={1.2} />
    <rect x={7} y={26} width={106} height={57} rx={2} fill="#5f6aa8" />
    <path d="M7 54.5H113" stroke="#525c98" strokeWidth={1.6} />
    {Array.from({ length: TEN }, (_, i) => {
      const [x, y] = [18 + (i % 5) * 21, i < 5 ? 41 : 69]
      const has = i < lit
      return (
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect
            x={-7.6}
            y={-9.6}
            width={15.2}
            height={19.2}
            rx={2.4}
            fill="#39437f"
            stroke="#dfe3ff"
            strokeWidth={1.5}
          />
          {has && (
            <g className={`fly-group ${on ? 'is-lit' : ''}`}>
              <rect x={-6.6} y={-8.6} width={13.2} height={17.2} rx={1.6} fill="#f6b93c" />
              <g transform="scale(1.15)">
                <Fly at={[0, 0]} i={i} />
              </g>
            </g>
          )}
          {!has && marked && on && (
            <rect
              x={-9.6}
              y={-11.6}
              width={19.2}
              height={23.2}
              rx={3.6}
              fill="none"
              stroke="#9fd0ff"
              strokeWidth={1.6}
              strokeDasharray="3 2"
            />
          )}
        </g>
      )
    })}
  </svg>
)

/** A jar with room for ten: two rows of five, like the windows. */
export const Jar = ({ many, label = false }: { many: number; label?: boolean }) => (
  <svg viewBox="0 0 60 50" className="fly-jar" role="img" aria-label={`A jar with ${many} fireflies`}>
    <defs>
      <Glow />
    </defs>
    <rect x={13} y={2} width={34} height={7} rx={2.4} fill="#b58863" />
    <path
      d="M15 9H45V12Q57 14 57 23V40Q57 48 48 48H12Q3 48 3 40V23Q3 14 15 12Z"
      fill="#ffffff1f"
      stroke="#cfe0ff"
      strokeWidth={1.8}
    />
    {Array.from({ length: many }, (_, i) => (
      <Fly key={i} at={[10.5 + (i % 5) * 9.8, i < 5 ? 23 : 37]} i={i} />
    ))}
    {label && (
      <g>
        <circle cx={50} cy={10} r={9} fill="#ffcf3f" />
        <text x={50} y={14.2} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="#2b2350">
          {many}
        </text>
      </g>
    )}
  </svg>
)
