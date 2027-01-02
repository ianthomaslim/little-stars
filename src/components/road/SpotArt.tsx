/** Places along a road: where one can cross, and where one should not. */
import type { ReactNode } from 'react'
import { emojiUrl, type EmojiId } from '../../data/emoji'
import type { SpotId } from '../../games/road'

const Sky = ({ lawn = 52 }: { lawn?: number }) => (
  <>
    <rect width={120} height={110} fill="#c9ecfb" />
    <rect y={lawn - 18} width={120} height={90} fill="#a9db8f" />
  </>
)
const Tar = ({ y = 52, h = 42 }: { y?: number; h?: number }) => (
  <>
    <rect y={y - 5} width={120} height={h + 10} fill="#d9dde6" />
    <rect y={y} width={120} height={h} fill="#6b7186" />
    <path d={`M0 ${y + h / 2}H120`} stroke="#fff" strokeWidth={2.4} strokeDasharray="9 8" />
  </>
)
const Pic = ({
  id,
  x,
  y,
  size,
  turned = false,
}: {
  id: EmojiId
  x: number
  y: number
  size: number
  turned?: boolean
}) => (
  <image
    href={emojiUrl(id)}
    width={size}
    height={size}
    transform={turned ? `translate(${x + size} ${y}) scale(-1 1)` : `translate(${x} ${y})`}
  />
)
const Kid = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-4 0V9M4 0V9" stroke="#3d4f93" strokeWidth={5} strokeLinecap="round" />
    <path d="M-8-17H8L9 2H-9Z" fill="#ff7a59" />
    <rect x={-11} y={-16} width={5} height={14} rx={2.5} fill="#ffc531" />
    <circle cy={-25} r={9.5} fill="#ffc83d" />
    <path d="M-9.5-26Q-9-36 0-36T9.5-26Q0-32-9.5-26Z" fill="#6b4226" />
  </g>
)

const places: Record<SpotId, ReactNode> = {
  zebra: (
    <>
      <Sky />
      <Tar />
      <path d="M38 55H82M38 64H82M38 73H82M38 82H82M38 91H82" stroke="#fff" strokeWidth={5.5} />
      <Pic id="car" x={84} y={56} size={34} />
      <Kid x={60} y={66} />
    </>
  ),
  light: (
    <>
      <Sky />
      <Tar />
      <path d="M26 53V93M70 53V93" stroke="#fff" strokeWidth={3} />
      <Kid x={48} y={68} />
      <path d="M93 60V106" stroke="#4b5169" strokeWidth={5} />
      <rect x={79} y={8} width={28} height={54} rx={6} fill="#2c2f45" />
      <circle cx={93} cy={22} r={9.5} fill="#5b2b35" />
      <circle cx={93} cy={47} r={10.5} fill="#3fe07c" />
      <path
        d="M93 41a2 2 0 1 1 .1 0ZM90 53l2-5l-1-4h4l3 3M94 48l2 5"
        stroke="#14532d"
        strokeWidth={2.4}
        fill="none"
        strokeLinecap="round"
      />
    </>
  ),
  bridge: (
    <>
      <Sky />
      <Tar y={66} h={36} />
      <Pic id="bus" x={22} y={66} size={34} turned />
      <Pic id="car" x={66} y={70} size={32} />
      <path d="M4 104L18 44M116 104L102 44" stroke="#3d7fc4" strokeWidth={8} strokeLinecap="round" />
      <path
        d="M6 96L13 96M8 86L16 86M10 76L18 76M13 66L20 66M15 56L22 56M114 96L107 96M112 86L104 86M110 76L102 76M107 66L100 66M105 56L98 56"
        stroke="#fff"
        strokeWidth={2.4}
      />
      <rect x={10} y={40} width={100} height={9} rx={3} fill="#3d7fc4" />
      <Kid x={60} y={31} k={0.95} />
      <path d="M12 26H108M14 26V42M37 26V42M83 26V42M106 26V42" stroke="#2b5f99" strokeWidth={3} fill="none" />
    </>
  ),
  police: (
    <>
      <Sky />
      <Tar />
      <Pic id="car" x={86} y={58} size={34} />
      <Kid x={30} y={72} />
      <g transform="translate(64 64)">
        <path d="M-5 12V26M5 12V26" stroke="#2f3f78" strokeWidth={6.5} strokeLinecap="round" />
        <path d="M-11-12H11L12 15H-12Z" fill="#c9f04a" />
        <path d="M-11.5 2H11.5" stroke="#fff" strokeWidth={4} />
        <circle cy={-21} r={10} fill="#ffc83d" />
        <path d="M-11-23Q-10-35 0-35T11-23Q0-28-11-23Z" fill="#2f3f78" />
        <path d="M10-9L20-20" stroke="#c9f04a" strokeWidth={6} strokeLinecap="round" />
        <path d="M21-16V-32" stroke="#b98345" strokeWidth={3} />
        <circle cx={21} cy={-41} r={12} fill="#e53a3f" stroke="#fff" strokeWidth={2.5} />
        <path d="M14-41h14" stroke="#fff" strokeWidth={4} />
      </g>
    </>
  ),
  parked: (
    <>
      <Sky />
      <Tar y={46} h={58} />
      <Pic id="truck" x={-6} y={50} size={54} />
      <Kid x={61} y={84} k={0.8} />
      <Pic id="van" x={72} y={50} size={54} />
    </>
  ),
  bend: (
    <>
      <rect width={120} height={110} fill="#a9db8f" />
      <path d="M-6 84H40Q74 84 74 50V-6" fill="none" stroke="#d9dde6" strokeWidth={46} />
      <path d="M-6 84H40Q74 84 74 50V-6" fill="none" stroke="#6b7186" strokeWidth={37} />
      <path d="M-6 84H40Q74 84 74 50V-6" fill="none" stroke="#fff" strokeWidth={2.4} strokeDasharray="9 8" />
      <Pic id="car" x={60} y={-3} size={28} />
      <g fill="#4f9d4b">
        <circle cx={20} cy={38} r={17} />
        <circle cx={38} cy={28} r={19} />
        <circle cx={14} cy={18} r={18} />
        <circle cx={34} cy={8} r={16} />
      </g>
      <Kid x={28} y={82} k={0.85} />
    </>
  ),
  fast: (
    <>
      <rect width={120} height={110} fill="#c9ecfb" />
      <rect y={18} width={120} height={92} fill="#6b7186" />
      <path d="M0 48H120M0 78H120" stroke="#fff" strokeWidth={2.4} strokeDasharray="9 8" />
      <Pic id="car" x={8} y={19} size={27} turned />
      <Pic id="taxi" x={66} y={19} size={27} turned />
      <Pic id="van" x={36} y={49} size={27} turned />
      <Pic id="motorbike" x={86} y={49} size={25} turned />
      <Pic id="car" x={20} y={80} size={27} />
      <Pic id="truck" x={74} y={79} size={29} />
      <path
        d="M2 28H8M1 36H6M58 28H65M57 36H63M26 58H34M25 66H32M50 90H58M50 98H56M106 90H114"
        stroke="#fff"
        strokeWidth={2.4}
        strokeLinecap="round"
        opacity={0.85}
      />
    </>
  ),
}
export const SpotArt = ({ id }: { id: SpotId }) => (
  <svg viewBox="0 0 120 110" className="road-spot" aria-hidden="true">
    {places[id]}
  </svg>
)
