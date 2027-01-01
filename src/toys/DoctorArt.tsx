/** Everything in the surgery that is not a friend: what is in the bag, what hurts, plasters and bandages, and the bones. */
import type { ReactNode } from 'react'
import { emojiUrl } from '../data/emoji'
import { HEADS } from '../friends/heads'
import { snackFor, sore, spotsOf, type Band, type Plaster, type PlasterLook, type Tool, type Visit } from './doctor'

const INK = '#4a3b57'
const round = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const

// ---------------------------------------------------------------- plasters

const PAD: Record<PlasterLook, readonly [plain: string, deep: string, pad: string]> = {
  stars: ['#4b8dff', '#2f6cd6', '#cfe0ff'],
  hearts: ['#ff86c0', '#e55d9d', '#ffe0ee'],
  dots: ['#43b86a', '#2f9552', '#d5f3de'],
  flower: ['#a77bf0', '#8457cf', '#e9defd'],
  rainbow: ['#ffcf3f', '#e6ad14', '#fff3cb'],
}
const DECOR: Record<PlasterLook, (x: number) => ReactNode> = {
  stars: (x) => (
    <path d={`M${x} -1.7l.5 1.1 1.2 .1 -.9 .8 .3 1.2 -1.1 -.7 -1.1 .7 .3 -1.2 -.9 -.8 1.2 -.1z`} fill="#fff" />
  ),
  hearts: (x) => (
    <path
      d={`M${x} 1.5C${x - 2.7} -.4 ${x - 1.4} -2.1 ${x} -.8 ${x + 1.4} -2.1 ${x + 2.7} -.4 ${x} 1.5z`}
      fill="#fff"
    />
  ),
  dots: (x) => <circle cx={x} r={1.1} fill="#fff" />,
  flower: (x) => (
    <>
      {[0, 72, 144, 216, 288].map((turn) => (
        <circle key={turn} cx={x} cy={-1.05} r={0.75} fill="#fff" transform={`rotate(${turn} ${x} 0)`} />
      ))}
      <circle cx={x} r={0.6} fill="#ffcf3f" />
    </>
  ),
  rainbow: (x) => (
    <g {...round} strokeWidth={0.7}>
      <path d={`M${x - 1.9} 1a1.9 1.9 0 0 1 3.8 0`} stroke="#f0555b" />
      <path d={`M${x - 1.1} 1a1.1 1.1 0 0 1 2.2 0`} stroke="#4b8dff" />
    </g>
  ),
}

/** A plaster, 17 long, around 0, 0. */
export function PlasterArt({ look }: { look: PlasterLook }) {
  const [plain, deep, pad] = PAD[look]
  return (
    <g>
      <rect x={-8.6} y={-2.7} width={17.2} height={6.2} rx={3.1} fill={deep} opacity={0.5} />
      <rect x={-8.6} y={-3.1} width={17.2} height={6.2} rx={3.1} fill={plain} />
      <rect x={-2.9} y={-2.5} width={5.8} height={5} rx={1} fill={pad} />
      {[-1.2, 1.2].flatMap((x) =>
        [-0.9, 0.9].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={0.36} fill={deep} />),
      )}
      {DECOR[look](-5.6)}
      {DECOR[look](5.6)}
    </g>
  )
}

// ---------------------------------------------------------------- bandages

const WRAP = '#fdfdff'
const FOLD = '#cfd7e8'

/** A limb wrapped up: a white band along it, with its folds, and a bow where it ends. */
function Wrapped({ x1, y1, x2, y2, wide }: { x1: number; y1: number; x2: number; y2: number; wide: number }) {
  const long = Math.hypot(x2 - x1, y2 - y1)
  const turn = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
  const folds = Math.round(long / 3.4)
  return (
    <g transform={`translate(${x1} ${y1}) rotate(${turn})`}>
      <rect x={0} y={-wide / 2} width={long} height={wide} rx={2.4} fill={WRAP} stroke={FOLD} strokeWidth={0.6} />
      {Array.from({ length: folds }, (_, i) => (
        <path
          key={i}
          d={`M${((i + 0.3) * long) / folds} ${-wide / 2 + 0.4}L${((i + 0.95) * long) / folds} ${wide / 2 - 0.4}`}
          stroke={FOLD}
          strokeWidth={0.8}
          fill="none"
        />
      ))}
      <Heart x={long / 2} y={0} size={1} turn={-turn} />
    </g>
  )
}

