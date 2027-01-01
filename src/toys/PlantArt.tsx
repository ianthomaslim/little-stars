/**
 * Every plant of the garden in all its stages, drawn by hand: from the heap with the seed in it to the ripe fruit. The
 * foot of a plant is at 0, 0 and it grows upwards; how big each one is, and where its fruits hang, is in gardenground.ts.
 */
import { memo, type ReactNode } from 'react'
import { Apple, Bloom, CarrotRoot, Corn, Soft, Tomato } from './BloomArt'
import { BUD, RIPE, type Gift, type Plant, type Seed } from './garden'
import { fruitsOf } from './gardenground'
import { petals, ROSES, SWEETS, TULIPS } from './gardenpaint'

const GREEN = '#57b045'
const DEEP = '#3f9440'

type LeafProps = { x?: number; y?: number; turn?: number; size?: number; fill?: string }

/** A leaf that begins at x, y and points to the right, or wherever it is turned. */
const Leaf = ({ x = 0, y = 0, turn = 0, size = 1, fill = GREEN }: LeafProps) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
    <path d="M0 0C5 -13 24 -17 40 -2C26 13 8 11 0 0Z" fill={fill} />
    <path d="M0 0C5 -13 24 -17 40 -2C26 -1 12 1 0 0Z" fill="#d9ff9c" opacity={0.3} />
  </g>
)

/** A long one, like grass: from the foot up, bent to one side. */
const Blade = ({
  x = 0,
  high,
  bend,
  wide = 9,
  fill = GREEN,
}: {
  x?: number
  high: number
  bend: number
  wide?: number
  fill?: string
}) => {
  const over = Math.abs(bend)
  const d = `M${-wide / 2} 0C${-wide * 0.8} ${-high * 0.5} ${over * 0.3} ${-high * 0.86} ${over} ${-high}C${over * 0.55} ${-high * 0.66} ${wide * 0.9} ${-high * 0.4} ${wide / 2} 0Z`
  return (
    <g transform={`translate(${x} 0) scale(${bend < 0 ? -1 : 1} 1)`}>
      <path d={d} fill={fill} />
      <path d={d} fill="url(#gar-down)" />
    </g>
  )
}

const Stem = ({ d, wide = 5.4 }: { d: string; wide?: number }) => (
  <>
    <path d={d} fill="none" stroke={DEEP} strokeWidth={wide} strokeLinecap="round" />
    <path
      d={d}
      fill="none"
      stroke="#86d064"
      strokeWidth={wide * 0.36}
      strokeLinecap="round"
      transform={`translate(${-wide * 0.16} 0)`}
      opacity={0.8}
    />
  </>
)

/** The heap she has made, which stays at the foot of everything that grows. */
const Heap = ({ wide = 21, fill = '#6b4025' }: { wide?: number; fill?: string }) => (
  <>
    <ellipse cx={0} cy={1.5} rx={wide + 3} ry={6.5} fill="#4a2a16" opacity={0.35} />
    <path
      d={`M${-wide} 2C${-wide * 0.7} -9 ${wide * 0.7} -9 ${wide} 2C${wide * 0.6} 7.5 ${-wide * 0.6} 7.5 ${-wide} 2Z`}
      fill={fill}
    />
    <path
      d={`M${-wide * 0.72} -1C${-wide * 0.45} -6.6 ${wide * 0.3} -7 ${wide * 0.55} -3.6C${wide * 0.1} -4.6 ${-wide * 0.35} -4 ${-wide * 0.72} -1Z`}
      fill="#9a6a42"
      opacity={0.75}
    />
  </>
)

/** A little board on a stick that shows what will grow here. */
const Sign = ({ seed, look, gift }: { seed: Seed; look: number; gift?: Gift }) => (
  <g transform="translate(21 1) rotate(6)">
    <path d="M0 2V-20" stroke="#e0b47c" strokeWidth={3.4} strokeLinecap="round" />
    <rect x={-10} y={-37} width={20} height={19} rx={4.5} fill="#fff8e6" />
    <rect x={-10} y={-37} width={20} height={19} rx={4.5} fill="url(#gar-down)" opacity={0.5} />
    <g transform="translate(0 -27.5) scale(0.3)">{gift ? <Twinkle size={2.4} /> : <Bloom seed={seed} look={look} />}</g>
  </g>
)

