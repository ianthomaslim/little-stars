/**
 * The flowers and fruits of the garden, drawn by hand, each around its own middle and about forty units across. The same
 * picture hangs on the plant, lies in the basket and is printed on the packet of seeds.
 */
import type { Gift, Seed } from './garden'
import { petals, ROSES, round, SUNS, SWEETS, TULIPS } from './gardenpaint'

/** Light from the upper left and a little shade all round: what makes flat shapes look round. */
export const GardenLight = () => (
  <svg width={0} height={0} className="gar-light" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="gar-round" cx="0.36" cy="0.28" r="0.78">
        <stop offset="0" stopColor="#fff" stopOpacity={0.6} />
        <stop offset="0.38" stopColor="#fff" stopOpacity={0.08} />
        <stop offset="0.62" stopColor="#3a1030" stopOpacity={0} />
        <stop offset="1" stopColor="#3a1030" stopOpacity={0.3} />
      </radialGradient>
      <linearGradient id="gar-stem" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#7cc95b" />
        <stop offset="1" stopColor="#3f8f3c" />
      </linearGradient>
      <linearGradient id="gar-down" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity={0.35} />
        <stop offset="0.5" stopColor="#fff" stopOpacity={0} />
        <stop offset="1" stopColor="#1d2a10" stopOpacity={0.25} />
      </linearGradient>
    </defs>
  </svg>
)

const ROUND = 'url(#gar-round)'

/** Any shape, with light and shade on it. */
export const Soft = ({ d, fill }: { d: string; fill: string }) => (
  <>
    <path d={d} fill={fill} />
    <path d={d} fill={ROUND} />
  </>
)

export const Ball = ({ x = 0, y = 0, r, fill }: { x?: number; y?: number; r: number; fill: string }) => (
  <>
    <circle cx={x} cy={y} r={r} fill={fill} />
    <circle cx={x} cy={y} r={r} fill={ROUND} />
  </>
)

const SUN_BACK = petals(15, 8, 27, 0.2)
const SUN_FRONT = petals(15, 8, 24, 0.19, 0.5)
const SUN_SEEDS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => round((i / 8) * Math.PI * 2, 7.4))

function Sunflower({ look }: { look: number }) {
  const paint = SUNS[look]
  return (
    <>
      <path d={SUN_BACK} fill={paint.dark} />
      <path d={SUN_FRONT} fill={paint.main} />
      <Ball r={11.5} fill={paint.light} />
      <path d={SUN_SEEDS.map((p) => `M${p}h0`).join('')} stroke="#f0b45c" strokeWidth={2} strokeLinecap="round" />
      <path d="M-3.6 -1.6h0M3.6 -1.6h0" stroke="#2e1708" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M-3 2.6Q0 5.6 3 2.6" stroke="#2e1708" strokeWidth={1.5} strokeLinecap="round" fill="none" />
    </>
  )
}

function Tulip({ look }: { look: number }) {
  const { main, dark, light } = TULIPS[look]
  return (
    <>
      <path d="M0 -21C7 -16 10 -6 8 8H-8C-10 -6 -7 -16 0 -21Z" fill={dark} />
      <Soft d="M-14.5 -18C-5 -13 3 -3 1 16C-11 17 -18 8 -17 -4C-16.6 -10 -15.5 -14 -14.5 -18Z" fill={main} />
      <Soft d="M14.5 -18C5 -13 -3 -3 -1 16C11 17 18 8 17 -4C16.6 -10 15.5 -14 14.5 -18Z" fill={main} />
      <path d="M0 -13C8 -5 9 8 0 17C-9 8 -8 -5 0 -13Z" fill={light} opacity={0.75} />
      <path d="M0 -9V11" stroke={main} strokeWidth={1.2} strokeLinecap="round" opacity={0.7} />
    </>
  )
}

const ROSE_BACK = [0, 1, 2, 3, 4].map((i) =>
  round((i / 5) * Math.PI * 2, 9)
    .split(' ')
    .map(Number),
)

function Rose({ look }: { look: number }) {
  const { main, dark, light } = ROSES[look]
  return (
    <>
      {ROSE_BACK.map(([x, y]) => (
        <Ball key={x} x={x} y={y} r={9.6} fill={main} />
      ))}
      <Ball r={11} fill={main} />
      <path d="M-9.5 -2C-8 8 7 10 9.6 0C10 9 -9 13 -9.5 -2Z" fill={light} />
      <path d="M-6.4 -1C-6.6 6.4 5.6 7 6.6 0.4C7 -6 -3 -8.4 -6.4 -1Z" fill={dark} opacity={0.5} />
      <path
        d="M-5 -2C-4 -7.6 5 -7 5 -0.6C5 4.4 -2.8 4.6 -2.8 0.2C-2.8 -2.6 1.4 -2.8 1.6 -0.2"
        fill="none"
        stroke={light}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    </>
  )
}

