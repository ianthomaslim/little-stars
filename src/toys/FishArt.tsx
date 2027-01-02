/** The drawings for the Fish Tank: a fish as she made it, and its parts on the buttons. */
import { memo, useId } from 'react'
import { pathOf, type Stroke } from './fishpaint'
import {
  ANATOMY,
  PAINT,
  TAIL_PATHS,
  VIEW,
  type Anatomy,
  type Extra,
  type Eyes,
  type Fish,
  type Paint,
  type Pattern,
  type Tail,
} from './fish'

const INK = '#2f2b45'
const RAINBOW = ['#ff6b63', '#ffa347', '#ffd94d', '#63d17a', '#5aa2ff', '#a883ff']

const viewBox = `${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`

/** A colour as a filling: across the body from its back to its belly, or the whole rainbow from front to back. */
function Filling({ id, paint, across = false }: { id: string; paint: Paint; across?: boolean }) {
  if (paint === 'rainbow')
    return (
      <linearGradient id={id} x1={0} y1={0} x2={across ? 0 : 1} y2={across ? 1 : 0}>
        {RAINBOW.map((colour, i) => (
          <stop key={colour} offset={i / (RAINBOW.length - 1)} stopColor={colour} />
        ))}
      </linearGradient>
    )
  return (
    <linearGradient id={id} x1={0} y1={0} x2={0} y2={1}>
      <stop offset={0.25} stopColor={PAINT[paint].light} />
      <stop offset={1} stopColor={PAINT[paint].deep} />
    </linearGradient>
  )
}

const HEART = 'M0 3.6C-7 -1 -5 -6 -2 -5.6 -.8 -5.4 0 -4 0 -3.4 0 -4 .8 -5.4 2 -5.6 5 -6 7 -1 0 3.6z'
const STAR = 'M0 -6 1.7 -2.1 5.9 -1.8 2.7 .9 3.7 5 0 2.8 -3.7 5 -2.7 .9 -5.9 -1.8 -1.7 -2.1z'
/** Where spots, hearts and stars sit, away from the eye and the mouth: x, y and size. */
const SPOTS: [number, number, number][] = [
  [40, 48, 1.1],
  [52, 32, 0.9],
  [55, 66, 1.2],
  [68, 24, 0.75],
  [67, 47, 1],
  [74, 78, 0.8],
  [38, 64, 0.7],
  [83, 63, 0.75],
  [54, 84, 0.6],
  [50, 14, 0.6],
  [72, 8, 0.6],
]

/** The pattern, in the second colour, over a body that it is cut to. */
export function PatternArt({ pattern, fill }: { pattern: Pattern; fill: string }) {
  switch (pattern) {
    case 'plain':
      return null
    case 'stripes':
      return (
        <g fill="none" stroke={fill} strokeWidth={7.5}>
          <path d="M34 0q9 52 0 104M50 0q9 52 0 104M66 0q9 52 0 104" />
        </g>
      )
    case 'spots':
      return (
        <g fill={fill}>
          {SPOTS.map(([x, y, s]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={6 * s} />
          ))}
        </g>
      )
    case 'zigzag':
      return (
        <g fill="none" stroke={fill} strokeWidth={6} strokeLinejoin="round">
          <path d="M14 40l11 -12 11 12 11 -12 11 12 11 -12 9 10M14 62l11 -12 11 12 11 -12 11 12 11 -12 9 10M14 84l11 -12 11 12 11 -12 11 12 11 -12 9 10" />
        </g>
      )
    case 'scales':
      return (
        <g fill="none" stroke={fill} strokeWidth={2.8}>
          {[14, 26, 38, 50, 62, 74, 86].map((y, row) => (
            <path key={y} d={`M${row % 2 ? 19 : 25} ${y}${'q-9 6 0 12m12 -12'.repeat(5)}`} />
          ))}
        </g>
      )
    case 'hearts':
    case 'stars':
      return (
        <g fill={fill}>
          {SPOTS.map(([x, y, s]) => (
            <path
              key={`${x}-${y}`}
              d={pattern === 'hearts' ? HEART : STAR}
              transform={`translate(${x} ${y}) scale(${s * 1.35})`}
            />
          ))}
        </g>
      )
    case 'half':
      return <path d="M0 0H58q-9 13 0 26t0 26 0 26 0 26H0z" fill={fill} />
  }
}

