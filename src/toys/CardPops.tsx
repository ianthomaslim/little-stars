/**
 * Greeting Cards: the picture that stands up when a card is opened. Each is cut out of three layers of paper, one
 * behind the other: 0 is the one at the back. They stand on the line y = 0, and are as wide as the card, which is 100.
 */
import { memo, type ReactNode } from 'react'
import { emojiUrl, type EmojiId } from '../data/emoji'
import { LAYERS } from './cardlines'
import type { Kind } from './cards'
import { heartPath, starPath } from './dressshape'

/** A picture that stands at x, `up` above the ground. */
const Pic = ({ is, x, s, up = 0, turn = 0 }: { is: EmojiId; x: number; s: number; up?: number; turn?: number }) => (
  <image
    href={emojiUrl(is)}
    x={x - s / 2}
    y={-up - s}
    width={s}
    height={s}
    transform={turn ? `rotate(${turn} ${x} ${-up - s / 2})` : undefined}
  />
)

function Balloon({
  x,
  y,
  r,
  to,
  fill,
  deep,
}: {
  x: number
  y: number
  r: number
  to: number
  fill: string
  deep: string
}) {
  return (
    <g>
      <path d={`M${x} ${y + r * 1.25}Q${x} ${y / 2} ${to} 0`} fill="none" stroke="#9a90b8" strokeWidth={0.7} />
      <path d={`M${x - 1.8} ${y + r * 1.42}L${x} ${y + r * 1.1}L${x + 1.8} ${y + r * 1.42}Z`} fill={deep} />
      <ellipse cx={x} cy={y} rx={r} ry={r * 1.2} fill={fill} />
      <path
        d={`M${x - r * 0.55} ${y - r * 0.2}q${r * 0.05}-${r * 0.55} ${r * 0.5}-${r * 0.65}`}
        fill="none"
        stroke="#fff"
        strokeOpacity={0.75}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </g>
  )
}

function Flower({
  x,
  up,
  r,
  fill,
  eye = '#ffd34d',
  lean = 0,
}: {
  x: number
  up: number
  r: number
  fill: string
  eye?: string
  lean?: number
}) {
  return (
    <g>
      <path d={`M${x} 0Q${x + lean} ${-up / 2} ${x + lean} ${-up}`} fill="none" stroke="#3f9d55" strokeWidth={1.7} />
      <path
        d={`M${x + lean * 0.5} ${-up * 0.4}q${r * 0.4}-${r} ${r * 1.3}-${r * 0.9}q-${r * 0.2} ${r} -${r * 1.3} ${r * 0.9}Z`}
        fill="#5cba6e"
      />
      {[0, 60, 120, 180, 240, 300].map((turn) => (
        <ellipse
          key={turn}
          cx={x + lean}
          cy={-up - r * 0.62}
          rx={r * 0.4}
          ry={r * 0.56}
          fill={fill}
          transform={`rotate(${turn} ${x + lean} ${-up})`}
        />
      ))}
      <circle cx={x + lean} cy={-up} r={r * 0.38} fill={eye} />
    </g>
  )
}

const Heart = ({ x, y, r, fill, turn = 0 }: { x: number; y: number; r: number; fill: string; turn?: number }) => (
  <path d={heartPath(x, y, r)} fill={fill} transform={turn ? `rotate(${turn} ${x} ${y})` : undefined} />
)
/** A heart on a spring. */
const Spring = ({ x, up, r, fill }: { x: number; up: number; r: number; fill: string }) => (
  <g>
    <path
      d={`M${x} 0${Array.from({ length: 6 }, (_, i) => `q${i % 2 ? -3 : 3} ${-up / 12} 0 ${-up / 6}`).join('')}`}
      fill="none"
      stroke="#b48fb5"
      strokeWidth={1}
    />
    <Heart x={x} y={-up - r * 0.6} r={r} fill={fill} />
  </g>
)

