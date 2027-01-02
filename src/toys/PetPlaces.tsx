/** Where the pet lives: the garden, the kitchen, the bathroom and its bed; and the things she uses there. */
import { emojiUrl } from '../data/emoji'
import type { Care, Food, Place } from './pet'
import type { Pet } from './petlook'

/** Its own little house, in the colour that goes with it. */
const ROOFS: Record<Pet, string> = { puppy: '#e0574f', kitten: '#8a63e8', bunny: '#3aa884' }
const Hut = ({ pet }: { pet: Pet }) => (
  <svg viewBox="-6 2 104 92" className="pet-thing is-hut" aria-hidden="true">
    <path d="M8 44H84V92H8Z" fill="#f3d9ab" />
    <path d="M8 58H84M8 74H84" stroke="#dcbb84" strokeWidth={2} />
    <path d="M-2 48L46 8L94 48Z" fill={ROOFS[pet]} stroke={ROOFS[pet]} strokeWidth={6} strokeLinejoin="round" />
    <path d="M28 92V68Q46 46 64 68V92Z" fill="#6b4a33" />
    <circle cx={46} cy={33} r={8} fill="#fff" />
    <path d="M46 38C41 34 41 30 44 30Q46 30 46 32Q46 30 48 30C51 30 51 34 46 38Z" fill={ROOFS[pet]} />
  </svg>
)

const Flower = ({ x, y, colour }: { x: number; y: number; colour: string }) => (
  <svg viewBox="-10 -12 20 32" className="pet-flower" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden="true">
    <path d="M0 0V18" stroke="#5aa54c" strokeWidth={3} strokeLinecap="round" />
    {[0, 72, 144, 216, 288].map((turn) => (
      <ellipse key={turn} cy={-5} rx={3.8} ry={5.2} fill={colour} transform={`rotate(${turn})`} />
    ))}
    <circle r={3} fill="#ffe27a" />
  </svg>
)
const FLOWERS = [
  [5, 68, '#ff8ac0'],
  [95, 86, '#ffb13d'],
  [60, 54, '#ffffff'],
  [34, 57, '#ffffff'],
  [7, 92, '#c58bff'],
  [91, 52, '#ff7d6e'],
] as const

const Garden = ({ pet, show }: { pet: Pet; show: boolean }) => (
  <>
    <svg viewBox="0 0 120 40" className="pet-thing is-cloud" aria-hidden="true">
      <path d="M4 38Q8 16 28 22Q38 4 56 18Q78 16 76 38Z" fill="#fff" />
    </svg>
    <svg viewBox="0 0 120 40" className="pet-thing is-cloud is-two" aria-hidden="true">
      <path d="M4 38Q8 16 28 22Q38 4 56 18Q78 16 76 38Z" fill="#fff" />
    </svg>
    <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="pet-hills" aria-hidden="true">
      <path d="M0 50Q90 -14 200 34T400 12V100H0Z" fill="#b5e0a0" />
    </svg>
    <svg className="pet-fence" aria-hidden="true">
      <defs>
        <pattern id="pet-pales" width="26" height="100%" patternUnits="userSpaceOnUse">
          <path d="M0 18H26V27H0ZM0 42H26V51H0Z" fill="#fff6e3" stroke="#e7d2ad" strokeWidth={1} />
          <path d="M5 90V12L12 2L19 12V90Z" fill="#fff6e3" stroke="#e7d2ad" strokeWidth={1} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#pet-pales)" />
    </svg>
    <i className="pet-floor" />
    <Hut pet={pet} />
    {FLOWERS.map(([x, y, colour]) => (
      <Flower key={`${x}${y}`} x={x} y={y} colour={colour} />
    ))}
    {show && (
      <>
        <i className="pet-spot" />
        <svg viewBox="0 0 400 60" preserveAspectRatio="none" className="pet-flags" aria-hidden="true">
          <path d="M0 4Q100 56 200 26T400 8" fill="none" stroke="#fff" strokeWidth={3} />
          {[
            [18, 11],
            [60, 27],
            [104, 35],
            [148, 32],
            [194, 24],
            [240, 17],
            [286, 15],
            [330, 11],
            [370, 9],
          ].map(([x, y], i) => (
            <path
              key={x}
              d={`M${x - 12} ${y - 1}H${x + 12}L${x} ${y + 20}Z`}
              fill={['#ff6f91', '#ffd34d', '#5bb8ff', '#8a63e8'][i % 4]}
            />
          ))}
        </svg>
      </>
    )}
  </>
)

