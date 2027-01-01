/**
 * What is drawn for Pasar Pagi Bersama Ibu: a market in the morning somewhere on Java, with what is sold there, a
 * becak, and a kitten with an eye for a good bed. Everybody looks to the right.
 */
import type { ReactNode } from 'react'
import { emojiUrl, type EmojiId } from '../../data/emoji'
import { Face, Figure } from '../Figure'

const pic = (id: EmojiId, x: number, y: number, size: number, turn = 0) => (
  <image
    key={`${id}-${x}-${y}`}
    href={emojiUrl(id)}
    width={size}
    height={size}
    transform={`translate(${x} ${y}) rotate(${turn} ${size / 2} ${size / 2})`}
  />
)

const WOOD = '#b67c4a'
const DARK_WOOD = '#8f5d35'
/** A table of planks that one can look under, 220 wide, with its top at 62. */
const table = (
  <>
    <path d="M22 70V138M198 70V138" stroke={DARK_WOOD} strokeWidth={9} strokeLinecap="round" />
    <path d="M22 84L60 70M198 84L160 70" stroke={DARK_WOOD} strokeWidth={5} strokeLinecap="round" />
    <rect x={2} y={60} width={216} height={14} rx={4} fill={WOOD} />
    <path d="M2 70h216" stroke={DARK_WOOD} strokeWidth={4} />
  </>
)

/** A bunch of spinach, tied up. */
const spinach = (x: number, y: number, size = 1) => (
  <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M14 40L8 18M18 40V12M22 40L30 18" stroke="#8fc46a" strokeWidth={4} strokeLinecap="round" />
    <path d="M9 24Q-6 20 0 6 14 6 12 22zM27 24Q42 20 37 6 23 6 25 22zM18 20Q4 6 18 -6 32 6 18 20z" fill="#3f9a4c" />
    <path d="M18 16V2M10 20L4 11M26 20L33 11" stroke="#6cbd66" strokeWidth={2} strokeLinecap="round" />
    <path d="M11 34h15" stroke="#f0d28a" strokeWidth={4} strokeLinecap="round" />
  </g>
)

