/** The houses of Helper Town, and the places where the helpers work. All stand on the line y = 150 of a picture 110 wide. */
import type { ReactNode } from 'react'
import { PLACES, picUrl, type HouseColor, type Pic, type PlaceId } from '../../data/helpers'
import type { House } from '../../games/helpers'

const PAINT: Record<HouseColor, readonly [wall: string, roof: string, door: string]> = {
  red: ['#ee6a5f', '#a93434', '#7c2626'],
  blue: ['#68aef0', '#2c68b0', '#1f4a80'],
  yellow: ['#ffd761', '#d8961c', '#96640e'],
  green: ['#84cf79', '#3c8a42', '#28612d'],
  purple: ['#b08ee8', '#6a48ad', '#4b3082'],
}

const Pane = ({ x, y, w = 20, h = 20 }: { x: number; y: number; w?: number; h?: number }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={3} fill="#fff" />
    <rect x={x + 3} y={y + 3} width={w - 6} height={h - 6} rx={1.5} fill="#bfe6fa" />
    <path d={`M${x + w / 2} ${y + 2}v${h - 4}M${x + 2} ${y + h / 2}h${w - 4}`} stroke="#fff" strokeWidth={2.6} />
  </g>
)

/** Somebody looks out of a window without bars. */
const Look = ({ pic, x, y, s }: { pic: Pic; x: number; y: number; s: number }) => (
  <g>
    <rect x={x - 3} y={y - 3} width={s + 6} height={s + 6} rx={5} fill="#fff" />
    <rect x={x} y={y} width={s} height={s} rx={3} fill="#4b5b86" />
    <image href={picUrl(pic)} x={x + s * 0.06} y={y + s * 0.1} width={s * 0.88} height={s * 0.88} />
    <rect x={x - 5} y={y + s + 1} width={s + 10} height={5} rx={2.5} fill="#fff" />
  </g>
)

export function HouseArt({
  house: { color, tall, pet, number },
  floors = tall ? 2 : 1,
  who,
}: {
  house: House
  floors?: 1 | 2 | 3
  /** Who has rung, and waits at the big window. */
  who?: Pic
}) {
  const [wall, roof, door] = PAINT[color]
  const top = 102 - 28 * floors
  return (
    <svg viewBox={floors === 3 ? '0 -24 110 174' : '0 0 110 150'} aria-hidden="true">
      <rect x={74} y={top - 30} width={12} height={26} rx={2} fill={door} />
      <rect x={13} y={top - 4} width={84} height={154 - top} fill={wall} />
      <path
        d={`M3 ${top}L55 ${top - 38}L107 ${top}Z`}
        fill={roof}
        stroke={roof}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {who ? (
        <Look pic={who} x={21} y={85} s={42} />
      ) : (
        <>
          {[58, 26].slice(0, floors - 1).map((y) => (
            <g key={y}>
              <Pane x={22} y={y} />
              <Pane x={68} y={y} />
            </g>
          ))}
          {pet ? <Look pic={pet} x={20} y={94} s={30} /> : <Pane x={22} y={floors > 1 ? 92 : 96} w={22} h={22} />}
        </>
      )}
      <g>
        <path d="M70 150V113Q70 103 80 103T90 113V150Z" fill={door} />
        <circle cx={85} cy={129} r={2.2} fill="#ffe08a" />
      </g>
      {number !== null && (
        <g>
          <rect x={33} y={top - 21} width={44} height={27} rx={6} fill="#fff" />
          <text x={55} y={top - 0.5} className="helper-number">
            {number}
          </text>
        </g>
      )}
    </svg>
  )
}