const Kitchen = () => (
  <>
    <svg viewBox="0 0 136 52" className="pet-thing is-shelf" aria-hidden="true">
      <path d="M4 47H132" stroke="#b9814e" strokeWidth={9} strokeLinecap="round" />
      <path d="M20 42V11H46V42Z" fill="#ff8f7a" />
      <path d="M18 11H48V3H18Z" fill="#d9604b" />
      <path d="M58 42V19H80V42Z" fill="#7cc7e8" />
      <path d="M56 19H82V12H56Z" fill="#4a99bd" />
      <path d="M92 42V25Q104 15 116 25V42Z" fill="#9fd67f" />
    </svg>
    <svg viewBox="0 0 126 118" className="pet-thing is-window" aria-hidden="true">
      <path d="M8 2H118V108H8Z" fill="#fff" />
      <path d="M16 10H110V100H16Z" fill="#a9dcf7" />
      <path d="M16 78Q46 58 76 76T110 72V100H16Z" fill="#9fd67f" />
      <path d="M63 10V100M16 55H110" stroke="#fff" strokeWidth={6} />
      <path d="M0 106H126V116H0Z" fill="#f4d79f" />
    </svg>
    <i className="pet-floor" />
    <i className="pet-rug" />
  </>
)

const Bathroom = () => (
  <>
    <svg viewBox="0 0 100 82" className="pet-thing is-shelf" aria-hidden="true">
      <path d="M6 6H94" stroke="#8fb6c4" strokeWidth={6} strokeLinecap="round" />
      <path d="M22 6H74V68Q48 78 22 68Z" fill="#ff9fb5" />
      <path d="M22 50Q48 60 74 50V58Q48 68 22 58Z" fill="#fff" opacity={0.8} />
    </svg>
    <svg viewBox="0 0 96 96" className="pet-thing is-window" aria-hidden="true">
      <circle cx={48} cy={48} r={46} fill="#fff" />
      <circle cx={48} cy={48} r={37} fill="#a9dcf7" />
      <path d="M14 62Q32 48 50 60T84 58A37 37 0 0 1 14 62Z" fill="#9fd67f" />
      <path d="M48 11V85M11 48H85" stroke="#fff" strokeWidth={5} />
    </svg>
    <i className="pet-floor" />
  </>
)

const Bedroom = () => (
  <>
    <svg className="pet-paper" aria-hidden="true">
      <defs>
        <pattern id="pet-stars" width="92" height="84" patternUnits="userSpaceOnUse">
          <path
            d="M20 12L23.500 20L32 20.500L25.500 26L27.500 34L20 29.500L12.500 34L14.500 26L8 20.500L16.500 20Z M66 54L69.500 62L78 62.500L71.500 68L73.500 76L66 71.500L58.500 76L60.500 68L54 62.500L62.500 62Z"
            fill="#bba8ea"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#pet-stars)" />
    </svg>
    <svg viewBox="0 0 128 150" className="pet-thing is-shelf is-night" aria-hidden="true">
      <path d="M10 8H118V138H10Z" fill="#fff" />
      <path d="M19 17H109V129H19Z" fill="#26306e" />
      <path d="M80 38A22 22 0 1 0 94 70A18 18 0 0 1 80 38Z" fill="#ffe9a3" />
      <g fill="#fff6c9">
        <circle cx={36} cy={36} r={2.6} />
        <circle cx={46} cy={94} r={2.2} />
        <circle cx={96} cy={104} r={2.6} />
        <circle cx={32} cy={70} r={1.8} />
      </g>
      <path d="M64 17V129M19 73H109" stroke="#fff" strokeWidth={5} />
      <path d="M4 10Q18 76 0 148H16Q36 76 28 10ZM124 10Q110 76 128 148H112Q92 76 100 10Z" fill="#a98bff" />
      <path d="M0 0H128V12H0Z" fill="#8a63e8" />
    </svg>
    <i className="pet-floor" />
    <i className="pet-rug" />
  </>
)

