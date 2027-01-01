/**
 * What is drawn for the tadpoles who look for their mother. They really do change like this: first the back legs come,
 * then the front ones, then the tail goes. Everybody looks to the right. In the pond the water begins at 104 of 300.
 */
import type { ReactNode } from 'react'
import { Figure } from '../Figure'

type Look = 'asking' | 'glad'
/** How far they have grown: no legs, two legs, or four legs and only a short tail. */
type Grown = 'tail' | 'two' | 'four'
const TONES: Record<Grown, { skin: string; limb: string; tail: string }> = {
  tail: { skin: '#3f4663', limb: '#2f3550', tail: '#59617f' },
  two: { skin: '#3f5a5c', limb: '#2f4749', tail: '#5f7f7e' },
  four: { skin: '#3f8a56', limb: '#2f7045', tail: '#62a877' },
}
const TAILS: Record<Grown, string> = {
  tail: 'M-8 -11C-28 -12 -36 6 -50 -2 -60 -8 -68 -4 -74 2 -62 2 -58 14 -46 14 -32 14 -26 12 -8 12z',
  two: 'M-8 -11C-26 -12 -34 6 -46 -2 -54 -7 -60 -4 -66 2 -56 2 -52 13 -42 13 -30 14 -24 12 -8 12z',
  four: 'M-10 -9C-20 -8 -26 0 -36 0 -28 8 -20 10 -10 9z',
}

/** One of them, with the middle of the head at 0, 0. */
const tadpole = (grown: Grown, look: Look) => {
  const { skin, limb, tail } = TONES[grown]
  const line = (d: string, tone: string) => (
    <path d={d} stroke={tone} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  )
  return (
    <>
      {grown !== 'tail' && line('M-10 8L-8 24 -22 28M-22 28l-7 -3M-22 28l-6 4', limb)}
      {grown === 'four' && line('M12 8L18 22 28 22', limb)}
      <path d={TAILS[grown]} fill={tail} />
      {grown !== 'tail' && line('M-14 8L-20 22 -35 22M-35 22l-7 -4M-35 22l-6 5', skin)}
      <ellipse rx={23} ry={19} fill={skin} />
      {grown === 'four' && line('M2 12L4 27 15 30', skin)}
      <ellipse cx={-7} cy={-10} rx={7} ry={4} fill="#fff" opacity={0.2} transform="rotate(-24 -7 -10)" />
      {[1, 15].map((x) => (
        <g key={x}>
          <circle cx={x} cy={-4} r={6.6} fill="#fff" />
          <circle cx={x + 1.6} cy={-4.4} r={3.8} fill="#1d1a2b" />
          <circle cx={x + 3} cy={-6} r={1.3} fill="#fff" />
        </g>
      ))}
      <ellipse cx={-6} cy={6} rx={4.4} ry={3} fill="#f48fa0" />
      {look === 'asking' ? (
        <ellipse cx={10} cy={9} rx={3} ry={3.6} fill="#ffb3bd" />
      ) : (
        <path d="M3 6h15q-1 9 -7.500 9T3 6z" fill="#ffb3bd" />
      )}
    </>
  )
}
/** Where the five of them are: x, y, size and how far they look up. */
const FIVE = [
  [86, 30, 0.8, -6],
  [176, 34, 0.9, -12],
  [68, 78, 0.9, 4],
  [150, 88, 1.15, -6],
  [226, 84, 0.8, -14],
] as const
const school = (grown: Grown, look: Look) =>
  FIVE.map(([x, y, size, tilt]) => (
    <g key={x} transform={`translate(${x} ${y}) rotate(${tilt}) scale(${size})`}>
      {tadpole(grown, look)}
    </g>
  ))

/** A leaf of a water lily, as it lies on the water; its stalk goes down to the bottom. */
const pad = (
  <>
    <path d="M70 14Q78 60 62 104" stroke="#5aa564" strokeWidth={5} strokeLinecap="round" fill="none" />
    <ellipse cx={70} cy={15} rx={68} ry={11} fill="#3f9a52" />
    <path d="M70 12L112 2.500Q138 7 138 12 134 22 70 22 6 22 2 12 8 1 70 1 86 1 98 2.500z" fill="#6cc46a" />
    <path d="M70 12L24 7M70 12L30 18M70 12L104 19" stroke="#4fac58" strokeWidth={2.4} strokeLinecap="round" />
  </>
)

