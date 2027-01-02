/** The places in the books, each a picture of 400 by 300 with its ground from about 200 down. */
import { useId, type ReactNode } from 'react'
import { PlaceArt } from '../friends/PlaceArt'
import type { PlaceId } from '../friends/things'
import { FARMYARD, lakeIn } from './art/duckling'
import { HIGHSKY, HILLSTREAM, SEA_AND_HILLS } from './art/rain'
import { POND } from './art/kedou'
import { PASAR } from './art/pasar'
import { FISHING } from './art/diaoyu'
import { DARK } from './art/lights'
import { SQUARE, SQUARE_LIT } from './art/soup'
import { CLOUD_LAND, GIANT_HALL } from './art/jack'
import { ROOFTOP, ROOFTOP_NIGHT } from './art/tooth'
import type { BackdropId } from './places'

/** The school is that of Good Friends. */
const SCHOOL = { schoolgate: 'gate', schoolyard: 'yard', classroom: 'class', canteen: 'lunch' } satisfies Partial<
  Record<BackdropId, PlaceId>
>
type Here = Exclude<BackdropId, keyof typeof SCHOOL>
const atSchool = (place: BackdropId): place is keyof typeof SCHOOL => place in SCHOOL

/** Top and bottom of the sky. */
const SKY: Record<Here, [string, string]> = {
  meadow: ['#8fd6fb', '#e4f6ff'],
  savanna: ['#ffd48a', '#fff1cf'],
  wood: ['#bfe9d4', '#eefbe9'],
  garden: ['#9bdcfb', '#eaf8ff'],
  field: ['#8fd6fb', '#fff3d6'],
  room: ['#ffe6c4', '#ffeed8'],
  kitchen: ['#fff0c9', '#fff7e2'],
  bedroom: ['#cfd9ff', '#e9edff'],
  bedtime: ['#7f86cc', '#a9aee6'],
  sunset: ['#ff9f8a', '#ffe0a8'],
  nightsea: ['#1b2459', '#4a57a6'],
  night: ['#1f2a66', '#5663b0'],
  nightsky: ['#161d52', '#5b5fb8'],
  lake: ['#1b2459', '#4a57a6'],
  village: ['#ffc6b3', '#ffeadb'],
  villagenight: ['#1c2358', '#54519a'],
  kampung: ['#9bdcfb', '#fdf3d8'],
  kampungnight: ['#1c2358', '#5a5796'],
  river: ['#9be0f5', '#e8f9ee'],
  shore: ['#8fd9fb', '#e6f8ff'],
  street: ['#a5ddfb', '#eef9ff'],
  sea: ['#8be4f2', '#2fa9d6'],
  darksea: ['#1d3a78', '#0e1b47'],
  space: ['#171a52', '#3b3591'],
  moonland: ['#141643', '#3a3580'],
  lakespring: ['#8fd6fb', '#eaf8ff'],
  lakeautumn: ['#ffc89a', '#fff0d2'],
  lakewinter: ['#b9cdec', '#eef3fc'],
  farmyard: ['#8fd6fb', '#e4f6ff'],
  highsky: ['#3f8fdd', '#bfe6fb'],
  seaandhills: ['#8fd6fb', '#e8f7ff'],
  hillstream: ['#a9d4ef', '#eaf6fb'],
  pond: ['#a9e2fb', '#eefaf0'],
  pasar: ['#ffe0b0', '#fff6e0'],
  rooftop: ['#9bdcfb', '#eaf8ff'],
  rooftopnight: ['#1c2358', '#5a5796'],
  darkroom: ['#171a4a', '#171a4a'],
  roomnight: ['#ffe6c4', '#ffeed8'],
  fishing: ['#a5ddfb', '#eefaf0'],
  hamlet: ['#9bdcfb', '#f2f8e8'],
  hamletnight: ['#1c2358', '#5a5796'],
  cloudland: ['#5aa9ec', '#d9effc'],
  gianthall: ['#a9a3c4', '#a9a3c4'],
}

const Cloud = ({ x, y, s = 1, o = 0.95 }: { x: number; y: number; s?: number; o?: number }) => (
  <path
    d="M10 28a12 12 0 0 1 3-23.4A17 17 0 0 1 45 3a14 14 0 0 1 18 12 7.6 7.6 0 0 1-3 13z"
    transform={`translate(${x} ${y}) scale(${s})`}
    fill="#fff"
    opacity={o}
  />
)

const Sun = ({ x, y, r = 24 }: { x: number; y: number; r?: number }) => (
  <>
    <circle cx={x} cy={y} r={r * 1.55} fill="#fff3b8" opacity={0.55} />
    <circle cx={x} cy={y} r={r} fill="#ffd84d" />
  </>
)