const Heart = ({ x, y, size, turn = 0 }: { x: number; y: number; size: number; turn?: number }) => (
  <path
    d="M0 2.6C-4.6 -.6 -2.4 -3.6 0 -1.4 2.4 -3.6 4.6 -.6 0 2.6z"
    transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}
    fill="#ff5d7a"
  />
)

/** Round the head: as wide as the head is there, which is not the same for everybody. */
const BROW: Record<Visit['who'], readonly [x1: number, x2: number, y: number, tall: number]> = {
  bear: [20.5, 79.5, 17, 9],
  rabbit: [25, 75, 24, 8],
  cat: [21, 79, 22, 9],
  dog: [25, 75, 12, 8],
  fox: [22, 78, 23, 9],
  panda: [21, 79, 20, 9],
  tiger: [20, 80, 17, 9],
  monkey: [23, 77, 16, 8],
  frog: [22, 78, 30, 8],
}

export function BandArt({ band, who }: { band: Band; who: Visit['who'] }) {
  switch (band) {
    case 'head': {
      const [x1, x2, y, tall] = BROW[who]
      const mid = (x1 + x2) / 2
      const arc = (up: number, rise: number) => `M${x1} ${y + up}Q${mid} ${y + up - rise} ${x2} ${y + up}`
      return (
        <g>
          <path
            d={`${arc(-tall / 2, 7)}L${x2} ${y + tall / 2}Q${mid} ${y + tall / 2 - 7} ${x1} ${y + tall / 2}z`}
            fill={WRAP}
            stroke={FOLD}
            strokeWidth={0.7}
            strokeLinejoin="round"
          />
          <path d={`${arc(-tall / 6, 7)}${arc(tall / 6, 7)}`} stroke={FOLD} strokeWidth={0.8} fill="none" />
          <Heart x={mid + 13} y={y - 2.6} size={1.3} turn={4} />
        </g>
      )
    }
    case 'tummy':
      return (
        <g>
          <path
            d="M27.6 86Q50 93 72.4 86L72.6 101Q50 108.5 27.4 101z"
            fill={WRAP}
            stroke={FOLD}
            strokeWidth={0.7}
            strokeLinejoin="round"
          />
          <path d="M27.5 91Q50 98 72.5 91M27.4 96Q50 103 72.6 96" stroke={FOLD} strokeWidth={0.8} fill="none" />
          <Heart x={60} y={96} size={1.5} />
        </g>
      )
    case 'arm0':
      return <Wrapped x1={32} y1={78} x2={25.5} y2={90.5} wide={11.5} />
    case 'arm1':
      return <Wrapped x1={68} y1={78} x2={74.5} y2={90.5} wide={11.5} />
    case 'hand0':
      return <Wrapped x1={25.4} y1={90.2} x2={19.4} y2={101.2} wide={12} />
    case 'hand1':
      return <Wrapped x1={74.6} y1={90.2} x2={80.6} y2={101.2} wide={12} />
    case 'knee0':
      return <Wrapped x1={41.6} y1={113.5} x2={40.5} y2={131} wide={13.5} />
    case 'knee1':
      return <Wrapped x1={58.4} y1={113.5} x2={59.5} y2={131} wide={13.5} />
    case 'foot0':
      return <Wrapped x1={35.5} y1={142} x2={50} y2={142} wide={12.4} />
    case 'foot1':
      return <Wrapped x1={55.5} y1={142} x2={70} y2={142} wide={12.4} />
  }
}

/** Everything they have been given, in the order it was put on. */
export function Dressings({ plasters, bands, who }: { plasters: Plaster[]; bands: Band[]; who: Visit['who'] }) {
  return (
    <>
      {bands.map((band) => (
        <g key={band} className="doctor-new">
          <BandArt band={band} who={who} />
        </g>
      ))}
      {plasters.map(({ x, y, turn, look }) => (
        <g key={`${x} ${y}`} transform={`translate(${x} ${y}) rotate(${turn})`}>
          <g className="doctor-new">
            <PlasterArt look={look} />
          </g>
        </g>
      ))}
    </>
  )
}

// ---------------------------------------------------------------- what hurts

