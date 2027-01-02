/** What stands along the road: the guard, the light with its two little men, the school, and the signs. */
import type { ReactNode } from 'react'
import { useBlink } from '../../lib/hooks'
import type { SignId } from '../../games/road'

export type Arms = 'rest' | 'stop' | 'go' | 'left' | 'right'

const STRIPE = '#3a3550'
/** The guard is a zebra, of course. Its sign goes up, or it waves the children on. */
export const Guard = ({
  arms,
  looks = 'front',
  happy = false,
  className = '',
}: {
  arms: Arms
  looks?: 'front' | 'left' | 'right'
  happy?: boolean
  className?: string
}) => {
  const eyes = useBlink(!happy)
  const turn = looks === 'left' ? -7 : looks === 'right' ? 7 : 0
  return (
    <svg
      viewBox="-20 0 140 192"
      className={`road-guard does-${arms} ${happy ? 'is-happy' : ''} ${className}`}
      aria-hidden="true"
    >
      <path d="M50 140V178M70 140V178" stroke="#2f3f78" strokeWidth={15} strokeLinecap="round" />
      <path d="M40 184h18M62 184h18" stroke={STRIPE} strokeWidth={10} strokeLinecap="round" />
      <g className="road-arm is-other">
        <path d="M82 96Q98 108 96 128" fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" />
        <path
          d="M82 96Q98 108 96 128"
          fill="none"
          stroke="#c9f04a"
          strokeWidth={14}
          strokeLinecap="round"
          strokeDasharray="22 60"
        />
        <circle cx={96} cy={131} r={7.5} fill={STRIPE} />
      </g>
      <path d="M34 92Q60 78 86 92L90 148Q60 158 30 148Z" fill="#c9f04a" />
      <path d="M32 118Q60 127 88 118L89 128Q60 137 31 128Z" fill="#f4f6fb" />
      <path d="M48 86L60 102L72 86" fill="#fff" />
      <path d="M60 102V154" stroke="#9cc026" strokeWidth={2.5} />
      <g className="road-arm is-sign">
        <path d="M38 96Q16 102 8 126" fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" />
        <path
          d="M38 96Q16 102 8 126"
          fill="none"
          stroke="#c9f04a"
          strokeWidth={14}
          strokeLinecap="round"
          strokeDasharray="22 60"
        />
        <g className="road-paddle">
          <path d="M8 132V82" stroke="#b98345" strokeWidth={5} strokeLinecap="round" />
          <circle cx={8} cy={64} r={23} fill="#e53a3f" stroke="#fff" strokeWidth={4} />
          <text x={8} y={70} textAnchor="middle" fontSize={15.5} fontWeight={700} fill="#fff">
            STOP
          </text>
        </g>
        <circle cx={8} cy={131} r={7.5} fill={STRIPE} />
      </g>
      <g className="road-guard-head" transform={`translate(${turn * 0.6} 0)`}>
        <path
          d="M36 30L30 8Q40 8 46 22ZM84 30L90 8Q80 8 74 22Z"
          fill="#fff"
          stroke={STRIPE}
          strokeWidth={3}
          strokeLinejoin="round"
        />
        <path d="M60 14C84 14 90 34 86 54C84 74 76 88 60 88S36 74 34 54C30 34 36 14 60 14Z" fill="#fff" />
        <g fill="none" stroke={STRIPE} strokeWidth={5.5} strokeLinecap="round">
          <path d="M60 30V40M50 31L53 41M70 31L67 41" />
          <path d="M34 46L45 49M34 58L44 59M86 46L75 49M86 58L76 59" />
        </g>
        <path d="M60 62C76 62 80 70 78 78C76 88 70 92 60 92S44 88 42 78C40 70 44 62 60 62Z" fill="#8d869c" />
        <g transform={`translate(${turn} 0)`}>
          <ellipse cx={52} cy={74} rx={2.6} ry={3.6} fill={STRIPE} />
          <ellipse cx={68} cy={74} rx={2.6} ry={3.6} fill={STRIPE} />
          <path
            d={happy ? 'M49 81Q60 92 71 81' : 'M52 83Q60 87 68 83'}
            fill="none"
            stroke={STRIPE}
            strokeWidth={3}
            strokeLinecap="round"
          />
          {happy ? (
            <path
              d="M43 53q5-8 10 0M67 53q5-8 10 0"
              fill="none"
              stroke={STRIPE}
              strokeWidth={4}
              strokeLinecap="round"
            />
          ) : (
            <g ref={eyes}>
              <circle cx={49} cy={52} r={5.4} fill={STRIPE} />
              <circle cx={71} cy={52} r={5.4} fill={STRIPE} />
              <circle cx={50.8} cy={50} r={1.8} fill="#fff" />
              <circle cx={72.8} cy={50} r={1.8} fill="#fff" />
            </g>
          )}
        </g>
        <path d="M34 26Q34 4 60 4T86 26Q60 18 34 26Z" fill="#2f3f78" />
        <path d="M32 27Q60 17 88 27Q90 33 86 33Q60 25 34 33Q30 33 32 27Z" fill="#26335f" />
        <circle cx={60} cy={14} r={5} fill="#ffc531" />
      </g>
    </svg>
  )
}

const STANDS = 'M0-13a4 4 0 1 1 0 8a4 4 0 1 1 0-8M-5-3h10v11h-2.5v10h-5v-10h-2.5Z'
const WALKS =
  'M1-13a4 4 0 1 1 0 8a4 4 0 1 1 0-8M-2-3h6l5 7l-2.4 1.7l-3.6-4v4l4.5 11.5h-4l-4-8.5l-4 8.5h-4l4.5-11v-4.5l-3 3l-2.3-1.8Z'
