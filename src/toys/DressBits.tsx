/** Dressing Up: the small pictures on the buttons, and the weather that falls behind the friends. */
import type { ReactNode } from 'react'
import { COLOURS, type Colour, type Pattern, type Weather } from './dressup'
import { Tile } from './DressInk'

const cloud = 'M14 40C6 40 5 29 14 28C14 17 29 14 34 23C43 19 52 27 48 33C56 34 55 40 49 40Z'
const WEATHER_ART: Record<Weather, { sky: string; art: ReactNode }> = {
  sun: {
    sky: '#8fd3ff',
    art: (
      <>
        <g stroke="#ffd34f" strokeWidth={4.5} strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((turn) => (
            <path key={turn} d="M32 9V14" transform={`rotate(${turn} 32 32)`} />
          ))}
        </g>
        <circle cx={32} cy={32} r={13} fill="#ffd34f" />
      </>
    ),
  },
  rain: {
    sky: '#7f97b8',
    art: (
      <>
        <path d={cloud} fill="#fff" />
        <path d="M20 46l-3 8M32 46l-3 8M44 46l-3 8" stroke="#d5ecff" strokeWidth={4} strokeLinecap="round" />
      </>
    ),
  },
  snow: {
    sky: '#9fc0e6',
    art: (
      <>
        <path d={cloud} fill="#fff" transform="translate(0 -5)" />
        <g fill="#fff">
          <circle cx={19} cy={43} r={3.4} />
          <circle cx={32} cy={48} r={3.4} />
          <circle cx={45} cy={42} r={3.4} />
          <circle cx={24} cy={54} r={2.6} />
          <circle cx={41} cy={55} r={2.6} />
        </g>
      </>
    ),
  },
  wind: {
    sky: '#7cc9e0',
    art: (
      <g fill="none" stroke="#fff" strokeWidth={4.5} strokeLinecap="round">
        <path d="M10 27H37C46 27 46 15 38 16C34 16 33 20 35 22" />
        <path d="M10 37H47C55 37 55 48 47 47" />
        <path d="M16 47H32" />
      </g>
    ),
  },
  night: {
    sky: '#2b2f78',
    art: (
      <>
        <path d="M34 14A18 18 0 1 0 50 40A15 15 0 1 1 34 14Z" fill="#ffe9a6" />
        <g fill="#fff6cf">
          <circle cx={47} cy={18} r={2.4} />
          <circle cx={15} cy={20} r={1.9} />
          <circle cx={53} cy={28} r={1.6} />
        </g>
      </>
    ),
  },
}

/** A round window on the weather. */
export function WeatherWindow({ weather }: { weather: Weather }) {
  const { sky, art } = WEATHER_ART[weather]
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx={32} cy={32} r={30} fill={sky} />
      {art}
      <circle cx={32} cy={32} r={29} fill="none" stroke="#fff" strokeWidth={5} />
    </svg>
  )
}

/** So many drops, flakes or leaves. */
const MANY: Partial<Record<Weather, number>> = { rain: 18, snow: 22, wind: 9 }
/** The weather outside. Small pieces that only move, so that it costs next to nothing. */
export function WeatherBits({ weather }: { weather: Weather }) {
  return (
    <span className={`dressup-bits ${weather}`} aria-hidden="true">
      {Array.from({ length: MANY[weather] ?? 0 }, (_, i) => (
        <i
          key={i}
          style={{ '--i': i, '--x': ((i * 37) % 97) / 97, '--y': ((i * 59) % 89) / 89 } as React.CSSProperties}
        />
      ))}
    </span>
  )
}

/** A blob of paint. */
export function PotArt({ colour }: { colour: Colour }) {
  const [main, deep, light] = COLOURS[colour]
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M24 4C33 2 42 9 43 18C46 27 42 38 33 42C25 47 13 45 8 37C2 30 3 18 10 11C14 6 19 5 24 4Z"
        fill={main}
        stroke={deep}
        strokeWidth={2.5}
      />
      <path d="M14 18C16 12 22 10 27 10" fill="none" stroke={light} strokeWidth={4.5} strokeLinecap="round" />
    </svg>
  )
}

/** A piece of cloth with a pattern. */
export function ClothArt({ pattern }: { pattern: Pattern }) {
  const id = `dressup-cloth-${pattern}`
  const edge =
    'M4 7l4 -3 4 3 4 -3 4 3 4 -3 4 3 4 -3 4 3 4 -3 4 3V41l-4 3 -4 -3 -4 3 -4 -3 -4 3 -4 -3 -4 3 -4 -3 -4 3 -4 -3Z'
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <Tile id={id} paint={{ colour: 'blue', pattern }} />
      </defs>
      <path d={edge} fill={COLOURS.blue[0]} />
      {pattern !== 'plain' && <path d={edge} fill={`url(#${id})`} />}
      <path d={edge} fill="none" stroke={COLOURS.blue[1]} strokeWidth={1.5} />
    </svg>
  )
}

export const BrushArt = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path d="M9 24H35V38Q35 44 29 44H15Q9 44 9 38Z" fill="#ffb13c" />
    <ellipse cx={22} cy={24} rx={13} ry={4.6} fill="#f0555b" />
    <path d="M24 24L37 6" stroke="#b57b45" strokeWidth={5} strokeLinecap="round" />
    <path d="M20.500 27.500L27 18L31 21L24 29Q20 31 20.500 27.500Z" fill="#ffe3b0" />
    <path d="M9 30Q12 36 15 30V25H9Z" fill="#f0555b" />
  </svg>
)

const ROUND = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

export const CameraArt = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path d="M8 15H15L18 9H30L33 15H40Q44 15 44 19V36Q44 40 40 40H8Q4 40 4 36V19Q4 15 8 15Z" fill="currentColor" />
    <circle cx={24} cy={27} r={9.5} fill="#fff" />
    <circle cx={24} cy={27} r={6} fill="#4d96ff" />
    <circle cx={22} cy={25} r={2} fill="#fff" />
  </svg>
)
export const DiceArt = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <rect x={7} y={7} width={34} height={34} rx={9} fill="currentColor" transform="rotate(-8 24 24)" />
    <g fill="#fff">
      <circle cx={16} cy={18} r={3.5} />
      <circle cx={32} cy={15} r={3.5} />
      <circle cx={24} cy={24} r={3.5} />
      <circle cx={17} cy={33} r={3.5} />
      <circle cx={33} cy={30} r={3.5} />
    </g>
  </svg>
)
export const UndoArt = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path d="M18 10L8 20L18 30M9 20H29Q40 20 40 30Q40 39 29 39H20" {...ROUND} />
  </svg>
)
/** An empty coat hanger: everything off. */
export const HangerArt = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path
      d="M19 13Q19 7 24.500 7Q30 7 30 12.500Q30 16 24 19V22L42 34Q44 38 40 38H8Q4 38 6 34L24 22"
      {...ROUND}
      strokeWidth={4.5}
    />
  </svg>
)