/** A star with four points: where there is magic. */
const Twinkle = ({
  x = 0,
  y = 0,
  size = 1,
  fill = '#b07bf5',
}: {
  x?: number
  y?: number
  size?: number
  fill?: string
}) => (
  <path
    d="M0 -10C1.4 -3 3 -1.4 10 0C3 1.4 1.4 3 0 10C-1.4 3 -3 1.4 -10 0C-3 -1.4 -1.4 -3 0 -10Z"
    fill={fill}
    transform={`translate(${x} ${y}) scale(${size})`}
  />
)

const TEAL = '#4cc0a8'
const VIOLET = '#8f6ae0'

const Sprout = ({ seed }: { seed: Seed }) =>
  seed === 'corn' ? (
    <>
      <Blade high={26} bend={-7} wide={7} fill="#7cc95b" />
      <Blade high={20} bend={10} wide={6} />
    </>
  ) : (
    <>
      <Stem d="M0 0C-1 -7 0 -11 0 -15" wide={4} />
      <Leaf y={-14} turn={-152} size={0.42} fill={seed === 'magic' ? TEAL : '#7cc95b'} />
      <Leaf y={-14} turn={-32} size={0.46} fill={seed === 'magic' ? VIOLET : GREEN} />
      {seed === 'magic' && <Twinkle x={0} y={-25} size={0.5} fill="#ffd23f" />}
    </>
  )

const Fruits = ({
  seed,
  look,
  gift,
  left,
  size,
}: {
  seed: Seed
  look: number
  gift?: Gift
  left: number
  size: number
}) =>
  fruitsOf(seed, gift)
    .slice(-left)
    .map(({ x, y }) => (
      <g key={`${x} ${y}`} transform={`translate(${x} ${y}) scale(${size})`}>
        <Bloom seed={seed} look={look} gift={gift} />
      </g>
    ))

// ------------------------------------------------------------------ one after the other

/** `shut` is a flower that sleeps. */
type Growing = { stage: number; left: number; look: number; gift?: Gift; shut: boolean }

function Sunflower({ stage, look, left, shut }: Growing) {
  const top = stage === 2 ? -52 : stage === BUD ? -98 : -112
  return (
    <>
      <Stem d={`M0 0C${stage === 2 ? 2 : 5} ${top * 0.4} -4 ${top * 0.7} 0 ${top}`} wide={6.4} />
      <Leaf y={top * 0.28} turn={-24} size={0.72} />
      <Leaf y={top * 0.4} turn={-158} size={0.72} fill={DEEP} />
      {stage === 2 ? (
        <>
          <Leaf y={top} turn={-62} size={0.5} fill="#7cc95b" />
          <Leaf y={top} turn={-120} size={0.5} />
        </>
      ) : (
        <>
          <Leaf y={top * 0.62} turn={-30} size={0.62} />
          <Leaf y={top * 0.72} turn={-154} size={0.56} fill="#6cbd50" />
        </>
      )}
      {stage === RIPE && !shut && <Fruits seed="sunflower" look={look} left={left} size={1.22} />}
      {(stage === BUD || shut) && (
        <g transform={`translate(0 ${top - (shut ? 4 : 2)}) scale(${shut ? 1.2 : 1})`}>
          <path d={petals(7, 2, 17, 0.5)} fill="#ffc52e" transform="translate(0 -5) scale(0.8 1)" />
          <Soft d="M-12 -2C-13 9 -6 13 0 13C6 13 13 9 12 -2C8 3 5 -6 0 -7C-5 -6 -8 3 -12 -2Z" fill="#6cbd50" />
        </g>
      )}
    </>
  )
}

function Tulip({ stage, look, left, shut }: Growing) {
  const { main, light, dark } = TULIPS[look]
  const top = stage === BUD ? -50 : -58
  return (
    <>
      <Blade x={-3} high={stage === 2 ? 42 : 50} bend={-20} wide={11} />
      {stage > 2 && <Stem d={`M0 0C2 -20 -1 -36 0 ${top}`} />}
      <Blade x={3} high={stage === 2 ? 36 : 44} bend={20} wide={11} fill="#6cbd50" />
      {stage === 2 && <Blade high={28} bend={-4} wide={10} fill="#7cc95b" />}
      {stage === RIPE && !shut && <Fruits seed="tulip" look={look} left={left} size={1} />}
      {(stage === BUD || shut) && (
        <g transform={`translate(0 ${top}) scale(${shut ? 1.1 : 0.86})`}>
          <Soft d="M0 -26C8 -18 11 -6 8 2C5 7 -5 7 -8 2C-11 -6 -8 -18 0 -26Z" fill={main} />
          <path d="M0 -26C4 -16 4 -4 0 5C-4 -4 -4 -16 0 -26Z" fill={light} opacity={0.7} />
          {!shut && <path d="M-9 -3C-7 8 7 8 9 -3C5 0 3 -2 0 -5C-3 -2 -5 0 -9 -3Z" fill="#6cbd50" />}
          <path d="M-7 3C-4 6 4 6 7 3" stroke={dark} strokeWidth={1} fill="none" opacity={0.4} />
        </g>
      )}
    </>
  )
}