/** Every thing in a room has its own place, so that it is there on a tall screen and on a wide one. */
export function Room({ place, pet }: { place: Place; pet: Pet }) {
  switch (place) {
    case 'kitchen':
      return <Kitchen />
    case 'bath':
      return <Bathroom />
    case 'bed':
      return <Bedroom />
    default:
      return <Garden pet={pet} show={place === 'tricks'} />
  }
}

// ------------------------------------------------------------------ things in the rooms

export const PuddleArt = () => (
  <svg viewBox="0 0 120 50" preserveAspectRatio="none" aria-hidden="true">
    <path d="M14 28C6 14 32 4 58 8C84 2 116 10 112 27C116 42 84 48 60 45C36 50 12 42 14 28Z" fill="#8a5f3a" />
    <path d="M26 27C22 18 42 12 60 14C80 11 102 16 100 26C100 36 78 40 60 38C42 41 26 36 26 27Z" fill="#a47a50" />
    <path d="M42 20Q52 16 62 18" stroke="#cda97e" strokeWidth={3} strokeLinecap="round" fill="none" />
  </svg>
)

export function BallParts({ pet }: { pet: Pet }) {
  if (pet === 'kitten')
    return (
      <g fill="none" strokeLinecap="round">
        <circle r={19} fill="#ff86ab" />
        <path
          d="M-16 -8Q0 -2 17 -6M-18 3Q0 10 18 3M-9 -16Q-3 0 -7 17M4 -18Q9 0 5 18"
          stroke="#e0567f"
          strokeWidth={2.6}
        />
        <path d="M12 15Q24 22 31 16" stroke="#ff86ab" strokeWidth={3} />
      </g>
    )
  const [main, band] = pet === 'puppy' ? ['#f0524c', '#ffd34d'] : ['#3f9be8', '#fff']
  return (
    <g>
      <circle r={19} fill={main} />
      <path d="M-18 -5Q0 4 18 -5L19 3Q0 13 -19 3Z" fill={band} />
      <ellipse cx={-7} cy={-10} rx={5} ry={3.4} fill="#fff" opacity={0.6} transform="rotate(-30 -7 -10)" />
    </g>
  )
}
export const BallArt = ({ pet }: { pet: Pet }) => (
  <svg viewBox="-20 -20 40 40" aria-hidden="true">
    <BallParts pet={pet} />
  </svg>
)

export const TubArt = () => (
  <svg viewBox="0 0 300 110" aria-hidden="true">
    <path d="M44 100L36 110M256 100L264 110" stroke="#d99a17" strokeWidth={10} strokeLinecap="round" />
    <path d="M12 18H288Q284 104 222 104H78Q16 104 12 18Z" fill="#fff" />
    <path d="M12 18H288Q286 50 276 68Q150 84 24 68Q14 50 12 18Z" fill="#f2fbff" />
    <path d="M42 92Q150 104 258 92Q244 104 222 104H78Q56 104 42 92Z" fill="#d5e9f1" />
    <rect x={2} y={6} width={296} height={17} rx={8.5} fill="#fff" stroke="#cfe3ec" strokeWidth={2} />
    <g transform="translate(236 34)">
      <path d="M0 14C0 4 22 4 26 10C32 6 38 8 36 14C38 26 26 30 16 30C4 30 -2 24 0 14Z" fill="#ffd34d" />
      <circle cx={8} cy={3} r={10} fill="#ffd34d" />
      <path d="M-2 4L-10 6L-2 9Z" fill="#ff9f43" />
      <circle cx={6} cy={1} r={2} fill="#2b2540" />
    </g>
  </svg>
)