const Ouch = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g className="doctor-ouch" stroke="#ffb400" strokeWidth={1.5} {...round}>
    {[-62, -22, 22, 62].map((turn) => (
      <path key={turn} d={`M0 ${-r}l1.3 -2.2 -2.2 -.8 1.2 -2.4`} transform={`translate(${x} ${y}) rotate(${turn})`} />
    ))}
  </g>
)

/** What is the matter, as far as it can be seen. */
export function MatterArt({ visit }: { visit: Visit }) {
  const { matter, left, known, mud, well, who } = visit
  if (well) return null
  const [x, y] = sore(visit)
  switch (matter) {
    case 'bump': {
      const size = 0.35 + 0.65 * left
      return (
        <g>
          <g transform={`translate(${x} ${y}) scale(${size})`}>
            <ellipse rx={7.6} ry={6.4} fill="#ff97a0" opacity={0.75} />
            <ellipse cy={-0.6} rx={5.4} ry={4.8} fill="#ff5668" />
            <ellipse cx={-1.6} cy={-2.4} rx={1.7} ry={1.1} fill="#ffc2c8" />
          </g>
          {left > 0.55 && <Ouch x={x} y={y} r={8.6} />}
        </g>
      )
    }
    case 'scratch':
      return (
        <g>
          <ellipse cx={x} cy={y} rx={6.4} ry={5} fill="#ffb3b3" opacity={0.8} />
          <path
            d={`M${x - 4.2} ${y - 1.7}l5.4 -1.2M${x - 3.2} ${y + 0.7}l7 -1.4M${x - 2.4} ${y + 2.9}l5.2 -1`}
            stroke="#d9334a"
            strokeWidth={1.15}
            {...round}
          />
          {!known &&
            [
              [-4.4, 2.2, 1.5],
              [4, -3.4, 1.3],
              [0.4, -4.3, 1],
              [4.6, 2.4, 1.6],
              [-1, 4, 1.2],
              [-5.4, -2, 1.1],
            ]
              .slice(0, Math.ceil(left * 6))
              .map(([dx, dy, r]) => <circle key={dx} cx={x + dx} cy={y + dy} r={r} fill="#8a5a3a" />)}
        </g>
      )
    case 'splinter':
      return (
        <g>
          <circle cx={x} cy={y} r={4.6} fill="#ff97a0" opacity={0.8} />
          <path d={`M${x} ${y}l4.4 -11 1.9 .8 -4.6 10.9 -1.4 1.6z`} fill="#8a5a3a" />
          <path d={`M${x + 4.9} ${y - 10.4}l-4 9.8`} stroke="#b98256" strokeWidth={0.6} />
          <Ouch x={x} y={y} r={9.5} />
        </g>
      )
    case 'hot':
      return (
        <g opacity={0.25 + 0.75 * left}>
          <ellipse cx={32} cy={42} rx={9} ry={7} fill="#ff4a5e" opacity={0.55} />
          <ellipse cx={68} cy={42} rx={9} ry={7} fill="#ff4a5e" opacity={0.55} />
          <g className="doctor-heat" stroke="#ff7a45" strokeWidth={2} {...round}>
            <path d="M34 -4q-3 -3 0 -6t0 -6M50 -7q-3 -3 0 -6t0 -6M66 -4q-3 -3 0 -6t0 -6" />
          </g>
        </g>
      )
    case 'mud':
      return (
        <g fill="#8a5a3a">
          {mud.map(([mx, my], i) => (
            <g key={`${mx}`} transform={`translate(${mx} ${my}) rotate(${i * 50})`}>
              <path d="M-6 0C-7 -5 -1 -7 2 -5.4 7 -6.4 8.4 -1 6 1.4 7 5 1.6 6.4 -1 4.6 -4.6 6 -7 3.4 -6 0z" />
              <circle cx={8.6} cy={4} r={1.3} />
              <ellipse cx={-1.4} cy={-2} rx={2} ry={1.1} fill="#a9744e" />
            </g>
          ))}
        </g>
      )
    case 'tummy':
      return (
        <path
          className="doctor-swirl"
          d="M50 95a2 2 0 0 1 3.6 1.2 4.6 4.6 0 0 1 -8.8 .6 7.2 7.2 0 0 1 13.4 -3.4 9.8 9.8 0 0 1 -5 12"
          stroke="#7a4fd0"
          strokeWidth={1.9}
          opacity={0.25 + 0.75 * left}
          {...round}
        />
      )
    case 'bone':
      return (
        <g>
          <ellipse cx={x} cy={y} rx={8.4} ry={7.6} fill="#ff97a0" opacity={known ? 0.35 : 0.6} />
          <Ouch x={x} y={y} r={10} />
        </g>
      )
    case 'tooth': {
      const [mx, my] = spotsOf(who, 'mouth')[0]
      return (
        <g opacity={0.3 + 0.7 * left}>
          <ellipse cx={mx + 15} cy={my + 1} rx={8} ry={7} fill="#ff5a6b" opacity={0.6} />
          <g transform={`translate(${mx + 15} ${my + 1})`}>
            <path
              d="M-3.4 -3.2C-1.9 -4.4 -.9 -3.4 0 -3.4S1.9 -4.4 3.4 -3.2C4.6 -1.9 3 .6 2.6 3.4 2.3 4.9 1.1 4.9 .9 3.4 .7 2 -.7 2 -.9 3.4 -1.1 4.9 -2.3 4.9 -2.6 3.4 -3 .6 -4.6 -1.9 -3.4 -3.2z"
              fill="#fff"
              stroke="#d9c6a0"
              strokeWidth={0.5}
            />
            <circle cx={-1} cy={-0.8} r={1} fill="#8a6a3a" />
          </g>
        </g>
      )
    }
    case 'dust':
      return (
        <g opacity={0.25 + 0.75 * left}>
          <circle cx={x} cy={y} r={7.6} fill="none" stroke="#ff6b7c" strokeWidth={1.6} opacity={0.8} />
          <path d={`M${x + 1.5} ${y + 2.4}l2.6 -1 .6 1.9 -2.1 1.3z`} fill="#8a5a3a" />
          <path
            d={`M${x - 5.6} ${y + 9}c1.5 2 2.4 3.4 2.4 4.8a2.4 2.4 0 0 1 -4.8 0c0 -1.4 .9 -2.8 2.4 -4.8z`}
            fill="#57bdfb"
          />
        </g>
      )
    case 'scared':
    case 'hello':
      return null
  }
}