const note = (x: number, y: number, size: number, tone: string) => (
  <g transform={`translate(${x} ${y}) scale(${size})`} fill={tone}>
    <ellipse cx={0} cy={30} rx={8} ry={6} transform="rotate(-18 0 30)" />
    <path d="M5 29V0Q8 10 20 12 18 18 9 14V29z" />
  </g>
)

/** A young frog, as round and green as their mother. */
const young = (pose: 'sit' | 'cheer') => (
  <svg x={-35} y={-16} width={70} height={105} overflow="visible">
    <Figure who="frog" pose={pose} inside />
  </svg>
)
/** ...on a leaf of its own, which lies on the water at 113. */
const onLeaf = (x: number, size: number) => (
  <g key={x} transform={`translate(${x} ${113 - size * 83}) scale(${size})`}>
    <g transform="translate(-35 76) scale(0.5)">{pad}</g>
    {young('sit')}
  </g>
)
/** ...and swimming. */
const swimming = (x: number, y: number, tilt: number) => (
  <g key={x} transform={`translate(${x} ${y}) rotate(${tilt}) scale(0.78)`}>
    {young('cheer')}
  </g>
)

const eye = (x: number, y: number, r: number, rim: string): ReactNode => (
  <>
    <circle cx={x} cy={y} r={r + 4} fill={rim} />
    <circle cx={x} cy={y} r={r} fill="#fff" />
    <circle cx={x + r * 0.22} cy={y} r={r * 0.62} fill="#1d1a2b" />
    <circle cx={x + r * 0.46} cy={y - r * 0.3} r={r * 0.22} fill="#fff" />
  </>
)