const Tree = ({ x, y, s = 1, tone = '#63b657' }: { x: number; y: number; s?: number; tone?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-7 0q3 -30 0 -52h14q-3 22 0 52z" fill="#a06d45" />
    <circle cx={-22} cy={-66} r={24} fill={tone} />
    <circle cx={22} cy={-66} r={24} fill={tone} />
    <circle cx={0} cy={-90} r={29} fill={tone} />
    <circle cx={0} cy={-62} r={24} fill={tone} />
    <g fill="#fff" opacity={0.16}>
      <circle cx={-10} cy={-98} r={13} />
      <circle cx={-28} cy={-72} r={9} />
    </g>
  </g>
)

const Fir = ({
  x,
  y,
  s = 1,
  tone = '#3f9a63',
  snow = false,
}: {
  x: number
  y: number
  s?: number
  tone?: string
  snow?: boolean
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-5 0v-16h10V0z" fill="#8a5a3a" />
    <path d="M-34 -12 0 -52 34 -12zM-28 -34 0 -72 28 -34zM-20 -56 0 -92 20 -56z" fill={tone} />
    {snow && <path d="M-9 -76 0 -92 9 -76 3 -79 -3 -75zM-13 -53 0 -72 13 -53 4 -57 -4 -52z" fill="#fff" />}
  </g>
)

const FLOWER = ['#ff7fb4', '#fff', '#ffd23f', '#b98bff']
const Flowers = ({ at }: { at: readonly [number, number][] }) => (
  <>
    {at.map(([x, y], i) => (
      <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
        <path d="M0 0v9" stroke="#4f9a45" strokeWidth={1.8} />
        <g fill={FLOWER[i % 4]}>
          <circle cx={-3} r={2.7} />
          <circle cx={3} r={2.7} />
          <circle cy={-3} r={2.7} />
          <circle cy={3} r={2.7} />
        </g>
        <circle r={1.9} fill="#ffb52e" />
      </g>
    ))}
  </>
)

const STARS: readonly [number, number, number][] = [
  [24, 30, 1.6],
  [60, 72, 1.2],
  [92, 22, 2],
  [128, 58, 1.3],
  [158, 26, 1.5],
  [196, 74, 1.1],
  [226, 34, 1.8],
  [262, 62, 1.3],
  [300, 24, 1.6],
  [332, 84, 1.2],
  [352, 44, 1.9],
  [384, 18, 1.3],
  [40, 112, 1.2],
  [286, 104, 1.1],
  [380, 118, 1.4],
  [112, 96, 1],
]
const Stars = () => (
  <g fill="#fff7cf">
    {STARS.map(([x, y, r]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
    ))}
  </g>
)

/** A house in a Chinese village, with a roof that turns up at its ends. */
const ZhHouse = ({ x, y, s = 1, lit = false }: { x: number; y: number; s?: number; lit?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-40 0v-46h80V0z" fill={lit ? '#d9b98d' : '#f2d6ab'} />
    <path d="M-40 -46h80v7h-80z" fill="#b2473c" />
    <path d="M-58 -44Q-46 -50 -34 -70H34Q46 -50 58 -44 54 -42 48 -43H-48Q-54 -42 -58 -44z" fill="#5a5f86" />
    <path d="M-34 -70h68l3 5H-37z" fill="#7a80ab" />
    <path d="M-11 0v-32h22V0z" fill="#a8433a" />
    <path d="M0 0v-32" stroke="#7c2f29" strokeWidth={1.6} />
    <path d="M-33 -30h15v14h-15zM18 -30h15v14H18z" fill={lit ? '#ffe28a' : '#8a5a3a'} />
    <path d="M-25.5 -30v14M-33 -23h15M25.5 -30v14M18 -23h15" stroke="#7c4a30" strokeWidth={1.4} />
  </g>
)

/** A wooden house in a Javanese village, with a stepped roof of red tiles. */
const IdHouse = ({ x, y, s = 1, lit = false }: { x: number; y: number; s?: number; lit?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-44 0v-36h88V0z" fill={lit ? '#a87a4f' : '#c89058'} />
    <path d="M-30 0v-36M-16 0v-36M16 0v-36M30 0v-36" stroke={lit ? '#8a6240' : '#a87443'} strokeWidth={1.6} />
    <path d="M-60 -32L-34 -50H34L60 -32z" fill={lit ? '#8f4538' : '#c9573f'} />
    <path d="M-34 -50L-20 -74H20L34 -50z" fill={lit ? '#a3523f' : '#dd6c4b'} />
    <path d="M-22 -74H22" stroke={lit ? '#6f342b' : '#9c3d2d'} strokeWidth={4} strokeLinecap="round" />
    <path d="M-10 0v-25h20V0z" fill={lit ? '#5d3f27' : '#7c5130'} />
    <path d="M-36 -26h13v12h-13zM23 -26h13v12H23z" fill={lit ? '#ffe28a' : '#fff1cf'} />
    <path d="M-52 0v-32M52 0v-32" stroke={lit ? '#7c5130' : '#9a683c'} strokeWidth={4} />
    <path d="M-58 0H58" stroke={lit ? '#7d7390' : '#d9c9a8'} strokeWidth={5} strokeLinecap="round" />
  </g>
)

/** A coconut palm. */
const Palm = ({
  x,
  y,
  s = 1,
  flip = false,
  dark = false,
}: {
  x: number
  y: number
  s?: number
  flip?: boolean
  dark?: boolean
}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path
      d="M0 0Q4 -50 20 -96"
      stroke={dark ? '#5a4a5c' : '#a97b4e'}
      strokeWidth={8}
      strokeLinecap="round"
      fill="none"
    />
    <g fill={dark ? '#2c6355' : '#3fae62'}>
      <path d="M20 -96Q-8 -116 -28 -92 -6 -100 20 -96zM20 -96Q0 -130 -24 -124 2 -116 20 -96z" />
      <path d="M20 -96Q48 -118 68 -94 46 -102 20 -96zM20 -96Q38 -132 62 -126 38 -116 20 -96z" />
      <path d="M20 -96Q12 -70 -6 -62 2 -82 20 -96zM20 -96Q34 -72 52 -66 42 -84 20 -96z" />
    </g>
    <g fill={dark ? '#4a3a38' : '#8a5a34'}>
      <circle cx={14} cy={-90} r={5} />
      <circle cx={25} cy={-89} r={5} />
    </g>
  </g>
)

/** A village in Java: a volcano behind the rice, palms, and houses of wood. */
const Kampung = ({ dark = false }: { dark?: boolean }) => {
  const [hill, far, rice, water, ground, path] = dark
    ? ['#3d4286', '#33507a', '#2f6a63', '#4c5fa0', '#3a6b55', '#8d84a6']
    : ['#a9b8e0', '#a8d8a0', '#7ccb6a', '#bfe9f5', '#8fd47f', '#f1dcae']
  return (
    <>
      <path d="M-10 176L112 66Q128 56 146 66L286 176z" fill={hill} />
      <path
        d="M112 66Q128 56 146 66L160 77Q146 82 136 76 126 84 116 76 108 80 100 77z"
        fill="#fff"
        opacity={dark ? 0.25 : 0.55}
      />
      <path
        d="M128 52q-8 -12 2 -20t-2 -18"
        stroke="#fff"
        strokeWidth={8}
        strokeLinecap="round"
        fill="none"
        opacity={dark ? 0.25 : 0.7}
      />
      <path d="M0 168Q110 138 210 160T400 146V300H0z" fill={far} />
      {/* rice in steps, with water between */}
      <path d="M210 168Q300 150 400 160V176Q300 168 196 184z" fill={rice} />
      <path d="M0 176Q100 160 196 178L190 190Q90 174 0 190z" fill={rice} />
      <path d="M0 190Q90 174 190 190L400 176V190L190 200Q90 186 0 200z" fill={water} />
      <Palm x={22} y={214} s={0.92} dark={dark} />
      <IdHouse x={92} y={212} s={0.84} lit={dark} />
      <IdHouse x={318} y={214} s={0.94} lit={dark} />
      <Palm x={214} y={204} s={0.66} dark={dark} />
      <Palm x={388} y={222} s={0.98} flip dark={dark} />
      <path d="M0 208Q200 196 400 210V300H0z" fill={ground} />
      <path d="M150 300Q176 244 204 204H222Q238 250 290 300z" fill={path} />
      {!dark && (
        <g fill="#ff7fa8">
          <circle cx={44} cy={246} r={4} />
          <circle cx={62} cy={270} r={4} />
          <circle cx={344} cy={250} r={4} />
          <circle cx={366} cy={276} r={4} />
        </g>
      )}
    </>
  )
}

/** The bottom of the sea, by day or in the dark. */
const SeaFloor = ({ dark = false }: { dark?: boolean }) => {
  const [sand, deep, weed, weeds, coral] = dark
    ? ['#3c4a86', '#33407a', '#1f5d6b', '#28707a', '#6b3f7f']
    : ['#ffe3a8', '#f6cf86', '#2fae74', '#55c98a', '#ff8fa3']
  return (
    <>
      {!dark && (
        <g fill="#fff" opacity={0.16}>
          <path d="M60 0h44L70 240H-10z" />
          <path d="M180 0h34l10 240H130z" />
          <path d="M300 0h44l60 240H290z" />
        </g>
      )}
      <path d="M0 236q60 -22 130 -8t140 0 130 -4V300H0z" fill={sand} />
      <path d="M0 268q90 -16 190 -2t210 -6V300H0z" fill={deep} />
      <g fill="none" strokeLinecap="round" strokeWidth={9}>
        <path d="M28 262q-16 -28 0 -54t-2 -50" stroke={weed} />
        <path d="M46 264q14 -24 2 -46t4 -34" stroke={weeds} />
        <path d="M368 262q16 -30 0 -58t4 -46" stroke={weed} />
        <path d="M350 266q-14 -20 -2 -40t-4 -28" stroke={weeds} />
      </g>
      <g fill={coral}>
        <path d="M312 268v-26q0 -8 6 -8t6 8v10h6v-20q0 -7 5 -7t5 7v36z" />
        <path d="M78 272v-18q0 -6 5 -6t5 6v6h5v-16q0 -6 5 -6t5 6v28z" />
      </g>
      <g fill="#fff" opacity={dark ? 0.16 : 0.55}>
        <circle cx={112} cy={70} r={5} />
        <circle cx={124} cy={48} r={3.4} />
        <circle cx={288} cy={92} r={4.4} />
        <circle cx={278} cy={66} r={3} />
        <circle cx={214} cy={34} r={3.6} />
      </g>
    </>
  )
}

/** The earth, far away in the sky of the moon. */
const Earth = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 30})`}>
    <circle r={30} fill="#4ea6ee" />
    <path
      d="M-22 -18q12 -10 22 -4 2 8 -6 10 -2 8 -10 6 -8 -2 -6 -12zM4 -2q10 -6 20 0 2 12 -8 18 -10 0 -10 -8 -4 -4 -2 -10zM-18 10q8 0 10 6 0 6 -4 8 -8 -4 -6 -14z"
      fill="#62c46b"
    />
    <path d="M-30 0a30 30 0 0 0 42 27.500A34 34 0 0 1 -18 -24 30 30 0 0 0 -30 0z" fill="#1d3a78" opacity={0.18} />
  </g>
)

const Boards = ({ from, a, b }: { from: number; a: string; b: string }) => (
  <>
    <path d={`M0 ${from}h400V300H0z`} fill={a} />
    <path
      d={`M0 ${from + 18}h400M0 ${from + 42}h400M0 ${from + 70}h400M60 ${from}v18M190 ${from}v18M320 ${from}v18M120 ${from + 18}v24M260 ${from + 18}v24M40 ${from + 42}v28M200 ${from + 42}v28M350 ${from + 42}v28`}
      stroke={b}
      strokeWidth={2.4}
    />
    <path d={`M0 ${from - 6}h400v8H0z`} fill="#fff" opacity={0.85} />
  </>
)

const Window = ({
  x,
  y,
  w = 74,
  h = 66,
  night = false,
}: {
  x: number
  y: number
  w?: number
  h?: number
  night?: boolean
}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-6} y={-6} width={w + 12} height={h + 12} rx={5} fill="#fff" />
    <rect width={w} height={h} fill={night ? '#2b3677' : '#9adcfb'} />
    {night ? (
      <g fill="#fff3b0">
        <circle cx={w * 0.7} cy={h * 0.32} r={9} />
        <circle cx={w * 0.2} cy={h * 0.28} r={1.8} />
        <circle cx={w * 0.34} cy={h * 0.66} r={1.5} />
      </g>
    ) : (
      <path
        d={`M0 ${h}V${h * 0.66}Q${w * 0.3} ${h * 0.44} ${w * 0.6} ${h * 0.64}T${w} ${h * 0.6}V${h}z`}
        fill="#8bcf6b"
      />
    )}
    <path d={`M${w / 2} 0v${h}M0 ${h / 2}h${w}`} stroke="#fff" strokeWidth={5} />
  </g>
)

const roomIn = (night: boolean) => (
  <>
    <path d="M0 0h400v210H0z" fill="#ffe1ba" />
    <g fill="#ffd29d" opacity={0.7}>
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d={`M${i * 42 + 8} 0h16v206h-16z`} />
      ))}
    </g>
    <Window x={54} y={48} night={night} />
    <g transform="translate(270 56)">
      <rect width={58} height={44} rx={3} fill="#c98b56" />
      <rect x={5} y={5} width={48} height={34} fill="#bfe8f7" />
      <path d="M5 39 22 20 34 32 42 24 53 39z" fill="#7cc46a" />
    </g>
    <Boards from={206} a="#dba671" b="#c48d58" />
    <ellipse cx={200} cy={264} rx={150} ry={24} fill="#f28b82" />
    <ellipse cx={200} cy={264} rx={126} ry={18} fill="#ffb3a6" />
  </>
)

const LAND: Record<Here, ReactNode> = {
  meadow: (
    <>
      <Sun x={336} y={54} />
      <Cloud x={42} y={36} />
      <Cloud x={196} y={22} s={0.8} />
      <path d="M0 176Q70 130 150 164T300 152T400 168V300H0z" fill="#c2e89c" />
      <Tree x={52} y={186} s={0.62} tone="#7cc46a" />
      <Tree x={362} y={182} s={0.52} tone="#7cc46a" />
      <path d="M0 200Q110 172 220 196T400 188V300H0z" fill="#a2d977" />
      <path d="M0 236Q200 212 400 238V282Q200 262 0 284z" fill="#f4e0ae" />
      <path d="M0 284Q200 262 400 282V300H0z" fill="#86c958" />
      <Flowers
        at={[
          [28, 218],
          [78, 210],
          [150, 208],
          [262, 208],
          [330, 212],
          [384, 220],
          [52, 290],
          [180, 284],
          [300, 286],
        ]}
      />
    </>
  ),
  savanna: (
    <>
      <Sun x={70} y={70} r={34} />
      <Cloud x={250} y={34} s={0.9} o={0.7} />
      <path d="M0 184Q100 160 200 178T400 170V300H0z" fill="#f2cf7e" />
      <g transform="translate(322 206)">
        <path
          d="M-6 0Q-2 -40 -20 -62M-4 -30Q8 -48 22 -58"
          stroke="#8a5f3c"
          strokeWidth={9}
          fill="none"
          strokeLinecap="round"
        />
        <path d="M-72 -62Q-44 -96 0 -88 48 -98 74 -62 40 -52 0 -56 -40 -50 -72 -62z" fill="#7fae4a" />
        <path d="M-52 -70Q-20 -86 14 -80 -10 -72 -52 -70z" fill="#9cc862" />
      </g>
      <path d="M0 206Q150 186 400 208V300H0z" fill="#e9be62" />
      <path d="M0 250Q200 226 400 252V300H0z" fill="#dcab4b" />
      <g stroke="#b98a33" strokeWidth={3} strokeLinecap="round" fill="none">
        <path d="M30 238q-2 -12 -8 -16M30 238q0 -14 2 -20M30 238q4 -10 10 -14M214 222q-2 -10 -7 -13M214 222q0 -12 2 -17M214 222q4 -8 8 -11M376 268q-2 -12 -8 -16M376 268q0 -14 2 -20M376 268q4 -10 10 -14" />
      </g>
    </>
  ),
  wood: (
    <>
      <path d="M0 150Q100 120 200 146T400 138V300H0z" fill="#a9dba2" />
      <Fir x={36} y={196} s={0.95} tone="#6cba80" />
      <Fir x={110} y={188} s={0.75} tone="#7fc78d" />
      <Fir x={318} y={190} s={0.8} tone="#7fc78d" />
      <Fir x={378} y={200} s={1.05} tone="#6cba80" />
      <Tree x={222} y={186} s={0.62} tone="#8ccf7c" />
      <path d="M0 192Q120 176 240 194T400 188V300H0z" fill="#86c96c" />
      <path d="M150 196q24 -4 46 0 -10 30 40 104H90q50 -60 60 -104z" fill="#ecdcab" />
      <path d="M0 268Q90 250 150 282L140 300H0zM400 262Q320 252 262 284l6 16H400z" fill="#6fb857" />
      <g>
        <path d="M44 262h9v14h-9z" fill="#fff4e0" />
        <path d="M36 264q12 -20 25 0z" fill="#ee5a52" />
        <circle cx={45} cy={258} r={2} fill="#fff" />
        <circle cx={52} cy={260} r={1.7} fill="#fff" />
      </g>
      <Flowers
        at={[
          [330, 246],
          [362, 232],
          [90, 230],
          [22, 222],
          [300, 262],
        ]}
      />
    </>
  ),
  garden: (
    <>
      <Sun x={60} y={50} />
      <Cloud x={150} y={30} />
      <Cloud x={296} y={50} s={0.75} />
      <path d="M0 168Q120 140 240 160T400 154V300H0z" fill="#b8e58f" />
      <g transform="translate(330 172)">
        <path d="M-42 0v-46H42V0z" fill="#fff2dc" />
        <path d="M-54 -42 0 -86 54 -42z" fill="#e2685c" />
        <path d="M-9 0v-28H9V0z" fill="#b57848" />
        <path d="M-32 -32h15v14h-15zM18 -32h15v14H18z" fill="#8fd2f2" />
      </g>
      <g fill="#fff">
        {Array.from({ length: 17 }, (_, i) => (
          <path key={i} d={`M${i * 25 + 2} 204v-30l6 -7 6 7v30z`} />
        ))}
        <path d="M0 180h400v5H0zM0 194h400v5H0z" />
      </g>
      <path d="M0 200h400v100H0z" fill="#8fcf62" />
      <path d="M0 226Q200 214 400 226V300H0z" fill="#a9754a" />
      <path
        d="M0 246q200 -12 400 0M0 268q200 -12 400 0M0 290q200 -12 400 0"
        stroke="#8d5d38"
        strokeWidth={4}
        fill="none"
      />
    </>
  ),
  field: (
    <>
      <Sun x={330} y={56} />
      <Cloud x={50} y={34} />
      <path d="M0 160Q120 132 240 154T400 148V300H0z" fill="#b8e58f" />
      <path d="M0 192Q200 176 400 190V300H0z" fill="#f0cf74" />
      <path d="M0 192Q200 176 400 190V206Q200 194 0 208z" fill="#e4bd58" />
      <path d="M0 246Q200 232 400 246V300H0z" fill="#dcae4a" />
    </>
  ),
  room: roomIn(false),
  roomnight: roomIn(true),
  kitchen: (
    <>
      <path d="M0 0h400v210H0z" fill="#fff0c4" />
      <path d="M0 120h400v86H0z" fill="#cfeee6" />
      <path
        d="M0 120h400M0 149h400M0 178h400M40 120v86M80 120v86M120 120v86M160 120v86M200 120v86M240 120v86M280 120v86M320 120v86M360 120v86"
        stroke="#fff"
        strokeWidth={3}
      />
      <Window x={40} y={24} w={70} h={62} />
      <path d="M170 40h200v9H170z" fill="#b97a48" />
      <g>
        <path d="M186 40v-18h20v18zM248 40v-22h16v22z" fill="#ee7a70" />
        <path d="M214 40a11 11 0 0 1 22 0z" fill="#6cb7e6" />
        <circle cx={294} cy={29} r={11} fill="#ffcf3f" />
        <path d="M322 40v-14h32v14z" fill="#7cc46a" />
      </g>
      <Boards from={206} a="#e6bb87" b="#cf9f67" />
    </>
  ),
  bedroom: (
    <>
      <path d="M0 0h400v210H0z" fill="#d7deff" />
      <g fill="#fff" opacity={0.5}>
        {STARS.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y + 20} r={r * 2.2} />
        ))}
      </g>
      <Window x={164} y={40} />
      <Boards from={206} a="#cda57a" b="#b78d62" />
      <ellipse cx={200} cy={270} rx={140} ry={20} fill="#9fb4f4" />
    </>
  ),
  bedtime: (
    <>
      <path d="M0 0h400v210H0z" fill="#8a91d6" />
      <g fill="#fff" opacity={0.28}>
        {STARS.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y + 20} r={r * 2.2} />
        ))}
      </g>
      <Window x={164} y={40} night />
      <Boards from={206} a="#8f7398" b="#7b6186" />
      <ellipse cx={200} cy={270} rx={140} ry={20} fill="#6f7fce" />
    </>
  ),
  sunset: (
    <>
      <circle cx={214} cy={158} r={66} fill="#fff0b0" opacity={0.5} />
      <circle cx={214} cy={158} r={42} fill="#ffb347" />
      <Cloud x={46} y={40} o={0.55} />
      <Cloud x={292} y={62} s={0.8} o={0.55} />
      <path d="M0 176Q70 146 150 168T300 156T400 172V300H0z" fill="#c98f9a" />
      <Tree x={52} y={188} s={0.62} tone="#b0788e" />
      <Tree x={362} y={186} s={0.52} tone="#b0788e" />
      <path d="M0 200Q110 176 220 196T400 188V300H0z" fill="#a9a86a" />
      <path d="M0 236Q200 212 400 238V282Q200 262 0 284z" fill="#eccb98" />
      <path d="M0 284Q200 262 400 282V300H0z" fill="#93a157" />
    </>
  ),
  nightsea: (
    <>
      <Stars />
      <path d="M0 168h400V300H0z" fill="#27509b" />
      <path
        d="M0 168q14 -7 28 0t28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 36 0V190H0z"
        fill="#3f6cbb"
      />
      <path d="M0 226q20 -9 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0V300H0z" fill="#214789" />
      <g stroke="#6b93d8" strokeWidth={3} strokeLinecap="round" opacity={0.6}>
        <path d="M40 206h40M180 212h26M310 202h44M340 258h34M60 270h30M190 284h44" />
      </g>
    </>
  ),
  night: (
    <>
      <Stars />
      <path d="M0 176Q80 132 170 164T400 150V300H0z" fill="#3c4a92" />
      <Fir x={40} y={196} s={0.8} tone="#2f3f80" />
      <Fir x={92} y={190} s={0.6} tone="#34458a" />
      <Tree x={352} y={194} s={0.7} tone="#34458a" />
      <path d="M0 202Q130 178 260 198T400 192V300H0z" fill="#2f5a7a" />
      <path d="M0 250Q200 228 400 252V300H0z" fill="#27506c" />
    </>
  ),
  nightsky: (
    <>
      <Stars />
      <g fill="#8f93dc" opacity={0.55}>
        <path d="M0 262Q40 236 84 250 110 222 156 238 196 214 236 240 276 224 312 246 360 230 400 254V300H0z" />
      </g>
      <path
        d="M0 282Q30 262 64 272 96 248 134 266 170 250 204 270 250 250 286 272 330 256 360 272 384 264 400 272V300H0z"
        fill="#b9bcf0"
        opacity={0.85}
      />
    </>
  ),
  lake: (
    <>
      <Stars />
      <path d="M0 150Q90 110 190 140T400 128V200H0z" fill="#35418a" />
      <path d="M0 178h400V300H0z" fill="#2c55a0" />
      <path d="M0 178h400v12H0z" fill="#3f6cbb" />
      <g stroke="#6b93d8" strokeWidth={3} strokeLinecap="round" opacity={0.6}>
        <path d="M40 214h40M120 232h26M300 206h44M340 250h34M60 270h30M190 286h44" />
      </g>
      <g>
        <path d="M-10 300Q40 210 20 120 16 70 -10 30z" fill="#6b4a3a" />
        <path d="M14 92Q90 66 214 84 226 86 224 94 120 84 22 120z" fill="#6b4a3a" />
        <path d="M150 82q20 -18 44 -20" stroke="#6b4a3a" strokeWidth={7} strokeLinecap="round" fill="none" />
        <g fill="#2f6d5a">
          <ellipse cx={14} cy={36} rx={60} ry={40} />
          <ellipse cx={80} cy={48} rx={42} ry={26} />
          <ellipse cx={210} cy={62} rx={30} ry={17} />
          <ellipse cx={138} cy={60} rx={32} ry={18} />
        </g>
        <path d="M-10 300V230Q60 214 150 238 236 258 270 300z" fill="#2d6b52" />
        <path d="M-10 262Q90 246 178 272 214 284 226 300H-10z" fill="#27604a" />
      </g>
    </>
  ),
  village: (
    <>
      <Sun x={70} y={56} r={22} />
      <path d="M-10 150 60 74 110 126 170 62 250 140 312 90 410 156V210H-10z" fill="#c9b6de" />
      <path
        d="M60 74 84 99 72 98 62 106 52 96 44 92zM170 62l28 27 -14 -1 -10 10 -12 -10 -12 0zM312 90l22 15 -12 2 -8 7 -10 -8 -9 -3z"
        fill="#fff"
      />
      <path d="M0 172Q120 150 240 168T400 160V300H0z" fill="#f4f0fb" />
      <ZhHouse x={70} y={204} s={0.92} />
      <ZhHouse x={330} y={206} s={0.98} />
      <ZhHouse x={206} y={192} s={0.7} />
      <path d="M0 208Q200 192 400 212V300H0z" fill="#fff" />
      <path d="M0 252Q200 232 400 254V300H0z" fill="#e9ecfa" />
      <Fir x={16} y={220} s={0.6} tone="#5a9a7a" snow />
      <Fir x={388} y={224} s={0.62} tone="#5a9a7a" snow />
    </>
  ),
  villagenight: (
    <>
      <Stars />
      <path d="M-10 150 60 74 110 126 170 62 250 140 312 90 410 156V210H-10z" fill="#3d4286" />
      <path d="M0 172Q120 150 240 168T400 160V300H0z" fill="#7f86bd" />
      <ZhHouse x={70} y={204} s={0.92} lit />
      <ZhHouse x={330} y={206} s={0.98} lit />
      <ZhHouse x={206} y={192} s={0.7} lit />
      <path d="M0 208Q200 192 400 212V300H0z" fill="#aab1dc" />
      <path d="M0 252Q200 232 400 254V300H0z" fill="#959dcd" />
    </>
  ),
  kampung: (
    <>
      <Sun x={334} y={50} r={22} />
      <Cloud x={196} y={34} s={0.8} />
      <Kampung />
    </>
  ),
  kampungnight: (
    <>
      <Stars />
      <Kampung dark />
    </>
  ),
  river: (
    <>
      <Cloud x={60} y={24} s={0.9} />
      <Cloud x={266} y={34} s={0.75} />
      <path
        d="M0 96q14 -26 34 -10 14 -26 38 -6 20 -24 42 0 22 -22 42 0 18 -18 40 2 22 -24 44 0 20 -20 42 0 24 -22 44 2 22 -20 40 0 16 -10 34 6V170H0z"
        fill="#8fd08a"
      />
      <path
        d="M0 130q20 -22 44 -6 22 -22 50 0 26 -20 52 0 28 -20 54 0 26 -20 52 2 26 -20 50 0 26 -18 50 2 26 -14 48 2V180H0z"
        fill="#6dbb6a"
      />
      <path d="M0 164Q200 152 400 164V182H0z" fill="#a9d978" />
      <path d="M0 178Q200 168 400 178V262Q200 248 0 264z" fill="#53b9e2" />
      <path d="M0 178Q200 168 400 178V186Q200 176 0 187z" fill="#86d3f0" />
      <g stroke="#a6e2f7" strokeWidth={3} strokeLinecap="round">
        <path d="M30 208h34M150 200h26M262 214h40M344 200h24M90 236h28M226 238h30M330 240h34" />
      </g>
      <path d="M0 262Q200 246 400 260V300H0z" fill="#8bcb5c" />
      <Flowers
        at={[
          [26, 276],
          [120, 270],
          [300, 268],
          [376, 276],
        ]}
      />
    </>
  ),
  shore: (
    <>
      <Sun x={328} y={52} />
      <Cloud x={52} y={32} />
      <path d="M0 130h400v90H0z" fill="#46b8e6" />
      <path
        d="M0 146q14 -6 28 0t28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 36 0V230H0z"
        fill="#6bcdf0"
      />
      <path d="M0 204q50 14 104 2t120 2 176 -4V300H0z" fill="#fff" />
      <path d="M0 210q50 14 104 2t120 2 176 -4V300H0z" fill="#ffe0a3" />
      <path d="M0 262q120 -16 240 0t160 -2V300H0z" fill="#f8cf86" />
    </>
  ),
  sea: <SeaFloor />,
  darksea: <SeaFloor dark />,
  space: (
    <>
      <Stars />
      <Earth x={62} y={238} r={40} />
      <g transform="translate(40 120) scale(1 .6)">
        <Stars />
      </g>
    </>
  ),
  moonland: (
    <>
      <Stars />
      <Earth x={332} y={62} r={30} />
      <path d="M0 206q90 -34 200 -16t200 2V300H0z" fill="#cfd0e6" />
      <path d="M0 250q120 -22 240 -4t160 -4V300H0z" fill="#b9bbd8" />
      <g fill="#a9abcc">
        <ellipse cx={74} cy={222} rx={26} ry={7} />
        <ellipse cx={318} cy={214} rx={20} ry={5.5} />
        <ellipse cx={196} cy={262} rx={34} ry={9} />
        <ellipse cx={360} cy={274} rx={18} ry={5} />
        <ellipse cx={34} cy={278} rx={16} ry={4.6} />
      </g>
    </>
  ),
  street: (
    <>
      <Sun x={62} y={48} />
      <Cloud x={236} y={26} />
      <path d="M0 200V120h44V92h50v34h46V86h56v44h40V98h52v28h44V88h40v36h28v76z" fill="#d6e2f5" />
      <g>
        <path d="M14 206v-76h76v76z" fill="#ffcf70" />
        <path d="M6 132 52 96 98 132z" fill="#e2685c" />
        <path d="M112 206v-92h70v92z" fill="#8fd3a6" />
        <path d="M108 108h78v10h-78z" fill="#5aa87a" />
        <path d="M208 206v-70h84v70z" fill="#f7a8c4" />
        <path d="M200 138 250 104 300 138z" fill="#a77bf0" />
        <path d="M312 206v-98h72v98z" fill="#7fc4e8" />
        <path d="M308 102h80v10h-80z" fill="#4b93bd" />
      </g>
      <g fill="#fff6d8">
        <path d="M26 146h18v18H26zM60 146h18v18H60zM124 130h18v18h-18zM152 130h18v18h-18zM124 160h18v18h-18zM222 150h18v16h-18zM260 150h18v16h-18zM326 124h18v18h-18zM354 124h18v18h-18zM326 154h18v18h-18z" />
      </g>
      <g fill="#a0613f">
        <path d="M44 206v-30h16v30zM152 206v-24h18v24zM242 206v-30h16v30zM352 206v-28h18v28z" />
      </g>
      <path d="M0 204h400v26H0z" fill="#e9e3da" />
      <path d="M0 230h400v70H0z" fill="#8a90a6" />
      <path d="M14 264h36M86 264h36M158 264h36M230 264h36M302 264h36M374 264h36" stroke="#fff" strokeWidth={5} />
    </>
  ),
  lakespring: (
    <>
      <Sun x={346} y={46} r={22} />
      <Cloud x={60} y={28} s={0.9} />
      <Cloud x={212} y={42} s={0.7} />
      {lakeIn('spring')}
    </>
  ),
  lakeautumn: (
    <>
      <Cloud x={34} y={60} s={0.8} o={0.7} />
      <Cloud x={300} y={74} s={0.7} o={0.7} />
      {lakeIn('autumn')}
    </>
  ),
  lakewinter: (
    <>
      {lakeIn('winter')}
      <g fill="#fff">
        {STARS.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y * 1.7} r={r * 2} />
        ))}
      </g>
    </>
  ),
  farmyard: (
    <>
      <Sun x={62} y={50} />
      <Cloud x={140} y={30} />
      {FARMYARD}
    </>
  ),
  hamlet: (
    <>
      <Sun x={204} y={46} r={22} />
      <Cloud x={92} y={22} s={0.9} />
      <Cloud x={292} y={20} s={0.75} />
      {SQUARE}
    </>
  ),
  hamletnight: (
    <>
      <Stars />
      {SQUARE_LIT}
    </>
  ),
  cloudland: CLOUD_LAND,
  gianthall: GIANT_HALL,
  highsky: HIGHSKY,
  seaandhills: SEA_AND_HILLS,
  hillstream: HILLSTREAM,
  pond: POND,
  pasar: PASAR,
  rooftop: (
    <>
      <Sun x={58} y={50} />
      <Cloud x={250} y={22} s={0.9} />
      <Palm x={86} y={256} s={1.3} />
      {ROOFTOP}
    </>
  ),
  rooftopnight: (
    <>
      <Stars />
      <circle cx={64} cy={56} r={26} fill="#fff3b0" />
      <Palm x={86} y={256} s={1.3} dark />
      {ROOFTOP_NIGHT}
    </>
  ),
  darkroom: (
    <>
      {roomIn(true)}
      {DARK}
    </>
  ),
  fishing: (
    <>
      <Cloud x={40} y={26} s={0.9} />
      <Cloud x={210} y={44} s={0.7} />
      {FISHING}
    </>
  ),
}

export function Backdrop({ place }: { place: BackdropId }) {
  return atSchool(place) ? <PlaceArt className="page-back" place={SCHOOL[place]} /> : <Land place={place} />
}

function Land({ place }: { place: Here }) {
  const sky = useId()
  const [top, low] = SKY[place]
  return (
    <svg className="page-back" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <linearGradient id={sky} x1={0} y1={0} x2={0} y2={1}>
        <stop offset={0} stopColor={top} />
        <stop offset={1} stopColor={low} />
      </linearGradient>
      <path d="M0 0h400v300H0z" fill={`url(#${sky})`} />
      {LAND[place]}
    </svg>
  )
}