export function EyeArt({ eyes, x, y, r }: { eyes: Eyes; x: number; y: number; r: number }) {
  const line = { fill: 'none', stroke: INK, strokeWidth: r * 0.32, strokeLinecap: 'round' as const }
  if (eyes === 'sleepy')
    return (
      <g transform={`translate(${x} ${y})`}>
        <circle r={r} fill="#fff" />
        <circle cx={r * 0.24} cy={r * 0.26} r={r * 0.5} fill={INK} />
        <path d={`M${-r} 0a${r} ${r} 0 0 1 ${r * 2} 0z`} fill="#000" opacity={0.28} />
        <path d={`M${-r} 0h${r * 2}`} {...line} />
      </g>
    )
  const big = eyes === 'big' ? 1.35 : 1
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r * big} fill="#fff" />
      <circle cx={r * 0.2} cy={r * 0.06} r={r * 0.62 * (eyes === 'big' ? 0.95 : 1)} fill={INK} />
      <circle cx={r * 0.42} cy={r * -0.22} r={r * 0.22} fill="#fff" />
      {eyes === 'lashes' && (
        <path
          d={`M${r * -0.86} ${r * -0.62}l${r * -0.42} ${r * -0.4}M${r * -0.3} ${r * -1.02}l${r * -0.2} ${r * -0.52}M${r * 0.36} ${r * -1}l${r * 0.16} ${r * -0.54}`}
          {...line}
          strokeWidth={r * 0.26}
        />
      )}
    </g>
  )
}

/** What it wears, drawn around 0, 0: hats stand on it, glasses and a moustache sit there. */
export function ExtraArt({ extra }: { extra: Extra }) {
  switch (extra) {
    case 'none':
      return null
    case 'crown':
      return (
        <g>
          <path
            d="M-14 1 -16 -15 -7.5 -8 0 -19 7.5 -8 16 -15 14 1z"
            fill="#ffcf33"
            stroke="#e39c12"
            strokeWidth={1.6}
          />
          <circle cy={-5} r={2.4} fill="#ff5a7a" />
          <circle cx={-8.5} cy={-4} r={1.7} fill="#4db4ff" />
          <circle cx={8.5} cy={-4} r={1.7} fill="#4db4ff" />
        </g>
      )
    case 'bow':
      return (
        <g transform="translate(0 -4)">
          <path d="M0 0C-6 -11 -18 -11 -17 0 -18 11 -6 11 0 0z" fill="#ff5a9a" />
          <path d="M0 0C6 -11 18 -11 17 0 18 11 6 11 0 0z" fill="#ff5a9a" />
          <circle r={4.6} fill="#d93a7c" />
        </g>
      )
    case 'partyhat':
      return (
        <g>
          <path d="M-12 2Q0 6 12 2L1 -25z" fill="#4db4ff" />
          <path
            d="M-9.6 -3.4Q0 .4 9.6 -3.4L7.4 -8.8Q0 -5.6 -7.6 -8.8zM-5 -14.6Q0 -12.6 5.2 -14.6L3 -20Q0 -19 -2.6 -20z"
            fill="#ffe066"
          />
          <circle cx={1} cy={-26} r={4} fill="#ff5a7a" />
        </g>
      )
    case 'glasses':
      return (
        <g fill="none" stroke="#e0344e" strokeWidth={3.4}>
          <circle r={12.5} fill="#ffffff" fillOpacity={0.2} />
          <path d="M-12.5 -2Q-26 -9 -38 -4M12 -4q4 -3 7 -2" strokeLinecap="round" />
        </g>
      )
    case 'moustache':
      return (
        <path
          d="M0 0C-4 -7 -14 -6 -17 0 -19 4 -23 4 -25 1 -25 9 -12 11 0 3 6 8 14 7 16 1 13 3 11 2 9 -1 7 -5 2 -5 0 0z"
          fill="#4a3226"
        />
      )
    case 'lamp':
      return (
        <g>
          <path d="M0 2Q2 -22 22 -18" fill="none" stroke="#33364f" strokeWidth={2.6} strokeLinecap="round" />
          <circle cx={24} cy={-15} r={11} fill="#fff6b0" opacity={0.45} />
          <circle cx={24} cy={-15} r={6} fill="#ffe94d" />
        </g>
      )
    case 'flower':
      return (
        <g transform="translate(0 -5)">
          {[0, 72, 144, 216, 288].map((turn) => (
            <circle key={turn} r={5} cx={0} cy={-6.6} transform={`rotate(${turn})`} fill="#ff7fb4" />
          ))}
          <circle r={4.4} fill="#ffd94d" />
        </g>
      )
  }
}

/** Where each thing to wear goes on this shape. */
const wornAt = (extra: Extra, { eye, mouth, top }: Anatomy): string =>
  extra === 'glasses'
    ? `translate(${eye[0]} ${eye[1]}) scale(${eye[2] / 9})`
    : extra === 'moustache'
      ? `translate(${mouth[0] - 6} ${mouth[1] - 5}) scale(0.8)`
      : `translate(${top[0]} ${top[1] + 2}) rotate(${top[2]})`