const Sign = ({ id, y = 62, dark = false }: { id: PlaceId; y?: number; dark?: boolean }) => (
  <g>
    <rect x={9} y={y} width={92} height={17} rx={4} fill={dark ? '#2b2a4c' : '#fff'} />
    <text x={55} y={y + 13} className={`helper-sign ${dark ? 'is-dark' : ''}`}>
      {PLACES[id].sign}
    </text>
  </g>
)
const Badge = ({ id, x = 55, y = 42, s = 27 }: { id: PlaceId; x?: number; y?: number; s?: number }) => (
  <g>
    <circle cx={x} cy={y} r={s * 0.68} fill="#fff" />
    <image href={picUrl(PLACES[id].pic)} x={x - s / 2} y={y - s / 2} width={s} height={s} />
  </g>
)
const Gate = ({ x, w, fill = '#fff' }: { x: number; w: number; fill?: string }) => (
  <g>
    <path d={`M${x} 150V104Q${x} 98 ${x + 6} 98H${x + w - 6}Q${x + w} 98 ${x + w} 104V150Z`} fill={fill} />
    <path
      d={[109, 120, 131, 142].map((y) => `M${x + 3} ${y}H${x + w - 3}`).join('')}
      stroke="#2b2a4c"
      strokeWidth={1.6}
      opacity={0.22}
    />
  </g>
)
const Way = ({ fill }: { fill: string }) => (
  <path d="M44 150V110Q44 102 55 102T66 110V150Z" fill={fill} stroke="#fff" strokeWidth={3} />
)

