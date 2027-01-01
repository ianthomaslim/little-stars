/** The planets, the rocket, and who flies it. */
import { useId } from 'react'
import { emojiUrl } from '../data/emoji'
import { NOSES, PAINTS, PILOTS, type Rocket, type WorldId } from './space'

const Hole = ({ x, y, r, dark = '#8b847e' }: { x: number; y: number; r: number; dark?: string }) => (
  <g>
    <ellipse cx={x} cy={y} rx={r} ry={r * 0.86} fill={dark} />
    <path
      d={`M${x - r} ${y}A${r} ${r * 0.86} 0 0 0 ${x + r} ${y}A${r} ${r * 0.62} 0 0 1 ${x - r} ${y}`}
      fill="#fff"
      opacity={0.35}
    />
  </g>
)

/** What is on the globe: everything is cut off at its edge. */
function Face({ id }: { id: WorldId }) {
  switch (id) {
    case 'mercury':
      return (
        <>
          <rect width={100} height={100} fill="#b3aaa1" />
          <path d="M0 62Q30 50 60 66T100 60V100H0Z" fill="#a39a91" />
          <Hole x={34} y={32} r={10} />
          <Hole x={64} y={24} r={5} />
          <Hole x={70} y={52} r={12} />
          <Hole x={28} y={66} r={7} />
          <Hole x={50} y={82} r={6} />
          <Hole x={50} y={48} r={3.5} />
        </>
      )
    case 'venus':
      return (
        <>
          <rect width={100} height={100} fill="#f1c66f" />
          <path d="M0 20Q30 8 60 22T100 16V30Q70 38 40 28T0 34Z" fill="#fbe2a3" />
          <path d="M0 46Q26 36 54 50T100 44V56Q72 66 44 56T0 60Z" fill="#dd9d45" />
          <path d="M0 72Q32 62 60 76T100 70V82Q66 90 36 80T0 84Z" fill="#fbe2a3" />
        </>
      )
    case 'earth':
      return (
        <>
          <rect width={100} height={100} fill="#3b8fe2" />
          <path
            d="M14 30Q24 14 42 18Q52 22 44 32Q46 42 34 44Q32 54 24 48Q12 44 14 30ZM36 56Q50 52 54 62Q54 76 44 86Q36 78 36 68ZM62 24Q78 16 92 30Q98 46 84 48Q74 44 72 54Q62 50 64 40Q56 34 62 24ZM72 66Q84 60 90 70Q84 80 74 76Z"
            fill="#5cbf5f"
          />
          <path d="M28 2Q50 -4 72 4Q62 14 48 11Q36 13 28 2ZM34 97Q50 90 68 96L60 104H40Z" fill="#fff" />
          <path
            d="M6 52Q22 44 34 50M50 42Q66 36 80 42M58 84Q74 78 88 84"
            stroke="#fff"
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
            opacity={0.85}
          />
        </>
      )
    case 'moon':
      return (
        <>
          <rect width={100} height={100} fill="#dcdde4" />
          <path
            d="M20 26Q36 14 50 26Q54 42 38 46Q18 46 20 26ZM58 54Q76 48 82 62Q78 78 62 74Q52 66 58 54Z"
            fill="#c4c6d0"
          />
          <Hole x={66} y={28} r={8} dark="#b0b2be" />
          <Hole x={30} y={66} r={9} dark="#b0b2be" />
          <Hole x={52} y={86} r={5} dark="#b0b2be" />
          <Hole x={82} y={44} r={4} dark="#b0b2be" />
        </>
      )
    case 'mars':
      return (
        <>
          <rect width={100} height={100} fill="#dd6e42" />
          <path d="M0 40Q20 30 38 42Q56 52 74 40Q90 34 100 42V56Q82 62 64 56Q44 68 24 58Q10 54 0 58Z" fill="#b94f2e" />
          <path d="M16 72Q36 66 52 74Q66 82 84 74L74 92H28Z" fill="#c75c37" />
          <path d="M30 0H70Q66 13 50 11Q36 14 30 0Z" fill="#fff" />
          <Hole x={62} y={26} r={5} dark="#a8452a" />
          <Hole x={30} y={28} r={3.5} dark="#a8452a" />
        </>
      )
    case 'jupiter':
      return (
        <>
          <rect width={100} height={100} fill="#f2dfc2" />
          <rect y={11} width={100} height={9} fill="#d9a877" />
          <path d="M0 28Q25 24 50 29T100 27V42Q75 46 50 41T0 43Z" fill="#c0793f" />
          <path d="M0 49Q30 45 60 50T100 48V54Q70 57 40 53T0 55Z" fill="#e6be8e" />
          <path d="M0 61Q25 57 52 62T100 60V74Q74 78 48 73T0 76Z" fill="#cd8d57" />
          <rect y={83} width={100} height={7} fill="#d9a877" />
          <g className="space-storm">
            <ellipse cx={66} cy={66} rx={14} ry={9} fill="#f6e3cb" />
            <ellipse cx={66} cy={66} rx={11} ry={6.8} fill="#cf4a2d" />
            <path d="M58 66Q62 61 68 62Q74 64 71 68Q66 71 62 68" stroke="#f0936f" strokeWidth={1.7} fill="none" />
          </g>
        </>
      )
    case 'saturn':
      return (
        <>
          <rect width={100} height={100} fill="#f0d79a" />
          <path d="M0 22Q50 30 100 22V32Q50 40 0 32Z" fill="#dcb76c" />
          <path d="M0 44Q50 53 100 44V50Q50 59 0 50Z" fill="#fbeabc" />
          <path d="M0 64Q50 74 100 64V76Q50 86 0 76Z" fill="#dcb76c" />
        </>
      )
    case 'uranus':
      return (
        <>
          <rect width={100} height={100} fill="#a6e6e8" />
          <path d="M22 0Q34 50 22 100H38Q50 50 38 0Z" fill="#bff1f1" />
          <path d="M60 0Q74 50 60 100H70Q86 50 70 0Z" fill="#8fd6dc" />
        </>
      )
    case 'neptune':
      return (
        <>
          <rect width={100} height={100} fill="#3d68de" />
          <path d="M0 30Q30 22 60 32T100 28V38Q70 44 40 38T0 42Z" fill="#5583ee" />
          <path d="M0 66Q30 58 60 68T100 64V74Q70 82 40 74T0 78Z" fill="#2d51bd" />
          <ellipse cx={36} cy={52} rx={12} ry={7} fill="#25429e" />
          <path
            d="M24 44Q36 38 48 44M62 50Q74 45 84 50M54 84Q64 79 74 84"
            stroke="#fff"
            strokeWidth={3}
            strokeLinecap="round"
            fill="none"
            opacity={0.85}
          />
        </>
      )
  }
}

