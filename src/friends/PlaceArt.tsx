/** The places of the little school, each a picture of 400 by 300 with its ground from about 200 down. */
import { useId, type ReactNode } from 'react'
import type { PlaceId } from './things'

const SKY: Record<PlaceId, [top: string, low: string]> = {
  yard: ['#8fd6fb', '#eaf8ff'],
  class: ['#fff0cf', '#fff7e6'],
  lunch: ['#dff3ea', '#f2fbf5'],
  gate: ['#9bdcfb', '#eef9ff'],
  rain: ['#8d9fb8', '#c9d5e2'],
}

const cloud = (x: number, y: number, s: number, fill = '#fff') => (
  <path
    d="M10 28a12 12 0 0 1 3-23.4A17 17 0 0 1 45 3a14 14 0 0 1 18 12 7.6 7.6 0 0 1-3 13z"
    transform={`translate(${x} ${y}) scale(${s})`}
    fill={fill}
  />
)
const tree = (x: number, y: number, s: number, tone: string) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-7 0q3 -30 0 -52h14q-3 22 0 52z" fill="#a06d45" />
    <circle cx={-22} cy={-66} r={24} fill={tone} />
    <circle cx={22} cy={-66} r={24} fill={tone} />
    <circle cy={-90} r={29} fill={tone} />
    <circle cy={-62} r={24} fill={tone} />
    <circle cx={-10} cy={-98} r={13} fill="#fff" opacity={0.16} />
  </g>
)
const pickets = (from: number, to: number, y: number, fill: string) => (
  <g fill={fill}>
    {Array.from({ length: Math.ceil((to - from) / 20) }, (_, i) => (
      <path key={i} d={`M${from + i * 20} ${y}v-25l6 -6 6 6v25z`} />
    ))}
    <path d={`M${from} ${y - 21}h${to - from}v4.5H${from}zM${from} ${y - 9}h${to - from}v4.5H${from}z`} />
  </g>
)
/** The school: yellow, with a red roof, a clock and a flag of paper fish. */
const school = (x: number, y: number, s: number) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-92 0v-62H92V0z" fill="#ffd98a" />
    <path d="M-100 -58L-84 -84H84L100 -58z" fill="#e2685c" />
    <path d="M-28 0v-92H28V0z" fill="#ffe6ac" />
    <path d="M-38 -88L0 -120 38 -88z" fill="#c94f4a" />
    <circle cy={-78} r={11} fill="#fff" stroke="#c98b56" strokeWidth={3} />
    <path d="M0 -84v6h5" stroke="#35232b" strokeWidth={2.4} fill="none" strokeLinecap="round" />
    <path d="M-15 0v-44q15 -12 30 0V0z" fill="#4b9ccf" />
    <path d="M0 -50V0" stroke="#3581b3" strokeWidth={2} />
    <g fill="#bfe8fb" stroke="#fff" strokeWidth={3}>
      <path d="M-80 -44h16v20h-16zM-54 -44h16v20h-16zM38 -44h16v20H38zM64 -44h16v20H64z" />
    </g>
  </g>
)