const Strawberry = () => (
  <>
    <Soft d="M-12 -7C-13 -13.5 13 -13.5 12 -7C13 3 5.6 13.6 0 17C-5.6 13.6 -13 3 -12 -7Z" fill="#f0405a" />
    <path
      d="M-6 -3v1M0 -4v1M6 -3v1M-7.6 3v1M-2.6 3v1M2.6 3v1M7.6 3v1M-4.6 8.6v1M0 9v1M4.6 8.6v1"
      stroke="#ffe08a"
      strokeWidth={1.7}
      strokeLinecap="round"
    />
    <path
      d="M0 -14C3 -19 8 -17 8 -13C13 -14 14 -9 10 -7C6 -6 3 -8 0 -8C-3 -8 -6 -6 -10 -7C-14 -9 -13 -14 -8 -13C-8 -17 -3 -19 0 -14Z"
      fill="#4da844"
    />
    <path d="M0 -13V-20" stroke="#4da844" strokeWidth={2.4} strokeLinecap="round" />
  </>
)

/** What is under the ground of a carrot, with its point down; `deep` is how far its green sits above the middle. */
const CARROT = 'M-9.6 -9C-9.6 -14.6 9.6 -14.6 9.6 -9C9.4 3 4.4 17 0 23C-4.4 17 -9.4 3 -9.6 -9Z'
export const CarrotRoot = () => (
  <>
    <Soft d={CARROT} fill="#ff8b2c" />
    <path
      d="M-8.6 -3.6H-3M8.2 0.6H3.4M-6.4 6H-2.4M5.4 9.6H2.4"
      stroke="#d9621a"
      strokeWidth={1.5}
      strokeLinecap="round"
      opacity={0.75}
    />
  </>
)

const Carrot = () => (
  <g transform="rotate(14) translate(0 1)">
    <path
      d="M0 -11C-2 -18 -9 -20 -10 -25M0 -11C0 -19 1 -23 0 -29M0 -11C2 -18 9 -19 11 -24"
      fill="none"
      stroke="#57b045"
      strokeWidth={4.4}
      strokeLinecap="round"
    />
    <CarrotRoot />
  </g>
)

const TOMATO_LEAF = petals(5, 1, 9, 0.5)

export const Tomato = ({ green }: { green?: boolean }) => (
  <>
    <Soft
      d="M0 -12C8 -15 16 -9 16 0.6C16 9.6 9 14 0 14C-9 14 -16 9.6 -16 0.6C-16 -9 -8 -15 0 -12Z"
      fill={green ? '#a8d15c' : '#f04a3a'}
    />
    <g transform="translate(0 -11) scale(1 0.72)">
      <path d={TOMATO_LEAF} fill="#3f9a3c" />
    </g>
    <path d="M0 -11V-17" stroke="#3f9a3c" strokeWidth={2.6} strokeLinecap="round" />
  </>
)

export const Corn = ({ green }: { green?: boolean }) => (
  <>
    {!green && (
      <>
        <Soft d="M0 -24C8 -22 10.6 -8 9 12H-9C-10.6 -8 -8 -22 0 -24Z" fill="#ffcf35" />
        <path
          d="M-3.4 -18V12M3.4 -18V12M-8 -12H8M-9 -6H9M-9.4 0H9.4M-9 6H9"
          stroke="#e39f10"
          strokeWidth={1.1}
          opacity={0.65}
        />
      </>
    )}
    <Soft
      d={green ? 'M0 -24C12 -12 12 10 0 22C-12 10 -12 -12 0 -24Z' : 'M-12 -10C-3 -4 1 8 1 21C-8 21 -15 8 -12 -10Z'}
      fill="#6cba4a"
    />
    {!green && <Soft d="M12 -10C3 -4 -1 8 -1 21C8 21 15 8 12 -10Z" fill="#57a63f" />}
    {green && (
      <path
        d="M0 -23C-3 -28 -6 -28 -7 -31M0 -23C0 -28 1 -30 2 -33M0 -23C3 -27 6 -27 8 -29"
        fill="none"
        stroke="#d9a25a"
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    )}
  </>
)

export const Pumpkin = () => (
  <>
    <ellipse cx={-14} cy={2} rx={11} ry={14.6} fill="#ea7618" />
    <ellipse cx={14} cy={2} rx={11} ry={14.6} fill="#e26c12" />
    <ellipse cx={-7} cy={1} rx={10} ry={16.4} fill="#f58a24" />
    <ellipse cx={7} cy={1} rx={10} ry={16.4} fill="#f08320" />
    <ellipse cx={0} cy={1} rx={8.4} ry={17} fill="#ff9a34" />
    <ellipse cx={0} cy={1.6} rx={25} ry={16.6} fill={ROUND} />
    <path d="M-1 -14C-1 -20 2 -22 6 -23" fill="none" stroke="#5f8f35" strokeWidth={5} strokeLinecap="round" />
  </>
)