/** Round, with its shadow on the side away from the Sun. Rings stick out of the picture. */
export function PlanetArt({ id, className = '' }: { id: WorldId; className?: string }) {
  const clip = useId()
  return (
    <svg viewBox="0 0 100 100" className={`space-globe is-${id} ${className}`} aria-hidden="true">
      <clipPath id={clip}>
        <circle cx={50} cy={50} r={id === 'saturn' ? 38 : 48} />
      </clipPath>
      {id === 'saturn' && (
        <g transform="rotate(-16 50 50)" fill="none" className="space-rings">
          <path d="M-12 50A62 17 0 0 1 112 50" stroke="#c9a66a" strokeWidth={8} />
          <path d="M-3 50A53 13 0 0 1 103 50" stroke="#ecd6a2" strokeWidth={6} />
        </g>
      )}
      {id === 'uranus' && (
        <path
          d="M44 -6A10 56 8 0 0 44 106"
          transform="rotate(8 50 50)"
          stroke="#7aa9b4"
          strokeWidth={2.5}
          fill="none"
        />
      )}
      <g clipPath={`url(#${clip})`}>
        <g className="space-face">
          <Face id={id} />
        </g>
        <path d="M100 0V100H20Q84 86 78 30Q76 12 66 0Z" fill="#0d1033" opacity={0.2} />
        <ellipse cx={30} cy={24} rx={15} ry={9} transform="rotate(-36 30 24)" fill="#fff" opacity={0.28} />
      </g>
      {id === 'saturn' && (
        <g transform="rotate(-16 50 50)" fill="none" className="space-rings">
          <path d="M-12 50A62 17 0 0 0 112 50" stroke="#c9a66a" strokeWidth={8} />
          <path d="M-3 50A53 13 0 0 0 103 50" stroke="#ecd6a2" strokeWidth={6} />
        </g>
      )}
      {id === 'uranus' && (
        <path
          d="M44 -6A10 56 8 0 1 44 106"
          transform="rotate(8 50 50)"
          stroke="#d9f4f6"
          strokeWidth={2.5}
          fill="none"
        />
      )}
    </svg>
  )
}