/** Where somebody was mended something twinkles. */
export const Sparkles = ({ x, y }: { x: number; y: number }) => (
  <g className="doctor-sparkles" fill="#ffc42e" stroke="#fff" strokeWidth={0.5}>
    {[
      [-9, -7, 1],
      [9, -9, 0.8],
      [11, 5, 1],
      [-10, 7, 0.7],
      [0, -14, 0.9],
    ].map(([dx, dy, size]) => (
      <path
        key={dx}
        d="M0 -4Q.6 -.6 4 0 .6 .6 0 4 -.6 .6 -4 0 -.6 -.6 0 -4z"
        transform={`translate(${x + dx} ${y + dy}) scale(${size})`}
      />
    ))}
  </g>
)

// ---------------------------------------------------------------- the X-ray

const BONE = '#f3f8ff'

/** A long bone between two joints. */
function Bone({ x1, y1, x2, y2, wide = 2.6 }: { x1: number; y1: number; x2: number; y2: number; wide?: number }) {
  const long = Math.hypot(x2 - x1, y2 - y1)
  const knob = wide * 0.72
  return (
    <g
      transform={`translate(${x1} ${y1}) rotate(${(Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI})`}
      fill={BONE}
      className="doctor-bone"
    >
      <rect x={0.5} y={-wide / 2} width={long - 1} height={wide} rx={wide / 2} />
      {[0.7, long - 0.7].flatMap((x) =>
        [-1, 1].map((side) => <circle key={`${x}${side}`} cx={x} cy={side * knob * 0.75} r={knob} />),
      )}
    </g>
  )
}