const APPLES = ['#ea4250', '#8ccb3f', '#ffb930', '#f26a6f']
export const Apple = ({ look, green }: { look: number; green?: boolean }) => (
  <>
    <Soft
      d="M0 -9C5 -14 16 -13 16 -1C16 9 9 15 4 14.4C1 14 -1 14 -4 14.4C-9 15 -16 9 -16 -1C-16 -13 -5 -14 0 -9Z"
      fill={green ? '#a8d15c' : APPLES[look]}
    />
    <path d="M0 -9C0 -13 1 -16 3 -18" fill="none" stroke="#7a4f2a" strokeWidth={2.4} strokeLinecap="round" />
    <path d="M2 -14C6 -21 13 -20 15 -17C11 -12 6 -11 2 -14Z" fill="#57b045" />
  </>
)

/** A friendly face for what is not quite of this world. */
const Face = ({ y = 0, ink = '#5a2a4a' }: { y?: number; ink?: string }) => (
  <g transform={`translate(0 ${y})`} stroke={ink} strokeLinecap="round" fill="none">
    <path d="M-4 -1h0M4 -1h0" strokeWidth={3} />
    <path d="M-3 3Q0 6 3 3" strokeWidth={1.6} />
  </g>
)

const RAINBOW = ['#ff5a67', '#ff9a3c', '#ffd23f', '#5fce7a', '#4db4ff', '#a27bf0', '#ff7fc4']
const ONE_PETAL = petals(1, 5, 24, 0.5)

function Magic({ gift, look }: { gift: Gift; look: number }) {
  const { main, dark, light } = SWEETS[look]
  switch (gift) {
    case 'rainbow':
      return (
        <>
          {RAINBOW.map((fill, i) => (
            <g key={fill} transform={`rotate(${(i * 360) / RAINBOW.length})`}>
              <Soft d={ONE_PETAL} fill={fill} />
            </g>
          ))}
          <Ball r={9} fill="#fff3c4" />
          <Face y={-0.6} />
        </>
      )
    case 'lollipop':
      return (
        <>
          <Ball r={18} fill={main} />
          <path
            d="M0 0C3 -3 7 1 4 5C-1 10 -10 5 -9 -3C-8 -12 5 -15 11 -7C15 -1 14 7 9 12"
            fill="none"
            stroke="#fff"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.85}
          />
          <ellipse cx={-7} cy={-10} rx={4.4} ry={2.6} fill="#fff" opacity={0.6} transform="rotate(-34 -7 -10)" />
        </>
      )
    case 'star':
      return (
        <>
          <g strokeLinejoin="round">
            <path
              d="M0 -18L5.6 -6.4 18 -4.8 9 4 11.2 16.6 0 10.6 -11.2 16.6 -9 4 -18 -4.8 -5.6 -6.4Z"
              fill="#ffcc33"
              stroke="#ffcc33"
              strokeWidth={6}
            />
          </g>
          <path d="M0 -18L5.6 -6.4 18 -4.8 9 4 11.2 16.6 0 10.6 -11.2 16.6 -9 4 -18 -4.8 -5.6 -6.4Z" fill={ROUND} />
          <Face y={0.6} ink="#8a5200" />
        </>
      )
    case 'heart':
      return <Soft d="M0 18C-10 11 -20 2 -19 -8C-18 -18 -5 -20 0 -10C5 -20 18 -18 19 -8C20 2 10 11 0 18Z" fill={main} />
    case 'balloon':
      return (
        <>
          <path d="M0 19L-4 24H4Z" fill={dark} />
          <Soft
            d="M0 -21C11 -21 16.6 -12 16.4 -3C16 9 7 19 0 20C-7 19 -16 9 -16.4 -3C-16.6 -12 -11 -21 0 -21Z"
            fill={main}
          />
          <ellipse cx={-7} cy={-10} rx={3} ry={5.6} fill={light} opacity={0.9} transform="rotate(24 -7 -10)" />
        </>
      )
  }
}

/** A flower or a fruit, around 0, 0. */
export function Bloom({ seed, look, gift }: { seed: Seed; look: number; gift?: Gift }) {
  switch (seed) {
    case 'sunflower':
      return <Sunflower look={look} />
    case 'tulip':
      return <Tulip look={look} />
    case 'rose':
      return <Rose look={look} />
    case 'strawberry':
      return <Strawberry />
    case 'carrot':
      return <Carrot />
    case 'tomato':
      return <Tomato />
    case 'corn':
      return <Corn />
    case 'pumpkin':
      return <Pumpkin />
    case 'apple':
      return <Apple look={look} />
    case 'magic':
      return <Magic gift={gift ?? 'rainbow'} look={look} />
  }
}

/** The same in a picture of its own. */
export const BloomArt = ({ seed, look, gift }: { seed: Seed; look: number; gift?: Gift }) => (
  <svg viewBox="-30 -30 60 60" aria-hidden="true" focusable="false">
    <Bloom seed={seed} look={look} gift={gift} />
  </svg>
)