/** Her rocket, with the fire under it while it flies. */
export function RocketArt({ rocket, fire, className = '' }: { rocket: Rocket; fire?: boolean; className?: string }) {
  const [body, stripe, fin] = PAINTS[rocket.paint]
  const nose = NOSES[rocket.nose]
  return (
    <svg viewBox="0 0 100 200" className={`space-rocket ${className}`} aria-hidden="true">
      {fire && (
        <g className="space-fire">
          <path d="M34 152Q28 178 50 199Q72 178 66 152Z" fill="#ff9d2e" />
          <path d="M41 152Q38 170 50 184Q62 170 59 152Z" fill="#ffe066" />
        </g>
      )}
      <path d="M30 104Q6 118 6 152Q18 140 32 142ZM70 104Q94 118 94 152Q82 140 68 142Z" fill={fin} />
      <path d="M36 140H64L68 156H32Z" fill="#6b7285" />
      <path d="M26 58H74Q80 104 68 144H32Q20 104 26 58Z" fill={body} />
      <path d="M62 58H74Q80 104 68 144H58Q70 104 62 58Z" fill="#1b2350" opacity={0.12} />
      <path d="M24.500 112H75.500Q74 122 72 131H28Q26 122 24.500 112Z" fill={stripe} />
      <path d="M43 104Q50 98 57 104V144H43Z" fill={fin} />
      {nose === 'round' && <path d="M26 58Q28 20 50 16Q72 20 74 58Z" fill={stripe} />}
      {nose === 'sharp' && <path d="M26 58Q34 30 50 4Q66 30 74 58Z" fill={stripe} />}
      {nose === 'ball' && (
        <>
          <path d="M26 58Q30 32 50 28Q70 32 74 58Z" fill={stripe} />
          <path d="M50 30V14" stroke="#6b7285" strokeWidth={4} />
          <circle cx={50} cy={11} r={7} fill="#ffd449" />
        </>
      )}
      <circle cx={50} cy={83} r={22} fill="#fff" />
      <circle cx={50} cy={83} r={18} fill="#9fd8f5" />
      <image href={emojiUrl(PILOTS[rocket.pilot])} x={35} y={68} width={30} height={30} />
      <path d="M38 77Q40 69 48 67" stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none" />
    </svg>
  )
}

/** Somebody in a space suit. */
export function AstronautArt({ rocket, className = '' }: { rocket: Rocket; className?: string }) {
  const [, stripe, dark] = PAINTS[rocket.paint]
  return (
    <svg viewBox="0 0 100 140" className={`space-astronaut ${className}`} aria-hidden="true">
      <rect x={20} y={64} width={60} height={44} rx={10} fill="#c3cad9" />
      <g strokeLinecap="round" fill="none">
        <path d="M30 78Q16 86 12 98M70 78Q84 86 88 98" stroke="#eef1f7" strokeWidth={15} />
        <path d="M41 110V126M59 110V126" stroke="#eef1f7" strokeWidth={17} />
      </g>
      <circle cx={11} cy={101} r={7.5} fill={stripe} />
      <circle cx={89} cy={101} r={7.5} fill={stripe} />
      <path
        d="M30 124H50V134Q50 138 46 138H30Q26 138 27 132ZM50 124H70L73 132Q74 138 70 138H54Q50 138 50 134Z"
        fill={dark}
      />
      <path d="M28 72Q50 60 72 72L74 108Q72 117 62 117H38Q28 117 26 108Z" fill="#fff" />
      <path d="M26.500 102H73.500L74 108Q72 113 68 115H32Q28 113 26 108Z" fill={stripe} />
      <rect x={38} y={78} width={24} height={16} rx={4} fill="#dfe5f0" />
      <circle cx={44} cy={84} r={2.6} fill="#e8483f" />
      <circle cx={51} cy={84} r={2.6} fill="#ffc531" />
      <circle cx={58} cy={84} r={2.6} fill="#48b46a" />
      <circle cx={50} cy={38} r={36} fill="#fff" />
      <circle cx={50} cy={38} r={31} fill="#bfe4f7" />
      <image href={emojiUrl(PILOTS[rocket.pilot])} x={25} y={13} width={50} height={50} />
      <circle cx={50} cy={38} r={31} fill="#fff" opacity={0.1} />
      <path d="M27 32Q29 17 42 12" stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.9} />
    </svg>
  )
}

/** A star to catch, and a rock that is as soft as a cushion. */
export const StarArt = () => (
  <svg viewBox="0 0 60 60" aria-hidden="true">
    <path
      d="M30 4L37.500 21.500L56 23L42 35.500L46.500 54L30 44L13.500 54L18 35.500L4 23L22.500 21.500Z"
      fill="#ffd449"
      stroke="#fff3b8"
      strokeWidth={3}
      strokeLinejoin="round"
    />
  </svg>
)
export const RockArt = () => (
  <svg viewBox="0 0 60 60" aria-hidden="true">
    <path d="M14 12Q28 2 44 10Q60 20 56 38Q48 58 28 56Q6 54 4 34Q4 18 14 12Z" fill="#9a8f9c" />
    <path d="M44 10Q60 20 56 38Q48 58 28 56Q50 46 44 10Z" fill="#7d7280" />
    <circle cx={22} cy={26} r={6} fill="#7d7280" />
    <circle cx={36} cy={40} r={4.5} fill="#675d6b" />
    <circle cx={34} cy={18} r={3} fill="#7d7280" />
  </svg>
)