/** A round bush: dark leaves behind, and lighter ones in front. */
const BUSH: readonly LeafProps[] = [
  { x: 0, y: -14, turn: -168, size: 0.72, fill: '#2f7d3a' },
  { x: 0, y: -14, turn: -12, size: 0.72, fill: '#2f7d3a' },
  { x: 0, y: -22, turn: -140, size: 0.82, fill: '#37893d' },
  { x: 0, y: -22, turn: -40, size: 0.82, fill: '#37893d' },
  { x: 0, y: -24, turn: -112, size: 0.72, fill: DEEP },
  { x: 0, y: -24, turn: -68, size: 0.72, fill: DEEP },
  { x: -2, y: -10, turn: -150, size: 0.6 },
  { x: 2, y: -10, turn: -30, size: 0.6 },
  { x: 0, y: -14, turn: -98, size: 0.66, fill: '#6cbd50' },
]

function Rose({ stage, look, left, shut }: Growing) {
  const { main, light } = ROSES[look]
  const big = stage === 2 ? 0.96 : 1.14
  return (
    <>
      <Stem d="M0 0V-16" wide={6} />
      <g transform={`scale(${big})`}>
        {BUSH.map((leaf) => (
          <Leaf key={`${leaf.turn} ${leaf.size}`} {...leaf} />
        ))}
      </g>
      {stage === RIPE && !shut && <Fruits seed="rose" look={look} left={left} size={0.84} />}
      {(stage === BUD || shut) &&
        fruitsOf('rose')
          .slice(shut ? -left : 0)
          .map(({ x, y }) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${shut ? 1 : 0.82})`}>
              <Soft d="M0 -14C8 -8 10 2 6 8C3 11 -3 11 -6 8C-10 2 -8 -8 0 -14Z" fill={main} />
              <path d="M0 -14C5 -7 4 2 -2 8C-5 1 -4 -7 0 -14Z" fill={light} opacity={0.7} />
              <path d="M-7.6 4C-6 13 6 13 7.6 4C4 7 2 5 0 2C-2 5 -4 7 -7.6 4Z" fill="#5cb046" />
            </g>
          ))}
    </>
  )
}

/** Three round leaves on a stalk. */
const Clover = ({ x, y, turn, size }: { x: number; y: number; turn: number; size: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
    <path d="M0 0C-16 2 -20 -14 -9 -17C-4 -18 0 -10 0 0Z" fill={DEEP} />
    <path d="M0 0C16 2 20 -14 9 -17C4 -18 0 -10 0 0Z" fill={GREEN} />
    <path d="M0 0C-11 -8 -10 -24 0 -25C10 -24 11 -8 0 0Z" fill="#6cbd50" />
    <path d="M0 -2V-18" stroke="#bfe9a2" strokeWidth={1.2} strokeLinecap="round" opacity={0.7} />
  </g>
)

/** A small flower with five petals: what will become a fruit. */
const Blossom = ({
  x,
  y,
  size = 1,
  fill = '#fff',
  heart = '#ffc531',
}: {
  x: number
  y: number
  size?: number
  fill?: string
  heart?: string
}) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d={FIVE} stroke={fill} strokeWidth={8} strokeLinecap="round" />
    <circle r={2.7} fill={heart} />
  </g>
)
const FIVE = [0, 1, 2, 3, 4]
  .map((i) => (i / 5) * Math.PI * 2)
  .map((a) => `M${(Math.sin(a) * 4.9).toFixed(1)} ${(-Math.cos(a) * 4.9).toFixed(1)}h0`)
  .join('')

const Strawberry = ({ stage, look, left }: Growing) => (
  <>
    <path
      d="M0 0C-6 -9 -14 -14 -21 -15M0 0C6 -9 14 -14 21 -15M0 0V-20"
      fill="none"
      stroke={DEEP}
      strokeWidth={3}
      strokeLinecap="round"
    />
    <Clover x={-19} y={-11} turn={-42} size={0.86} />
    <Clover x={19} y={-11} turn={42} size={0.86} />
    <Clover x={0} y={-14} turn={0} size={stage === 2 ? 0.8 : 1} />
    {stage === BUD && (
      <>
        <Blossom x={-15} y={-26} />
        <Blossom x={14} y={-28} />
        <Blossom x={1} y={-14} size={1.1} />
      </>
    )}
    {stage === RIPE && <Fruits seed="strawberry" look={look} left={left} size={0.74} />}
  </>
)

/** Green as fine as a feather. */
const Feather = ({ turn, high, fill }: { turn: number; high: number; fill: string }) => {
  let d = `M0 0V${-high}`
  for (let y = high * 0.4; y < high * 0.99; y += high * 0.115) {
    const wide = 9.5 * (1.16 - y / high) + 2
    d += `M0 ${-y}Q${-wide * 0.7} ${-y - 1.5} ${-wide} ${-y - 6.5}M0 ${-y}Q${wide * 0.7} ${-y - 1.5} ${wide} ${-y - 6.5}`
  }
  return <path d={d} fill="none" stroke={fill} strokeWidth={3} strokeLinecap="round" transform={`rotate(${turn})`} />
}

function Carrot({ stage, left }: Growing) {
  const high = stage === 2 ? 38 : 50
  // The riper, the further it looks out of the ground.
  const up = stage === 2 ? 0 : stage === BUD ? -3 : -13
  return (
    <g>
      <g transform={`translate(0 ${up - (stage === 2 ? 0 : 7)})`}>
        <Feather turn={-34} high={high * 0.84} fill={DEEP} />
        <Feather turn={34} high={high * 0.84} fill={DEEP} />
        <Feather turn={-13} high={high} fill="#4fa944" />
        <Feather turn={15} high={high * 0.95} fill="#6cbd50" />
      </g>
      {stage > 2 && left >= 0 && (
        <svg x={-20} y={-60} width={40} height={61.5} viewBox="-20 -60 40 61.5">
          <g transform={`translate(0 ${up + 9}) scale(1.25)`}>
            <CarrotRoot />
          </g>
        </svg>
      )}
      <path d="M-16 1C-9 -3 9 -3 16 1C10 7 -10 7 -16 1Z" fill="#6b4025" />
    </g>
  )
}

const TOMATO_GREEN: readonly LeafProps[] = [
  { x: 0, y: -18, turn: -164, size: 0.6, fill: DEEP },
  { x: 0, y: -24, turn: -18, size: 0.62, fill: DEEP },
  { x: 0, y: -42, turn: -152, size: 0.66 },
  { x: 0, y: -48, turn: -30, size: 0.66 },
]

const TomatoPlant = ({ stage, look, left }: Growing) => (
  <>
    <path d={`M5 3V${stage === 2 ? -74 : -108}`} stroke="#c79a62" strokeWidth={4.4} strokeLinecap="round" />
    <Stem d={`M0 0C-3 -22 4 -40 0 ${stage === 2 ? -52 : -88}`} />
    {TOMATO_GREEN.map((leaf) => (
      <Leaf key={leaf.turn} {...leaf} />
    ))}
    {stage === 2 ? (
      <Leaf y={-52} turn={-92} size={0.44} fill="#7cc95b" />
    ) : (
      <>
        <Leaf y={-66} turn={-160} size={0.56} fill="#6cbd50" />
        <Leaf y={-72} turn={-24} size={0.56} fill="#6cbd50" />
        <Leaf y={-86} turn={-84} size={0.46} fill="#7cc95b" />
        <path
          d="M3 -40Q7 -43 6 -46M3 -62Q6 -64 6 -67"
          stroke="#fff3d0"
          strokeWidth={2}
          fill="none"
          strokeLinecap="round"
        />
      </>
    )}
    {stage === BUD &&
      fruitsOf('tomato').map(({ x, y }, i) =>
        i === 1 ? (
          <g key={x} transform={`translate(${x} ${y}) scale(0.42)`}>
            <Tomato green />
          </g>
        ) : (
          <Blossom key={x} x={x} y={y} size={0.95} fill="#ffdf3f" heart="#f2a516" />
        ),
      )}
    {stage === RIPE && <Fruits seed="tomato" look={look} left={left} size={0.74} />}
  </>
)

/** A long leaf that hangs over. */
const Ribbon = ({ y, way, long, fill }: { y: number; way: 1 | -1; long: number; fill: string }) => (
  <g transform={`translate(0 ${y}) scale(${way} 1)`}>
    <path
      d={`M0 0C${long * 0.3} -26 ${long * 0.8} -26 ${long} ${long * 0.18}C${long * 0.7} -12 ${long * 0.34} -8 0 8Z`}
      fill={fill}
    />
    <path
      d={`M0 0C${long * 0.3} -26 ${long * 0.8} -26 ${long} ${long * 0.18}C${long * 0.7} -18 ${long * 0.34} -16 0 0Z`}
      fill="#fff"
      opacity={0.2}
    />
  </g>
)

const CornPlant = ({ stage, look, left }: Growing) => {
  const top = stage === 2 ? -48 : -108
  return (
    <>
      <Stem d={`M0 0V${top}`} wide={7} />
      {stage > 2 && (
        <path
          d={`M0 ${top}V${top - 22}M0 ${top}L-9 ${top - 17}M0 ${top}L9 ${top - 17}M0 ${top}L-4 ${top - 21}M0 ${top}L4 ${top - 21}`}
          stroke="#e8c169"
          strokeWidth={3.2}
          strokeLinecap="round"
        />
      )}
      <Ribbon y={-12} way={-1} long={30} fill={DEEP} />
      <Ribbon y={-18} way={1} long={32} fill={GREEN} />
      <Ribbon y={stage === 2 ? -40 : -44} way={1} long={28} fill="#6cbd50" />
      <Ribbon y={stage === 2 ? -46 : -66} way={-1} long={30} fill={GREEN} />
      {stage > 2 && (
        <>
          <Ribbon y={-92} way={1} long={26} fill="#6cbd50" />
          <Ribbon y={-98} way={-1} long={24} fill="#7cc95b" />
        </>
      )}
      {stage === BUD &&
        fruitsOf('corn').map(({ x, y }) => (
          <g key={x} transform={`translate(${x} ${y}) rotate(${x > 0 ? 14 : -14}) scale(0.72)`}>
            <Corn green />
          </g>
        ))}
      {stage === RIPE &&
        fruitsOf('corn')
          .slice(-left)
          .map(({ x, y }) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(${x > 0 ? 14 : -14}) scale(0.92)`}>
              <Bloom seed="corn" look={look} />
            </g>
          ))}
    </>
  )
}

