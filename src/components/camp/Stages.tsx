/** The steps of growing up that there is no picture of, and what the tent, the pot and the blanket can be made of. */
import type { DrawnId, Stage, Stuff } from '../../data/camp'
import { emojiUrl, type EmojiId } from '../../data/emoji'

const Ground = () => (
  <>
    <path d="M4 74Q50 64 96 74V90Q50 98 4 90Z" fill="#9a6236" />
    <path d="M4 74Q50 64 96 74V78Q50 69 4 78Z" fill="#7a4a24" />
  </>
)
const Trunk = () => <path d="M44 92L46 52H54L56 92Z" fill="#8a5a33" />
const Crown = () => (
  <g fill="#5bb04a">
    <circle cx={50} cy={32} r={25} />
    <circle cx={30} cy={44} r={18} />
    <circle cx={70} cy={44} r={18} />
  </g>
)
const AROUND = [
  [38, 24],
  [60, 20],
  [26, 42],
  [48, 42],
  [70, 38],
  [60, 54],
  [36, 56],
  [80, 50],
] as const

const DRAWINGS: Record<DrawnId, React.JSX.Element> = {
  leafegg: (
    <>
      <path d="M8 74C14 30 58 12 92 22C90 62 52 92 8 74Z" fill="#6cbf52" />
      <path d="M10 73Q50 58 88 26" stroke="#3f8a33" strokeWidth={3.4} strokeLinecap="round" fill="none" />
      <ellipse cx={50} cy={42} rx={9} ry={11} fill="#fff" stroke="#d9cfb4" strokeWidth={2} />
      <path d="M46 36Q50 33 54 36M44 42H56M46 48Q50 50 54 48" stroke="#d9cfb4" strokeWidth={1.6} fill="none" />
    </>
  ),
  chrysalis: (
    <>
      <path d="M6 16Q50 8 94 18" stroke="#8a5a33" strokeWidth={7} strokeLinecap="round" fill="none" />
      <path d="M74 18C86 22 94 34 90 44C80 42 72 30 74 18Z" fill="#6cbf52" />
      <path d="M50 14V26" stroke="#e8e2d0" strokeWidth={3} />
      <path d="M50 24C70 30 72 56 50 90C28 56 30 30 50 24Z" fill="#a7cf6a" />
      <path d="M34 42Q50 50 66 42M34 54Q50 62 65 54M40 67Q50 72 60 67" stroke="#7ba845" strokeWidth={3} fill="none" />
      <path d="M44 32Q38 44 42 60" stroke="#cfe89c" strokeWidth={4} strokeLinecap="round" fill="none" />
    </>
  ),
  spawn: (
    <>
      <ellipse cx={50} cy={54} rx={44} ry={34} fill="#9fd8f0" />
      <g fill="#e8f7ff" stroke="#bfe3f2" strokeWidth={1.6}>
        {[
          [34, 42],
          [52, 36],
          [68, 46],
          [42, 58],
          [60, 62],
          [28, 60],
          [76, 62],
          [48, 74],
        ].map(([x, y]) => (
          <circle key={`${x} ${y}`} cx={x} cy={y} r={10.5} />
        ))}
      </g>
      <g fill="#2b2a4c">
        {[
          [34, 42],
          [52, 36],
          [68, 46],
          [42, 58],
          [60, 62],
          [28, 60],
          [76, 62],
          [48, 74],
        ].map(([x, y]) => (
          <circle key={`${x} ${y}`} cx={x} cy={y} r={3.6} />
        ))}
      </g>
    </>
  ),
  tadpole: (
    <>
      <ellipse cx={50} cy={54} rx={46} ry={36} fill="#9fd8f0" />
      <path d="M44 54C60 40 72 66 92 48C76 76 62 60 46 68Z" fill="#4a6b3a" />
      <ellipse cx={33} cy={56} rx={20} ry={16} fill="#5f8a49" />
      <circle cx={25} cy={50} r={4.6} fill="#fff" />
      <circle cx={24} cy={50} r={2.5} fill="#2b2a4c" />
      <path d="M17 62Q23 67 30 64" stroke="#36522a" strokeWidth={2.4} strokeLinecap="round" fill="none" />
    </>
  ),
  froglet: (
    <>
      <ellipse cx={50} cy={54} rx={46} ry={36} fill="#9fd8f0" />
      <path d="M48 52C62 44 72 60 88 50C76 70 62 62 48 66Z" fill="#4f9446" />
      <g stroke="#4f9446" strokeWidth={6} strokeLinecap="round" fill="none">
        <path d="M50 66L62 78L52 86M26 68L20 82M40 70L38 84" />
      </g>
      <ellipse cx={34} cy={54} rx={23} ry={17} fill="#66bb58" />
      <circle cx={22} cy={40} r={7} fill="#66bb58" />
      <circle cx={38} cy={38} r={7} fill="#66bb58" />
      <circle cx={22} cy={40} r={4.4} fill="#fff" />
      <circle cx={38} cy={38} r={4.4} fill="#fff" />
      <circle cx={22} cy={40} r={2.4} fill="#2b2a4c" />
      <circle cx={38} cy={38} r={2.4} fill="#2b2a4c" />
      <path d="M18 58Q28 66 40 59" stroke="#36702c" strokeWidth={2.6} strokeLinecap="round" fill="none" />
    </>
  ),
  crack: (
    <>
      <path d="M50 8C72 8 86 42 86 60A36 32 0 0 1 14 60C14 42 28 8 50 8Z" fill="#f3b06a" />
      <path d="M50 8C72 8 86 42 86 60L74 50L64 60L52 48L40 60L28 50L14 60C14 42 28 8 50 8Z" fill="#ffc98a" />
      <path
        d="M14 60L28 50L40 60L52 48L64 60L74 50L86 60"
        stroke="#8a4f1c"
        strokeWidth={3.6}
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M44 53L52 44L60 54L52 64Z" fill="#ffb02e" stroke="#c97a10" strokeWidth={2} />
    </>
  ),
  seed: (
    <>
      <Ground />
      <path d="M50 22C66 34 68 54 50 66C32 54 34 34 50 22Z" fill="#3a3444" />
      <path
        d="M50 26V62M43 32Q38 46 44 58M57 32Q62 46 56 58"
        stroke="#f2ead9"
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  sprout: (
    <>
      <Ground />
      <path d="M50 74V44" stroke="#63b84c" strokeWidth={6} strokeLinecap="round" />
      <path d="M50 46C48 28 30 24 20 28C22 42 36 50 50 46ZM50 46C52 28 70 24 80 28C78 42 64 50 50 46Z" fill="#63b84c" />
    </>
  ),
  bud: (
    <>
      <Ground />
      <path d="M50 74V30" stroke="#4f9d3c" strokeWidth={6} strokeLinecap="round" />
      <path d="M50 62C48 46 30 42 18 46C20 60 36 68 50 62ZM50 52C52 36 70 32 82 36C80 50 64 58 50 52Z" fill="#63b84c" />
      <path d="M50 4C62 12 64 24 50 34C36 24 38 12 50 4Z" fill="#63b84c" />
      <path d="M50 5Q57 14 50 26Q43 14 50 5Z" fill="#ffd23d" />
    </>
  ),
  pip: (
    <>
      <Ground />
      <path d="M50 24C62 38 64 52 50 64C36 52 38 38 50 24Z" fill="#7c4a22" />
      <path d="M46 36Q43 46 47 54" stroke="#b07a48" strokeWidth={3.4} strokeLinecap="round" fill="none" />
    </>
  ),
  sapling: (
    <>
      <Ground />
      <path d="M50 74V34" stroke="#8a5a33" strokeWidth={5} strokeLinecap="round" />
      <path d="M50 58L36 48M50 50L64 40" stroke="#8a5a33" strokeWidth={3.6} strokeLinecap="round" />
      <g fill="#5bb04a">
        <ellipse cx={31} cy={44} rx={11} ry={7} transform="rotate(25 31 44)" />
        <ellipse cx={69} cy={36} rx={11} ry={7} transform="rotate(-25 69 36)" />
        <ellipse cx={43} cy={28} rx={10} ry={7} transform="rotate(50 43 28)" />
        <ellipse cx={57} cy={26} rx={10} ry={7} transform="rotate(-50 57 26)" />
      </g>
    </>
  ),
  blossomtree: (
    <>
      <Trunk />
      <Crown />
      {AROUND.map(([x, y]) => (
        <g key={`${x} ${y}`} fill="#ffe3ee">
          <circle cx={x} cy={y - 3.4} r={3.2} />
          <circle cx={x + 3.4} cy={y} r={3.2} />
          <circle cx={x} cy={y + 3.4} r={3.2} />
          <circle cx={x - 3.4} cy={y} r={3.2} />
          <circle cx={x} cy={y} r={2.2} fill="#f48fb1" />
        </g>
      ))}
    </>
  ),
  appletree: (
    <>
      <Trunk />
      <Crown />
      {AROUND.map(([x, y]) => (
        <g key={`${x} ${y}`}>
          <circle cx={x} cy={y} r={5.4} fill="#e5383b" />
          <circle cx={x - 1.8} cy={y - 1.8} r={1.5} fill="#ff9a92" />
        </g>
      ))}
    </>
  ),
}

const isDrawn = (pic: string): pic is DrawnId => Object.hasOwn(DRAWINGS, pic)

export function StageArt({ stage }: { stage: Stage }) {
  return isDrawn(stage.pic) ? (
    <svg viewBox="0 0 100 100" className="camp-pic" aria-hidden="true">
      {DRAWINGS[stage.pic]}
    </svg>
  ) : (
    <img src={emojiUrl(stage.pic as EmojiId)} alt="" draggable={false} className="camp-pic" />
  )
}

const SWATCHES: Record<Stuff, React.JSX.Element> = {
  plastic: (
    <>
      <path d="M10 18Q30 8 50 18T90 18V82Q70 92 50 82T10 82Z" fill="#8fd3f4" opacity={0.85} />
      <path
        d="M22 28Q30 24 38 28V70M60 26Q68 32 76 28"
        stroke="#fff"
        strokeWidth={6}
        strokeLinecap="round"
        fill="none"
        opacity={0.85}
      />
    </>
  ),
  paper: (
    <>
      <path d="M18 8H66L84 26V92H18Z" fill="#fffdf6" stroke="#d8d0bd" strokeWidth={2.6} />
      <path d="M66 8V26H84Z" fill="#e7dfca" />
      <path d="M28 40H74M28 53H74M28 66H60" stroke="#bcd0e6" strokeWidth={4} strokeLinecap="round" />
    </>
  ),
  wool: (
    <>
      <rect x={10} y={12} width={80} height={76} rx={14} fill="#f0696f" />
      <g stroke="#ffb3ae" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {[24, 40, 56, 72].map((y) => (
          <path key={y} d={`M20 ${y}l7.5 7l7.5 -7l7.5 7l7.5 -7l7.5 7l7.5 -7l7.5 7l7.5 -7`} />
        ))}
      </g>
    </>
  ),
  glass: (
    <>
      <rect x={10} y={10} width={80} height={80} rx={6} fill="#d8f1fa" stroke="#93c9dd" strokeWidth={4} />
      <path d="M24 62L62 24M40 74L76 38" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    </>
  ),
  wood: (
    <>
      <rect x={6} y={22} width={88} height={56} rx={6} fill="#d39a5c" />
      <path
        d="M14 36Q40 30 88 38M12 52Q30 44 48 52T88 54M14 66Q44 72 88 66"
        stroke="#a9713a"
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx={62} cy={46} rx={6} ry={3.4} fill="#a9713a" />
    </>
  ),
  metal: (
    <>
      <rect x={10} y={14} width={80} height={72} rx={8} fill="#aeb8c6" />
      <path d="M20 70L66 22H84L38 78H20Z" fill="#dfe6ee" />
      <g fill="#7a8698">
        <circle cx={19} cy={23} r={3.4} />
        <circle cx={81} cy={23} r={3.4} />
        <circle cx={19} cy={77} r={3.4} />
        <circle cx={81} cy={77} r={3.4} />
      </g>
    </>
  ),
}

export function SwatchArt({ stuff }: { stuff: Stuff }) {
  return (
    <svg viewBox="0 0 100 100" className="camp-pic" aria-hidden="true">
      {SWATCHES[stuff]}
    </svg>
  )
}