const SHADE = '#0d2650'
/** What is round the bones, darker than the night: the head with its ears, the body, the arms and the legs. */
function Shade({ who }: { who: Visit['who'] }) {
  const ears = spotsOf(who, 'ear')
  const top = who === 'frog' ? spotsOf(who, 'eye') : ears
  return (
    <g fill={SHADE} stroke={SHADE} strokeLinecap="round">
      {top.map(([x, y]) => (
        <ellipse
          key={x}
          cx={x}
          cy={who === 'rabbit' ? y + 2 : y}
          rx={who === 'dog' ? 6 : 8.5}
          ry={who === 'rabbit' || who === 'dog' ? 15 : 9}
        />
      ))}
      <ellipse cx={50} cy={34} rx={30} ry={28} />
      <ellipse cx={50} cy={87} rx={22.5} ry={30} />
      <path d="M34 74L22 96M66 74L78 96" strokeWidth={10.5} />
      <path d="M42 108L41 140M58 108L60 140" strokeWidth={12} />
      <ellipse cx={45} cy={142} rx={9} ry={5.6} />
      <ellipse cx={63} cy={142} rx={9} ry={5.6} />
    </g>
  )
}

/** What is inside: a smiling skull, ribs round a beating heart, arms, legs, and what there was to eat. */
export function Bones({ visit }: { visit: Visit }) {
  const { who, matter, eaten, well } = visit
  const { eyes } = HEADS[who]
  const eye = (x: number) => 17 + x * 2.0625
  const eyeY = Math.max(22, eyes[2] * 2.0625)
  const [x, y] = sore(visit)
  return (
    <g>
      <Shade who={who} />
      <g fill={BONE}>
        <path
          d={`M50 7C69 7 75 19 75 31 75 41 70 45 65 47L64 54Q50 60 36 54L35 47C30 45 25 41 25 31 25 19 31 7 50 7z`}
        />
      </g>
      <g fill="#14336b">
        <ellipse cx={eye(eyes[0])} cy={eyeY + 2} rx={6} ry={6.6} />
        <ellipse cx={eye(eyes[1])} cy={eyeY + 2} rx={6} ry={6.6} />
        <path d={`M50 ${eyeY + 9}l2.6 4.4h-5.2z`} />
      </g>
      <path d="M40 48.5Q50 54 60 48.5" stroke="#14336b" strokeWidth={1.3} {...round} />
      <path d="M44 49v3M48 50.2v3M52 50.2v3M56 49v3" stroke="#14336b" strokeWidth={0.9} {...round} />
      <g fill={BONE}>
        {Array.from({ length: 7 }, (_, i) => (
          <rect key={i} x={47.8} y={61.5 + i * 6.4} width={4.4} height={4.8} rx={1.5} />
        ))}
      </g>
      <g stroke={BONE} strokeWidth={2} opacity={0.9} {...round}>
        {[67, 73, 79].map((top, i) => (
          <path
            key={top}
            d={`M47 ${top}Q${37 - i} ${top} ${36 - i} ${top + 6}M53 ${top}Q${63 + i} ${top} ${64 + i} ${top + 6}`}
          />
        ))}
      </g>
      <path
        d="M39 104Q50 99 61 104 63 110 57 112 50 107 43 112 37 110 39 104z"
        fill={BONE}
        stroke={BONE}
        strokeLinejoin="round"
      />
      <Bone x1={35} y1={72} x2={29.5} y2={82} />
      <Bone x1={28.4} y1={84.6} x2={23.6} y2={93} />
      <Bone x1={65} y1={72} x2={70.5} y2={82} />
      <Bone x1={71.6} y1={84.6} x2={76.4} y2={93} />
      <g stroke={BONE} strokeWidth={1.4} {...round}>
        <path d="M22.6 95.5l-3.4 3.2M22.2 96l-1 5M23 96l1.4 4.4M77.4 95.5l3.4 3.2M77.8 96l1 5M77 96l-1.4 4.4" />
      </g>
      <Bone x1={42.4} y1={109} x2={41.4} y2={119.4} wide={3.2} />
      <Bone x1={41} y1={123} x2={40.2} y2={136} wide={3} />
      <Bone x1={57.6} y1={109} x2={58.6} y2={119.4} wide={3.2} />
      <Bone x1={59} y1={123} x2={59.8} y2={136} wide={3} />
      <g stroke={BONE} strokeWidth={1.9} {...round}>
        <path d="M40.4 140.4h3.4M46.4 140.4l4 1M46.2 142.6l3.4 1M60.4 140.4h3.4M66.4 140.4l4 1M66.2 142.6l3.4 1" />
      </g>
      {/* The heart lies under the ribs, and can be seen beating. */}
      <g className="doctor-beating" style={{ transformOrigin: '55px 78px' }}>
        <path d="M55 85C44 77 49 69.6 55 74.4 61 69.6 66 77 55 85z" fill="#ff5d7a" opacity={0.92} />
      </g>
      <path
        d="M52 88Q41 86 38 95 37 105 49 105 60 105 60 95 60 90 55 91 52 92 52 88z"
        fill="#6fa3ff"
        opacity={0.38}
        stroke="#9cc0ff"
        strokeWidth={1}
      />
      {eaten.map((one, i) => (
        <image
          key={i}
          href={emojiUrl(one)}
          width={8.4}
          height={8.4}
          x={38.6 + (i % 3) * 6.2 + (i > 2 ? 1 : 0)}
          y={i > 2 ? 89.6 : 95.4}
        />
      ))}
      {matter === 'bone' && !well && (
        <g>
          <circle cx={x} cy={y} r={6.6} fill="#ffcf3f" opacity={0.35} />
          <path
            d={`M${x - 4.4} ${y - 1.6}l2.6 1.8 1.2 -2.6 1.8 3.8 1.3 -2.6 2.2 1.6`}
            stroke="#ff3d58"
            strokeWidth={1.5}
            {...round}
          />
        </g>
      )}
    </g>
  )
}