function Gift({ x, wide, high, fill, band }: { x: number; wide: number; high: number; fill: string; band: string }) {
  const middle = x + wide / 2
  return (
    <g>
      <rect x={x} y={-high} width={wide} height={high} rx={1} fill={fill} />
      <rect x={x - 1} y={-high} width={wide + 2} height={high * 0.28} rx={1} fill={fill} />
      <path d={`M${x - 1} ${-high * 0.72}h${wide + 2}`} stroke="#1a1040" strokeOpacity={0.14} strokeWidth={1} />
      <rect x={middle - wide * 0.09} y={-high} width={wide * 0.18} height={high} fill={band} />
      <path
        d={`M${middle} ${-high}c-3-7-10-5-8-1.500q2 2.500 8 1.500c3-7 10-5 8-1.500q-2 2.500-8 1.500Z`}
        fill="none"
        stroke={band}
        strokeWidth={1.8}
      />
    </g>
  )
}

const Grass = ({ fill, high = 6 }: { fill: string; high?: number }) => (
  <path d={`M0 0V${-high}Q25 ${-high * 1.7} 50 ${-high}T100 ${-high}V0Z`} fill={fill} />
)

const Fir = ({ x, s, snow = true }: { x: number; s: number; snow?: boolean }) => (
  <g transform={`translate(${x} 0) scale(${s})`}>
    <rect x={-2.5} y={-7} width={5} height={7} fill="#8a5a36" />
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(0 ${-6 - i * 11}) scale(${1 - i * 0.2})`}>
        <path d="M-17 0Q0 4 17 0L0-22Z" fill={['#2f8f57', '#37a264', '#42b573'][i]} />
        {snow && <path d="M-7-13L0-22L7-13Q3.500-10 1-13Q-3-9.500-7-13Z" fill="#fff" />}
      </g>
    ))}
  </g>
)

/** Rice in woven palm leaves, as it hangs everywhere at Lebaran. */
const Ketupat = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0-22V-10M-1.500 9q-4 6-2 12M1.500 9q4 6 2 12" fill="none" stroke="#5f9e3a" strokeWidth={1.5} />
    <g transform="rotate(45)">
      <rect x={-7.5} y={-7.5} width={15} height={15} rx={1.5} fill="#8fce54" />
      {[0, 1, 2].flatMap((i) =>
        [0, 1, 2].map((k) =>
          (i + k) % 2 ? null : (
            <rect key={`${i}${k}`} x={-7.5 + i * 5} y={-7.5 + k * 5} width={5} height={5} fill="#c9e97c" />
          ),
        ),
      )}
      <rect x={-7.5} y={-7.5} width={15} height={15} rx={1.5} fill="none" stroke="#5f9e3a" strokeWidth={0.9} />
    </g>
  </g>
)

const Lantern = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0-20V-9" stroke="#b98a2b" strokeWidth={1} />
    <ellipse rx={9} ry={7.5} fill="#e5383b" />
    <path d="M-4-7Q-7 0-4 7M4-7Q7 0 4 7M0-7.500V7.500" fill="none" stroke="#b3232b" strokeWidth={0.8} />
    <rect x={-4} y={-9} width={8} height={2.4} rx={1} fill="#ffcf3f" />
    <rect x={-4} y={6.6} width={8} height={2.4} rx={1} fill="#ffcf3f" />
    <path d="M-2 9v6M0 9v7M2 9v6" stroke="#ffcf3f" strokeWidth={0.9} />
  </g>
)

const Cloud = ({ x, y, s, fill = '#fff' }: { x: number; y: number; s: number; fill?: string }) => (
  <path
    d="M-14 5a6 6 0 0 1 1-11.500A9 9 0 0 1 4-9.500A7 7 0 0 1 14-5A5.200 5.200 0 0 1 14 5Z"
    transform={`translate(${x} ${y}) scale(${s})`}
    fill={fill}
  />
)

const CANDLES = [
  [-12, '#ff8ac0'],
  [-6, '#6db4ff'],
  [0, '#ffd24d'],
  [6, '#8fdc8f'],
  [12, '#b995f5'],
] as const

const ART: Record<Kind, readonly [ReactNode, ReactNode, ReactNode]> = {
  birthday: [
    <>
      <Balloon x={17} y={-42} r={8.5} to={26} fill="#ff6b70" deep="#d9444c" />
      <Balloon x={9} y={-25} r={7} to={26} fill="#ffc94a" deep="#e0a21f" />
      <Balloon x={31} y={-54} r={9} to={26} fill="#5aa4f7" deep="#3577cf" />
      <Balloon x={83} y={-42} r={8.5} to={74} fill="#a67eec" deep="#7f56c8" />
      <Balloon x={91} y={-25} r={7} to={74} fill="#ff97c8" deep="#e2689e" />
      <Balloon x={69} y={-54} r={9} to={74} fill="#5cc97b" deep="#379859" />
    </>,
    <>
      {CANDLES.map(([x, fill]) => (
        <g key={x}>
          <rect x={49 + x} y={-44} width={2} height={8} rx={0.8} fill={fill} />
          <path className="greet-flame" d={`M${50 + x}-50q3 3.500 0 6q-3-2.500 0-6Z`} fill="#ffb02e" />
        </g>
      ))}
      <rect x={33} y={-37} width={34} height={15} rx={2.5} fill="#fff1f7" />
      <path
        d="M33-34.500a2.500 2.500 0 0 1 2.500-2.500h29a2.500 2.500 0 0 1 2.500 2.500v4q-2.800 4-5.600 0q-2.800 5-5.700 0q-2.800 4-5.700 0q-2.800 5-5.700 0q-2.800 4-5.700 0q-2.800 5-5.600 0Z"
        fill="#ff8ac0"
      />
      <rect x={25} y={-22} width={50} height={20} rx={2.5} fill="#ffe3ef" />
      <path
        d="M25-19.500a2.500 2.500 0 0 1 2.500-2.500h45a2.500 2.500 0 0 1 2.500 2.500v4q-3.100 5-6.200 0q-3.100 6-6.300 0q-3.100 5-6.200 0q-3.100 6-6.300 0q-3.100 5-6.200 0q-3.100 6-6.300 0q-3.100 5-6.200 0q-3.100 6-6.300 0Z"
        fill="#ff6fa9"
      />
      {[32, 41, 50, 59, 68].map((x, i) => (
        <circle key={x} cx={x} cy={-6.5} r={2} fill={['#6db4ff', '#ffd24d', '#8fdc8f', '#b995f5', '#ff9c42'][i]} />
      ))}
      <rect x={20} y={-3} width={60} height={3} rx={1.5} fill="#d7cfee" />
    </>,
    <>
      <Gift x={5} wide={17} high={13} fill="#5cc97b" band="#fff" />
      <Gift x={78} wide={18} high={15} fill="#ffc94a" band="#f0555b" />
      <Gift x={23} wide={11} high={8} fill="#a67eec" band="#ffe27a" />
      <Pic is="cupcake" x={69} s={13} />
    </>,
  ],
  thanks: [
    <>
      <Grass fill="#a8dd8c" high={9} />
      <Flower x={12} up={40} r={10} fill="#ff7d6e" lean={-3} />
      <Flower x={31} up={54} r={12} fill="#ffb13d" eye="#8a5a2b" lean={-2} />
      <Flower x={52} up={45} r={11} fill="#ff8ac0" />
      <Flower x={71} up={55} r={11} fill="#8fb4ff" lean={2} />
      <Flower x={89} up={39} r={10} fill="#c58bff" lean={2} />
    </>,
    <>
      <Grass fill="#86cf74" high={7} />
      <Flower x={21} up={25} r={8} fill="#fff" />
      <Flower x={42} up={29} r={9} fill="#ff6b70" />
      <Flower x={62} up={24} r={8} fill="#ffd24d" eye="#c9762c" />
      <Flower x={81} up={27} r={8.5} fill="#ff97c8" />
      <Pic is="butterfly" x={31} s={13} up={33} turn={-14} />
      <Pic is="bee" x={73} s={11} up={34} turn={10} />
    </>,
    <>
      <Grass fill="#5fb85f" high={5} />
      <Pic is="ladybug" x={16} s={11} up={4} />
      <Flower x={34} up={12} r={5} fill="#fff" />
      <Flower x={57} up={13} r={5.5} fill="#ffb3d4" />
      <Pic is="snail" x={76} s={14} up={3} />
      <Flower x={92} up={11} r={5} fill="#fff" />
    </>,
  ],
  love: [
    <>
      <Heart x={50} y={-33} r={31} fill="#ff6f91" />
      <Heart x={50} y={-33} r={24} fill="#ff97ae" />
      <Heart x={9} y={-40} r={6} fill="#ffb3c6" turn={-16} />
      <Heart x={91} y={-40} r={6} fill="#ffb3c6" turn={16} />
    </>,
    <>
      <Spring x={12} up={22} r={7} fill="#f0555b" />
      <Spring x={26} up={32} r={6} fill="#ff97c8" />
      <Spring x={74} up={32} r={6} fill="#ff97c8" />
      <Spring x={88} up={22} r={7} fill="#f0555b" />
      <Pic is="teddy" x={50} s={34} />
    </>,
    <>
      <Pic is="rose" x={12} s={18} />
      <Pic is="rose" x={88} s={18} />
      {[28, 39, 50, 61, 72].map((x, i) => (
        <Heart
          key={x}
          x={x}
          y={-5}
          r={i % 2 ? 4 : 5}
          fill={['#f0555b', '#ff97c8', '#ffb13d', '#ff97c8', '#f0555b'][i]}
        />
      ))}
    </>,
  ],
  well: [
    <>
      {['#ff6b70', '#ffae52', '#ffe061', '#7fd68a', '#6db4ff', '#b995f5'].map((band, i) => (
        <path
          key={band}
          d={`M${8 + i * 4.5} 0A${42 - i * 4.5} ${60 - i * 4.5} 0 0 1 ${92 - i * 4.5} 0`}
          fill="none"
          stroke={band}
          strokeWidth={4.7}
        />
      ))}
      <Cloud x={17} y={-5} s={1.15} />
      <Cloud x={83} y={-5} s={1.15} />
    </>,
    <>
      {/* Teddy is in bed, and has a plaster. */}
      <rect x={22} y={-34} width={56} height={34} rx={5} fill="#c98d56" />
      <rect x={27} y={-29} width={46} height={18} rx={6} fill="#fff" />
      <Pic is="teddy" x={50} s={31} up={11} />
      <g transform="rotate(-24 41 -33)">
        <rect x={35} y={-35.5} width={12} height={5} rx={2.5} fill="#ffd9b0" />
        <rect x={39} y={-35.5} width={4} height={5} fill="#f2b98a" />
      </g>
      <path d="M22-16q14-5 28 0t28 0V-3a3 3 0 0 1-3 3H25a3 3 0 0 1-3-3Z" fill="#6db4ff" />
      {[30, 42, 54, 66].map((x, i) => (
        <path key={x} d={starPath(x + 2, i % 2 ? -5 : -9, 2.3, 0)} fill="#fff" />
      ))}
    </>,
    <>
      <Pic is="soup" x={14} s={19} />
      <Pic is="orange" x={84} s={14} />
      <Pic is="tulip" x={96} s={15} />
      <Heart x={50} y={-6} r={4.5} fill="#ff8ac0" />
    </>,
  ],
  sorry: [
    <>
      <circle cx={31} cy={-44} r={12} fill="#ffd24d" />
      <Cloud x={47} y={-38} s={1.4} fill="#dfe6f5" />
      <Cloud x={80} y={-52} s={0.9} fill="#eef2fb" />
      <path d="M0 0V-17Q24-34 52-20T100-24V0Z" fill="#b6e3a0" />
    </>,
    <>
      <path d="M0 0V-7Q30-15 55-8T100-9V0Z" fill="#93d37f" />
      <Pic is="bear" x={30} s={31} up={3} />
      <Pic is="rabbit" x={70} s={31} up={3} />
      <Heart x={50} y={-34} r={7} fill="#f0555b" />
    </>,
    <>
      <Grass fill="#66bd66" high={4} />
      <Flower x={12} up={13} r={6} fill="#c58bff" />
      <Flower x={27} up={9} r={5} fill="#fff" />
      <Flower x={73} up={9} r={5} fill="#fff" />
      <Flower x={88} up={13} r={6} fill="#ff8ac0" />
    </>,
  ],
  hello: [
    <>
      <circle cx={83} cy={-51} r={11} fill="#ffd24d" />
      <path d="M0 0V-22Q22-40 46-24T100-30V0Z" fill="#b9e6a5" />
      <rect x={23} y={-40} width={30} height={26} fill="#ffe7b8" />
      <path d="M18-38L38-58L58-38Z" fill="#f0555b" />
      <rect x={33} y={-29} width={10} height={15} rx={1.5} fill="#7a5bc7" />
      <rect x={26} y={-36} width={6} height={6} fill="#8fd0f5" />
      <rect x={44} y={-36} width={6} height={6} fill="#8fd0f5" />
      <Cloud x={14} y={-56} s={0.8} />
    </>,
    <>
      <Grass fill="#8ed47b" high={7} />
      <Pic is="tree" x={12} s={32} up={2} />
      <Pic is="dog" x={45} s={25} up={2} />
      <Pic is="cat" x={73} s={25} up={2} />
      <Heart x={59} y={-34} r={5} fill="#ff6f91" />
    </>,
    <>
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d={`M${2 + i * 10} 0V-12l3-3.500 3 3.500V0Z`} fill="#fff" stroke="#d3d8ea" strokeWidth={0.6} />
      ))}
      <path d="M0-9.500H100M0-4H100" stroke="#eef0fa" strokeWidth={2.4} />
      <Flower x={20} up={15} r={5} fill="#ff8ac0" />
      <Flower x={80} up={15} r={5} fill="#ffb13d" />
    </>,
  ],
  imlek: [
    <>
      {/* A gate with a green roof. */}
      <rect x={14} y={-46} width={7} height={46} fill="#d5342f" />
      <rect x={79} y={-46} width={7} height={46} fill="#d5342f" />
      <rect x={10} y={-50} width={80} height={6} rx={1} fill="#e5483f" />
      <rect x={18} y={-42} width={64} height={3} fill="#ffcf3f" />
      <path d="M2-50Q16-52 24-62H76Q84-52 98-50Q92-47 88-49H12Q8-47 2-50Z" fill="#2f9e74" />
      <rect x={22} y={-65} width={56} height={3.4} rx={1.5} fill="#ffcf3f" />
      <Lantern x={33} y={-22} s={1} />
      <Lantern x={67} y={-22} s={1} />
    </>,
    <>
      <Pic is="dragon" x={50} s={40} up={1} />
      <Pic is="blossom" x={16} s={13} up={14} />
      <Pic is="blossom" x={85} s={13} up={14} />
      <path d="M16 0V-15M85 0V-15" stroke="#7a4a2b" strokeWidth={2} />
    </>,
    <>
      {[10, 20, 15].map((x, i) => (
        <circle key={i} cx={x} cy={i === 2 ? -13 : -5} r={5.2} fill={i === 2 ? '#ffac3e' : '#ff9530'} />
      ))}
      {/* Red envelopes. */}
      <g transform="rotate(-9 82 -8)">
        <rect x={74} y={-20} width={12} height={19} rx={1.5} fill="#e5383b" />
        <path d="M74-16L80-12L86-16" fill="none" stroke="#b3232b" strokeWidth={0.9} />
        <circle cx={80} cy={-9} r={2.6} fill="#ffcf3f" />
      </g>
      <g transform="rotate(8 91 -8)">
        <rect x={85} y={-19} width={12} height={19} rx={1.5} fill="#f0555b" />
        <circle cx={91} cy={-9} r={2.6} fill="#ffcf3f" />
      </g>
      <Pic is="drum" x={37} s={13} />
      <Pic is="coin" x={62} s={9} />
    </>,
  ],
  lebaran: [
    <>
      <path d="M78-60a10 10 0 1 0 8 15a8.500 8.500 0 0 1-8-15Z" fill="#ffd24d" />
      <path d={starPath(87, -58, 3, 0)} fill="#ffd24d" />
      {[12, 88].map((x) => (
        <g key={x}>
          <rect x={x - 3.5} y={-36} width={7} height={36} fill="#e9fbf3" />
          <rect x={x - 5} y={-38} width={10} height={3} rx={1} fill="#2f9e8a" />
          <path d={`M${x - 3.5}-38Q${x - 4}-44 ${x}-48Q${x + 4}-44 ${x + 3.5}-38Z`} fill="#3bb39c" />
        </g>
      ))}
      <rect x={22} y={-26} width={56} height={26} fill="#f4fffa" />
      <path d="M29-26Q26-44 50-55Q74-44 71-26Z" fill="#3bb39c" />
      <path d="M50-62V-54" stroke="#ffcf3f" strokeWidth={1.6} />
      <circle cx={50} cy={-62} r={1.9} fill="#ffcf3f" />
      {[33, 50, 67].map((x) => (
        <path key={x} d={`M${x - 5} 0V-11Q${x - 5}-17 ${x}-20Q${x + 5}-17 ${x + 5}-11V0Z`} fill="#ffe08a" />
      ))}
      <path d="M22-26H78" stroke="#2f9e8a" strokeWidth={2} />
    </>,
    <>
      <path d="M4-46Q50-32 96-46" fill="none" stroke="#b98a2b" strokeWidth={1} />
      <Ketupat x={16} y={-22} s={1} />
      <Ketupat x={38} y={-17} s={1.05} />
      <Ketupat x={62} y={-17} s={1.05} />
      <Ketupat x={84} y={-22} s={1} />
    </>,
    <>
      {/* The big drum of the mosque on its stand. */}
      <path d="M8 0L14-8M34 0L28-8" stroke="#7a4a2b" strokeWidth={2.4} />
      <rect x={8} y={-20} width={26} height={14} rx={5} fill="#a9653a" />
      <ellipse cx={33} cy={-13} rx={4} ry={8} fill="#ffe7c2" stroke="#7a4a2b" strokeWidth={1} />
      <path d="M12-19.500V-6.500M20-20V-6" stroke="#ffcf3f" strokeWidth={1.2} />
      <Pic is="cookie" x={58} s={10} />
      <Pic is="cookie" x={67} s={10} />
      <Pic is="cookie" x={62.5} s={10} up={6} />
      <Pic is="lantern" x={88} s={18} />
    </>,
  ],
  christmas: [
    <>
      <Fir x={17} s={1.05} />
      <Fir x={83} s={1.05} />
      <Fir x={50} s={1.42} snow={false} />
      <path d={starPath(50, -61, 6.5, 0)} fill="#ffd24d" />
      {[
        [43, -14, '#f0555b'],
        [57, -11, '#ffd24d'],
        [50, -23, '#6db4ff'],
        [44, -33, '#ffd24d'],
        [56, -36, '#f0555b'],
        [50, -45, '#ff97c8'],
      ].map(([x, y, fill]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={2.3} fill={fill as string} />
      ))}
    </>,
    <>
      <path d="M0 0V-5Q26-13 52-6T100-7V0Z" fill="#eaf4ff" />
      <Pic is="snowman" x={25} s={31} up={2} />
      <Pic is="deer" x={76} s={28} up={2} />
    </>,
    <>
      <path d="M0 0V-4Q20-9 46-4T100-4V0Z" fill="#fff" />
      <Gift x={37} wide={13} high={11} fill="#f0555b" band="#ffe27a" />
      <Gift x={52} wide={15} high={14} fill="#37a264" band="#fff" />
      <Pic is="candle" x={12} s={16} up={2} />
      <Pic is="bell" x={89} s={15} up={2} />
    </>,
  ],
}

/** One of the three layers, as it stands in the card. */
export const PopLayer = memo(function PopLayer({ kind, n }: { kind: Kind; n: 0 | 1 | 2 }) {
  const { high } = LAYERS[n]
  return (
    <svg viewBox={`0 ${-high} 100 ${high}`} aria-hidden="true" focusable="false">
      {ART[kind][n]}
    </svg>
  )
})

/** All of it lying flat: each layer a little further down than the one behind it. Its ground is at y. */
export const PopFlat = ({ kind, y, scale = 1 }: { kind: Kind; y: number; scale?: number }) => (
  <g transform={`translate(${50 - 50 * scale} ${y}) scale(${scale})`}>
    {ART[kind].map((layer, n) => (
      <g key={n} transform={`translate(0 ${[-16, -7, 0][n]})`}>
        {layer}
      </g>
    ))}
  </g>
)
