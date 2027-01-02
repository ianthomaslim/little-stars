/** The rooms of a school, each of them 120 wide and 100 high, with the floor at 88. */
import type { ReactNode } from 'react'
import { emojiUrl, type EmojiId } from '../../data/emoji'
import type { RoomId } from '../../games/tour'

const Pic = ({ id, x, y, size, turn = 0 }: { id: EmojiId; x: number; y: number; size: number; turn?: number }) => (
  <image
    href={emojiUrl(id)}
    width={size}
    height={size}
    transform={`translate(${x} ${y}) rotate(${turn} ${size / 2} ${size / 2})`}
  />
)
const WOOD = '#c98f56'
const DEEP = '#a06d3c'
const Desk = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M3 72V88M23 72V88" stroke="#8a93ad" strokeWidth={2.4} />
    <rect x={0} y={68} width={26} height={5} rx={1.6} fill={WOOD} />
  </g>
)
const SPINES = ['#e5484d', '#ffc531', '#3f8fe8', '#2fb663', '#a77bf0', '#ff8a3d'] as const
const Books = ({ x, y, many, from = 0 }: { x: number; y: number; many: number; from?: number }) => (
  <g>
    {Array.from({ length: many }, (_, i) => {
      const high = 10 + ((i * 7 + from * 3) % 4)
      return (
        <rect
          key={i}
          x={x + i * 4.2}
          y={y - high}
          width={3.6}
          height={high}
          rx={0.6}
          fill={SPINES[(i * 5 + from) % SPINES.length]}
        />
      )
    })}
  </g>
)

