/** An egg, a box that holds ten of them, a hen, and a nest: everything there is on the egg farm. */

/** White, cream and brown ones, as hens lay them. */
const SHELLS = ['#fff8ea', '#f6d9b6', '#fbe9cf', '#eec197', '#fff1db'] as const
export type Tone = number
const shell = (tone: Tone): string => SHELLS[tone % SHELLS.length]
const EGG = 'M0 -17C8 -17 13 -4 13 4A13 13 0 0 1 -13 4C-13 -4 -8 -17 0 -17Z'

export const Egg = ({ tone }: { tone: Tone }) => (
  <svg viewBox="-15 -19 30 38" aria-hidden="true" className="egg-one">
    <path d={EGG} fill={shell(tone)} stroke="#c79a6b" strokeWidth={1.1} />
    <path
      d="M-7 -2C-7 -7 -4 -11 -2 -12"
      stroke="#fff"
      strokeWidth={2.6}
      strokeLinecap="round"
      fill="none"
      opacity={0.85}
    />
  </svg>
)

type BoxProps = {
  /** So many eggs are in it, from the first place on. */
  have: number
  /** The eggs of each box look a little different. */
  tone?: number
}
const CUPS = Array.from({ length: 10 }, (_, i) => ({ x: 24 + 38 * (i % 5), y: i < 5 ? 25 : 65 }))

/** Seen from above: two rows of five, so that seven is five and two. */
export const Box = ({ have, tone = 0 }: BoxProps) => (
  <svg viewBox="0 0 200 90" aria-hidden="true" className="egg-carton">
    <rect x={1.5} y={1.5} width={197} height={87} rx={13} fill="#a9b7cc" stroke="#7e8fab" strokeWidth={3} />
    <rect x={6} y={5} width={188} height={79} rx={10} fill="#bccadd" />
    {CUPS.map(({ x, y }, i) => (
      <ellipse key={i} cx={x} cy={y + 2} rx={16.5} ry={17.5} fill="#8b9cb9" />
    ))}
    {CUPS.slice(0, have).map(({ x, y }, i) => (
      <g key={i} transform={`translate(${x} ${y})`}>
        <g className="egg-in">
          <path d={EGG} fill={shell(i * 2 + tone + (i > 4 ? 1 : 0))} stroke="#c79a6b" strokeWidth={1.1} />
          <path d="M-7 -2C-7 -7 -4 -11 -2 -12" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" fill="none" />
        </g>
      </g>
    ))}
  </svg>
)

const HENS = [
  { body: '#fffaf0', wing: '#f0e3cd', line: '#d9c4a2' },
  { body: '#c9783f', wing: '#a95f2c', line: '#8d4c20' },
  { body: '#f0b45a', wing: '#d99636', line: '#b97a22' },
] as const

/** A hen that sits. */
export const Hen = ({ look, glad = false }: { look: number; glad?: boolean }) => {
  const { body, wing, line } = HENS[look % HENS.length]
  return (
    <svg viewBox="0 0 120 104" aria-hidden="true" className={`egg-hen ${glad ? 'is-glad' : ''}`}>
      <path d="M22 62C8 52 4 34 10 22C20 26 26 34 34 42Z" fill={wing} stroke={line} strokeWidth={2} />
      <path
        d="M34 42C48 50 62 46 70 30C74 20 82 14 91 15C103 16 109 27 107 38C104 52 106 62 100 76C92 94 74 101 54 100C32 99 18 86 18 66C18 54 24 44 34 42Z"
        fill={body}
        stroke={line}
        strokeWidth={2}
      />
      <path d="M40 62C50 58 66 60 72 70C66 84 46 86 38 76C35 71 36 65 40 62Z" fill={wing} />
      <path d="M79 17C76 8 83 4 87 9C89 1 97 2 97 9C103 6 107 12 102 19C95 14 86 13 79 17Z" fill="#e5484d" />
      <path d="M105 27L118 32L105 38Z" fill="#f7a928" />
      <path d="M101 39C107 39 109 48 104 51C99 49 98 42 101 39Z" fill="#e5484d" />
      {glad ? (
        <path d="M88 29Q92 24 96 29" stroke="#3a2a3c" strokeWidth={3} strokeLinecap="round" fill="none" />
      ) : (
        <circle cx={92} cy={28} r={3.6} fill="#3a2a3c" />
      )}
      <circle cx={87} cy={37} r={4} fill="#ff9d8a" opacity={0.6} />
    </svg>
  )
}

/** How the shell breaks, a little more with each thing she has done. */
const CRACKS = [
  'M-3 -16L1 -11L-4 -7',
  'M-4 -7L2 -3L-3 1',
  'M2 -3L8 -1L12 -4',
  'M-3 1L-8 -1L-12 2',
  'M-3 1L3 5L-1 9',
] as const

/** The one egg that is not for sale. */
export const NestEgg = ({ cracks }: { cracks: number }) => (
  <svg viewBox="0 0 80 74" aria-hidden="true" className="egg-nest">
    <path d="M6 48Q40 30 74 48L70 60H10Z" fill="#b98538" />
    <g transform="translate(40 32) scale(1.45)">
      <g className="egg-wobbles">
        <path d={EGG} fill="#fdf3dc" stroke="#c79a6b" strokeWidth={1.1} />
        <path d="M6 -6L9 -1M-9 4L-6 8" stroke="#f0cf9c" strokeWidth={3.4} strokeLinecap="round" />
        {CRACKS.slice(0, cracks).map((d) => (
          <path
            key={d}
            d={d}
            fill="none"
            stroke="#7b5836"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </g>
    </g>
    <path d="M2 50Q40 66 78 50Q76 72 58 73H22Q4 72 2 50Z" fill="#d9a350" />
    <path
      d="M6 56L26 66M16 54L44 70M40 60L20 72M74 56L54 66M64 54L40 70M34 62L60 72M70 62L50 72"
      stroke="#b98538"
      strokeWidth={2.4}
      strokeLinecap="round"
    />
  </svg>
)

/** The two halves of the shell, when the chick is out. */
export const Shells = () => (
  <svg viewBox="-34 -22 68 44" aria-hidden="true" className="egg-shells">
    <path d="M-30 4L-24 -2L-19 4L-13 -3L-8 4C-8 14 -13 19 -19 19S-30 14 -30 4Z" fill="#fdf3dc" stroke="#c79a6b" />
    <path d="M8 6L13 -1L19 5L24 -2L30 5C30 14 25 19 19 19S8 15 8 6Z" fill="#fdf3dc" stroke="#c79a6b" />
  </svg>
)
