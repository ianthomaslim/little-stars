/** What stands and hangs in the shop: the tin of crackers, sweets in glass jars, strings of snacks, the bell. */
import type { ReactNode } from 'react'

/** The tin with the glass front that stands in every warung. Its red lid comes off when it is tapped. */
export function Tin() {
  return (
    <svg className="warung-art" viewBox="0 0 100 120" aria-hidden="true">
      <path d="M12 30h76v78q0 9-9 9H21q-9 0-9-9Z" fill="#5db4e8" />
      <path d="M12 30h14v87h-5q-9 0-9-9Z" fill="#84cbf4" />
      <path d="M12 42h76M12 104h76" stroke="#2f80c0" strokeWidth={4} />
      <circle cx={50} cy={72} r={28} fill="#fff" />
      <circle cx={50} cy={72} r={24} fill="#dff1fb" />
      <g fill="#fffaf0" stroke="#e4cb95" strokeWidth={3}>
        <path d="M30 82q-2-12 9-13 11 1 9 12-4 9-10 9-7-2-8-8Z" />
        <path d="M52 82q-1-12 10-12 10 2 8 11-4 10-10 10-7-2-8-9Z" />
        <path d="M38 64q-1-11 11-12 12 1 11 12-4 9-12 8-8 0-10-8Z" />
      </g>
      <path d="M36 62q5-9 13-10" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" />
      <g className="warung-lid">
        <rect x={6} y={17} width={88} height={16} rx={7} fill="#e5483b" />
        <rect x={6} y={17} width={88} height={6} rx={3} fill="#ff7a6b" />
        <path d="M40 17q0-10 10-10t10 10" fill="none" stroke="#c13428" strokeWidth={6} strokeLinecap="round" />
      </g>
    </svg>
  )
}

const SWEETS = [
  ['#e5483b', '#ffc531', '#34b36b'],
  ['#9b5de5', '#ff8fab', '#4dabf7'],
] as const

/** A glass jar with sweets in it. */
export function Jar({ of }: { of: 0 | 1 }) {
  return (
    <svg className="warung-art" viewBox="0 0 80 100" aria-hidden="true">
      <path d="M12 24h56q6 10 6 22v40q0 11-11 11H17Q6 97 6 86V46q0-12 6-22Z" fill="#e8f6fd" opacity={0.92} />
      {[
        [18, 86],
        [34, 88],
        [50, 86],
        [63, 88],
        [25, 73],
        [42, 74],
        [58, 73],
        [17, 61],
        [33, 60],
        [50, 61],
        [64, 62],
      ].map(([x, y], i) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={8} fill={SWEETS[of][i % 3]} />
      ))}
      <path d="M15 42q1-7 4-12" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      <rect x={10} y={8} width={60} height={17} rx={6} fill={of ? '#2f80ed' : '#e5483b'} />
      <rect x={10} y={8} width={60} height={6} rx={3} fill={of ? '#7db4f8' : '#ff8a7c'} />
    </svg>
  )
}

const SNACKS = [
  ['#e5483b', '#ffd166'],
  ['#34a56b', '#fff1c9'],
  ['#3e7fd0', '#ffe08a'],
  ['#8a5fc4', '#ffc2dc'],
] as const

/** Little packets, one under the other, torn off when somebody wants one. */
export function Packets({ of }: { of: number }) {
  const [paper, mark] = SNACKS[of % SNACKS.length]
  return (
    <svg className="warung-art" viewBox="0 0 44 132" aria-hidden="true">
      <path d="M22 0v8" stroke="#8a5a34" strokeWidth={3} />
      {[6, 48, 90].map((y) => (
        <g key={y} transform={`translate(0 ${y})`}>
          <path d="M4 0h36l-2 4v32l2 4H4l2-4V4Z" fill={paper} />
          <path d="M7 5h30M7 35h30" stroke="#fff" strokeOpacity={0.55} strokeWidth={2.4} strokeDasharray="2 2" />
          {of % 4 === 0 && <circle cx={22} cy={20} r={9} fill={mark} />}
          {of % 4 === 1 && <path d="M22 9l10 11-10 11-10-11Z" fill={mark} />}
          {of % 4 === 2 && (
            <path d="M22 9l3.500 7.500 8 .8-6 5.400 1.800 8L22 26.500l-7.300 4.200 1.800-8-6-5.400 8-.8Z" fill={mark} />
          )}
          {of % 4 === 3 && <path d="M22 30q-12-8-10-15 3-6 10 0 7-6 10 0 2 7-10 15Z" fill={mark} />}
          <path d="M10 7v26" stroke="#fff" strokeOpacity={0.35} strokeWidth={3} strokeLinecap="round" />
        </g>
      ))}
    </svg>
  )
}