export const CushionArt = ({ pet }: { pet: Pet }) => {
  const colour = ROOFS[pet]
  return (
    <svg viewBox="0 0 260 90" aria-hidden="true">
      <path d="M8 40Q8 8 60 10H200Q252 8 252 40Q252 84 200 84H60Q8 84 8 40Z" fill={colour} />
      <ellipse cx={130} cy={40} rx={100} ry={24} fill="#fff3da" />
      <path
        d="M28 60Q130 88 232 60"
        stroke="#fff"
        strokeWidth={4}
        strokeDasharray="1 12"
        strokeLinecap="round"
        fill="none"
        opacity={0.8}
      />
    </svg>
  )
}

export const LampArt = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 80 150" aria-hidden="true">
    {on && <circle cx={40} cy={44} r={58} fill="#fff3b0" opacity={0.45} />}
    <path d="M37 60H43V136H37Z" fill="#8b6a4f" />
    <ellipse cx={40} cy={140} rx={22} ry={7} fill="#8b6a4f" />
    <path
      d="M22 18H58L72 66H8Z"
      fill={on ? '#ffe27a' : '#8f88b8'}
      stroke={on ? '#f5bf3d' : '#6f68a0'}
      strokeWidth={3}
      strokeLinejoin="round"
    />
    <path d="M56 66V84" stroke="#6b4a33" strokeWidth={2} />
    <circle cx={56} cy={87} r={4.5} fill="#ff6f91" />
  </svg>
)

const BowlBack = { puppy: '#c23f3a', kitten: '#6a47c4', bunny: '#268268' }
export const BowlArt = ({ pet, food, left }: { pet: Pet; food: Food | null; left: number }) => (
  <svg viewBox="0 0 140 80" aria-hidden="true">
    <ellipse cx={70} cy={32} rx={58} ry={14} fill={BowlBack[pet]} />
    {food && left > 0 && (
      <g transform={`translate(70 ${34 - 8 * left}) scale(${0.55 + 0.45 * left})`}>
        {food === 'water' || food === 'milk' ? (
          <ellipse cy={4} rx={50} ry={10} fill={food === 'water' ? '#7ccbf5' : '#fff'} />
        ) : (
          <FoodShape food={food} />
        )}
      </g>
    )}
    <path d="M12 32Q70 54 128 32L116 70Q70 82 24 70Z" fill={ROOFS[pet]} />
    <path d="M70 68C60 60 60 51 66 51Q70 51 70 55Q70 51 74 51C80 51 80 60 70 68Z" fill="#fff" />
  </svg>
)

/** Its food, around the middle and about 60 wide. The pictures the app has are used where there is one. */
function FoodShape({ food }: { food: Food }) {
  switch (food) {
    case 'biscuits':
      return (
        <g fill="#c68a4b" stroke="#96602c" strokeWidth={1.8}>
          {[
            [-22, 12],
            [0, 14],
            [22, 12],
            [-12, 0],
            [12, 0],
            [0, -12],
          ].map(([x, y]) => (
            <g key={`${x}${y}`}>
              <circle cx={x} cy={y} r={11} />
              <circle cx={x} cy={y} r={3.4} fill="#96602c" stroke="none" />
              <path d={`M${x - 6.5} ${y - 3}q2 -4 6 -4.500`} fill="none" stroke="#e9b880" strokeLinecap="round" />
            </g>
          ))}
        </g>
      )
    case 'leaves':
      return (
        <g stroke="#3f8f3c" strokeWidth={2}>
          <path d="M-4 20C-34 12 -32 -14 -20 -22C-8 -12 0 4 -4 20Z" fill="#7ccb5a" />
          <path d="M4 20C34 12 32 -14 20 -22C8 -12 0 4 4 20Z" fill="#7ccb5a" />
          <path d="M0 22C-16 6 -12 -20 0 -28C12 -20 16 6 0 22Z" fill="#97dd72" />
          <path d="M0 22V-14M-5 16L-18 -10M5 16L18 -10" fill="none" />
        </g>
      )
    default:
      return <image href={emojiUrl(food)} x={-28} y={-34} width={56} height={56} />
  }
}
export const FoodArt = ({ food }: { food: Food }) => (
  <svg viewBox="-34 -36 68 62" aria-hidden="true">
    <FoodShape food={food} />
  </svg>
)

