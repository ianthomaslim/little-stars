/** Who lives in the street, Twinkle on her bicycle, and the red box for the post. */
import { emojiUrl } from '../../data/emoji'
import { NEIGHBOURS, type Gift, type Who } from '../../data/post'
import { Mascot, type Mood } from '../Mascot'

/** A neighbour from head to foot, with a present in the arms, or waving. */
export function Neighbour({ who, gift, className = '' }: { who: Who; gift?: Gift | null; className?: string }) {
  const { fur, tummy } = NEIGHBOURS[who]
  const edge = { stroke: '#00000018', strokeWidth: 1.5 }
  return (
    <span className={`post-who ${className}`} aria-hidden="true">
      <svg viewBox="0 0 100 130" focusable="false">
        <ellipse cx={50} cy={126} rx={32} ry={3.6} fill="#2b2a4c" opacity={0.14} />
        <ellipse cx={39} cy={122} rx={10.5} ry={6} fill={fur} {...edge} />
        <ellipse cx={61} cy={122} rx={10.5} ry={6} fill={fur} {...edge} />
        <path d="M50 62C69 62 77 82 76 98C75 114 66 120 50 120S25 114 24 98C23 82 31 62 50 62Z" fill={fur} {...edge} />
        <ellipse cx={50} cy={99} rx={17} ry={18} fill={tummy} />
        <image href={emojiUrl(who)} x={11} y={0} width={78} height={78} />
      </svg>
      {gift && <img className={`post-gift does-${gift}`} src={emojiUrl(gift)} alt="" draggable={false} />}
      <svg viewBox="0 0 100 130" focusable="false" className={`post-arms ${gift ? 'hold' : 'wave'}`}>
        <path
          d={gift ? 'M28 88Q20 98 33 104' : 'M28 86Q12 84 8 70'}
          fill="none"
          stroke={fur}
          strokeWidth={10}
          strokeLinecap="round"
        />
        <path
          d={gift ? 'M72 88Q80 98 67 104' : 'M72 88Q84 96 78 108'}
          fill="none"
          stroke={fur}
          strokeWidth={10}
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

const Wheel = ({ x }: { x: number }) => (
  <g className="post-wheel" style={{ transformOrigin: `${x}px 98px` }}>
    <circle cx={x} cy={98} r={17} fill="#fff" fillOpacity={0.5} stroke="#3A3854" strokeWidth={4.5} />
    <path
      d={`M${x - 15} 98H${x + 15}M${x} 83V113M${x - 10.6} 87.4L${x + 10.6} 108.6M${x + 10.6} 87.4L${x - 10.6} 108.6`}
      stroke="#8B89A6"
      strokeWidth={1.5}
    />
    <circle cx={x} cy={98} r={3.4} fill="#3A3854" />
  </g>
)

/** Twinkle with the cap of a postwoman, and letters in the basket. `rides`: the wheels turn. */
export function Bike({
  mood = 'happy',
  rides = false,
  left = false,
}: {
  mood?: Mood
  rides?: boolean
  left?: boolean
}) {
  return (
    <span className={`post-bike ${rides ? 'rides' : ''} ${left ? 'to-left' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 130 118" focusable="false">
        <Wheel x={26} />
        <Wheel x={100} />
        <path
          d="M26 98L46 68H86L100 98M46 68L62 98H26M62 98L86 68M90 76L84 54"
          fill="none"
          stroke="#E5484D"
          strokeWidth={5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path d="M76 53H92" stroke="#3A3854" strokeWidth={5} strokeLinecap="round" />
        <path d="M38 65H54" stroke="#3A3854" strokeWidth={6} strokeLinecap="round" />
        <g transform="rotate(8 108 48)">
          <rect x={97} y={36} width={17} height={13} rx={1.5} fill="#fff" stroke="#C9C3D8" strokeWidth={1.2} />
          <path d="M97 37L105.5 44L114 37" fill="none" stroke="#E5484D" strokeWidth={1.6} />
          <rect x={107} y={40} width={16} height={12} rx={1.5} fill="#FFF3D0" stroke="#D9C48E" strokeWidth={1.2} />
        </g>
        <path d="M92 50H126L121 74H97Z" fill="#C98B4E" stroke="#8F5C2B" strokeWidth={2} strokeLinejoin="round" />
        <path d="M95 58H123M96 66H122M102 51L104 73M109 51V73M116 51L114 73" stroke="#8F5C2B" strokeWidth={1.3} />
      </svg>
      <span className="post-rider">
        <Mascot mood={mood} />
        <svg viewBox="0 0 100 96" focusable="false">
          <Cap />
        </svg>
      </span>
    </span>
  )
}

/** The cap, on the head of the star. */
function Cap() {
  return (
    <g>
      <path d="M29 20C29 6 39 1 50 1S71 6 71 20Z" fill="#3E7BFA" />
      <path d="M27 19C40 14 60 14 74 19C79 21 80 25 77 27C61 20 42 20 27 25C24 24 24 20 27 19Z" fill="#2454BD" />
      <rect x={43} y={6} width={14} height={9.5} rx={1.4} fill="#fff" />
      <path d="M43.5 7L50 12L56.5 7" fill="none" stroke="#E5484D" strokeWidth={1.5} />
    </g>
  )
}

/** Twinkle behind the counter, without the bicycle. */
export function Clerk({ mood = 'happy' }: { mood?: Mood }) {
  return (
    <span className="post-clerk" aria-hidden="true">
      <Mascot mood={mood} />
      <svg viewBox="0 0 100 96" focusable="false">
        <Cap />
      </svg>
    </span>
  )
}

/** The red pillar that everything is posted in. */
export function PillarBox() {
  return (
    <svg viewBox="0 0 80 150" className="post-pillar-art" aria-hidden="true" focusable="false">
      <ellipse cx={40} cy={144} rx={36} ry={5} fill="#2b2a4c" opacity={0.16} />
      <path d="M12 30H68V140H12Z" fill="#DE3B41" />
      <path d="M12 30H24V140H12Z" fill="#fff" opacity={0.2} />
      <path d="M58 30H68V140H58Z" fill="#000" opacity={0.1} />
      <path d="M6 30C6 12 22 5 40 5S74 12 74 30Z" fill="#E5484D" />
      <rect x={4} y={27} width={72} height={8} rx={3} fill="#A92B32" />
      <rect x={8} y={134} width={64} height={10} rx={2} fill="#3A3854" />
      <rect x={20} y={46} width={40} height={7.5} rx={3.7} fill="#3A1418" />
      <rect x={18} y={43} width={44} height={4} rx={2} fill="#A92B32" />
      <rect x={23} y={70} width={34} height={26} rx={2.5} fill="#fff" />
      <path d="M26 75L40 86L54 75" fill="none" stroke="#DE3B41" strokeWidth={2.4} strokeLinejoin="round" />
      <rect x={25.5} y={74} width={29} height={18} rx={1.5} fill="none" stroke="#DE3B41" strokeWidth={2.4} />
    </svg>
  )
}