/** A flat basket seen a little from above, with a banana leaf in it, from 0 to 100. */
const tray = (children: ReactNode) => (
  <>
    <ellipse cx={50} cy={26} rx={50} ry={15} fill="#c9975a" />
    <ellipse cx={50} cy={23} rx={50} ry={14} fill="#e2b877" />
    <ellipse cx={50} cy={23} rx={42} ry={10} fill="#5fae58" />
    <path d="M12 21Q50 15 88 23" stroke="#82c878" strokeWidth={2} fill="none" />
    {children}
  </>
)
/** A green ball with grated coconut on it, and brown sugar inside. */
const klepon = (x: number, y: number, r = 9) => (
  <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${r / 9})`}>
    <circle r={9} fill="#69b84c" />
    <ellipse cx={-3} cy={-4} rx={3} ry={2} fill="#8fd273" />
    <path
      d="M-5 -6l3 -1M1 -7l3 1M-1 -3l3 -1M5 -2l2 1M-7 0l2 1M-2 2l3 0M4 4l2 -1M-5 5l3 1"
      stroke="#fff"
      strokeWidth={2}
      strokeLinecap="round"
    />
  </g>
)
/** A ball with sesame all over. */
const onde = (x: number, y: number) => (
  <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
    <circle r={10} fill="#d9963f" />
    <path
      d="M-5 -6l1 1M1 -7l1 1M6 -3l1 1M-1 -2l1 1M-7 0l1 1M4 2l1 1M-3 4l1 1M2 7l1 1"
      stroke="#fff0cc"
      strokeWidth={2.4}
      strokeLinecap="round"
    />
  </g>
)
/** Cake in many layers. */
const lapis = (x: number, y: number) => (
  <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
    {['#f06a9b', '#fff3e6', '#7cc76a', '#fff3e6', '#f06a9b'].map((tone, i) => (
      <rect key={i} y={i * 4.4} width={21} height={4.8} fill={tone} />
    ))}
    <path d="M0 0L5 -5H26L21 0z" fill="#f78db4" />
    <path d="M21 0L26 -5V17L21 22z" fill="#d9557f" />
  </g>
)
/** Sticky rice, rolled in a banana leaf. */
const lemper = (x: number, y: number) => (
  <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
    <rect width={34} height={12} rx={4} fill="#4f9a4a" />
    <path d="M4 3h26" stroke="#7fc274" strokeWidth={2} strokeLinecap="round" />
    <path d="M7 -2V14M27 -2V14" stroke="#e9cf92" strokeWidth={2.4} strokeLinecap="round" />
  </g>
)

/** A fish for the pan, as it lies on the ice. */
const fish = (x: number, y: number, tone: string, fin: string) => (
  <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
    <path d="M44 9L60 0 57 10 60 20z" fill={fin} />
    <path d="M0 11Q14 -3 34 2 44 5 48 10 40 18 28 20 10 22 0 11z" fill={tone} />
    <path d="M18 1Q26 -6 34 2zM22 20q6 6 10 -1z" fill={fin} />
    <path d="M14 4q5 7 0 14" stroke={fin} strokeWidth={2.4} strokeLinecap="round" fill="none" />
    <circle cx={8} cy={8} r={3.2} fill="#fff" />
    <circle cx={7.6} cy={8} r={1.8} fill="#26222f" />
  </g>
)

/** A bag woven of reed. */
const bag = (
  <>
    <path d="M22 40Q20 2 50 2 80 2 78 40" stroke="#b5713c" strokeWidth={6} strokeLinecap="round" fill="none" />
    <path d="M6 36H94L84 92Q50 100 16 92z" fill="#e0a45c" />
    <path
      d="M10 52H90M13 66H87M15 80H85M28 38L32 94M50 38V96M72 38L68 94"
      stroke="#c4813f"
      strokeWidth={4}
      strokeLinecap="round"
    />
    <rect x={2} y={32} width={96} height={11} rx={5} fill="#c4813f" />
  </>
)

/** One of Laras's sandals, seen a little from above. */
const sandal = (
  <>
    <path d="M6 22Q2 10 18 8 34 9 46 7 64 4 66 16 66 28 48 27 34 25 22 28 9 29 6 22z" fill="#1f4f9f" />
    <path d="M6 18Q2 6 18 4 34 5 46 3 64 0 66 12 66 24 48 23 34 21 22 24 9 25 6 18z" fill="#4b8dff" />
    <path d="M55 12Q44 0 30 6M55 12Q44 24 30 20" stroke="#1f4f9f" strokeWidth={4.5} strokeLinecap="round" fill="none" />
  </>
)

const FUR = '#f7a24b'
const STRIPE = '#d97a28'
const CREAM = '#fff2dd'
/** The kitten's head, with its middle at 0, 0. */
const catHead = (eyes: 'open' | 'shut' | 'busy') => (
  <>
    <path d="M-22 -6L-22 -30 -4 -19zM22 -6L22 -30 4 -19z" fill={FUR} />
    <path d="M-18 -12L-18 -23 -9 -17zM18 -12L18 -23 9 -17z" fill="#f9b9b0" />
    <ellipse rx={25} ry={21} fill={FUR} />
    <path d="M0 -20V-11M-8 -19L-6 -12M8 -19L6 -12" stroke={STRIPE} strokeWidth={3.6} strokeLinecap="round" />
    <ellipse cy={9} rx={13} ry={9.5} fill={CREAM} />
    {eyes === 'shut' ? (
      <path d="M-15 -1q5 5 10 0M5 -1q5 5 10 0" stroke="#3b2a2a" strokeWidth={2.8} strokeLinecap="round" fill="none" />
    ) : (
      [-10, 10].map((x) => (
        <g key={x}>
          <circle cx={x} cy={-2} r={6} fill="#3b2a2a" />
          <circle cx={x + 2} cy={-4} r={2.2} fill="#fff" />
        </g>
      ))
    )}
    <path d="M-3 4h6l-3 3.6z" fill="#e8687a" />
    {eyes !== 'busy' && (
      <path d="M-6 9q3 4 6 0 3 4 6 0" stroke="#3b2a2a" strokeWidth={2.4} strokeLinecap="round" fill="none" />
    )}
    <path
      d="M-16 7L-30 4M-16 11L-29 13M16 7L30 4M16 11L29 13"
      stroke="#c98a4a"
      strokeWidth={1.8}
      strokeLinecap="round"
    />
  </>
)
const tail = (d: string) => <path d={d} stroke={STRIPE} strokeWidth={9} strokeLinecap="round" fill="none" />

/** A wheel with spokes, by its middle. */
const wheel = (x: number, y: number, r: number) => (
  <g transform={`translate(${x} ${y})`}>
    <g stroke="#c3cad8" strokeWidth={2}>
      {[0, 30, 60, 90, 120, 150].map((turn) => (
        <path key={turn} d={`M${-r} 0H${r}`} transform={`rotate(${turn})`} />
      ))}
    </g>
    <circle r={r} fill="none" stroke="#3d4152" strokeWidth={6} />
    <circle r={r - 5} fill="none" stroke="#dfe4ee" strokeWidth={2.4} />
    <circle r={5} fill="#8b93a8" />
  </g>
)

/** A pointed hat against the sun, on the head of whoever pedals. */
const withHat = (
  <>
    <Face who="man" asleep={false} />
    <path d="M-8 17L33 -14 74 17Q33 27 -8 17z" fill="#ecc988" />
    <path d="M10 15L33 -14 56 15M33 -14V21" stroke="#c9a05c" strokeWidth={2} fill="none" />
    <path d="M-8 17Q33 27 74 17" stroke="#c9a05c" strokeWidth={3.4} strokeLinecap="round" fill="none" />
  </>
)
/** Many women at the market wear a scarf over their hair. */
const withScarf = (
  <>
    <Face who="woman" asleep={false} />
    <path
      d="M33 -4C8 -4 -4 16 -3 40 -3 60 8 74 33 78 58 74 69 60 69 40 70 16 58 -4 33 -4zM33 16C46 16 52 24 52 36 52 52 45 62 33 63 21 62 14 52 14 36 14 24 20 16 33 16z"
      fillRule="evenodd"
      fill="#37a59b"
    />
    <path d="M14 30Q16 15 33 14 50 15 52 30" stroke="#2a857d" strokeWidth={3} strokeLinecap="round" fill="none" />
    <path d="M20 66Q33 76 48 64" stroke="#2a857d" strokeWidth={3} strokeLinecap="round" fill="none" />
  </>
)

export const PASAR_ART = {
  /** A cock who tells everybody that it is morning. */
  jago: (
    <>
      <path d="M52 112V138M70 112V138M42 140H62M62 140H82" stroke="#e59a2e" strokeWidth={5} strokeLinecap="round" />
      <path d="M38 78Q6 84 4 50 0 24 22 16 12 36 28 44 20 22 40 18 30 42 48 58z" fill="#2f7d6b" />
      <path d="M40 74Q16 70 16 42 24 58 46 60z" fill="#3fa38b" />
      <path d="M34 82Q38 60 66 64 84 58 82 32L106 30Q112 62 102 88 88 116 62 116 36 112 34 82z" fill="#d9633a" />
      <path d="M82 34L106 32Q110 52 106 70 94 82 78 66 84 52 82 34z" fill="#f2a24a" />
      <path d="M44 82Q54 70 76 80 78 98 60 102 46 98 44 82z" fill="#a8452a" />
      <circle cx={94} cy={28} r={16} fill="#f2a24a" />
      <path d="M78 18Q74 4 84 8 86 -4 94 4 102 -4 104 8 112 6 108 20 94 10 78 18z" fill="#e23f43" />
      <path d="M108 20L128 12 112 28zM108 30L124 38 106 38z" fill="#f4c13d" />
      <path d="M104 38q8 8 1 14 -8 -4 -6 -13z" fill="#e23f43" />
      <circle cx={97} cy={24} r={4.6} fill="#fff" />
      <circle cx={98} cy={24} r={2.8} fill="#2b2233" />
    </>
  ),
  /** The becak without whoever sits in it, and the one who pedals. In front of them comes `becakfront`. */
  manbecak: (
    <>
      <path d="M152 130V52Q152 14 204 10 252 10 276 40L268 52Q250 34 234 40V150H152z" fill="#25508f" />
      <path d="M146 66Q146 6 206 2 258 2 284 38L274 50Q252 24 206 24 164 28 160 66V132H146z" fill="#3f7fe0" />
      <path d="M284 38Q288 48 280 50 276 60 270 50 264 44 274 38z" fill="#ffcf3f" />
      <path d="M176 100H238V150H160z" fill="#c9474c" />
      <path
        d="M58 186L96 128M58 186L150 180M96 128L150 150M96 128L112 190"
        stroke="#d2454b"
        strokeWidth={6}
        strokeLinecap="round"
      />
      {wheel(58, 186, 40)}
      <path d="M78 122Q96 114 112 124L108 132H84z" fill="#3d4152" />
      <circle cx={112} cy={190} r={11} fill="none" stroke="#8b93a8" strokeWidth={4} />
      <path d="M102 196H124" stroke="#3d4152" strokeWidth={5} strokeLinecap="round" />
      <svg x={54} y={56} width={94} height={141} overflow="visible">
        <Figure who="man" pose="give" wears="shirt-yellow" face={withHat} inside />
      </svg>
      <path d="M132 142L148 132M128 134L138 148" stroke="#3d4152" strokeWidth={6} strokeLinecap="round" />
    </>
  ),
  becakfront: (
    <>
      <path d="M146 118Q172 112 184 130 200 148 236 144 268 140 286 160L276 182H150z" fill="#e8555a" />
      <path
        d="M146 118Q172 112 184 130 200 148 236 144 268 140 286 160"
        stroke="#ffcf3f"
        strokeWidth={6}
        strokeLinecap="round"
        fill="none"
      />
      <path d="M160 170L176 148 188 162 200 152 216 170z" fill="#3f9a6a" />
      <circle cx={196} cy={146} r={0} fill="#fff" />
      <path d="M276 180L296 172" stroke="#8f3438" strokeWidth={6} strokeLinecap="round" />
      <path d="M182 190Q184 142 226 142 268 142 270 190L260 190Q256 152 226 152 196 152 192 190z" fill="#3f7fe0" />
      {wheel(226, 190, 36)}
    </>
  ),
  keranjang: bag,
  /** ...with the shopping in it. */
  keranjangpenuh: (
    <>
      {spinach(14, -4, 1.1)}
      {pic('carrot', 48, 2, 40, 10)}
      {bag}
    </>
  ),
  mejasayur: (
    <>
      {table}
      {[8, 38, 68].map((x) => spinach(x, 18, 1.05))}
      {pic('carrot', 106, 30, 32, 30)}
      {pic('carrot', 122, 32, 32, 20)}
      {pic('chili', 146, 36, 26)}
      {[172, 190].map((x) => pic('tomato', x, 38, 23))}
      {pic('tomato', 181, 20, 23)}
      {pic('onion', 158, 42, 20)}
    </>
  ),
  mejaikan: (
    <>
      {table}
      <path d="M14 62L24 40H196L206 62z" fill="#d9eef8" />
      <path
        d="M20 50l8 -8 9 7 10 -9 11 9 9 -8 11 8 10 -9 10 9 11 -8 10 8 11 -9 9 9 11 -8 9 8 10 -9 10 9 10 -7 8 8"
        stroke="#fff"
        strokeWidth={4}
        strokeLinejoin="round"
        fill="none"
      />
      {fish(28, 26, '#9fb2c8', '#7890ab')}
      {fish(84, 24, '#ef7f6d', '#d2584a')}
      {fish(140, 26, '#9fb2c8', '#7890ab')}
      {fish(56, 40, '#ef7f6d', '#d2584a')}
      {fish(114, 42, '#9fb2c8', '#7890ab')}
    </>
  ),
  mejakue: (
    <>
      <path d="M8 66H212L204 138H16z" fill="#a8543f" />
      <path d="M8 66H212L210 82Q193 92 176 82T142 82 108 82 74 82 42 82 10 82z" fill="#e9c07a" />
      <g fill="none" stroke="#e9c07a" strokeWidth={3}>
        {[38, 84, 130, 176].map((x) => (
          <path key={x} d={`M${x} 98q9 9 0 18 -9 -9 0 -18M${x - 9} 107h18`} />
        ))}
      </g>
      <rect x={2} y={58} width={216} height={11} rx={4} fill={WOOD} />
      <g transform="translate(6 32)">
        {tray([lemper(12, 2), lemper(46, 6), lemper(28, 12), lemper(30, -6), lapis(74, 0)])}
      </g>
      <g transform="translate(114 32)">
        {tray([
          onde(16, 16),
          onde(36, 20),
          onde(26, 4),
          klepon(58, 18, 8),
          klepon(74, 20, 8),
          klepon(90, 16, 8),
          klepon(66, 6, 8),
          klepon(82, 6, 8),
        ])}
      </g>
    </>
  ),
  /** One of each, on a leaf, to take home. */
  jajan: tray([lemper(8, 8), lapis(44, -4), onde(80, 8), klepon(38, 18, 8), klepon(64, 22, 8)]),
  klepongigit: (
    <>
      {klepon(20, 20, 20)}
      <path d="M26 2Q40 8 41 22 36 34 26 38 20 30 24 22 18 12 26 2z" fill="#7a3f1c" />
    </>
  ),
  /** Brown sugar, from a klepon on the left to a nose on the right. */
  gulamuncrat: (
    <>
      <path d="M2 62Q36 6 98 9" stroke="#8a4a22" strokeWidth={6} strokeLinecap="round" fill="none" />
      <path d="M6 50Q28 20 60 8" stroke="#a5622f" strokeWidth={4} strokeLinecap="round" fill="none" />
      <g fill="#8a4a22">
        <circle cx={40} cy={4} r={4} />
        <circle cx={66} cy={28} r={4.4} />
        <circle cx={22} cy={22} r={3} />
        <g transform="translate(42 3) scale(0.6)">
          <path d="M100 2q6 2 10 -2 2 7 9 8 -5 5 -2 12 -7 -2 -11 4 -3 -6 -10 -5 3 -6 -2 -11 5 0 6 -6z" />
        </g>
      </g>
    </>
  ),
  /** Five notes of a thousand rupiah, as one holds them to count. */
  uangseribu: (
    <>
      {[-32, -16, 0, 16, 32].map((turn) => (
        <g key={turn} transform={`rotate(${turn} 80 150)`}>
          <rect x={54} y={6} width={52} height={92} rx={4} fill="#b9c46a" stroke="#8f9c43" strokeWidth={2.4} />
          <rect x={60} y={12} width={40} height={80} rx={3} fill="#d7df9a" />
          <circle cx={80} cy={58} r={13} fill="#b9c46a" />
          <text x={80} y={32} textAnchor="middle" fontSize={16} fontWeight={800} fill="#5f6b24" fontFamily="inherit">
            1000
          </text>
        </g>
      ))}
    </>
  ),
  sandal,
  /** What Mother sees when she looks down. */
  duakaki: (
    <>
      <clipPath id="two-feet">
        <circle cx={80} cy={80} r={72} />
      </clipPath>
      <circle cx={80} cy={80} r={78} fill="#fff" />
      <circle cx={80} cy={80} r={72} fill="#f3dfb8" />
      <g clipPath="url(#two-feet)">
        <path d="M0 122H160" stroke="#dfc592" strokeWidth={4} />
        <path d="M28 0H132L142 30Q80 46 18 30z" fill="#f0555b" />
        <path d="M18 30Q80 46 142 30" stroke="#cf3b45" strokeWidth={7} fill="none" />
        <path d="M54 36V100M106 36V100" stroke="#fdbb11" strokeWidth={22} strokeLinecap="round" />
        <ellipse cx={51} cy={120} rx={30} ry={13} fill="#1f4f9f" />
        <ellipse cx={51} cy={116} rx={30} ry={13} fill="#4b8dff" />
        <path d="M34 98Q32 120 51 121 70 120 66 98z" fill="#ffc83d" />
        <path
          d="M31 112Q40 98 51 112 62 98 71 112"
          stroke="#1f4f9f"
          strokeWidth={6}
          strokeLinecap="round"
          fill="none"
        />
        <path d="M95 96Q84 118 92 126 110 134 128 124 126 110 117 96z" fill="#ffc83d" />
        <g fill="#ffc83d">
          <circle cx={93} cy={126} r={8} />
          <circle cx={105} cy={130} r={6.4} />
          <circle cx={115} cy={129} r={5.6} />
          <circle cx={124} cy={126} r={5} />
        </g>
        <path d="M100 123v6M110 125v5M119 124v4" stroke="#e09a0a" strokeWidth={2} strokeLinecap="round" />
      </g>
    </>
  ),
  womansayur: <Figure who="woman" pose="stand" wears="dress-green" face={withScarf} inside />,
  /** The kitten, awake. */
  kucing: (
    <>
      {tail('M30 92Q2 96 8 70 12 58 4 48')}
      <path d="M28 98Q24 60 48 56 74 56 74 98z" fill={FUR} />
      <path d="M30 72q8 2 12 -1M28 84q8 2 12 -1" stroke={STRIPE} strokeWidth={4} strokeLinecap="round" fill="none" />
      <path d="M52 62Q70 66 68 90 58 92 52 84z" fill={CREAM} />
      <ellipse cx={40} cy={97} rx={12} ry={6} fill={FUR} />
      <ellipse cx={64} cy={97} rx={12} ry={6} fill={CREAM} />
      <g transform="translate(58 36)">{catHead('open')}</g>
    </>
  ),
  /** ...off with something that is soft to sleep on. */
  kucingbawa: (
    <>
      {tail('M22 56Q2 50 8 26')}
      <path
        d="M30 72L24 96M44 74L46 96M66 74L62 96M76 72L84 94"
        stroke={STRIPE}
        strokeWidth={9}
        strokeLinecap="round"
      />
      <rect x={18} y={42} width={66} height={36} rx={18} fill={FUR} />
      <path d="M34 42v12M46 42v12M58 42v12" stroke={STRIPE} strokeWidth={4} strokeLinecap="round" />
      <g transform="translate(92 36)">{catHead('busy')}</g>
      <g transform="translate(66 44) scale(0.86)">{sandal}</g>
    </>
  ),
  /** ...asleep on it. */
  kucingtidur: (
    <>
      <g transform="translate(6 52) scale(1.9 1.3)">{sandal}</g>
      <path d="M26 70Q22 26 72 24 122 26 120 66 110 80 74 80 36 82 26 70z" fill={FUR} />
      <path d="M78 26v12M92 28l-2 12M106 36l-5 10" stroke={STRIPE} strokeWidth={5} strokeLinecap="round" />
      <path d="M118 58Q122 82 84 80 62 80 58 74" stroke={STRIPE} strokeWidth={10} strokeLinecap="round" fill="none" />
      <g transform="translate(44 52) rotate(-8)">{catHead('shut')}</g>
    </>
  ),
  /** ...behind something: only the ears and the tail. */
  kucingintip: (
    <>
      {tail('M104 84Q96 48 112 34 120 24 112 12')}
      <path d="M16 60L14 20 40 38zM76 60L78 20 52 38z" fill={FUR} />
      <path d="M22 44L21 30 32 38zM70 44L71 30 60 38z" fill="#f9b9b0" />
      <path d="M12 84Q10 38 46 36 82 38 80 84z" fill={FUR} />
      <path d="M46 37v14M35 39l2 11M57 39l-2 11" stroke={STRIPE} strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  /** ...in the bag. */
  kucingikut: (
    <>
      <path d="M22 62Q20 24 50 24 80 24 78 62" stroke="#b5713c" strokeWidth={6} strokeLinecap="round" fill="none" />
      <g transform="translate(50 36)">{catHead('open')}</g>
      <g transform="translate(0 22)">
        <path d="M6 36H94L84 92Q50 100 16 92z" fill="#e0a45c" />
        <path
          d="M10 52H90M13 66H87M15 80H85M28 38L32 94M50 38V96M72 38L68 94"
          stroke="#c4813f"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <rect x={2} y={32} width={96} height={11} rx={5} fill="#c4813f" />
      </g>
      <ellipse cx={34} cy={57} rx={9} ry={6.5} fill={CREAM} />
      <ellipse cx={66} cy={57} rx={9} ry={6.5} fill={CREAM} />
    </>
  ),
  /** Big baskets, one in the other, as they stand between the stalls. */
  bakul: (
    <>
      <path d="M12 34H108L96 104Q60 114 24 104z" fill="#d39a55" />
      <path
        d="M16 52H104M18 68H102M21 84H99M38 36L44 106M60 36V108M82 36L76 106"
        stroke="#b37a3a"
        strokeWidth={5}
        strokeLinecap="round"
      />
      <ellipse cx={60} cy={32} rx={54} ry={12} fill="#b37a3a" />
      <ellipse cx={60} cy={30} rx={46} ry={8.5} fill="#7f5326" />
    </>
  ),
}

/** An awning with stripes, from x to x + 120, over a stall full of something round. */
const stall = (x: number, [stripe, plain]: readonly [string, string], [goods, light]: readonly [string, string]) => (
  <g key={x} transform={`translate(${x} 0)`}>
    <path d="M12 96V190M108 96V190" stroke="#b08a63" strokeWidth={5} />
    <path d="M2 160H118V190H2z" fill="#c99d6e" />
    <path d="M2 172H118" stroke="#b08a63" strokeWidth={3} />
    <g fill={goods}>
      {[14, 32, 50, 68, 86, 104].map((cx) => (
        <circle key={cx} cx={cx} cy={152} r={10} />
      ))}
      {[23, 41, 59, 77, 95].map((cx) => (
        <circle key={cx} cx={cx} cy={138} r={10} />
      ))}
    </g>
    <g fill={light}>
      {[20, 38, 56, 74, 92].map((cx) => (
        <circle key={cx} cx={cx} cy={134} r={3} />
      ))}
    </g>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const [top, low] = [10 + (i * 100) / 6, i * 20]
      return (
        <path
          key={i}
          d={`M${top} 66H${top + 100 / 6}L${low + 20} 98a10 9 0 0 1 -20 0z`}
          fill={i % 2 ? plain : stripe}
        />
      )
    })}
  </g>
)

/** The market itself: a row of stalls, and room in front of them. */
export const PASAR = (
  <>
    <path d="M0 110V62Q60 40 120 58 190 36 260 56 330 38 400 60V110z" fill="#b5dfa0" />
    <path d="M0 96H400V192H0z" fill="#f6e3c3" />
    {stall(-4, ['#f29a92', '#fff6ea'], ['#f5b565', '#fbd59c'])}
    {stall(140, ['#8fb8ee', '#fff6ea'], ['#a3cf86', '#c9e6b3'])}
    {stall(284, ['#f7cc74', '#fff6ea'], ['#ec9a8e', '#f7c3ba'])}
    <path d="M0 24Q100 52 200 28T400 30" stroke="#a5896b" strokeWidth={2.4} fill="none" />
    {(
      [
        [40, 33, '#f0787c'],
        [90, 39, '#ffcf3f'],
        [140, 37, '#6fc58a'],
        [190, 29, '#79aef5'],
        [240, 23, '#f0787c'],
        [290, 20, '#ffcf3f'],
        [340, 22, '#6fc58a'],
        [384, 27, '#79aef5'],
      ] as const
    ).map(([x, y, tone]) => (
      <path key={x} d={`M${x - 9} ${y}h18l-9 17z`} fill={tone} />
    ))}
    <path d="M0 188H400V300H0z" fill="#ecd6ac" />
    <path d="M0 188H400V198H0z" fill="#dcc293" />
    <g stroke="#dfc592" strokeWidth={4} strokeLinecap="round">
      <path d="M24 226H92M150 214H214M282 230H352M60 262H150M220 256H286M330 278H388M16 286H70M180 288H250" />
    </g>
  </>
)