// ---------------------------------------------------------------- what is in the bag

/** In a box of 48 by 48. */
const ART: Record<Exclude<Tool, 'plaster' | 'snack'>, ReactNode> = {
  hand: (
    <g>
      <path
        d="M16.5 24V9.6a3.2 3.2 0 0 1 6.4 0V20v-2.6a3.1 3.1 0 0 1 6.2 0V21v-1.4a3 3 0 0 1 6 0v3.2-.4a2.8 2.8 0 0 1 5.6 0V31C40.700 39 35.500 43.500 28 43.500c-6.400 0 -9 -2.700 -12 -7.300L9.800 27.400c-1.800 -2.800 1.300 -5.600 3.900 -3.600z"
        fill="#ffc83d"
      />
      <path d="M22.900 20v5M29.100 21v4.500M35.100 22.800v3.200" stroke="#e39d1a" strokeWidth={1.6} {...round} />
    </g>
  ),
  hug: (
    <g>
      <path
        d="M24 41C4 28 8.500 10.500 17 9.500c3.800 -.5 6 2 7 4.300 1 -2.300 3.200 -4.800 7 -4.300C39.500 10.500 44 28 24 41z"
        fill="#ff5d7a"
      />
      <path d="M14 16.500c1 -2 2.600 -2.800 4.400 -2.700" stroke="#ffc2cd" strokeWidth={2.6} {...round} />
      <path
        d="M18.500 24.500q1.500 -2 3 0M26.500 24.500q1.500 -2 3 0M20 29q4 4 8 0"
        stroke="#8f1f3d"
        strokeWidth={1.7}
        {...round}
      />
    </g>
  ),
  listen: (
    <g>
      <path d="M11 7v9a8 8 0 0 0 16 0V7" stroke="#3f6fd6" strokeWidth={3.4} {...round} />
      <path d="M19 24v6a9 9 0 0 0 18 0v-3" stroke="#3f6fd6" strokeWidth={3.4} {...round} />
      <circle cx={11} cy={6.5} r={2.6} fill={INK} />
      <circle cx={27} cy={6.5} r={2.6} fill={INK} />
      <circle cx={37} cy={22} r={6.4} fill="#8a97b8" />
      <circle cx={37} cy={22} r={3.9} fill="#e8edf8" />
    </g>
  ),
  warm: (
    <g transform="rotate(38 24 24)">
      <rect x={19} y={4} width={10} height={30} rx={5} fill="#f5f8ff" stroke="#9fb0cf" strokeWidth={1.6} />
      <circle cx={24} cy={37} r={7.5} fill="#f5f8ff" stroke="#9fb0cf" strokeWidth={1.6} />
      <circle cx={24} cy={37} r={5} fill="#f0455a" />
      <path d="M24 37V16" stroke="#f0455a" strokeWidth={3.6} strokeLinecap="round" />
      <path
        d="M31.500 11h3M31.500 16h3M31.500 21h3M31.500 26h3"
        stroke="#9fb0cf"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </g>
  ),
  xray: (
    <g>
      <rect x={5} y={6} width={38} height={36} rx={6} fill="#8a97b8" />
      <rect x={8.5} y={9.5} width={31} height={29} rx={3.5} fill="#14336b" />
      <g transform="translate(24 24) rotate(-45)" fill={BONE}>
        <rect x={-9} y={-2.6} width={18} height={5.2} />
        {[-9.6, 9.6].flatMap((x) => [-2.8, 2.8].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={3.3} />))}
      </g>
    </g>
  ),
  wash: (
    <g>
      <rect x={6} y={18} width={33} height={21} rx={6} fill="#ffcf3f" />
      <path d="M6 29h33v4a6 6 0 0 1 -6 6H12a6 6 0 0 1 -6 -6z" fill="#43b86a" />
      <circle cx={14} cy={24} r={1.9} fill="#e6ad14" />
      <circle cx={24} cy={22.5} r={1.5} fill="#e6ad14" />
      <circle cx={31} cy={25} r={2} fill="#e6ad14" />
      <g fill="#dff1ff" stroke="#9ed3f7" strokeWidth={1}>
        <circle cx={33} cy={13} r={6} />
        <circle cx={22} cy={10} r={4.2} />
        <circle cx={41.5} cy={20} r={3.3} />
      </g>
    </g>
  ),
  brush: (
    <g transform="rotate(-38 24 24)">
      <rect x={-1} y={23} width={50} height={6.4} rx={3.2} fill="#17a2a2" />
      <g fill="#fff" stroke="#c9d6ea" strokeWidth={0.8}>
        {[3, 7, 11, 15].map((x) => (
          <rect key={x} x={x} y={13.5} width={4} height={10} rx={1.2} />
        ))}
      </g>
      <path d="M3 13c-2 -5 4 -7 6 -4 2 -4 9 -3 9 1 1 2 0 3 -1 3.500z" fill="#7fd6ff" />
    </g>
  ),
  cool: (
    <g>
      <path d="M12 15h24c5 0 8 7 8 13s-5 13 -20 13S4 35 4 28s3 -13 8 -13z" fill="#57bdfb" />
      <path d="M12 15h24c3 0 5.300 2.500 6.600 6C38 25 10 25 5.400 21 6.700 17.500 9 15 12 15z" fill="#8fd4ff" />
      <rect x={19} y={7} width={10} height={9} rx={2.5} fill="#3f6fd6" />
      <g stroke="#fff" strokeWidth={2} {...round}>
        <path d="M24 26v10M19.700 28.500l8.600 5M28.300 28.500l-8.600 5" />
      </g>
    </g>
  ),
  pull: (
    <g>
      <path d="M33 5c5 2 7 6 5 10L16 39.500l-3.500 2.500 1 -4.500L31 13z" fill="#9aa6c2" />
      <path d="M37 13c2 5 -1 9 -5 10L13 42l6.500 -9z" fill="#c9d2e6" />
      <path d="M33 5c5 2 7 6 5 10" stroke="#7380a3" strokeWidth={2.4} {...round} />
    </g>
  ),
  bandage: (
    <g>
      <path d="M22 37h20c2 0 2 -9 0 -9H24z" fill="#fdfdff" stroke={FOLD} strokeWidth={1.3} />
      <circle cx={20} cy={24} r={14.5} fill="#fdfdff" stroke={FOLD} strokeWidth={1.6} />
      <path
        d="M20 24a3.500 3.500 0 0 1 6.500 1.500 7 7 0 0 1 -13 1.500 10 10 0 0 1 17 -9"
        stroke={FOLD}
        strokeWidth={1.8}
        {...round}
      />
      <g transform="translate(37 32.500)">
        <path d="M0 3C-5 -.6 -2.600 -4 0 -1.500 2.600 -4 5 -.6 0 3z" fill="#ff5d7a" />
      </g>
    </g>
  ),
}

/** The picture of what is in the bag. A plaster and something to eat look like the next one that there is. */
export function ToolArt({ tool, look, visit }: { tool: Tool; look: PlasterLook; visit: Visit }) {
  if (tool === 'snack') return <img src={emojiUrl(snackFor(visit))} alt="" draggable={false} />
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      {tool === 'plaster' ? (
        <g transform="translate(24 24) rotate(-30) scale(2.45)">
          <PlasterArt look={look} />
        </g>
      ) : (
        ART[tool]
      )}
    </svg>
  )
}