/** What she has painted. In the colours of the rainbow, a line changes from the tail to the head. */
function Painted({ strokes, id }: { strokes: readonly Stroke[]; id: string }) {
  return (
    <>
      {strokes.some(({ c }) => c === 'rainbow') && (
        <linearGradient id={`${id}r`} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={116} y2={0}>
          {[...RAINBOW, ...RAINBOW].map((colour, i, all) => (
            <stop key={i} offset={i / (all.length - 1)} stopColor={colour} />
          ))}
        </linearGradient>
      )}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {strokes.map(({ c, w, p }, i) => (
          <path key={i} d={pathOf(p)} strokeWidth={w} stroke={c === 'rainbow' ? `url(#${id}r)` : PAINT[c].light} />
        ))}
      </g>
    </>
  )
}

/** The plates of a turtle's shell, and the edge of it. */
const PLATES = 'M28 60L36 42 50 34 66 40 76 58M36 42L26 30M50 34V20M66 40L76 30M42 69L50 52 62 68M50 52V34'

/** The spikes of a puffer fish, all round it. */
const SPIKES = Array.from({ length: 16 }, (_, i) => {
  const turn = (i / 16) * Math.PI * 2
  const at = (a: number, r: number) => `${(66 + Math.cos(a) * r).toFixed(1)} ${(52 + Math.sin(a) * r).toFixed(1)}`
  return `M${at(turn - 0.12, 32)}L${at(turn, 42)} ${at(turn + 0.12, 32)}z`
}).join('')

/**
 * A fish. Its tail is a layer of its own, so that it can wag without the rest being drawn again: whoever shows the
 * fish moves `.tank-tail`.
 */
export const FishArt = memo(function FishArt({
  fish,
  className,
}: {
  fish: Omit<Fish, 'id' | 'name'>
  className?: string
}) {
  const id = useId()
  const shape = ANATOMY[fish.body]
  const { eye, mouth, side, joint, own } = shape
  const { drawn } = fish
  const tailAt = `translate(${joint[0]} ${joint[1]})${own ? '' : fish.body === 'whale' ? ' rotate(38)' : ' scale(1.24)'}`
  const second = `url(#${id}s)`
  const pct = (n: number) => `${(n * 100).toFixed(2)}%`
  return (
    <span className={`tank-fish ${className ?? ''}`} aria-hidden="true">
      <svg
        className="tank-tail"
        viewBox={viewBox}
        style={{ transformOrigin: `${pct((joint[0] - VIEW.x) / VIEW.w)} ${pct((joint[1] - VIEW.y) / VIEW.h)}` }}
      >
        <defs>
          <Filling id={`${id}t`} paint={fish.second} across />
        </defs>
        <g transform={tailAt}>
          {own ? <path d={own} fill={`url(#${id}t)`} /> : <TailArt tail={fish.tail} fill={`url(#${id}t)`} />}
        </g>
        {drawn.length > 0 && (
          <>
            <clipPath id={`${id}w`}>
              <path d={own ?? TAIL_PATHS[fish.tail]} transform={tailAt} />
            </clipPath>
            <g clipPath={`url(#${id}w)`}>
              <Painted strokes={drawn} id={`${id}t`} />
            </g>
          </>
        )}
      </svg>
      <svg className="tank-body" viewBox={viewBox}>
        <defs>
          <Filling id={`${id}b`} paint={fish.colour} />
          <Filling id={`${id}s`} paint={fish.second} across />
          <clipPath id={`${id}c`}>
            <path d={shape.body} />
          </clipPath>
          {drawn.length > 0 && (
            <clipPath id={`${id}a`}>
              <path d={shape.body} />
              <path d={shape.fins} />
            </clipPath>
          )}
        </defs>
        {fish.body === 'puffer' && <path d={SPIKES} fill={second} />}
        <path d={shape.fins} fill={second} />
        <path d={shape.body} fill={`url(#${id}b)`} />
        <g clipPath={`url(#${id}c)`}>
          <PatternArt pattern={fish.pattern} fill={second} />
          {(fish.body === 'shark' || fish.body === 'whale') && (
            <path
              d={fish.body === 'shark' ? 'M20 56Q70 70 120 55V90H20z' : 'M20 66Q70 76 120 62V95H20z'}
              fill="#fff"
              opacity={0.82}
            />
          )}
          {fish.body === 'turtle' && (
            <path d={PLATES} fill="none" stroke="#1b2350" strokeOpacity={0.2} strokeWidth={3} strokeLinejoin="round" />
          )}
          <ellipse cx={68} cy={24} rx={34} ry={9} fill="#fff" opacity={0.28} />
          <ellipse cx={64} cy={92} rx={46} ry={14} fill="#1b2350" opacity={0.1} />
        </g>
        {drawn.length > 0 && (
          <g clipPath={`url(#${id}a)`}>
            <Painted strokes={drawn} id={`${id}b`} />
          </g>
        )}
        {fish.body === 'shark' && (
          <path d="M80 44q-4 7 0 14M75 45q-4 6 0 12" fill="none" stroke={INK} strokeOpacity={0.4} strokeWidth={2} />
        )}
        {!own && (
          <path
            d="M0 0C-9 -8 -22 -4 -24 8 -14 14 -4 10 0 0z"
            transform={`translate(${side[0]} ${side[1]})`}
            fill={second}
            stroke="#1b2350"
            strokeOpacity={0.14}
            strokeWidth={1.4}
          />
        )}
        <circle cx={eye[0] - 5} cy={eye[1] + eye[2] * 2} r={4.6} fill="#ff6f91" opacity={0.42} />
        <EyeArt eyes={fish.eyes} x={eye[0]} y={eye[1]} r={eye[2]} />
        <path
          d={
            fish.body === 'puffer'
              ? `M${mouth[0] - 7} ${mouth[1]}a4 4.6 0 1 0 8 0a4 4.6 0 1 0 -8 0z`
              : `M${mouth[0] - 13} ${mouth[1] + 1}q6 7 12 0`
          }
          fill={fish.body === 'puffer' ? INK : 'none'}
          stroke={INK}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        <g transform={wornAt(fish.extra, shape)}>
          <ExtraArt extra={fish.extra} />
        </g>
      </svg>
    </span>
  )
})