const DETAILS: Record<PlaceId, ReactNode> = {
  firestation: (
    <>
      <rect x={4} y={56} width={102} height={94} fill="#e0524a" />
      <rect x={36} y={22} width={38} height={36} fill="#c43f39" />
      <path d="M30 24L55 6L80 24Z" fill="#8f2a28" />
      <Badge id="firestation" />
      <Sign id="firestation" y={64} />
      <Gate x={11} w={41} />
      <Gate x={58} w={41} />
    </>
  ),
  hospital: (
    <>
      <rect x={4} y={28} width={102} height={122} rx={3} fill="#eef3fa" />
      <rect x={4} y={28} width={102} height={8} rx={3} fill="#9fc3ea" />
      <Badge id="hospital" y={46} />
      <Sign id="hospital" y={67} dark />
      <Pane x={12} y={94} />
      <Pane x={78} y={94} />
      <Way fill="#62a8ee" />
    </>
  ),
  policestation: (
    <>
      <rect x={4} y={40} width={102} height={110} fill="#5f9be0" />
      <path d="M-1 42L55 12L111 42Z" fill="#2c5f9e" />
      <Badge id="policestation" y={40} s={25} />
      <Sign id="policestation" y={64} dark />
      <Pane x={12} y={94} />
      <Pane x={78} y={94} />
      <Way fill="#1f4a80" />
    </>
  ),
  bakery: (
    <>
      <rect x={4} y={46} width={102} height={104} fill="#f6cf97" />
      <path d="M4 48Q4 24 30 24H80Q106 24 106 48Z" fill="#b9703a" />
      <Badge id="bakery" y={40} />
      <Sign id="bakery" />
      <path d="M0 84H110L104 102H6Z" fill="#fff" />
      <path d="M0 84H22L20 102H6ZM44 84H66V102H45ZM88 84H110L104 102H89Z" fill="#ef6f6c" />
      <rect x={12} y={108} width={42} height={28} rx={3} fill="#fff" />
      <rect x={15} y={111} width={36} height={22} fill="#fdf1de" />
      <image href={picUrl('bread')} x={16} y={112} width={19} height={19} />
      <image href={picUrl('cupcake')} x={32} y={112} width={19} height={19} />
      <path d="M68 150V112Q68 106 74 106H90Q96 106 96 112V150Z" fill="#8a4f22" />
    </>
  ),
  postoffice: (
    <>
      <rect x={4} y={34} width={102} height={116} fill="#f39a5c" />
      <rect x={-1} y={28} width={112} height={11} rx={4} fill="#c65d22" />
      <Badge id="postoffice" y={47} s={24} />
      <Sign id="postoffice" y={67} />
      <Pane x={76} y={94} />
      <image href={picUrl(':postbox')} x={8} y={104} width={34} height={46} />
      <Way fill="#a34715" />
    </>
  ),
  farm: (
    <>
      <path d="M10 150V66L26 38L55 20L84 38L100 66V150Z" fill="#c5563f" />
      <path d="M4 68L23 36L55 16L87 36L106 68" fill="none" stroke="#8c3424" strokeWidth={8} strokeLinejoin="round" />
      <Badge id="farm" y={50} />
      <Sign id="farm" y={73} />
      <path d="M30 150V98H80V150Z" fill="#f3e3cf" />
      <path d="M33 101H77V147H33ZM33 101L77 147M77 101L33 147" fill="none" stroke="#c5563f" strokeWidth={4} />
    </>
  ),
  garage: (
    <>
      <rect x={4} y={44} width={102} height={106} fill="#9aa7bf" />
      <path d="M0 46L20 26H90L110 46Z" fill="#5f6b85" />
      <Badge id="garage" y={42} />
      <Sign id="garage" y={64} dark />
      <rect x={14} y={92} width={82} height={58} rx={4} fill="#3f4a63" />
      <image href={picUrl('car')} x={26} y={92} width={58} height={58} />
      <path d="M14 96H96" stroke="#dfe5f0" strokeWidth={8} />
    </>
  ),
  site: (
    <>
      <path
        d="M20 150V6M20 12H104M20 30L44 12M92 12V34"
        stroke="#f0b429"
        strokeWidth={6}
        fill="none"
        strokeLinejoin="round"
      />
      <rect x={80} y={34} width={24} height={9} rx={2} fill="#8a5a3a" />
      <rect x={34} y={88} width={70} height={62} fill="#e08256" />
      <path
        d="M34 100H104M34 112H104M34 124H104M34 136H104M46 88V100M70 88V100M94 88V100M58 100V112M82 100V112M46 112V124M70 112V124M94 112V124M58 124V136M82 124V136M46 136V150M70 136V150M94 136V150"
        stroke="#f6d3bf"
        strokeWidth={2.4}
      />
      <path d="M34 88V74H50V88M88 88V80H104V88" fill="#e08256" />
      <Badge id="site" x={66} y={52} s={24} />
      <Sign id="site" y={71} />
      <path d="M4 150L12 128L20 150Z" fill="#f27b35" />
      <path d="M8.500 139H15.500" stroke="#fff" strokeWidth={4} />
    </>
  ),
  school: (
    <>
      <rect x={4} y={52} width={102} height={98} fill="#b9a0ea" />
      <rect x={34} y={30} width={42} height={120} fill="#9a7bd6" />
      <path d="M28 32L55 10L82 32Z" fill="#62459f" />
      <path d="M55 12V-4H72L67 1.500 72 7H55" fill="#ef5350" stroke="#62459f" strokeWidth={2} />
      <Badge id="school" y={46} s={23} />
      <Sign id="school" y={68} />
      <Pane x={9} y={94} />
      <Pane x={81} y={94} />
      <Way fill="#4b3082" />
    </>
  ),
}

export const PlaceArt = ({ id }: { id: PlaceId }) => (
  <svg viewBox="0 0 110 150" aria-hidden="true">
    {DETAILS[id]}
  </svg>
)

export const BigTree = () => (
  <svg viewBox="0 0 70 150" aria-hidden="true">
    <path d="M29 150Q33 118 28 86H42Q37 118 42 150Z" fill="#9a6336" />
    <g fill="#4fae55">
      <circle cx={35} cy={48} r={26} />
      <circle cx={17} cy={68} r={17} />
      <circle cx={53} cy={68} r={17} />
      <circle cx={35} cy={76} r={19} />
    </g>
    <g fill="#79cc74">
      <circle cx={28} cy={40} r={11} />
      <circle cx={48} cy={60} r={8} />
    </g>
    <g fill="#ef5350">
      <circle cx={20} cy={66} r={4} />
      <circle cx={44} cy={42} r={4} />
      <circle cx={38} cy={80} r={4} />
    </g>
  </svg>
)