/** A big soft leaf with lobes. */
const Lobed = ({ x, y, turn, size, fill }: { x: number; y: number; turn: number; size: number; fill: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
    <path
      d="M0 0C-8 4 -19 1 -18 -8C-25 -13 -19 -24 -11 -22C-8 -31 8 -31 11 -22C19 -24 25 -13 18 -8C19 1 8 4 0 0Z"
      fill={fill}
    />
    <path
      d="M0 -1V-20M0 -6L-11 -12M0 -6L11 -12"
      stroke="#c9edab"
      strokeWidth={1.5}
      strokeLinecap="round"
      opacity={0.75}
    />
  </g>
)

const PumpkinPlant = ({ stage, look, left }: Growing) => (
  <>
    <path
      d="M0 0C-12 -6 -24 -3 -34 2M0 0C12 -6 24 -4 34 1"
      fill="none"
      stroke={DEEP}
      strokeWidth={4}
      strokeLinecap="round"
    />
    <path
      d="M35 1C42 -3 42 -10 37 -10C33 -10 34 -5 37 -5"
      fill="none"
      stroke={GREEN}
      strokeWidth={2.2}
      strokeLinecap="round"
    />
    <Lobed x={-20} y={-3} turn={-26} size={0.94} fill={DEEP} />
    <Lobed x={21} y={-4} turn={24} size={0.94} fill={GREEN} />
    <Lobed x={1} y={stage === RIPE ? -22 : -6} turn={-3} size={1} fill="#6cbd50" />
    {stage === BUD && (
      <g transform="translate(-3 -17)">
        <path d={petals(5, 2, 17, 0.62)} fill="#ffb51f" />
        <path d={petals(5, 2, 12, 0.4)} fill="#ffd95e" />
        <circle r={3.4} fill="#e88a0c" />
      </g>
    )}
    {stage === RIPE && <Fruits seed="pumpkin" look={look} left={left} size={1.34} />}
  </>
)

const round = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 1 ${r * 2} 0a${r} ${r} 0 1 1 ${-r * 2} 0Z`
/** The crown of the tree: one big cloud of leaves, and lighter ones in it where the sun falls. */
const CROWN = [
  [-25, -92, 21],
  [25, -90, 21],
  [0, -80, 24],
  [-15, -114, 22],
  [17, -112, 22],
  [0, -126, 20],
]
  .map(([x, y, r]) => round(x, y, r))
  .join('')
const SUNNY = [
  [-24, -98, 12],
  [-10, -122, 15],
  [14, -116, 10],
  [4, -92, 10],
]
  .map(([x, y, r]) => round(x, y, r))
  .join('')

const AppleTree = ({ stage, look, left }: Growing) =>
  stage === 2 ? (
    <>
      <path d="M-3.4 2C-2 -18 -3 -36 0 -50C3 -36 2 -18 3.4 2Z" fill="#9b6b3f" />
      <Leaf y={-26} turn={-28} size={0.5} fill={DEEP} />
      <Leaf y={-34} turn={-154} size={0.54} fill={DEEP} />
      <Leaf y={-46} turn={-36} size={0.58} />
      <Leaf y={-48} turn={-140} size={0.58} />
      <Leaf y={-50} turn={-90} size={0.56} fill="#7cc95b" />
    </>
  ) : (
    <>
      <path d="M-8 3C-5 -22 -7 -46 -16 -70H16C7 -46 5 -22 9 3C4 6 -4 6 -8 3Z" fill="#9b6b3f" />
      <path d="M-8 3C-5 -22 -7 -46 -16 -70H-7C-1 -46 -2 -22 -2 4C-5 5 -6 4 -8 3Z" fill="#c08d5a" opacity={0.8} />
      <path d={CROWN} fill="#4aa544" />
      <path d={SUNNY} fill="#79cb57" opacity={0.55} />
      <path d={CROWN} fill="url(#gar-round)" />
      <path
        d="M-30 -98q5 -6 10 0M8 -120q5 -6 10 0M-10 -92q5 -6 10 0M20 -82q5 -6 10 0M-8 -134q5 -6 10 0M-20 -118q4 -5 8 0"
        fill="none"
        stroke="#a6dd84"
        strokeWidth={2.4}
        strokeLinecap="round"
        opacity={0.8}
      />
      {stage === BUD ? (
        [...fruitsOf('apple'), { x: -14, y: -122 }, { x: 18, y: -114 }, { x: 14, y: -74 }, { x: -24, y: -84 }].map(
          ({ x, y }) => <Blossom key={`${x} ${y}`} x={x} y={y} fill="#ffe3ee" heart="#ff9dbf" />,
        )
      ) : (
        <>
          {fruitsOf('apple')
            .slice(-left)
            .map(({ x, y }) => (
              <g key={x} transform={`translate(${x} ${y}) scale(0.7)`}>
                <Apple look={look} />
              </g>
            ))}
        </>
      )}
    </>
  )

/** It curls, in colours that no other plant has. */
const Curl = ({ x, y, way, size }: { x: number; y: number; way: 1 | -1; size: number }) => (
  <path
    d="M0 0C12 -2 18 -12 11 -17C5 -20 0 -14 5 -11"
    transform={`translate(${x} ${y}) scale(${size * way} ${size})`}
    fill="none"
    stroke={TEAL}
    strokeWidth={3.6}
    strokeLinecap="round"
  />
)

function MagicPlant({ stage, look, left, gift = 'rainbow' }: Growing) {
  const { main, light } = SWEETS[look]
  const balloons = gift === 'balloon'
  return (
    <>
      <Leaf y={-4} turn={-156} size={0.62} fill={VIOLET} />
      <Leaf y={-4} turn={-24} size={0.62} fill={TEAL} />
      {stage === 2 ? (
        <>
          <path d="M0 0C-4 -18 4 -32 0 -46" fill="none" stroke={TEAL} strokeWidth={6} strokeLinecap="round" />
          <Curl x={0} y={-24} way={1} size={1} />
          <Curl x={0} y={-32} way={-1} size={0.9} />
          <Leaf y={-44} turn={-62} size={0.44} fill={VIOLET} />
          <Leaf y={-44} turn={-118} size={0.44} fill="#7fdcc4" />
        </>
      ) : (
        <>
          {stage === RIPE &&
            fruitsOf('magic', gift)
              .slice(-left)
              .map(({ x, y }) => (
                <path
                  key={x}
                  d={`M0 -12C${x * 0.2} ${y * 0.5} ${x} ${y * 0.5} ${x} ${y}`}
                  fill="none"
                  stroke={balloons ? '#b9a6e6' : gift === 'lollipop' ? '#fff4e0' : TEAL}
                  strokeWidth={balloons ? 2 : 4.6}
                  strokeLinecap="round"
                />
              ))}
          {stage === BUD && (
            <path d="M0 0C-5 -24 5 -44 0 -66" fill="none" stroke={TEAL} strokeWidth={6} strokeLinecap="round" />
          )}
          <Curl x={1} y={-16} way={1} size={1.1} />
          <Curl x={-1} y={-22} way={-1} size={1} />
        </>
      )}
      {stage === BUD && (
        <g transform="translate(0 -72)">
          <Soft d="M0 -25C14 -15 16 2 9 11C5 15 -5 15 -9 11C-16 2 -14 -15 0 -25Z" fill={VIOLET} />
          <path
            d="M-10.6 6C-2 7 8 2 11.6 -5M-12.4 -3C-4 -2 6 -8 9.6 -14"
            fill="none"
            stroke="#ffd95e"
            strokeWidth={3.4}
            strokeLinecap="round"
          />
          <Twinkle x={17} y={-22} size={0.7} fill="#ffd23f" />
          <Twinkle x={-18} y={-10} size={0.5} fill={main} />
          <Twinkle x={-11} y={-27} size={0.4} fill={light} />
        </g>
      )}
      {stage === RIPE && (
        <>
          {fruitsOf('magic', gift)
            .slice(-left)
            .map(({ x, y }, i) => (
              <g key={x} transform={`translate(${x} ${y}) scale(${gift === 'rainbow' ? 0.94 : 0.88})`}>
                <Bloom seed="magic" look={(look + i) % SWEETS.length} gift={gift} />
              </g>
            ))}
          <Twinkle x={-34} y={-98} size={0.6} fill="#ffd23f" />
          <Twinkle x={36} y={-94} size={0.5} fill="#ffb0d8" />
        </>
      )}
    </>
  )
}

const PARTS: Record<Seed, (growing: Growing) => ReactNode> = {
  sunflower: Sunflower,
  tulip: Tulip,
  rose: Rose,
  strawberry: Strawberry,
  carrot: Carrot,
  tomato: TomatoPlant,
  corn: CornPlant,
  pumpkin: PumpkinPlant,
  apple: AppleTree,
  magic: MagicPlant,
}

/** How much of the picture there is around a plant, in units: 120 across, 10 below the foot and 170 above it. */
const AROUND = '-60 -170 120 180'

/** These stand in the soil, which covers their feet. The others lie on it. */
const LIPPED: readonly Seed[] = ['sunflower', 'tulip', 'rose', 'tomato', 'corn', 'apple', 'magic']

/** One plant as it is now. At night the flowers sleep. */
export const PlantArt = memo(function PlantArt({ plant, night }: { plant: Plant; night?: boolean }) {
  const { seed, stage, left, look, gift } = plant
  const Part = PARTS[seed]
  const shut = !!night && stage === RIPE && (seed === 'sunflower' || seed === 'tulip' || seed === 'rose')
  return (
    <svg viewBox={AROUND} aria-hidden="true" focusable="false">
      {stage < 2 && <Sign seed={seed} look={look} gift={gift} />}
      <Heap wide={stage === 0 ? 20 : stage === 1 ? 17 : 21} />
      {stage === 0 && (
        <>
          <ellipse cx={0} cy={-4.6} rx={5} ry={2} fill="#3d2110" />
          {gift ? (
            <Twinkle y={-9} size={0.6} fill="#ffd23f" />
          ) : (
            <ellipse cx={0} cy={-6} rx={2.6} ry={3.4} fill="#f2dfb4" />
          )}
        </>
      )}
      {stage === 1 && <Sprout seed={seed} />}
      {stage >= 2 && <Part stage={stage} left={left} look={look} gift={gift} shut={shut} />}
      {stage > 0 && LIPPED.includes(seed) && (
        <path d="M-15 1.6C-9 -3 9 -3 15 1.6C9 6.6 -9 6.6 -15 1.6Z" fill="#6b4025" />
      )}
    </svg>
  )
})