const inside: Record<RoomId, ReactNode> = {
  class: (
    <>
      <rect x={10} y={16} width={58} height={33} rx={2} fill="#2f7a55" stroke={WOOD} strokeWidth={3} />
      <g fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round">
        <path d="M18 38L22 26L26 38M19.5 34H24.5" />
        <path d="M31 26V38M31 26Q38 26 37 29.5Q36 32 31 32Q38 32 38 35Q38 38 31 38" />
        <path d="M50 28A6 6 0 1 0 50 36" />
      </g>
      <path d="M12 51H66" stroke={DEEP} strokeWidth={2} />
      <rect x={82} y={18} width={26} height={24} rx={2} fill="#8fd0f5" stroke="#fff" strokeWidth={3} />
      <path d="M95 18V42M82 30H108" stroke="#fff" strokeWidth={2} />
      <Desk x={8} />
      <Desk x={42} />
      <Desk x={84} />
      <Pic id="notebook" x={12} y={57} size={12} />
      <Pic id="globe" x={90} y={52} size={16} />
      <Pic id="pencil" x={49} y={57} size={11} />
    </>
  ),
  library: (
    <>
      <rect x={6} y={14} width={52} height={74} rx={2} fill={DEEP} />
      <path d="M10 18H54V34H10ZM10 38H54V53H10ZM10 57H54V72H10ZM10 76H54V86H10Z" fill="#6f4a28" />
      <Books x={12} y={34} many={9} />
      <Books x={12} y={53} many={6} from={2} />
      <Books x={12} y={72} many={10} from={4} />
      <Pic id="bear" x={40} y={40} size={13} />
      <rect x={70} y={14} width={40} height={22} rx={2} fill={DEEP} />
      <path d="M73 17H107V34H73Z" fill="#6f4a28" />
      <Books x={75} y={34} many={7} from={1} />
      <path d="M84 88Q76 62 94 60Q114 60 110 88Z" fill="#5c7cf0" />
      <path d="M84 88Q82 72 96 71Q108 72 110 88Z" fill="#7f9aff" />
      <Pic id="book" x={90} y={66} size={14} turn={-8} />
    </>
  ),
  canteen: (
    <>
      <path
        d="M4 12H116V20Q109 27 102 20Q95 27 88 20Q81 27 74 20Q67 27 60 20Q53 27 46 20Q39 27 32 20Q25 27 18 20Q11 27 4 20Z"
        fill="#e5484d"
      />
      <path
        d="M18 12H32V20Q25 27 18 20ZM46 12H60V20Q53 27 46 20ZM74 12H88V20Q81 27 74 20ZM102 12H116V20Q109 27 102 20Z"
        fill="#fff"
      />
      <rect x={6} y={56} width={46} height={32} rx={2} fill="#fff" />
      <rect x={4} y={52} width={50} height={6} rx={2} fill="#8a93ad" />
      <Pic id="soup" x={8} y={35} size={19} />
      <Pic id="rice" x={30} y={35} size={19} />
      <path d="M64 70H112" stroke={WOOD} strokeWidth={5} strokeLinecap="round" />
      <path d="M70 72V88M106 72V88" stroke={DEEP} strokeWidth={3} />
      <Pic id="noodles" x={68} y={52} size={17} />
      <Pic id="juice" x={88} y={53} size={15} />
    </>
  ),
  toilet: (
    <>
      <path
        d="M0 24H120M0 40H120M0 56H120M0 72H120M20 0V88M40 0V88M60 0V88M80 0V88M100 0V88"
        stroke="#fff"
        strokeWidth={1.2}
        opacity={0.8}
      />
      <rect x={6} y={22} width={27} height={62} rx={2} fill="#3f8fe8" stroke="#2f6cb8" strokeWidth={2} />
      <rect x={38} y={22} width={27} height={62} rx={2} fill="#ff86b8" stroke="#d9608f" strokeWidth={2} />
      <circle cx={28} cy={54} r={2} fill="#fff" />
      <circle cx={60} cy={54} r={2} fill="#fff" />
      <path d="M19.5 34a4 4 0 1 1 .1 0M14 40h11v10h-2.5v9h-6v-9h-2.5Z" fill="#fff" />
      <path d="M51.5 34a4 4 0 1 1 .1 0M47.5 39h8l4 13h-4.5v7h-7v-7h-4.5Z" fill="#fff" />
      <rect x={80} y={20} width={28} height={26} rx={13} fill="#eefaff" stroke="#b6c6d4" strokeWidth={2.4} />
      <path d="M76 62H112Q112 76 98 76H90Q76 76 76 62Z" fill="#fff" stroke="#c6d6e0" strokeWidth={1.6} />
      <path d="M90 76H98V88H90Z" fill="#e6eff4" />
      <path d="M94 62V54H101V57" fill="none" stroke="#8a93ad" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  art: (
    <>
      <g opacity={0.9}>
        <circle cx={80} cy={22} r={6} fill="#ffc531" />
        <circle cx={92} cy={16} r={3.5} fill="#e5484d" />
        <circle cx={101} cy={27} r={5} fill="#3f8fe8" />
        <circle cx={70} cy={14} r={3} fill="#2fb663" />
      </g>
      <path d="M20 88L32 30L44 88M32 30V84" fill="none" stroke={DEEP} strokeWidth={3} strokeLinecap="round" />
      <rect x={12} y={22} width={40} height={36} rx={2} fill="#fff" stroke={WOOD} strokeWidth={2.4} />
      <circle cx={42} cy={31} r={4.5} fill="#ffc531" />
      <path d="M14 56V48Q22 40 30 48Q40 38 50 47V56Z" fill="#6cc46a" />
      <path d="M24 46V40M24 40l-3-3h6Z" stroke="#e5484d" strokeWidth={2} fill="#e5484d" />
      <path d="M66 68H114" stroke={WOOD} strokeWidth={5} strokeLinecap="round" />
      <path d="M71 70V88M109 70V88" stroke={DEEP} strokeWidth={3} />
      <g>
        <path d="M70 56h9v10h-9Z" fill="#e5484d" />
        <path d="M81 56h9v10h-9Z" fill="#3f8fe8" />
        <path d="M92 56h9v10h-9Z" fill="#ffc531" />
        <path d="M70 56h9v3h-9ZM81 56h9v3h-9ZM92 56h9v3h-9Z" fill="#fff" />
      </g>
      <Pic id="palette" x={64} y={33} size={20} />
      <Pic id="paintbrush" x={99} y={46} size={18} />
    </>
  ),
  music: (
    <>
      <Pic id="piano" x={6} y={48} size={42} />
      <Pic id="guitar" x={56} y={16} size={28} turn={12} />
      <Pic id="violin" x={87} y={16} size={24} turn={-14} />
      <Pic id="drum" x={76} y={56} size={34} />
      <g fill="#8457cf">
        <path d="M18 38V24L30 21V34" fill="none" stroke="#8457cf" strokeWidth={2.4} />
        <ellipse cx={15.5} cy={38} rx={3.6} ry={2.8} />
        <ellipse cx={27.5} cy={34.5} rx={3.6} ry={2.8} />
        <path d="M43 40V28Q48 30 48 35" fill="none" stroke="#8457cf" strokeWidth={2.4} />
        <ellipse cx={40.5} cy={40} rx={3.6} ry={2.8} />
      </g>
    </>
  ),
  hall: (
    <>
      <path
        d="M8 14V88M36 14V88M8 24H36M8 35H36M8 46H36M8 57H36M8 68H36M8 79H36"
        stroke={WOOD}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <path
        d="M50 8Q52 44 49 74M62 8Q60 44 63 74"
        fill="none"
        stroke="#d8b06a"
        strokeWidth={3.4}
        strokeLinecap="round"
      />
      <circle cx={49} cy={76} r={3.4} fill="#b98a3e" />
      <circle cx={63} cy={76} r={3.4} fill="#b98a3e" />
      <rect x={82} y={14} width={30} height={22} rx={2} fill="#fff" stroke="#e5484d" strokeWidth={2.4} />
      <path d="M89 38H105" stroke="#e5484d" strokeWidth={3} strokeLinecap="round" />
      <path d="M90 39L93 52H101L104 39M95 39L97 52M99 39L97 52" fill="none" stroke="#8a93ad" strokeWidth={1.4} />
      <rect x={74} y={80} width={40} height={8} rx={3} fill="#3f8fe8" />
      <Pic id="basketball" x={92} y={63} size={17} />
    </>
  ),
  nurse: (
    <>
      <rect x={78} y={14} width={32} height={30} rx={3} fill="#fff" stroke="#b9d8d0" strokeWidth={2.4} />
      <path d="M94 20V38M85 29H103" stroke="#2fb663" strokeWidth={6.5} strokeLinecap="round" />
      <path d="M8 46V88M66 62V88" stroke="#8a93ad" strokeWidth={4} strokeLinecap="round" />
      <rect x={8} y={66} width={58} height={11} rx={3} fill="#fff" />
      <rect x={24} y={61} width={42} height={13} rx={4} fill="#8fd0c0" />
      <rect x={10} y={57} width={16} height={11} rx={5} fill="#fff" stroke="#d5e6e1" strokeWidth={1.5} />
      <rect x={84} y={62} width={26} height={26} rx={2} fill="#fff" stroke="#b9d8d0" strokeWidth={2} />
      <path d="M84 74H110M95 68H99M95 80H99" stroke="#b9d8d0" strokeWidth={2} />
      <Pic id="teddy" x={87} y={42} size={20} />
      <Pic id="heart" x={34} y={24} size={16} />
    </>
  ),
  yard: (
    <>
      <circle cx={102} cy={18} r={9} fill="#ffd84a" />
      <path d="M14 30q2-9 11-7q5-7 12-1q8 0 7 8Z" fill="#fff" />
      <Pic id="tree" x={82} y={26} size={36} />
      <path
        d="M78 88L84 46L90 88M108 88L114 46L120 88M84 46H114"
        fill="none"
        stroke="#2fb663"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M93 47V74M105 47V74" stroke="#8a93ad" strokeWidth={1.6} />
      <path d="M90 75H108" stroke="#ffc531" strokeWidth={4} strokeLinecap="round" />
      <path
        d="M12 88L20 44M36 88L28 44M12 44H36"
        fill="none"
        stroke="#3f8fe8"
        strokeWidth={3.4}
        strokeLinecap="round"
      />
      <path d="M11 72H29M13 60H27" stroke="#fff" strokeWidth={2.4} />
      <path d="M30 46Q42 50 46 66T62 86H69" fill="none" stroke="#e5484d" strokeWidth={6} strokeLinecap="round" />
      <path d="M32 43Q44 47 48 63T63 82" fill="none" stroke="#ff8a8d" strokeWidth={2} strokeLinecap="round" />
    </>
  ),
}
export const RoomArt = ({ id }: { id: RoomId }) => (
  <svg viewBox="0 0 120 100" preserveAspectRatio="xMidYMax meet" className="tour-room-art" aria-hidden="true">
    {inside[id]}
  </svg>
)