/** The light for those who walk: a red man who stands and a green one who walks, and how many seconds are left. */
export const ManLight = ({
  green,
  count,
  className = '',
}: {
  green: boolean
  count: number | null
  className?: string
}) => (
  <svg viewBox="0 0 60 150" className={`road-light ${green ? 'is-green' : 'is-red'} ${className}`} aria-hidden="true">
    <path d="M30 84V148" stroke="#6b7288" strokeWidth={7} strokeLinecap="round" />
    <rect x={6} y={2} width={48} height={84} rx={9} fill="#2c2f45" />
    <rect x={11} y={7} width={38} height={35} rx={6} fill="#1b1d2e" />
    <rect x={11} y={46} width={38} height={35} rx={6} fill="#1b1d2e" />
    <path d={STANDS} transform="translate(30 25) scale(0.95)" fill={green ? '#4a2a33' : '#ff4b4b'} />
    {count !== null && !green ? (
      <text x={30} y={74} textAnchor="middle" fontSize={30} fontWeight={700} fill="#ffd23f">
        {count}
      </text>
    ) : (
      <path d={WALKS} transform="translate(30 63) scale(0.95)" fill={green ? '#3fe07c' : '#1f4232'} />
    )}
  </svg>
)
/** A little man on a button. */
export const ManIcon = ({ walks }: { walks: boolean }) => (
  <svg viewBox="-14 -16 28 36" className="road-man" aria-hidden="true">
    <path d={walks ? WALKS : STANDS} fill="currentColor" />
  </svg>
)
/** An open hand: wait! */
export const HandIcon = () => (
  <svg viewBox="0 0 40 44" className="road-man" aria-hidden="true">
    <path
      d="M12 22V9a2.7 2.7 0 0 1 5.4 0V19V6a2.7 2.7 0 0 1 5.4 0V19V8a2.7 2.7 0 0 1 5.4 0V22V13a2.6 2.6 0 0 1 5.2 0V28C33.4 37 28 42 21 42C14 42 11 38 8 32L4.5 25.5C3 22 7 20 9 23L12 27Z"
      fill="currentColor"
    />
  </svg>
)

const shapes: Record<SignId, ReactNode> = {
  stop: (
    <>
      <path d="M31 6H69L94 31V69L69 94H31L6 69V31Z" fill="#e0353b" stroke="#fff" strokeWidth={5} />
      <text x={50} y={60} textAnchor="middle" fontSize={27} fontWeight={700} fill="#fff">
        STOP
      </text>
    </>
  ),
  cross: (
    <>
      <rect x={6} y={6} width={88} height={88} rx={10} fill="#2367c9" stroke="#fff" strokeWidth={4} />
      <path d="M50 14L88 82H12Z" fill="#fff" />
      <path d={WALKS} transform="translate(50 50) scale(1.15)" fill="#20243a" />
      <path d="M24 76h9M39 76h9M54 76h9M69 76h7" stroke="#20243a" strokeWidth={5} />
    </>
  ),
  school: (
    <>
      <path d="M50 4L96 50L50 96L4 50Z" fill="#ffd02e" stroke="#20243a" strokeWidth={4} strokeLinejoin="round" />
      <path d={WALKS} transform="translate(38 50) scale(1.25)" fill="#20243a" />
      <path d={WALKS} transform="translate(62 56) scale(0.95)" fill="#20243a" />
    </>
  ),
  bike: (
    <>
      <circle cx={50} cy={50} r={44} fill="#2367c9" stroke="#fff" strokeWidth={4} />
      <g fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
        <circle cx={31} cy={59} r={13} />
        <circle cx={69} cy={59} r={13} />
        <path d="M31 59L43 38H62L69 59M43 38L50 59L62 38M31 59H50M39 34h8M62 38L60 30h8" />
      </g>
    </>
  ),
  bus: (
    <>
      <rect x={6} y={6} width={88} height={88} rx={10} fill="#2367c9" stroke="#fff" strokeWidth={4} />
      <path d="M22 30Q22 24 28 24H72Q78 24 78 30V70H22Z" fill="#fff" />
      <path d="M28 31H48V46H28ZM52 31H72V46H52Z" fill="#2367c9" />
      <circle cx={34} cy={72} r={7} fill="#fff" stroke="#2367c9" strokeWidth={3} />
      <circle cx={66} cy={72} r={7} fill="#fff" stroke="#2367c9" strokeWidth={3} />
      <path d="M27 57h6M67 57h6" stroke="#ffc531" strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  parking: (
    <>
      <rect x={6} y={6} width={88} height={88} rx={10} fill="#2367c9" stroke="#fff" strokeWidth={4} />
      <path d="M36 80V22H54Q72 22 72 40T54 58H36" fill="none" stroke="#fff" strokeWidth={12} strokeLinejoin="round" />
    </>
  ),
  noentry: (
    <>
      <circle cx={50} cy={50} r={44} fill="#e0353b" stroke="#fff" strokeWidth={4} />
      <rect x={20} y={41} width={60} height={18} rx={3} fill="#fff" />
    </>
  ),
}
export const SignArt = ({ id, className = '' }: { id: SignId; className?: string }) => (
  <svg viewBox="0 0 100 100" className={`road-sign ${className}`} aria-hidden="true">
    {shapes[id]}
  </svg>
)