export function TailArt({ tail, fill }: { tail: Tail; fill: string }) {
  return (
    <>
      <path d={TAIL_PATHS[tail]} fill={fill} />
      <path
        d="M-8 0H-22M-9 -5 -21 -13M-9 5 -21 13"
        stroke="#1b2350"
        strokeOpacity={0.16}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </>
  )
}

/** A colour for the body, on a button: a drop of paint. */
export function PaintArt({ paint }: { paint: Paint }) {
  const id = useId()
  return (
    <svg viewBox="-20 -20 40 40" aria-hidden="true">
      <Filling id={id} paint={paint} />
      <circle r={17} fill={`url(#${id})`} stroke="#1b2350" strokeOpacity={0.16} strokeWidth={1.6} />
      <ellipse cx={-5} cy={-8} rx={6.5} ry={3.6} transform="rotate(-28)" fill="#fff" opacity={0.5} />
    </svg>
  )
}

/** A colour for the fins and the tail, on a button: a tail of that colour. */
export function FinArt({ paint, tail }: { paint: Paint; tail: Tail }) {
  const id = useId()
  return (
    <svg viewBox="-43 -31 50 62" aria-hidden="true">
      <Filling id={id} paint={paint} across />
      <g stroke="#1b2350" strokeOpacity={0.16} strokeWidth={1.6}>
        <TailArt tail={tail} fill={`url(#${id})`} />
      </g>
    </svg>
  )
}

/** Eyes on a button: on a round piece of her fish, or the white in them could not be seen. */
export function LooksArt({ eyes, paint }: { eyes: Eyes; paint: Paint }) {
  const id = useId()
  return (
    <svg viewBox="-20 -20 40 40" aria-hidden="true">
      <Filling id={id} paint={paint} />
      <circle r={18} fill={`url(#${id})`} stroke="#1b2350" strokeOpacity={0.16} strokeWidth={1.6} />
      <EyeArt eyes={eyes} x={0} y={1} r={9.5} />
    </svg>
  )
}

/** A pattern on a button: a round piece of her fish. */
export function SwatchArt({ pattern, colour, second }: { pattern: Pattern; colour: Paint; second: Paint }) {
  const id = useId()
  return (
    <svg viewBox="28 24 56 56" aria-hidden="true">
      <Filling id={`${id}b`} paint={colour} />
      <Filling id={`${id}s`} paint={second} across />
      <clipPath id={`${id}c`}>
        <circle cx={56} cy={52} r={26} />
      </clipPath>
      <g clipPath={`url(#${id}c)`}>
        <path d="M28 24h56v56H28z" fill={`url(#${id}b)`} />
        <PatternArt pattern={pattern} fill={`url(#${id}s)`} />
      </g>
      <circle cx={56} cy={52} r={26} fill="none" stroke="#1b2350" strokeOpacity={0.16} strokeWidth={2} />
    </svg>
  )
}