const LAND: Record<PlaceId, ReactNode> = {
  yard: (
    <>
      <circle cx={350} cy={44} r={34} fill="#fff3b8" opacity={0.6} />
      <circle cx={350} cy={44} r={21} fill="#ffd84d" />
      {cloud(34, 30, 1)}
      {cloud(206, 18, 0.75)}
      <path d="M0 172Q90 142 190 164T400 156V300H0z" fill="#c2e89c" />
      {school(118, 190, 0.62)}
      {tree(18, 196, 0.66, '#7cc46a')}
      {tree(384, 196, 0.72, '#7cc46a')}
      <g opacity={0.9}>
        <path
          d="M262 192l12 -62h44l12 62M274 130h44"
          stroke="#e58b4a"
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M288 130v36M304 130v36M284 167h24"
          stroke="#8b6b57"
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
        />
      </g>
      {pickets(0, 400, 204, '#fff')}
      <path d="M0 200h400v100H0z" fill="#a2d977" />
      <path d="M0 230Q200 212 400 230V300H0z" fill="#93cf67" />
      <path d="M0 292Q200 268 400 290V300H0z" fill="#7fbf53" />
      <g stroke="#6fb04a" strokeWidth={3} strokeLinecap="round" fill="none">
        <path d="M30 246l-3 -9M30 246l4 -8M368 252l-3 -9M368 252l4 -8M196 224l-3 -8M196 224l4 -7" />
      </g>
    </>
  ),
  class: (
    <>
      <path d="M0 0h400v204H0z" fill="#fff0cf" />
      <path d="M0 140h400v64H0z" fill="#ffe0a8" />
      <path d="M0 138h400v5H0z" fill="#f4c983" />
      <g>
        <rect x={134} y={26} width={132} height={82} rx={5} fill="#b97a48" />
        <rect x={141} y={33} width={118} height={68} rx={2} fill="#3f7f65" />
        <text x={200} y={82} textAnchor="middle" fontSize={40} fontWeight={800} fill="#e9f7ef" fontFamily="inherit">
          A B C
        </text>
        <rect x={150} y={108} width={100} height={5} rx={2} fill="#8d5d38" />
      </g>
      <g transform="translate(26 32)">
        <rect x={-6} y={-6} width={82} height={76} rx={5} fill="#fff" />
        <rect width={70} height={64} fill="#9adcfb" />
        <path d="M0 64V46Q20 32 42 44T70 42V64z" fill="#8bcf6b" />
        <path d="M35 0v64M0 32h70" stroke="#fff" strokeWidth={5} />
      </g>
      <g transform="translate(296 30)">
        <rect width={34} height={28} rx={2} fill="#fff" />
        <circle cx={17} cy={14} r={8} fill="#ffc42e" />
        <rect x={42} y={8} width={34} height={28} rx={2} fill="#fff" />
        <path d="M59 30q-14 -10 -8 -15 5 -3 8 2 3 -5 8 -2 6 5 -8 15z" fill="#f0555b" />
        <rect x={6} y={42} width={34} height={28} rx={2} fill="#fff" />
        <path d="M12 64h22v-12l-11 -8 -11 8z" fill="#4b8dff" />
        <rect x={48} y={46} width={34} height={28} rx={2} fill="#fff" />
        <path d="M52 68a13 13 0 0 1 26 0" fill="none" stroke="#43b86a" strokeWidth={5} />
      </g>
      <path d="M0 204h400v96H0z" fill="#dba671" />
      <path
        d="M0 222h400M0 246h400M0 274h400M60 204v18M190 204v18M320 204v18M120 222v24M260 222v24M40 246v28M200 246v28M350 246v28"
        stroke="#c48d58"
        strokeWidth={2.4}
      />
      <path d="M0 198h400v8H0z" fill="#fff" opacity={0.85} />
      <ellipse cx={200} cy={270} rx={160} ry={24} fill="#c9b3ee" />
      <ellipse cx={200} cy={270} rx={136} ry={18} fill="#dfd1f8" />
    </>
  ),
  lunch: (
    <>
      <path d="M0 0h400v204H0z" fill="#e3f5ec" />
      <path d="M0 128h400v76H0z" fill="#bfe6d5" />
      <path
        d="M0 128h400M0 153h400M0 178h400M40 128v76M80 128v76M120 128v76M160 128v76M200 128v76M240 128v76M280 128v76M320 128v76M360 128v76"
        stroke="#fff"
        strokeWidth={3}
      />
      <g transform="translate(44 30)">
        <rect x={-6} y={-6} width={92} height={80} rx={5} fill="#fff" />
        <rect width={80} height={68} fill="#9adcfb" />
        <path d="M0 68V50Q24 36 48 48T80 46V68z" fill="#8bcf6b" />
        <path d="M40 0v68" stroke="#fff" strokeWidth={5} />
      </g>
      <path d="M200 52h170v8H200z" fill="#b97a48" />
      <g>
        <path d="M214 52V34q0 -4 4 -4h12q4 0 4 4v18z" fill="#f0555b" />
        <circle cx={262} cy={41} r={11} fill="#ff9a3d" />
        <circle cx={284} cy={41} r={11} fill="#ffc42e" />
        <path d="M306 52V36h26v16z" fill="#4b8dff" />
        <path d="M346 52q-8 -10 2 -18 10 8 2 18z" fill="#43b86a" />
      </g>
      <path d="M0 204h400v96H0z" fill="#e9c794" />
      <path
        d="M0 238h400M0 274h400M90 204v34M230 204v34M350 204v34M40 238v36M170 238v36M300 238v36"
        stroke="#d6ae74"
        strokeWidth={2.6}
      />
      <path d="M0 198h400v8H0z" fill="#fff" opacity={0.85} />
    </>
  ),
  gate: (
    <>
      <circle cx={54} cy={48} r={34} fill="#fff3b8" opacity={0.6} />
      <circle cx={54} cy={48} r={21} fill="#ffd84d" />
      {cloud(104, 24, 0.85)}
      <path d="M0 176Q90 150 190 168T400 158V300H0z" fill="#b8e58f" />
      {tree(36, 200, 0.74, '#7cc46a')}
      {school(266, 206, 1.05)}
      <path d="M0 202h400v98H0z" fill="#9bd36e" />
      <path d="M250 206h32Q300 244 380 300H120Q236 252 250 206z" fill="#f0dcae" />
      {pickets(0, 156, 216, '#fff')}
      <path d="M0 288Q90 268 160 300H0z" fill="#7fbf53" />
    </>
  ),
  rain: (
    <>
      {cloud(10, 10, 1.7, '#7c8ea8')}
      {cloud(140, -6, 2, '#8799b2')}
      {cloud(284, 8, 1.7, '#7c8ea8')}
      <path d="M0 172Q90 142 190 164T400 156V300H0z" fill="#9cbf92" />
      {school(118, 190, 0.62)}
      {tree(20, 196, 0.66, '#6aa564')}
      {tree(380, 196, 0.72, '#6aa564')}
      {pickets(0, 400, 204, '#e7edf3')}
      <path d="M0 200h400v100H0z" fill="#87b774" />
      <path d="M0 230Q200 212 400 230V300H0z" fill="#7bad68" />
      <ellipse cx={84} cy={250} rx={46} ry={8} fill="#8fbfe0" />
      <ellipse cx={322} cy={262} rx={54} ry={9} fill="#8fbfe0" />
      <g stroke="#dcecf8" strokeWidth={2.6} strokeLinecap="round" opacity={0.75}>
        {Array.from({ length: 34 }, (_, i) => {
          const x = (i * 71) % 400
          const y = 66 + ((i * 53) % 190)
          return <path key={i} d={`M${x} ${y}l-4 14`} />
        })}
      </g>
    </>
  ),
}

export function PlaceArt({ place, className }: { place: PlaceId; className?: string }) {
  const sky = useId()
  const [top, low] = SKY[place]
  return (
    <svg
      className={className}
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <linearGradient id={sky} x1={0} y1={0} x2={0} y2={1}>
        <stop offset={0} stopColor={top} />
        <stop offset={1} stopColor={low} />
      </linearGradient>
      <path d="M0 0h400v300H0z" fill={`url(#${sky})`} />
      {LAND[place]}
    </svg>
  )
}
