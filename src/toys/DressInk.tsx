/** Dressing Up: cloth. Every piece is cut out of a colour, with a pattern on it if she likes, and light from above. */
import { Fragment } from 'react'
import { COLOURS, PARTS, type Colour, type Paint, type Paints, type Pattern } from './dressup'
import type { Ink } from './dressink'
import { heartPath, starPath } from './dressshape'

/** What goes on a colour: white shows on most of them. */
const MOTIF: Record<Colour, string> = {
  red: '#fff',
  orange: '#fff6dd',
  yellow: '#ff9450',
  green: '#fbffdc',
  blue: '#fff',
  purple: '#fff3b8',
  pink: '#fff',
  brown: '#ffe9c2',
  white: '#79b4ff',
  black: '#ffe27a',
}
const ON_WHITE: Partial<Record<Pattern, string>> = { hearts: '#ff7d9d', flowers: '#ff97c8', stars: '#ffc42e' }
const RAINBOW = ['#ff6b70', '#ffae52', '#ffe061', '#7fd68a', '#6db4ff', '#b995f5']

/** One tile of a pattern. */
export function Tile({ id, paint: { colour, pattern } }: { id: string; paint: Paint }) {
  const on = (colour === 'white' && ON_WHITE[pattern]) || MOTIF[colour]
  const [, deep] = COLOURS[colour]
  const tile = (size: number, children: React.ReactNode, turn = 0) => (
    <pattern
      id={id}
      width={size}
      height={size}
      patternUnits="userSpaceOnUse"
      patternTransform={turn ? `rotate(${turn})` : undefined}
    >
      {children}
    </pattern>
  )
  switch (pattern) {
    case 'plain':
      return null
    case 'dots':
      return tile(
        15,
        <g fill={on}>
          <circle cx={3.75} cy={3.75} r={2.6} />
          <circle cx={11.25} cy={11.25} r={2.6} />
        </g>,
      )
    case 'stripes':
      return tile(15, <rect width={15} height={6.5} y={2} fill={on} />)
    case 'checks':
      return tile(
        16,
        <g fill={on} fillOpacity={0.5}>
          <rect width={8} height={16} />
          <rect width={16} height={8} />
        </g>,
      )
    case 'stars':
      return tile(
        22,
        <g fill={on}>
          <path d={starPath(5.5, 6, 4.9, 8)} />
          <path d={starPath(16.5, 17, 4.9, -12)} />
        </g>,
      )
    case 'hearts':
      return tile(
        20,
        <g fill={on}>
          <path d={heartPath(5, 5, 3.9)} />
          <path d={heartPath(15, 15, 3.9)} />
        </g>,
      )
    case 'flowers':
      return tile(
        24,
        [
          [6, 6],
          [18, 18],
        ].map(([x, y]) => (
          <g key={x}>
            {[0, 72, 144, 216, 288].map((turn) => (
              <circle key={turn} cx={x} cy={y - 3.1} r={2.5} fill={on} transform={`rotate(${turn} ${x} ${y})`} />
            ))}
            <circle cx={x} cy={y} r={2} fill={colour === 'yellow' ? '#fff' : '#ffc42e'} />
          </g>
        )),
      )
    case 'batik':
      // Kawung: four fruits of the sugar palm round a middle.
      return tile(
        22,
        <g>
          <rect width={22} height={22} fill={deep} fillOpacity={0.55} />
          {[0, 90, 180, 270].map((turn) => (
            <g key={turn} transform={`rotate(${turn} 11 11)`}>
              <ellipse cx={11} cy={5.2} rx={3.5} ry={4.9} fill={on} />
              <path d="M11 2.6v4.6" stroke={deep} strokeWidth={1.1} strokeLinecap="round" />
            </g>
          ))}
          <g fill={on}>
            <circle r={1.3} />
            <circle cx={22} r={1.3} />
            <circle cy={22} r={1.3} />
            <circle cx={22} cy={22} r={1.3} />
          </g>
        </g>,
        45,
      )
    case 'rainbow':
      return tile(
        60,
        RAINBOW.map((band, i) => <rect key={band} y={i * 10} width={60} height={10.2} fill={band} />),
        -14,
      )
  }
}

/** The light that falls on a cloth, in its own colours: from the side, on something round, and on a wide hem. */
function Light({ id, colour }: { id: string; colour: Colour }) {
  const [, deep, light] = COLOURS[colour]
  return (
    <>
      <linearGradient id={`${id}-side`} x1="0" x2="1">
        <stop offset="0" stopColor={light} stopOpacity={0.42} />
        <stop offset="0.4" stopColor={light} stopOpacity={0} />
        <stop offset="0.58" stopColor={deep} stopOpacity={0} />
        <stop offset="1" stopColor={deep} stopOpacity={0.6} />
      </linearGradient>
      <linearGradient id={`${id}-foot`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0.45" stopColor={deep} stopOpacity={0} />
        <stop offset="1" stopColor={deep} stopOpacity={0.5} />
      </linearGradient>
      <radialGradient id={`${id}-ball`} cx="0.36" cy="0.28" r="0.8">
        <stop offset="0" stopColor={light} stopOpacity={0.85} />
        <stop offset="0.5" stopColor={light} stopOpacity={0} />
        <stop offset="0.6" stopColor={deep} stopOpacity={0} />
        <stop offset="1" stopColor={deep} stopOpacity={0.65} />
      </radialGradient>
    </>
  )
}

/** The patterns and shades of something that is drawn with these names. */
export const Tiles = ({ ids, paints }: { ids: string; paints: Paints }) => (
  <>
    {PARTS.map((part) => (
      <Fragment key={part}>
        <Tile id={`${ids}-${part}`} paint={paints[part]} />
        <Light id={`${ids}-${part}`} colour={paints[part].colour} />
      </Fragment>
    ))}
  </>
)

type CutProps = {
  d: string
  ink: Ink
  /** How the light falls on it: from the side, as on a ball, or not at all. */
  light?: 'side' | 'ball' | 'foot' | 'none'
  opacity?: number
  transform?: string
  evenodd?: boolean
}

/** One piece of cloth. */
export function Cut({ d, ink, light = 'side', opacity, transform, evenodd }: CutProps) {
  const fillRule = evenodd ? 'evenodd' : undefined
  return (
    <g data-part={ink.part} opacity={opacity} transform={transform}>
      <path d={d} fill={ink.main} fillRule={fillRule} />
      {ink.fill && <path d={d} fill={ink.fill} fillRule={fillRule} />}
      {light !== 'none' && <path d={d} fill={`url(#${ink.shade}-${light})`} fillRule={fillRule} />}
    </g>
  )
}

/** A seam or a fold. */
export const Seam = ({
  d,
  ink,
  wide = 1.8,
  opacity = 0.55,
}: {
  d: string
  ink: Ink
  wide?: number
  opacity?: number
}) => (
  <path
    d={d}
    fill="none"
    stroke={ink.deep}
    strokeWidth={wide}
    strokeLinecap="round"
    strokeLinejoin="round"
    opacity={opacity}
    data-part={ink.part}
  />
)