export const KEDOU_ART = {
  kedou: school('tail', 'asking'),
  kedouglad: school('tail', 'glad'),
  kedoutwo: school('two', 'glad'),
  kedoufour: school('four', 'glad'),
  kedoufrogs: [onLeaf(42, 0.72), onLeaf(112, 0.8), onLeaf(182, 0.72), swimming(76, 170, -16), swimming(160, 178, 14)],
  lilypad: pad,
  lotus: (
    <>
      <path
        d="M50 52Q12 54 4 30 22 26 34 34 20 14 30 4 44 10 50 24 56 10 70 4 80 14 66 34 78 26 96 30 88 54 50 52z"
        fill="#f48fb1"
      />
      <path d="M50 52Q30 44 32 20 44 24 50 34 56 24 68 20 70 44 50 52z" fill="#fbc4d6" />
      <path d="M50 52Q40 42 50 26 60 42 50 52z" fill="#fde7ee" />
    </>
  ),
  songnotes: (
    <>
      {note(14, 26, 1, '#7a4fd0')}
      {note(52, 6, 1.2, '#f0569a')}
      {note(92, 30, 0.9, '#ff9a2e')}
    </>
  ),
  /** Mrs Duck bends down to the water to see who is asking. Her feet paddle under it. */
  duckbowed: (
    <>
      <g stroke="#f39a2b" strokeWidth={6} strokeLinecap="round" fill="none">
        <path d="M58 112L50 134M84 112L92 132" />
      </g>
      <path d="M53 130L34 142Q38 148 58 138zM89 128L108 138Q104 146 86 136z" fill="#f39a2b" />
      <path d="M26 74L0 52Q-2 82 20 100z" fill="#96633b" />
      <path
        d="M18 88C18 62 48 62 74 64 90 64 96 44 114 34 130 28 142 38 138 52 130 58 124 66 122 84 120 108 96 122 66 122 38 122 20 110 18 88z"
        fill="#b98256"
      />
      <path d="M138 50C128 58 124 68 122 84 120 104 102 117 80 121 104 106 104 76 120 54z" fill="#d9b48a" />
      <path d="M30 88Q36 70 60 74 80 76 88 92 80 112 58 112 36 110 30 88z" fill="#96633b" />
      <path d="M42 97L68 92 80 99 54 109z" fill="#fff" />
      <path d="M46 98.500L68 94.500 76 99 54 106.500z" fill="#4b8dff" />
      <path d="M19 96Q70 105 121 93C118 110 96 122 66 122 40 122 23 112 19 96z" fill="#5cc3dc" opacity={0.45} />
      <g transform="translate(134 50) rotate(34)">
        <circle r={25} fill="#b98256" />
        <path d="M-24 -6Q-10 -22 20 -14 12 -26 -4 -25 -20 -22 -24 -6z" fill="#96633b" />
        <path d="M20 -8Q36 -9 43 -1 44 6 35 6 26 8 18 5z" fill="#f39a2b" />
        <path d="M22 0Q33 2 42 0" stroke="#c97413" strokeWidth={2.4} strokeLinecap="round" fill="none" />
        <circle cx={7} cy={-7} r={6.5} fill="#fff" />
        <circle cx={8.4} cy={-6.4} r={4} fill="#2b2233" />
        <circle cx={9.8} cy={-8.4} r={1.4} fill="#fff" />
      </g>
    </>
  ),
  /** A goldfish of the kind with very big eyes. */
  goldfish: (
    <>
      <path d="M52 62C26 30 6 26 0 34 10 44 12 54 8 64 4 76 8 92 2 104 20 108 42 94 54 76z" fill="#ffb36b" />
      <path
        d="M44 62Q24 46 8 42M44 68Q26 70 12 72M46 74Q28 88 14 94"
        stroke="#f58a3c"
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
      <path d="M68 36Q72 8 98 6 112 14 112 32z" fill="#ffb36b" />
      <path
        d="M42 68C48 38 78 26 104 28 136 30 156 48 158 68 156 90 134 108 104 108 76 108 50 96 42 68z"
        fill="#ff7f32"
      />
      <path d="M54 84C72 92 110 96 156 76 150 96 130 108 104 108 82 108 64 100 54 84z" fill="#ffd9a8" />
      <path d="M82 96Q74 118 88 124 100 116 102 100z" fill="#ffb36b" />
      <path
        d="M68 56q8 6 0 14M82 48q8 7 0 15M84 70q8 7 0 15"
        stroke="#f0661c"
        strokeWidth={3.4}
        strokeLinecap="round"
        fill="none"
      />
      {eye(146, 42, 15, '#ffa25c')}
      {eye(118, 46, 18, '#ffa25c')}
      <ellipse cx={116} cy={77} rx={7} ry={4.5} fill="#ff5f4a" opacity={0.6} />
      <path d="M134 76q8 8 17 1" stroke="#9c3410" strokeWidth={4} strokeLinecap="round" fill="none" />
    </>
  ),
  /** An old turtle, swimming: all four legs can be counted. */
  oldturtle: (
    <>
      <g fill="#6f9a4c">
        <path d="M118 76Q140 88 150 110 134 118 120 106 108 94 104 82z" />
        <path d="M44 78Q34 98 16 104 12 90 22 78 32 68 42 68z" />
      </g>
      <path d="M22 72L4 78 22 82z" fill="#8fbd62" />
      <path d="M126 66Q142 56 148 40L172 48Q168 74 138 84z" fill="#8fbd62" />
      <path d="M18 74Q34 22 84 20 132 22 138 74 80 90 18 74z" fill="#8a6a3e" />
      <path
        d="M58 36L84 30 108 38 104 58 82 62 62 56zM24 64L40 46 56 58 52 72zM112 60L122 46 134 66 114 72zM66 64L82 68 100 64 98 76H68z"
        fill="#a9854f"
      />
      <path d="M12 72Q80 92 146 72 146 84 128 88 80 98 32 88 12 84 12 72z" fill="#e6cf8d" />
      <g fill="#8fbd62">
        <path d="M100 86Q120 100 122 126 104 132 92 116 82 102 82 90z" />
        <path d="M66 90Q60 114 42 126 32 114 38 100 44 90 50 88z" />
      </g>
      <g transform="translate(164 42)">
        <ellipse rx={25} ry={22} fill="#8fbd62" />
        <path
          d="M-10 -15q6 -5 13 -2M9 -17q6 -2 11 3"
          stroke="#f2f2ea"
          strokeWidth={5}
          strokeLinecap="round"
          fill="none"
        />
        <circle cx={-1} cy={-4} r={5.5} fill="#fff" />
        <circle cx={0.5} cy={-3.4} r={3.4} fill="#1d1a2b" />
        <circle cx={14} cy={-5} r={5} fill="#fff" />
        <circle cx={15.4} cy={-4.4} r={3.2} fill="#1d1a2b" />
        <path d="M2 9q8 6 16 -1" stroke="#42642a" strokeWidth={3.4} strokeLinecap="round" fill="none" />
        <ellipse cx={-10} cy={7} rx={5} ry={3.2} fill="#f0a077" opacity={0.7} />
        <path d="M-20 -6q4 3 3 8" stroke="#6f9a4c" strokeWidth={3} strokeLinecap="round" fill="none" />
      </g>
    </>
  ),
}