export function CareArt({ care }: { care: Care }) {
  switch (care) {
    case 'soap':
      return (
        <svg viewBox="0 0 80 70" aria-hidden="true">
          <rect x={8} y={24} width={62} height={38} rx={13} fill="#ff9fc4" stroke="#e06a9a" strokeWidth={2.5} />
          <rect x={18} y={32} width={42} height={20} rx={9} fill="#ffc6dc" />
          <g fill="#fff" stroke="#a7d8ef" strokeWidth={1.8}>
            <circle cx={22} cy={18} r={9} />
            <circle cx={38} cy={12} r={7} />
            <circle cx={52} cy={20} r={8} />
            <circle cx={66} cy={12} r={5} />
          </g>
        </svg>
      )
    case 'shower':
      return (
        <svg viewBox="0 0 80 70" aria-hidden="true">
          <path d="M74 66Q78 22 46 16" fill="none" stroke="#7f9fb4" strokeWidth={8} strokeLinecap="round" />
          <path
            d="M12 34Q12 10 34 10Q56 10 56 34Z"
            fill="#a9c4d4"
            stroke="#7f9fb4"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <g stroke="#4db4ee" strokeWidth={4} strokeLinecap="round">
            <path d="M18 42L15 52M29 42V54M40 42V52M51 42L54 54M22 58L21 64M36 58V66M47 58L49 64" />
          </g>
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 80 70" aria-hidden="true">
          <path
            d="M10 16Q40 6 70 16V56Q40 66 10 56Z"
            fill="#7fd0b0"
            stroke="#3aa884"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <path d="M10 44Q40 54 70 44V50Q40 60 10 50Z" fill="#fff" opacity={0.85} />
          <path d="M26 13V60" stroke="#3aa884" strokeWidth={2} opacity={0.5} />
        </svg>
      )
  }
}

export function PlaceIcon({ place, pet }: { place: Place; pet: Pet }) {
  switch (place) {
    case 'garden':
      return <BallArt pet={pet} />
    case 'tricks':
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path
            d="M20 3L25 14L37 15.500L28 23.500L30.500 35.500L20 29.500L9.500 35.500L12 23.500L3 15.500L15 14Z"
            fill="#ffcf3f"
            stroke="#e0a21b"
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'kitchen':
      return (
        <svg viewBox="10 4 120 78" aria-hidden="true">
          <ellipse cx={70} cy={32} rx={58} ry={14} fill={BowlBack[pet]} />
          <g transform="translate(70 24)">
            <FoodShape food={pet === 'bunny' ? 'leaves' : 'biscuits'} />
          </g>
          <path d="M12 32Q70 54 128 32L116 70Q70 82 24 70Z" fill={ROOFS[pet]} />
        </svg>
      )
    case 'bath':
      return (
        <svg viewBox="0 0 60 50" aria-hidden="true">
          <g fill="#fff" stroke="#8fc9e6" strokeWidth={1.8}>
            <circle cx={18} cy={16} r={8} />
            <circle cx={31} cy={11} r={9} />
            <circle cx={44} cy={17} r={7} />
          </g>
          <path d="M6 22H54Q53 43 42 43H18Q7 43 6 22Z" fill="#6fc3e6" />
          <rect x={2} y={18} width={56} height={7} rx={3.5} fill="#3f9fc9" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path
            d="M26 4A16.500 16.500 0 1 0 36 27A13.500 13.500 0 0 1 26 4Z"
            fill="#ffd95e"
            stroke="#e0a21b"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <path
            d="M30 6H37L30 14H37"
            fill="none"
            stroke="#7b6ad0"
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
  }
}