/** Rung when the money is on the counter. */
export function Bell() {
  return (
    <svg className="warung-art" viewBox="0 0 100 90" aria-hidden="true">
      <ellipse cx={50} cy={82} rx={42} ry={7} fill="#00000026" />
      <rect x={10} y={68} width={80} height={14} rx={6} fill="#7a4718" />
      <rect x={10} y={68} width={80} height={5} rx={2.5} fill="#a5672c" />
      <path d="M14 68q0-42 36-42t36 42Z" fill="#ffc531" />
      <path d="M14 68q0-42 36-42 6 0 11 1-30 4-32 41Z" fill="#ffe08a" />
      <path d="M12 68h76" stroke="#d99a00" strokeWidth={6} strokeLinecap="round" />
      <rect x={45} y={16} width={10} height={12} rx={3} fill="#d99a00" />
      <circle cx={50} cy={13} r={9} fill="#ffc531" />
      <circle cx={47} cy={10} r={3} fill="#fff3cf" />
    </svg>
  )
}

/** For the money that comes in. What goes into it is between its two halves. */
export function CashBox({ part }: { part: 'back' | 'front' }) {
  return (
    <svg className={`warung-art ${part}`} viewBox="0 0 160 110" aria-hidden="true">
      {part === 'back' ? (
        <>
          <path d="M16 52L26 8q1-6 8-6h92q7 0 8 6l10 44Z" fill="#2c8a84" />
          <path d="M26 48l8-36h92l8 36Z" fill="#3fa7a0" />
          <path d="M10 50h140v20H10Z" fill="#1d5f5a" />
        </>
      ) : (
        <>
          <path d="M8 58h144v42q0 8-8 8H16q-8 0-8-8Z" fill="#4dbab2" />
          <path d="M8 58h144v8H8Z" fill="#8fdcd5" />
          <circle cx={80} cy={84} r={9} fill="#ffc531" />
          <path d="M80 80v8" stroke="#8a5a00" strokeWidth={4} strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

/** A woven basket, with what has been put into it looking out at the top. */
export function Basket({ children }: { children: ReactNode }) {
  return (
    <span className="warung-weave">
      <svg className="warung-art back" viewBox="0 0 160 120" aria-hidden="true">
        <path d="M24 62Q24 8 80 8t56 54" fill="none" stroke="#a86a2c" strokeWidth={8} />
        <ellipse cx={80} cy={62} rx={70} ry={13} fill="#7a4718" />
      </svg>
      <span className="warung-ins">{children}</span>
      <svg className="warung-art front" viewBox="0 0 160 120" aria-hidden="true">
        <path d="M10 62q70 24 140 0l-12 46q-2 8-10 8H32q-8 0-10-8Z" fill="#d99a4e" />
        <g stroke="#a86a2c" strokeWidth={3.5} fill="none">
          <path d="M14 78q66 22 132 0M18 94q62 18 124 0" />
          <path d="M34 72l8 43M58 76l4 40M102 76l-4 40M126 72l-8 43M80 78v38" />
        </g>
        <path d="M8 62q72 24 144 0" fill="none" stroke="#f0bd77" strokeWidth={8} strokeLinecap="round" />
      </svg>
    </span>
  )
}

export function Tick() {
  return (
    <svg className="warung-tick" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 13l6 6L20 6"
        fill="none"
        stroke="currentColor"
        strokeWidth={4.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
export function Cross() {
  return (
    <svg className="warung-tick" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth={4.5} strokeLinecap="round" />
    </svg>
  )
}

const STRIPES = Array.from({ length: 10 }, (_, i) => i)
/** The striped roof over the counter, with its round edge. */
export function Awning() {
  return (
    <svg className="warung-awning" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
      {STRIPES.map((i) => (
        <path
          key={i}
          d={`M${i * 40} 0h40v42q0 18-20 18t-20-18Z`}
          fill={i % 2 ? '#fff8ea' : '#e5533d'}
          stroke="#00000014"
          strokeWidth={1}
        />
      ))}
      <path d="M0 0h400v9H0Z" fill="#00000018" />
    </svg>
  )
}

const PAINTED = [
  [46, 62, '#ff8fab'],
  [120, 96, '#ffc531'],
  [200, 58, '#fff8ea'],
  [280, 98, '#ff8fab'],
  [354, 60, '#ffc531'],
] as const
/** The iron shutter, painted by hand. */
export function Shutter() {
  return (
    <svg className="warung-shutter" viewBox="0 0 400 150" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 0h400v142H0Z" fill="#3fa7a0" />
      {[18, 38, 58, 78, 98, 118].map((y) => (
        <path key={y} d={`M0 ${y}h400`} stroke="#2c8a84" strokeWidth={3} />
      ))}
      <path d="M0 102q50-26 100 4t100-4 100 4 100-4" fill="none" stroke="#8fd08a" strokeWidth={6} />
      {PAINTED.map(([x, y, colour]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M0 14q-22 2-24 20 20 2 24-20 4 22 24 20-2-18-24-20Z" fill="#8fd08a" />
          {[0, 72, 144, 216, 288].map((turn) => (
            <ellipse key={turn} cy={-14} rx={10} ry={15} fill={colour} transform={`rotate(${turn})`} />
          ))}
          <circle r={7} fill={colour === '#ffc531' ? '#c75b39' : '#ffc531'} />
        </g>
      ))}
      <rect y={136} width={400} height={14} rx={5} fill="#8a5a34" />
    </svg>
  )
}

const STARS = [
  [52, 18],
  [96, 30],
  [124, 12],
  [178, 24],
  [236, 14],
  [262, 34],
  [318, 16],
  [366, 66],
  [392, 24],
  [8, 110],
  [404, 104],
  [150, 60],
  [290, 70],
] as const
/** The evening behind the shop: a moon, some stars, a hill, and two palms. */
export function Night() {
  return (
    <>
      <svg className="warung-stars" viewBox="0 0 420 200" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        {STARS.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={x % 3 === 0 ? 1.8 : 1.2} fill="#fff6d8" />
        ))}
      </svg>
      <svg className="warung-moon" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M34 28a17 17 0 1 1-15-25 14 14 0 0 0 15 25Z" fill="#fff3c4" />
      </svg>
      <svg className="warung-hill" viewBox="0 0 420 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 40q80-44 170-22t140-12 110 24v30H0Z" fill="#54456f" />
      </svg>
      {(['left', 'right'] as const).map((side) => (
        <svg key={side} className={`warung-palm at-${side}`} viewBox="0 0 100 160" aria-hidden="true">
          <g fill="none" stroke="#3c3358" strokeWidth={9} strokeLinecap="round">
            <path d="M44 160q-6-60 8-116" />
            <path d="M52 42q-22-18-46 4M52 42q-6-26-30-28M52 42q10-24 34-18M52 42q26-6 40 18M52 42q-18 6-26 28" />
          </g>
        </svg>
      ))}
    </>
  )
}

/** Where the lamps hang under the roof: one for each guest of the day. */
const BULBS = [48, 124, 200, 276, 352]
/** Another one lights up with every cracker that has been eaten. */
export function Lamps({ lit }: { lit: number }) {
  return (
    <svg className="warung-lamps" viewBox="0 0 400 60" aria-hidden="true">
      <path d="M0 2q100 16 200 16T400 2" fill="none" stroke="#1f3d3a" strokeWidth={2.5} />
      {BULBS.map((x, i) => {
        const y = 16 - Math.abs(x - 200) / 18
        return (
          <g key={x} className={i < lit ? 'is-lit' : ''}>
            <circle className="warung-glow" cx={x} cy={y + 15} r={26} />
            <path d={`M${x - 4} ${y}h8v8h-8Z`} fill="#1f3d3a" />
            <circle className="warung-bulb" cx={x} cy={y + 15} r={10} />
          </g>
        )
      })}
    </svg>
  )
}