const weed = (x: number, y: number, size: number, tone: string) => (
  <g transform={`translate(${x} ${y}) scale(${size})`} stroke={tone} strokeWidth={7} strokeLinecap="round" fill="none">
    <path d="M0 0Q-12 -22 0 -44T-2 -84M13 2Q24 -18 14 -36T20 -62M-13 2Q-26 -14 -18 -30T-26 -52" />
  </g>
)
const reed = (x: number, height: number, lean: number) => (
  <g key={x} strokeLinecap="round" fill="none">
    <path
      d={`M${x} 110Q${x + lean * 0.3} ${110 - height * 0.5} ${x + lean} ${110 - height}`}
      stroke="#6fae58"
      strokeWidth={4}
    />
    <path d={`M${x + lean * 0.94} ${116 - height}L${x + lean * 1.1} ${98 - height}`} stroke="#8a5a3a" strokeWidth={8} />
  </g>
)

/** A pond, cut through the middle: a strip of spring above, and a lot of water below. */
export const POND = (
  <>
    <path d="M0 76Q52 54 108 70 170 46 232 68 300 48 346 66 376 58 400 66V112H0z" fill="#b9e39b" />
    <path d="M0 90Q90 74 190 88 300 72 400 88V112H0z" fill="#93d077" />
    {reed(20, 78, 6)}
    {reed(34, 56, 10)}
    {reed(384, 72, -6)}
    {reed(370, 50, -9)}
    <linearGradient id="pond-water" x1={0} x2={0} y1={0} y2={1}>
      <stop offset={0} stopColor="#8fdde6" />
      <stop offset={0.55} stopColor="#5cbfd6" />
      <stop offset={1} stopColor="#3a95b8" />
    </linearGradient>
    <path d="M0 104Q50 100 100 104T200 104 300 104 400 104V300H0z" fill="url(#pond-water)" />
    <path d="M0 104Q50 100 100 104T200 104 300 104 400 104V109Q350 113 300 109T200 109 100 109 0 109z" fill="#d6f5f4" />
    <g fill="#fff" opacity={0.13}>
      <path d="M70 110H112L66 262H2z" />
      <path d="M232 110H262L250 250H206z" />
    </g>
    <path d="M0 268Q70 252 150 266T300 264 400 258V300H0z" fill="#d9c08a" />
    <path d="M0 284Q90 272 190 284T400 278V300H0z" fill="#c8ab70" />
    {weed(34, 276, 0.95, '#3f9a6a')}
    {weed(372, 272, 1.05, '#358a62')}
    {weed(338, 282, 0.6, '#5cb480')}
    <ellipse cx={92} cy={274} rx={20} ry={11} fill="#a8a39a" />
    <ellipse cx={116} cy={280} rx={12} ry={7} fill="#bdb8ae" />
    <ellipse cx={286} cy={276} rx={16} ry={9} fill="#a8a39a" />
    <g fill="#fff" opacity={0.5}>
      <circle cx={58} cy={178} r={4} />
      <circle cx={66} cy={160} r={2.8} />
      <circle cx={346} cy={186} r={4} />
      <circle cx={340} cy={168} r={2.6} />
    </g>
  </>
)
