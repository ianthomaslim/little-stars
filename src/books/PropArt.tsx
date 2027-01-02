/** Draws the things of props.ts. Each fills its own box, with what it stands on at the bottom. */
import type { ReactNode } from 'react'
import { STAR } from '../components/starPath'
import { emojiUrl } from '../data/emoji'
import { KEDOU_ART } from './art/kedou'
import { PASAR_ART } from './art/pasar'
import { DIAOYU_ART } from './art/diaoyu'
import { SOUP_ART } from './art/soup'
import { JACK_ART } from './art/jack'
import { DAXIANG_ART } from './art/daxiang'
import { BAWANG_ART } from './art/bawang'
import { LIGHTS_ART } from './art/lights'
import { LOMBA_ART } from './art/lomba'
import { TOOTH_ART } from './art/tooth'
import { SEMUT_ART } from './art/semut'
import { RAIN_ART } from './art/rain'
import { DUCKLING_ART } from './art/duckling'
import { GINGER_ART } from './art/ginger'
import { PROPS, type PropId } from './props'

const LEAF = 'M0 0C-16 -18 -14 -46 0 -62 14 -46 16 -18 0 0z'

const turnip = (
  <>
    {[-46, -22, 0, 24, 48].map((turn) => (
      <g key={turn} transform={`translate(70 52) rotate(${turn})`}>
        <path d={LEAF} fill={turn % 48 ? '#4faf55' : '#66c265'} transform="scale(1.05 0.9)" />
        <path d="M0 0V-46" stroke="#2f8a3f" strokeWidth={3} />
      </g>
    ))}
    <path
      d="M10 88C8 58 40 44 70 48 100 44 132 58 130 88 128 116 100 132 84 140L70 156 56 140C40 132 12 116 10 88z"
      fill="#fff6ea"
    />
    <path d="M10 88C8 58 40 44 70 48 100 44 132 58 130 88 118 98 96 92 70 96 44 92 22 98 10 88z" fill="#c569c9" />
    <path d="M26 66Q44 54 60 58" stroke="#e29be4" strokeWidth={7} strokeLinecap="round" fill="none" />
    <path d="M44 122q12 6 22 4M84 112q12 0 20 -6" stroke="#ead9c4" strokeWidth={4} strokeLinecap="round" fill="none" />
  </>
)

const NET = Array.from({ length: 9 }, (_, i) => `M${10 + i * 15} 6Q${-6 + i * 19.5} 66 ${4 + i * 16.5} 126`).join('')
const NET_ROWS = [26, 48, 70, 92, 112].map((y, i) => `M${8 - i * 2.4} ${y}Q70 ${y - 14} ${132 + i * 2.4} ${y}`).join('')

/** A clay jug, cut open so that the water in it can be seen, with so many stones and the water up to there. */
const STONES = [
  [32, 121, 9],
  [54, 122, 8],
  [43, 110, 8.5],
  [61, 109, 7.5],
  [29, 106, 7.5],
  [46, 96, 8],
  [61, 94, 7],
  [32, 91, 7.5],
  [47, 82, 7.5],
  [60, 79, 7],
  [34, 77, 7],
] as const
const jug = (top: number, stones: number) => (
  <>
    <path d="M64 42Q92 42 86 76T68 104" stroke="#c0703c" strokeWidth={9} strokeLinecap="round" fill="none" />
    <path d="M28 8H62Q60 30 64 42 82 70 76 108 72 134 60 136H30Q18 134 14 108 8 70 26 42 30 30 28 8z" fill="#d98a50" />
    <path
      d="M33 14H57Q56 32 59 45 75 72 69 106 66 128 57 130H33Q24 128 21 106 15 72 31 45 34 32 33 14z"
      fill="#7a4a2c"
    />
    <clipPath id={`jug-${top}`}>
      <path d="M33 14H57Q56 32 59 45 75 72 69 106 66 128 57 130H33Q24 128 21 106 15 72 31 45 34 32 33 14z" />
    </clipPath>
    <g clipPath={`url(#jug-${top})`}>
      <rect x={0} y={top} width={90} height={140} fill="#5bb8ff" />
      <rect x={0} y={top} width={90} height={5} fill="#b9e3ff" />
      {STONES.slice(0, stones).map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.78} fill={['#8f97a8', '#a9b0bf', '#7b8394'][i % 3]} />
      ))}
    </g>
    <path d="M24 8H66" stroke="#c0703c" strokeWidth={9} strokeLinecap="round" />
    <path d="M18 66Q16 90 21 108" stroke="#f0b283" strokeWidth={4} strokeLinecap="round" fill="none" />
  </>
)

const crowHead = (
  <>
    <circle cx={0} cy={0} r={20} fill="#3c4560" />
    <path d="M-16 -2L-46 6 -15 12z" fill="#ffb02e" />
    <path d="M-42 5.400L-15 5" stroke="#d98a10" strokeWidth={2} />
    <circle cx={-6} cy={-5} r={6} fill="#fff" />
    <circle cx={-7.5} cy={-4.5} r={3} fill="#1d2233" />
    <path d="M4 -19q4 -9 12 -9M9 -16q7 -6 13 -4" stroke="#3c4560" strokeWidth={4.5} strokeLinecap="round" fill="none" />
  </>
)
const crowBody = (
  <>
    <path d="M58 92v14M74 92v14M52 107h12M68 107h12" stroke="#d98a10" strokeWidth={4} strokeLinecap="round" />
    <path d="M92 66L128 82 118 88 126 96 88 90z" fill="#2c344b" />
    <ellipse cx={70} cy={68} rx={36} ry={28} fill="#3c4560" />
    <path d="M62 56Q96 50 112 82 84 92 66 78 56 68 62 56z" fill="#2c344b" />
    <path d="M74 66Q90 66 98 78M72 74Q82 76 88 82" stroke="#4f5a7a" strokeWidth={3} strokeLinecap="round" fill="none" />
  </>
)

const leafShape = 'M8 60C30 12 96 4 152 34 126 84 62 104 8 60z'
const chrysalis = (
  <>
    <path d="M30 0v14" stroke="#8a6a45" strokeWidth={3} strokeLinecap="round" />
    <path d="M30 10C48 16 52 40 46 66 42 86 36 98 30 106 24 98 18 86 14 66 8 40 12 16 30 10z" fill="#8cc765" />
    <path d="M30 10C48 16 52 40 46 66 42 86 36 98 30 106z" fill="#74b04f" />
    <path
      d="M14 42q16 9 32 0M15 58q15 9 31 0M19 74q11 7 23 0M24 88q6 4 12 0"
      stroke="#5c9440"
      strokeWidth={2.6}
      fill="none"
    />
    <circle cx={23} cy={30} r={2.2} fill="#ffe07a" />
    <circle cx={37} cy={30} r={2.2} fill="#ffe07a" />
  </>
)

const wave = 'q5 -7 10 0t10 0 10 0 10 0 10 0 10 0'

/** The troll under the bridge: shaggy and grumpy, and quite nice when he has had something to eat. */
const troll = (brows: string, eyes: ReactNode, mouth: ReactNode) => (
  <>
    <path d="M44 146v-22h22v22zM86 146v-22h22v22z" fill="#5f8f4a" />
    <path
      d="M36 144q14 -8 32 0 4 12 -4 14H40q-8 -2 -4 -14zM84 144q14 -8 32 0 4 12 -4 14H88q-8 -2 -4 -14z"
      fill="#4f7a3d"
    />
    <path d="M18 96C6 98 2 118 12 126q10 4 14 -6zM134 96C146 98 150 118 140 126q-10 4 -14 -6z" fill="#6f9f56" />
    <path d="M76 34C38 34 20 66 20 98c0 30 22 40 56 40s56 -10 56 -40C132 66 114 34 76 34z" fill="#7fb163" />
    <path d="M40 128l8 -12 9 12 9 -12 10 12 10 -12 9 12 9 -12 8 12q-14 10 -36 10t-36 -10z" fill="#5f8f4a" />
    <path d="M30 54L16 30 40 38 38 10 58 30 70 2 82 28 102 8 104 36 132 26 120 54Q100 32 76 32T30 54z" fill="#a8562f" />
    <path d="M22 70C8 60 0 70 6 82q6 8 18 2zM130 70c14 -10 22 0 16 12q-6 8 -18 2z" fill="#7fb163" />
    {eyes}
    <path d={brows} stroke="#8a4424" strokeWidth={6} strokeLinecap="round" fill="none" />
    <ellipse cx={76} cy={84} rx={17} ry={14} fill="#95c478" />
    <path d="M68 88q2 3 4 0M80 88q2 3 4 0" stroke="#5f8f4a" strokeWidth={3} strokeLinecap="round" fill="none" />
    {mouth}
  </>
)
const TROLL_EYES = (
  <>
    <circle cx={54} cy={66} r={9} fill="#fff" />
    <circle cx={98} cy={66} r={9} fill="#fff" />
    <circle cx={56} cy={67} r={4.5} fill="#3a2a1c" />
    <circle cx={96} cy={67} r={4.5} fill="#3a2a1c" />
  </>
)

/** The monster of the Chinese New Year: big, blue, with a horn, and not quite as brave as he looks. */
const nian = (eyes: ReactNode, mouth: ReactNode) => (
  <>
    <path d="M150 92C176 92 182 60 170 44 168 62 158 66 144 72z" fill="#ffb52e" />
    <path d="M40 108V152H62V118zM78 116v38h22v-36zM112 114v40h22v-42z" fill="#3a63b5" />
    <path d="M36 150h30a5 5 0 0 1 0 8H36zM74 151h30a5 5 0 0 1 0 8H74zM108 151h30a5 5 0 0 1 0 8h-30z" fill="#fff4dc" />
    <path
      d="M34 92C34 58 74 48 108 52 146 56 156 84 152 108 146 130 118 132 92 130 58 128 34 122 34 92z"
      fill="#4f7ed6"
    />
    <g fill="#6c9aec">
      <circle cx={110} cy={74} r={7} />
      <circle cx={132} cy={92} r={6} />
      <circle cx={112} cy={102} r={8} />
    </g>
    <path
      d="M6 60C-6 36 10 28 12 14 24 22 32 10 46 6 50 16 66 10 78 18 78 30 96 34 92 50 102 62 92 76 94 88 82 92 78 106 62 104 50 112 34 108 26 102 10 100 12 84 6 78 0 70 10 68 6 60z"
      fill="#ffb52e"
    />
    <ellipse cx={50} cy={58} rx={36} ry={35} fill="#5d8de4" />
    <path d="M44 26Q40 6 52 -4 58 8 56 26z" fill="#fff4dc" stroke="#e3cf9f" strokeWidth={2} />
    {eyes}
    <ellipse cx={50} cy={62} rx={8} ry={5} fill="#26407c" />
    {mouth}
  </>
)
const ROAR_EYES = (
  <>
    <circle cx={36} cy={48} r={10} fill="#fff" />
    <circle cx={64} cy={48} r={10} fill="#fff" />
    <circle cx={35} cy={49} r={5.4} fill="#26233f" />
    <circle cx={62} cy={49} r={5.4} fill="#26233f" />
    <path d="M22 36l18 3M78 36l-18 3" stroke="#26407c" strokeWidth={5} strokeLinecap="round" />
  </>
)
const ROAR_MOUTH = (
  <>
    <path d="M26 70q24 10 48 0 -2 20 -24 20t-24 -20z" fill="#7a2036" />
    <path d="M31 72l4 8 5 -6zM46 75l4 8 4 -8zM60 74l5 6 4 -8z" fill="#fff" />
    <path d="M40 85q10 -7 20 0 -10 6 -20 0z" fill="#ff7f9b" />
  </>
)
const SHUT_EYES = (
  <path d="M26 48q9 9 18 0M56 48q9 9 18 0" fill="none" stroke="#26407c" strokeWidth={4.6} strokeLinecap="round" />
)
const SHUT_MOUTH = <path d="M40 76q10 8 20 0" fill="none" stroke="#26407c" strokeWidth={4.6} strokeLinecap="round" />
const SCARED_EYES = (
  <>
    <circle cx={35} cy={47} r={12} fill="#fff" />
    <circle cx={65} cy={47} r={12} fill="#fff" />
    <circle cx={34} cy={49} r={4} fill="#26233f" />
    <circle cx={63} cy={49} r={4} fill="#26233f" />
    <path d="M22 35l17 -6M78 35l-17 -6" stroke="#26407c" strokeWidth={5} strokeLinecap="round" />
  </>
)
const SCARED_MOUTH = (
  <path
    d="M32 80l6 -7 6 7 6 -7 6 7 6 -7 6 7"
    fill="none"
    stroke="#26407c"
    strokeWidth={4.6}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
)

const CURLS = (
  <g>
    <circle cx={24} cy={62} r={18} />
    <circle cx={20} cy={38} r={16} />
    <circle cx={38} cy={20} r={17} />
    <circle cx={62} cy={13} r={17} />
    <circle cx={86} cy={22} r={17} />
    <circle cx={101} cy={40} r={16} />
    <circle cx={97} cy={63} r={18} />
    <circle cx={60} cy={34} r={24} />
    <circle cx={27} cy={82} r={13} />
    <circle cx={94} cy={83} r={13} />
  </g>
)
const wig = (
  <>
    <g fill="#ffb52e">{CURLS}</g>
    <path
      d="M14 38q5 -8 12 -3M33 20q5 -7 12 -2M58 12q6 -6 12 0M82 22q6 -6 11 1M18 62q5 -7 11 -2M92 62q5 -7 11 -2M50 34q8 -8 17 0"
      stroke="#ffd976"
      strokeWidth={5}
      strokeLinecap="round"
      fill="none"
    />
    <path d="M36 62Q60 40 85 62 60 54 36 62z" fill="#e0951a" />
  </>
)

/** A crocodile in the water. With its eyes shut it might be a log. */
const croc = (face: ReactNode, green: string, deep: string) => (
  <>
    <path d="M4 74Q30 58 60 56H196Q232 52 256 66 258 86 236 90H40Q14 92 4 74z" fill={green} />
    <path d="M70 57l9 -13 10 12 10 -14 10 13 10 -14 11 14 10 -13 10 14 10 -11 8 12z" fill={deep} />
    <path
      d="M60 76q8 -6 16 0M92 80q8 -6 16 0M124 74q8 -6 16 0M150 82q8 -6 16 0"
      stroke={deep}
      strokeWidth={4}
      strokeLinecap="round"
      fill="none"
    />
    {face}
    <path d="M0 88q13 -7 26 0t26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0v22H0z" fill="#53b9e2" />
    <path d="M10 97h40M96 101h34M176 97h46" stroke="#a6e2f7" strokeWidth={3} strokeLinecap="round" />
  </>
)
const crocEyes = (
  <>
    <circle cx={194} cy={50} r={13} fill="#4cc27a" />
    <circle cx={214} cy={50} r={13} fill="#4cc27a" />
    <circle cx={195} cy={48} r={8.5} fill="#fff" />
    <circle cx={215} cy={48} r={8.5} fill="#fff" />
    <circle cx={196} cy={49} r={4.6} fill="#26233f" />
    <circle cx={216} cy={49} r={4.6} fill="#26233f" />
    <circle cx={247} cy={64} r={2.4} fill="#2f7d4d" />
  </>
)

/** The front of a sock that somebody is in. */
const sockDuck = (eye: ReactNode, beak: string) => (
  <>
    <path d="M34 62H104V112Q104 118 112 120L132 124Q148 130 144 142 140 150 126 150H64Q34 150 34 118z" fill="#e2404f" />
    <path d="M34 84h70M34 100h70" stroke="#fff" strokeWidth={8} />
    <path d="M116 121q-14 8 -12 29h22q14 0 18 -8 4 -12 -12 -18z" fill="#b92c3b" />
    <path d="M52 60Q48 30 66 14 82 4 96 16 108 30 96 46 90 54 92 62z" fill="#3f9142" />
    <path d="M51 52q22 10 41 2l1 10H51z" fill="#fff" />
    <path d={beak} fill="#f3b02c" />
    {eye}
    <path d="M28 58h82q5 0 5 6t-5 6H28q-5 0 -5 -6t5 -6z" fill="#ff7782" />
  </>
)

/** Mud, or water, that flies about. */
const splats = (colour: string) => (
  <g fill={colour}>
    <path d="M20 70q-12 -16 2 -30 10 14 -2 30zM140 74q14 -14 4 -30 -14 12 -4 30zM52 34q-10 -14 4 -26 8 14 -4 26zM108 32q12 -10 8 -26 -14 8 -8 26z" />
    <circle cx={34} cy={92} r={8} />
    <circle cx={128} cy={96} r={9} />
    <circle cx={80} cy={14} r={6} />
    <circle cx={12} cy={100} r={5} />
    <circle cx={150} cy={104} r={5} />
  </g>
)

/** Twinkle, as she is in the whole app, with another face for every part of the story. */
const twinkle = (face: ReactNode) => (
  <>
    <path d={STAR} fill="#ffc531" stroke="#ffc531" strokeWidth={9} strokeLinejoin="round" />
    <path
      d={STAR}
      fill="none"
      stroke="#e9a400"
      strokeWidth={2}
      strokeLinejoin="round"
      opacity={0.35}
      transform="translate(50 50) scale(1.1) translate(-50 -50)"
    />
    <ellipse cx={33} cy={56} rx={5.5} ry={3.6} fill="#ff8fa3" opacity={0.75} />
    <ellipse cx={67} cy={56} rx={5.5} ry={3.6} fill="#ff8fa3" opacity={0.75} />
    {face}
  </>
)
const starEyes = (
  <>
    <g fill="#2b2a4c">
      <ellipse cx={40} cy={47} rx={3.6} ry={4.4} />
      <ellipse cx={60} cy={47} rx={3.6} ry={4.4} />
    </g>
    <circle cx={41.3} cy={45.4} r={1.2} fill="#fff" />
    <circle cx={61.3} cy={45.4} r={1.2} fill="#fff" />
  </>
)
const starSmile = <path d="M42 57q8 8 16 0" fill="none" stroke="#2b2a4c" strokeWidth={3} strokeLinecap="round" />

const BALLOONS = [
  [40, 92, '#ff6b63'],
  [110, 92, '#4b8dff'],
  [75, 104, '#a47bff'],
  [24, 46, '#ffc531'],
  [126, 46, '#ff86c0'],
  [75, 34, '#48c774'],
  [60, 62, '#ff9a3d'],
  [94, 64, '#ffe066'],
] as const
const balloons = (
  <>
    <path
      d={BALLOONS.map(([x, y]) => `M75 168Q${x} ${y + 60} ${x} ${y + 26}`).join('')}
      stroke="#fff"
      strokeWidth={1.6}
      fill="none"
      opacity={0.8}
    />
    {BALLOONS.map(([x, y, fill]) => (
      <g key={`${x}-${y}`}>
        <path d={`M${x} ${y + 24}l-4 6h8z`} fill={fill} />
        <ellipse cx={x} cy={y} rx={21} ry={25} fill={fill} />
        <ellipse cx={x - 7} cy={y - 9} rx={5} ry={7} fill="#fff" opacity={0.55} />
      </g>
    ))}
  </>
)

/** Kancil, the clever mouse-deer of Indonesia: small, on thin legs, with big eyes. */
const kancilHead = (
  <>
    <ellipse cx={104} cy={22} rx={8} ry={15} transform="rotate(-28 104 22)" fill="#b87442" />
    <ellipse cx={104} cy={23} rx={4} ry={9.5} transform="rotate(-28 104 23)" fill="#f7c9b0" />
    <ellipse cx={130} cy={18} rx={8} ry={15} transform="rotate(14 130 18)" fill="#b87442" />
    <ellipse cx={130} cy={19} rx={4} ry={9.5} transform="rotate(14 130 19)" fill="#f7c9b0" />
    <ellipse cx={120} cy={48} rx={27} ry={25} fill="#c98450" />
    <ellipse cx={139} cy={58} rx={15} ry={11} fill="#f8e2c4" />
    <ellipse cx={150} cy={52} rx={5} ry={4} fill="#4a2f22" />
    <path d="M134 65q7 4 13 -2" stroke="#4a2f22" strokeWidth={2.6} strokeLinecap="round" fill="none" />
    <ellipse cx={120} cy={45} rx={8} ry={9.5} fill="#fff" />
    <ellipse cx={122} cy={46} rx={5.6} ry={7} fill="#2b1d18" />
    <circle cx={124} cy={43} r={2.1} fill="#fff" />
    <ellipse cx={113} cy={60} rx={6} ry={3.6} fill="#f39a86" opacity={0.7} />
  </>
)
const kancilBody = (
  <>
    <path d="M26 84q-12 -10 -8 -20 12 2 16 14z" fill="#b87442" />
    <path d="M22 70q-6 -2 -5 -7 6 0 8 6z" fill="#fff" />
    <path d="M26 96Q26 70 56 70H84Q100 66 106 44L128 62Q122 96 104 108 84 118 54 114 26 114 26 96z" fill="#c98450" />
    <path d="M104 72q10 -2 14 -10 4 22 -18 40 -6 -18 4 -30z" fill="#f8e2c4" />
    <path d="M40 110q26 10 56 0 -10 -12 -30 -11 -18 0 -26 11z" fill="#f8e2c4" />
    <g fill="#e8b98a">
      <circle cx={48} cy={84} r={3.4} />
      <circle cx={62} cy={80} r={3.4} />
      <circle cx={76} cy={83} r={3.4} />
      <circle cx={56} cy={94} r={3} />
      <circle cx={70} cy={94} r={3} />
    </g>
  </>
)

/** A sheep's head in its bed, all curls. */
const sheepHead = (eyes: ReactNode) => (
  <>
    <ellipse cx={22} cy={62} rx={18} ry={10} transform="rotate(-24 22 62)" fill="#e3b184" />
    <ellipse cx={108} cy={62} rx={18} ry={10} transform="rotate(24 108 62)" fill="#e3b184" />
    <g fill="#f4f1fa">
      <circle cx={40} cy={34} r={19} />
      <circle cx={65} cy={24} r={21} />
      <circle cx={90} cy={34} r={19} />
      <circle cx={30} cy={56} r={14} />
      <circle cx={100} cy={56} r={14} />
      <circle cx={65} cy={44} r={28} />
    </g>
    <path d="M36 58Q36 40 65 40T94 58Q94 104 65 106 36 104 36 58z" fill="#f0c397" />
    <path d="M40 46q8 -12 16 -4 9 -10 18 0 9 -8 16 4 -6 10 -14 4 -10 8 -20 0 -10 6 -16 -4z" fill="#f4f1fa" />
    <ellipse cx={43} cy={78} rx={6.5} ry={4} fill="#f39a86" opacity={0.75} />
    <ellipse cx={87} cy={78} rx={6.5} ry={4} fill="#f39a86" opacity={0.75} />
    {eyes}
    <path d="M60 84q5 4 10 0" stroke="#5b3a2c" strokeWidth={4} strokeLinecap="round" fill="none" />
  </>
)

const ART: Record<PropId, ReactNode> = {
  sprout: (
    <>
      <path d="M4 48q26 -14 52 0z" fill="#8d5d38" />
      <path d="M30 44V24" stroke="#4faf55" strokeWidth={5} strokeLinecap="round" />
      <path d="M30 26C18 26 10 18 10 8 22 8 30 14 30 26zM30 24C42 24 50 14 50 4 38 4 30 12 30 24z" fill="#66c265" />
    </>
  ),
  seeds: (
    <g fill="#e6b84c" stroke="#b98a2a" strokeWidth={1.4}>
      <ellipse cx={14} cy={20} rx={8} ry={5} transform="rotate(-20 14 20)" />
      <ellipse cx={32} cy={24} rx={8} ry={5} transform="rotate(12 32 24)" />
      <ellipse cx={48} cy={18} rx={8} ry={5} transform="rotate(-34 48 18)" />
      <ellipse cx={30} cy={11} rx={8} ry={5} transform="rotate(30 30 11)" />
    </g>
  ),
  turnip: turnip,
  /** Still in the ground: only the top of it is to be seen. */
  turnipin: (
    <>
      <svg x={0} y={-8} width={140} height={106} viewBox="0 -8 140 106">
        {turnip}
      </svg>
      <path d="M-8 104V92Q16 80 40 90 70 100 100 90 126 80 148 92V104z" fill="#8d5d38" />
      <path
        d="M2 94q14 -8 30 -1M104 93q16 -8 34 0"
        stroke="#a9754a"
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
      />
    </>
  ),
  net: (
    <>
      <path d={NET + NET_ROWS} fill="none" stroke="#8a6a3d" strokeWidth={3.4} strokeLinecap="round" />
      <path d="M6 4h128" stroke="#6d5230" strokeWidth={6} strokeLinecap="round" />
    </>
  ),
  netdown: (
    <path
      d="M4 34q18 -26 38 -8 14 -26 34 -4 20 -20 34 2 18 -10 26 12M12 36q20 -14 40 0 22 -16 40 0 18 -12 38 0M22 24l12 12M60 18l10 16M96 20l12 14M44 26l-10 10M82 22l-10 14M120 26l-10 10"
      fill="none"
      stroke="#8a6a3d"
      strokeWidth={3.6}
      strokeLinecap="round"
    />
  ),
  strawhouse: (
    <>
      <path d="M20 58h100l8 70H12z" fill="#f3cf62" />
      <path
        d="M26 62l-6 62M38 60l-4 66M52 62l-2 64M66 60v66M80 62l2 64M94 60l4 66M108 62l6 62M20 82h100M16 104h108"
        stroke="#d9a934"
        strokeWidth={3.4}
        strokeLinecap="round"
      />
      <path d="M4 66 70 6l66 60-14 4-10 -8 -12 8 -12 -8 -12 8 -12 -8 -12 8 -12 -8 -12 8 -10 -8z" fill="#e6b53c" />
      <path
        d="M70 12 40 44M70 12l30 32M70 12v36M70 14 22 56M70 14l48 42"
        stroke="#c9922a"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <path d="M54 128V94a16 16 0 0 1 32 0v34z" fill="#8a5a2c" />
    </>
  ),
  stickhouse: (
    <>
      <path d="M18 58h104v70H18z" fill="#b07c4c" />
      <path
        d="M18 68h104M18 80h104M18 92h104M18 104h104M18 116h104"
        stroke="#8a5a34"
        strokeWidth={4.4}
        strokeLinecap="round"
      />
      <path d="M8 124V52M132 124V52" stroke="#8a5a34" strokeWidth={8} strokeLinecap="round" />
      <path
        d="M70 6 4 62M70 6l66 56M70 18 24 58M70 18l46 40M70 32 44 56M70 32l26 24M6 62h128"
        stroke="#946236"
        strokeWidth={8}
        strokeLinecap="round"
      />
      <path d="M54 128V94h32v34z" fill="#5d3a20" />
      <circle cx={78} cy={112} r={2.6} fill="#ffcf33" />
    </>
  ),
  brickhouse: (
    <>
      <path d="M104 14h18v36h-18z" fill="#b2473c" />
      <path d="M100 10h26v8h-26z" fill="#8f3630" />
      <path d="M18 60h114v78H18z" fill="#d9604f" />
      <path
        d="M18 73h114M18 86h114M18 99h114M18 112h114M18 125h114M36 60v13M62 60v13M88 60v13M114 60v13M26 73v13M50 73v13M100 73v13M124 73v13M36 86v13M114 86v13M26 99v13M124 99v13M36 112v13M114 112v13M26 125v13M50 125v13M100 125v13M124 125v13"
        stroke="#f4a592"
        strokeWidth={2.4}
      />
      <path d="M4 64 75 10l71 54q-6 4 -12 0H16q-6 4 -12 0z" fill="#6a6f97" />
      <path d="M60 138v-36a15 15 0 0 1 30 0v36z" fill="#7a4a2a" />
      <circle cx={83} cy={118} r={2.6} fill="#ffcf33" />
      <path d="M26 80h24v22H26zM100 80h24v22h-24z" fill="#ffe9a8" stroke="#fff" strokeWidth={4} />
      <path d="M38 80v22M26 91h24M112 80v22M100 91h24" stroke="#fff" strokeWidth={3} />
    </>
  ),
  straw: (
    <path
      d="M4 36q20 -24 46 -24t46 24M12 36l16 -22M26 36l12 -26M44 36V8M60 36l-6 -28M74 36 64 10M88 36 74 14M34 34l30 -14M20 30l34 -10"
      fill="none"
      stroke="#e0ad3a"
      strokeWidth={4}
      strokeLinecap="round"
    />
  ),
  sticks: (
    <path
      d="M6 36 60 18M20 38 88 30M14 24l58 12M36 36 94 20M30 14l42 18"
      fill="none"
      stroke="#946236"
      strokeWidth={6}
      strokeLinecap="round"
    />
  ),
  sack: (
    <>
      <path d="M12 34Q6 60 8 96 40 104 74 96 76 60 70 34 40 42 12 34z" fill="#f3e6cb" />
      <path d="M12 34Q8 20 22 10 40 18 60 10 74 20 70 34 40 44 12 34z" fill="#e3d1ab" />
      <path d="M13 33q28 10 56 0" stroke="#b98a4a" strokeWidth={4} fill="none" strokeLinecap="round" />
      <g transform="translate(41 70)">
        <path d="M0 18V-14" stroke="#d9a934" strokeWidth={3} />
        <g fill="#e9bd44">
          <ellipse cx={-6} cy={-2} rx={4} ry={7} transform="rotate(-30 -6 -2)" />
          <ellipse cx={6} cy={-2} rx={4} ry={7} transform="rotate(30 6 -2)" />
          <ellipse cx={-6} cy={-13} rx={4} ry={7} transform="rotate(-30 -6 -13)" />
          <ellipse cx={6} cy={-13} rx={4} ry={7} transform="rotate(30 6 -13)" />
          <ellipse cy={-20} rx={4} ry={7} />
        </g>
      </g>
    </>
  ),
  bricks: (
    <g fill="#d9604f" stroke="#f4a592" strokeWidth={2}>
      <path d="M4 32h29v14H4zM35 32h29v14H35zM66 32h29v14H66zM20 17h29v14H20zM51 17h29v14H51zM35 2h29v14H35z" />
    </g>
  ),
  whoosh: (
    <g fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.92}>
      <path d="M4 20h70q20 0 20 -10t-10 -8 -8 10" />
      <path d="M14 34h88q14 0 14 10t-10 8 -6 -8" />
      <path d="M2 48h52q12 0 12 7" />
    </g>
  ),
  nian: nian(ROAR_EYES, ROAR_MOUTH),
  nianasleep: nian(SHUT_EYES, SHUT_MOUTH),
  nianscared: nian(SCARED_EYES, SCARED_MOUTH),
  /** Two strips of red paper with golden signs, for beside a door. */
  redpaper: (
    <>
      <path d="M3 2h24v64H3z" fill="#e0344e" />
      <path d="M3 2h24v64H3z" fill="none" stroke="#ffcf33" strokeWidth={2} />
      <path
        d="M9 14h12M15 10v14M9 24h12M10 34h10M15 30v12M10 42h10M9 52h12M15 48v12M11 60h8"
        stroke="#ffcf33"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
    </>
  ),
  /** A house on the last night of the year, with everything a monster does not like. */
  newyearhouse: (
    <>
      <path d="M18 128V56h124v72z" fill="#f2d6ab" />
      <path d="M18 56h124v9H18z" fill="#b2473c" />
      <path d="M-4 58Q14 48 32 16H128Q146 48 164 58 158 62 148 60H12Q2 62 -4 58z" fill="#5a5f86" />
      <path d="M32 16h96l4 8H28z" fill="#7a80ab" />
      <path d="M62 128V78h36v50z" fill="#a8433a" />
      <path d="M80 78v50" stroke="#7c2f29" strokeWidth={2} />
      <circle cx={75} cy={104} r={2} fill="#ffcf33" />
      <circle cx={85} cy={104} r={2} fill="#ffcf33" />
      <path d="M26 82h22v24H26zM112 82h22v24h-22z" fill="#ffe28a" />
      <path d="M37 82v24M26 94h22M123 82v24M112 94h22" stroke="#7c4a30" strokeWidth={2} />
      <g fill="#e0344e" stroke="#ffcf33" strokeWidth={1.4}>
        <path d="M52 74h8v44h-8zM100 74h8v44h-8zM60 68h40v8H60z" />
      </g>
      <path
        d="M56 82v8M56 96v8M56 110v4M104 82v8M104 96v8M104 110v4M68 72h6M78 72h4M86 72h6"
        stroke="#ffcf33"
        strokeWidth={2}
        strokeLinecap="round"
      />
      {[8, 152].map((x) => (
        <g key={x}>
          <path d={`M${x} 60v8M${x} 90v8`} stroke="#ffcf33" strokeWidth={2} />
          <ellipse cx={x} cy={79} rx={11} ry={11} fill="#f0555b" />
          <ellipse cx={x} cy={79} rx={5} ry={11} fill="#ff8a6b" />
          <path d={`M${x - 6} 68h12v3h-12zM${x - 6} 87h12v3h-12z`} fill="#ffcf33" />
        </g>
      ))}
    </>
  ),
  /** A tree at night, with a branch to sit on. */
  darktree: (
    <>
      <path d="M52 140q6 -40 0 -76h18q-4 36 2 76z" fill="#6b4f56" />
      <g fill="#3a5f7c">
        <circle cx={34} cy={52} r={28} />
        <circle cx={88} cy={52} r={28} />
        <circle cx={61} cy={30} r={30} />
        <circle cx={61} cy={62} r={28} />
      </g>
      <g fill="#4a7393">
        <circle cx={48} cy={22} r={11} />
        <circle cx={24} cy={46} r={8} />
      </g>
      <path d="M30 74q32 -8 62 0" stroke="#6b4f56" strokeWidth={7} strokeLinecap="round" fill="none" />
    </>
  ),
  firecrackers: (
    <>
      <path d="M30 0v120" stroke="#8a5a2c" strokeWidth={3} />
      {[8, 28, 48, 68, 88].map((y) => (
        <g key={y}>
          <path d={`M30 ${y}l-18 6 4 14 16 -6z`} fill="#e0344e" stroke="#ffcf33" strokeWidth={2} />
          <path d={`M30 ${y + 6}l18 6 -4 14 -16 -6z`} fill="#f0555b" stroke="#ffcf33" strokeWidth={2} />
        </g>
      ))}
      <path d="M30 112l4 6 8 -2 -3 7 6 5 -8 1 -1 7 -6 -5 -6 5 -1 -7 -8 -1 6 -5 -3 -7 8 2z" fill="#ffe066" />
    </>
  ),
  bang: (
    <>
      <path
        d="M50 2l9 22 20 -13 -4 23 23 3 -18 15 16 17 -24 -1 2 24 -18 -14 -11 20 -9 -21 -20 12 5 -23 -21 -4 18 -14 -14 -18 23 2 0 -23 17 14z"
        fill="#ffcf33"
      />
      <path
        d="M50 26l5 13 12 -7 -3 13 13 2 -11 8 9 10 -14 0 1 13 -10 -8 -7 11 -5 -12 -11 7 3 -13 -12 -3 10 -8 -8 -10 14 1z"
        fill="#ff7a3d"
      />
    </>
  ),
  /** The moon in the water, and what becomes of it when somebody touches it. */
  watermoon: (
    <>
      <ellipse cx={50} cy={28} rx={34} ry={24} fill="#fff3b8" opacity={0.35} />
      <ellipse cx={50} cy={28} rx={27} ry={19} fill="#ffeb8f" />
      <path d={`M22 20${wave}M20 34${wave}`} fill="none" stroke="#2c55a0" strokeWidth={2.6} opacity={0.55} />
    </>
  ),
  brokenmoon: (
    <>
      <g fill="none" stroke="#9fc3f2" strokeWidth={3} opacity={0.7}>
        <ellipse cx={60} cy={32} rx={20} ry={9} />
        <ellipse cx={60} cy={32} rx={38} ry={17} />
        <ellipse cx={60} cy={32} rx={56} ry={25} />
      </g>
      <g fill="#ffeb8f">
        <ellipse cx={60} cy={30} rx={9} ry={5} />
        <ellipse cx={34} cy={22} rx={8} ry={4} />
        <ellipse cx={86} cy={24} rx={8} ry={4} />
        <ellipse cx={22} cy={40} rx={6} ry={3} />
        <ellipse cx={48} cy={48} rx={9} ry={4} />
        <ellipse cx={80} cy={46} rx={10} ry={4} />
        <ellipse cx={102} cy={38} rx={6} ry={3} />
        <ellipse cx={60} cy={12} rx={7} ry={3} />
      </g>
    </>
  ),
  fullmoon: (
    <>
      <circle cx={50} cy={50} r={48} fill="#fff3b8" opacity={0.25} />
      <circle cx={50} cy={50} r={36} fill="#ffeb8f" />
      <g fill="#f3d566">
        <circle cx={38} cy={40} r={7} />
        <circle cx={62} cy={56} r={9} />
        <circle cx={44} cy={66} r={5} />
        <circle cx={64} cy={34} r={4} />
      </g>
    </>
  ),
  /** Bowls of porridge, with steam where it is hot. */
  bowl: (
    <>
      <path d="M6 20h68q-2 28 -34 28T6 20z" fill="#5aa2ff" />
      <ellipse cx={40} cy={20} rx={34} ry={9} fill="#3f7fd8" />
      <ellipse cx={40} cy={20} rx={29} ry={6.6} fill="#fbe7bf" />
      <path d="M14 34h52" stroke="#fff" strokeWidth={4} opacity={0.8} />
    </>
  ),
  hotbowl: (
    <>
      <path
        d="M26 6q-8 -10 0 -18t0 -18M42 6q-8 -10 0 -18t0 -18M58 6q-8 -10 0 -18t0 -18"
        fill="none"
        stroke="#fff"
        strokeWidth={5}
        strokeLinecap="round"
        opacity={0.85}
      />
      <path d="M6 20h68q-2 28 -34 28T6 20z" fill="#ff7a6b" />
      <ellipse cx={40} cy={20} rx={34} ry={9} fill="#d9544a" />
      <ellipse cx={40} cy={20} rx={29} ry={6.6} fill="#fbe7bf" />
      <path d="M14 34h52" stroke="#fff" strokeWidth={4} opacity={0.8} />
    </>
  ),
  emptybowl: (
    <>
      <path d="M6 20h68q-2 28 -34 28T6 20z" fill="#ffcf3f" />
      <ellipse cx={40} cy={20} rx={34} ry={9} fill="#e0a81c" />
      <ellipse cx={40} cy={22} rx={28} ry={6} fill="#c98f12" />
      <path d="M44 22 70 -2" stroke="#b8becf" strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  smallbowl: (
    <>
      <path d="M6 20h68q-2 28 -34 28T6 20z" fill="#ffcf3f" />
      <ellipse cx={40} cy={20} rx={34} ry={9} fill="#e0a81c" />
      <ellipse cx={40} cy={20} rx={29} ry={6.6} fill="#fbe7bf" />
      <path d="M14 34h52" stroke="#fff" strokeWidth={4} opacity={0.8} />
    </>
  ),
  table: (
    <>
      <path d="M20 14v56M180 14v56" stroke="#96633b" strokeWidth={12} />
      <path d="M2 4h196v14H2z" fill="#b97a48" />
      <path d="M2 16h196v5H2z" fill="#96633b" />
    </>
  ),
  /** A bed from its side, its pillow on the left. */
  bed: (
    <>
      <path d="M8 6v88M152 40v54" stroke="#96633b" strokeWidth={10} strokeLinecap="round" />
      <path d="M8 62h144v18H8z" fill="#b97a48" />
      <path d="M12 46h136v20H12z" fill="#fff" />
      <rect x={14} y={32} width={42} height={20} rx={9} fill="#eef2ff" />
    </>
  ),
  /** ...and the blanket that goes over who sleeps in it. */
  blanket: (
    <>
      <path d="M54 40Q100 26 150 44V70H50Q50 50 54 40z" fill="#ff86c0" />
      <path d="M54 40Q100 26 150 44v8Q100 36 52 50z" fill="#fff" />
      <g fill="#ffd23f">
        <circle cx={76} cy={58} r={4} />
        <circle cx={100} cy={52} r={4} />
        <circle cx={124} cy={60} r={4} />
      </g>
    </>
  ),
  brokenchair: (
    <g stroke="#a06a42" strokeWidth={8} strokeLinecap="round" fill="none">
      <path d="M10 54 44 44M30 32l40 22M56 26l26 6M62 52l22 -6" />
      <path d="M20 22l26 -14M26 34 52 20" strokeWidth={7} />
      <path d="M24 20l10 18M42 10l10 16" />
    </g>
  ),
  wheat: (
    <g>
      {[
        [30, 0],
        [16, -9],
        [44, 9],
      ].map(([x, turn]) => (
        <g key={x} transform={`translate(${x} 118) rotate(${turn})`}>
          <path d="M0 0V-84" stroke="#d9a934" strokeWidth={3.6} />
          {[-56, -66, -76, -86, -96].map((y) => (
            <g key={y} fill="#f5cf55" stroke="#d9a934" strokeWidth={1}>
              <ellipse cx={-5} cy={y} rx={4} ry={7} transform={`rotate(-28 -5 ${y})`} />
              <ellipse cx={5} cy={y} rx={4} ry={7} transform={`rotate(28 5 ${y})`} />
            </g>
          ))}
          <ellipse cy={-106} rx={4} ry={8} fill="#f5cf55" />
        </g>
      ))}
    </g>
  ),
  stove: (
    <>
      <path d="M6 30h98v88H6z" fill="#6f7898" />
      <path d="M2 20h106v14H2z" fill="#575f7d" />
      <rect x={20} y={52} width={70} height={48} rx={8} fill="#2a3040" />
      <rect x={27} y={59} width={56} height={34} rx={5} fill="#ff9d3c" />
      <path d="M34 90q8 -20 14 -8 6 -18 12 0 8 -14 14 8z" fill="#ffe066" />
      <path d="M22 44h20M52 44h8M70 44h8" stroke="#dfe3f0" strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  /** Little Red Hen, all of her. */
  hen: (
    <>
      <path d="M44 100v16M64 100v16M36 118h16M56 118h16" stroke="#f0a02c" strokeWidth={6} strokeLinecap="round" />
      <path d="M84 62C100 54 106 34 100 22 112 34 114 74 92 88z" fill="#9c2f22" />
      <path
        d="M14 70C14 40 34 44 38 30 40 12 72 10 74 34 78 52 100 56 98 76 96 100 70 106 52 106 30 106 14 94 14 70z"
        fill="#d1452f"
      />
      <path d="M60 64C78 58 90 66 90 78 80 94 60 92 54 78z" fill="#b2371f" />
      <path d="M44 14C40 4 48 0 52 8 54 -2 62 0 60 9 68 4 72 12 64 18z" fill="#ff4d4d" />
      <path d="M36 34 20 40l16 7z" fill="#ffb52e" />
      <path d="M36 46q-8 6 -3 14 8 -2 7 -12z" fill="#ff4d4d" />
      <circle cx={48} cy={30} r={6.4} fill="#fff" />
      <circle cx={46.6} cy={30.6} r={3.6} fill="#26233f" />
      <path d="M22 74q28 20 46 26 -16 6 -30 3 -14 -8 -16 -29z" fill="#fff" />
      <path d="M22 74q8 -2 14 -12" stroke="#fff" strokeWidth={4} fill="none" />
    </>
  ),
  /** A cave in the side of a hill, for someone to sleep in. */
  cave: (
    <>
      <path d="M0 120C-2 60 26 8 82 6 138 8 162 64 160 120z" fill="#5f6f95" />
      <path
        d="M20 60q14 -30 40 -38M120 30q16 14 22 40"
        stroke="#7485ad"
        strokeWidth={7}
        strokeLinecap="round"
        fill="none"
      />
      <path d="M38 120C36 74 56 50 82 50s46 24 44 70z" fill="#20264f" />
    </>
  ),
  /** A hat standing on its head, with room for a rat. */
  hatcup: (
    <>
      <path d="M26 20H94L88 82Q60 92 32 82z" fill="#3a3f63" />
      <path d="M27 32h66l-1 12H28z" fill="#e2404f" />
      <ellipse cx={60} cy={20} rx={56} ry={10} fill="#4a5080" />
      <path d="M4 20q0 10 56 10t56 -10q-8 5 -56 5t-56 -5z" fill="#3a3f63" />
    </>
  ),
  jam: (
    <>
      <path d="M10 22h50q6 4 6 12v32q0 10 -10 10H14Q4 76 4 66V34q0 -8 6 -12z" fill="#d92c4b" />
      <path d="M10 22h50q6 4 6 12v2H4v-2q0 -8 6 -12z" fill="#ffd9df" opacity={0.75} />
      <path d="M8 8h54v14H8z" fill="#fff" />
      <path d="M8 8h9v14H8zM26 8h9v14h-9zM44 8h9v14h-9z" fill="#f0555b" />
      <path d="M12 40h46v24H12z" fill="#fff8ea" />
      <text
        x={35}
        y={58}
        textAnchor="middle"
        fontSize={17}
        fontWeight={700}
        fill="#b01c3a"
        fontFamily="'Little Stars Letters', sans-serif"
      >
        jam
      </text>
    </>
  ),
  twinkle: twinkle(
    <>
      {starEyes}
      {starSmile}
    </>,
  ),
  twinklesad: twinkle(
    <>
      {starEyes}
      <path d="M34 39l9 -3M66 39l-9 -3" stroke="#2b2a4c" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M43 62q7 -6 14 0" fill="none" stroke="#2b2a4c" strokeWidth={3} strokeLinecap="round" />
      <path d="M36 53q5 8 0 11 -6 -3 0 -11zM65 54q5 8 0 11 -6 -3 0 -11z" fill="#62c3ff" />
    </>,
  ),
  twinklecheer: twinkle(
    <>
      {starEyes}
      <path d="M41 56q9 12 18 0z" fill="#2b2a4c" />
    </>,
  ),
  twinklewink: twinkle(
    <>
      <ellipse cx={40} cy={47} rx={3.6} ry={4.4} fill="#2b2a4c" />
      <circle cx={41.3} cy={45.4} r={1.2} fill="#fff" />
      <path d="M55 48q5 -5 10 0" fill="none" stroke="#2b2a4c" strokeWidth={3} strokeLinecap="round" />
      {starSmile}
    </>,
  ),
  bunch: balloons,
  twinkleballoons: (
    <>
      {balloons}
      <g transform="translate(31 158) scale(0.88)">
        {twinkle(
          <>
            {starEyes}
            <path d="M41 56q9 12 18 0z" fill="#2b2a4c" />
          </>,
        )}
      </g>
    </>
  ),
  moonface: (
    <>
      <circle cx={60} cy={60} r={56} fill="#fff3c4" />
      <g fill="#f3dfa0">
        <circle cx={30} cy={34} r={8} />
        <circle cx={88} cy={26} r={6} />
        <circle cx={96} cy={84} r={9} />
        <circle cx={26} cy={88} r={5} />
      </g>
      <path d="M36 54q7 -8 14 0M70 54q7 -8 14 0" stroke="#5b4a7c" strokeWidth={4.4} strokeLinecap="round" fill="none" />
      <ellipse cx={34} cy={68} rx={8} ry={5} fill="#ffb3a7" opacity={0.8} />
      <ellipse cx={86} cy={68} rx={8} ry={5} fill="#ffb3a7" opacity={0.8} />
      <path d="M44 72q16 18 32 0" stroke="#5b4a7c" strokeWidth={4.4} strokeLinecap="round" fill="none" />
    </>
  ),
  /** The hill they climb, in the dark. */
  bighill: (
    <>
      <path d="M0 120Q60 96 110 40 150 -14 196 24 250 78 320 120z" fill="#3f7c86" />
      <path d="M0 120Q60 96 110 40 126 18 142 12 130 60 150 120z" fill="#38707c" />
      <path
        d="M150 120q30 -18 4 -36t10 -32q14 -8 4 -26"
        stroke="#8fbfae"
        strokeWidth={9}
        strokeLinecap="round"
        fill="none"
        opacity={0.55}
      />
      <g fill="#ffd9ec">
        <circle cx={90} cy={92} r={3} />
        <circle cx={226} cy={84} r={3} />
        <circle cx={60} cy={110} r={3} />
        <circle cx={262} cy={108} r={3} />
      </g>
    </>
  ),
  kancil: (
    <>
      <g stroke="#a96a3c" strokeWidth={8} strokeLinecap="round">
        <path d="M44 106v32M96 104v34" />
      </g>
      <g stroke="#c98450" strokeWidth={8} strokeLinecap="round">
        <path d="M56 108v32M84 108v32" />
      </g>
      <g stroke="#5a3a26" strokeWidth={9} strokeLinecap="round">
        <path d="M44 140v3M96 140v3M56 142v3M84 142v3" />
      </g>
      {kancilBody}
      {kancilHead}
    </>
  ),
  kancillompat: (
    <g transform="translate(30 8) rotate(-10 80 80)">
      <g stroke="#a96a3c" strokeWidth={8} strokeLinecap="round">
        <path d="M38 104 10 118M102 98l34 10" />
      </g>
      <g stroke="#c98450" strokeWidth={8} strokeLinecap="round">
        <path d="M48 108 22 128M96 104l32 20" />
      </g>
      <g stroke="#5a3a26" strokeWidth={9} strokeLinecap="round">
        <path d="M9 118l-3 1M137 108l3 1M21 129l-2 2M129 125l2 1" />
      </g>
      {kancilBody}
      {kancilHead}
    </g>
  ),
  kancilmakan: (
    <>
      <g stroke="#a96a3c" strokeWidth={8} strokeLinecap="round">
        <path d="M44 106v32M96 104v34" />
      </g>
      <g stroke="#c98450" strokeWidth={8} strokeLinecap="round">
        <path d="M56 108v32M84 108v32" />
      </g>
      <g stroke="#5a3a26" strokeWidth={9} strokeLinecap="round">
        <path d="M44 140v3M96 140v3M56 142v3M84 142v3" />
      </g>
      {kancilBody}
      {kancilHead}
      <g transform="translate(146 62) rotate(24)">
        <rect x={-8} y={-9} width={42} height={18} rx={9} fill="#4aa84f" />
        <path d="M2 -5h22M6 3h20" stroke="#7fd07f" strokeWidth={2.6} strokeLinecap="round" />
        <path d="M-9 -9q9 2 8 9t-8 9q-4 -9 0 -18z" fill="#e9f7cf" />
      </g>
    </>
  ),
  sheepawake: sheepHead(
    <>
      <circle cx={52} cy={65} r={9.5} fill="#fff" />
      <circle cx={78} cy={65} r={9.5} fill="#fff" />
      <circle cx={53} cy={66} r={5} fill="#2b1d18" />
      <circle cx={77} cy={66} r={5} fill="#2b1d18" />
      <path d="M58 95q7 -5 14 0" stroke="#5b3a2c" strokeWidth={3} strokeLinecap="round" fill="none" />
    </>,
  ),
  sheepasleep: sheepHead(
    <>
      <path d="M45 66q7 6 14 0M71 66q7 6 14 0" stroke="#2b1d18" strokeWidth={3.4} strokeLinecap="round" fill="none" />
      <path d="M58 92q7 6 14 0" stroke="#5b3a2c" strokeWidth={3} strokeLinecap="round" fill="none" />
    </>,
  ),
  jeep: (
    <>
      <path
        d="M58 40 70 8h46"
        stroke="#3d4a5c"
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M66 38 76 14h34v24z" fill="#c9ecfb" />
      <path d="M10 46q0 -8 8 -8h128q12 0 14 12l4 28q1 8 -7 8H14q-8 0 -8 -8z" fill="#5bb04e" />
      <path d="M10 62h152" stroke="#3f8f3a" strokeWidth={5} />
      <path d="M118 8v30" stroke="#3d4a5c" strokeWidth={6} strokeLinecap="round" />
      <circle cx={150} cy={54} r={8} fill="#fff3b0" stroke="#3f8f3a" strokeWidth={3} />
      <circle cx={18} cy={54} r={5} fill="#ff6b5e" />
      <g fill="#37404f">
        <circle cx={44} cy={88} r={20} />
        <circle cx={126} cy={88} r={20} />
      </g>
      <g fill="#cfd6e2">
        <circle cx={44} cy={88} r={9} />
        <circle cx={126} cy={88} r={9} />
      </g>
    </>
  ),
  redboat: (
    <>
      <path d="M6 14Q140 34 274 14 262 66 226 78H54Q18 66 6 14z" fill="#e8474c" />
      <path d="M12 32Q140 52 268 32l-5 14Q140 64 17 46z" fill="#fff" />
      <path d="M6 14Q140 34 274 14" stroke="#b9323c" strokeWidth={7} strokeLinecap="round" fill="none" />
      <path d="M0 72q12 -7 23 0t24 0 23 0 23 0 24 0 23 0 23 0 24 0 23 0 23 0 24 0 23 0V92H0z" fill="#52b6e0" />
      <path d="M30 84h28M118 82h34M212 84h26" stroke="#9fdcf3" strokeWidth={3.4} strokeLinecap="round" />
    </>
  ),
  starjar: (
    <>
      <radialGradient id="star-jar-glow">
        <stop offset="0.45" stopColor="#ffeb9c" stopOpacity={0.95} />
        <stop offset="1" stopColor="#ffeb9c" stopOpacity={0} />
      </radialGradient>
      <circle cx={50} cy={80} r={88} fill="url(#star-jar-glow)" />
      <path d="M20 34h60q10 8 10 22v54q0 16 -16 16H26q-16 0 -16 -16V56q0 -14 10 -22z" fill="#d8f3ff" opacity={0.55} />
      <path d={STAR} transform="translate(21 50) scale(.58)" fill="#ffc531" />
      <path
        d="M20 34h60q10 8 10 22v54q0 16 -16 16H26q-16 0 -16 -16V56q0 -14 10 -22z"
        fill="none"
        stroke="#fff"
        strokeWidth={4}
      />
      <path d="M22 58v44" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.85} />
      <rect x={16} y={12} width={68} height={22} rx={8} fill="#ff8a5c" />
      <path d="M22 24h56" stroke="#d96538" strokeWidth={3.6} strokeLinecap="round" />
    </>
  ),
  helmet: (
    <>
      <circle cx={60} cy={56} r={52} fill="#dff3ff" opacity={0.32} />
      <circle cx={60} cy={56} r={52} fill="none" stroke="#fff" strokeWidth={6} />
      <path d="M26 40q8 -18 26 -24" stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.9} />
      <path d="M24 98q36 20 72 0v10q0 8 -8 8H32q-8 0 -8 -8z" fill="#f2f4fb" />
      <circle cx={60} cy={110} r={4} fill="#ff6b5e" />
    </>
  ),
  branch: (
    <>
      <path d="M0 20Q90 34 170 24T320 18v14Q240 44 168 38T0 40z" fill="#8a5a3a" />
      <path
        d="M20 27q70 8 130 2M200 30q50 2 96 -6"
        stroke="#6f452b"
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
      <g fill="#5fae52">
        <ellipse cx={36} cy={14} rx={20} ry={9} transform="rotate(-18 36 14)" />
        <ellipse cx={92} cy={50} rx={19} ry={8} transform="rotate(20 92 50)" />
        <ellipse cx={248} cy={14} rx={20} ry={9} transform="rotate(14 248 14)" />
        <ellipse cx={296} cy={46} rx={18} ry={8} transform="rotate(-20 296 46)" />
      </g>
    </>
  ),
  fence: (
    <g stroke="#a06a42" strokeWidth={9} strokeLinecap="round">
      <path d="M8 22h204M8 42h204" strokeWidth={7} />
      <path d="M14 10v46M46 8v48M78 10v46M110 8v48M142 10v46M174 8v48M206 10v46" />
    </g>
  ),
  eggdish: (
    <>
      <ellipse cx={60} cy={38} rx={56} ry={11} fill="#c7d3ea" />
      <ellipse cx={60} cy={34} rx={56} ry={11} fill="#fff" />
      <path
        d="M22 30q-4 -14 14 -14 20 -6 22 8 -2 12 -20 10 -14 4 -16 -4z"
        fill="#fffdf4"
        stroke="#e6e0cf"
        strokeWidth={1.4}
      />
      <path
        d="M62 30q-4 -14 14 -14 20 -6 22 8 -2 12 -20 10 -14 4 -16 -4z"
        fill="#fffdf4"
        stroke="#e6e0cf"
        strokeWidth={1.4}
      />
      <circle cx={39} cy={24} r={7} fill="#ffc531" />
      <circle cx={79} cy={24} r={7} fill="#ffc531" />
    </>
  ),
  wig,
  wigmud: (
    <>
      {wig}
      <g fill="#7a4f31">
        <circle cx={30} cy={44} r={7} />
        <circle cx={78} cy={26} r={6} />
        <circle cx={96} cy={60} r={7} />
        <circle cx={52} cy={18} r={5} />
        <path d="M96 64q4 12 0 18 -6 -6 0 -18zM30 48q4 12 0 18 -6 -6 0 -18z" />
      </g>
    </>
  ),
  pit: (
    <>
      <path d="M2 34Q20 12 80 12t78 22q-6 24 -78 24T2 34z" fill="#8d5d38" />
      <ellipse cx={80} cy={34} rx={62} ry={16} fill="#4a2f1c" />
      <path d="M20 30q28 -14 60 -14t60 14" stroke="#a9754a" strokeWidth={5} fill="none" strokeLinecap="round" />
    </>
  ),
  spade: (
    <>
      <path d="M25 12v70" stroke="#b97a48" strokeWidth={8} strokeLinecap="round" />
      <path d="M12 10h26" stroke="#96633b" strokeWidth={9} strokeLinecap="round" />
      <path d="M8 74h34v26Q40 118 25 128 10 118 8 100z" fill="#9aa5c0" />
      <path d="M8 74h34v8H8z" fill="#7f8aa8" />
    </>
  ),
  tin: (
    <>
      <path d="M6 12h48v48q-24 12 -48 0z" fill="#b8c2d8" />
      <path d="M6 24h48v26q-24 10 -48 0z" fill="#e2574c" />
      <ellipse cx={30} cy={12} rx={24} ry={8} fill="#dfe5f2" />
      <ellipse cx={30} cy={12} rx={17} ry={5} fill="#9aa5c0" />
      <circle cx={30} cy={40} r={8} fill="#ffe066" />
    </>
  ),
  croc: croc(
    <>
      {crocEyes}
      <path d="M176 76q36 10 74 -2" stroke="#2f7d4d" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M190 79l5 8 5 -8zM210 80l5 8 5 -8zM230 78l5 8 5 -9z" fill="#fff" />
    </>,
    '#5bcf86',
    '#2f9f60',
  ),
  /** ...as long as it does not move. */
  crocasleep: croc(
    <>
      <circle cx={194} cy={54} r={9} fill="#8a6b45" />
      <circle cx={212} cy={54} r={9} fill="#8a6b45" />
      <path d="M188 55q6 4 12 0M206 55q6 4 12 0" stroke="#5a4227" strokeWidth={3} strokeLinecap="round" fill="none" />
      <ellipse cx={30} cy={74} rx={10} ry={12} fill="#c9a673" />
      <ellipse cx={30} cy={74} rx={5} ry={6} fill="none" stroke="#8a6b45" strokeWidth={2.4} />
    </>,
    '#9b7a50',
    '#7c5f3c',
  ),
  crocsad: croc(
    <>
      {crocEyes}
      <path d="M182 40l16 -8M226 40l-14 -8" stroke="#2f7d4d" strokeWidth={5} strokeLinecap="round" />
      <path d="M186 82q32 -12 62 -2" stroke="#2f7d4d" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M222 60q8 12 0 16 -9 -4 0 -16z" fill="#7cc7f5" />
    </>,
    '#5bcf86',
    '#2f9f60',
  ),
  mud: (
    <>
      <path
        d="M6 34Q2 14 40 14 56 2 96 8 130 0 152 14 198 14 194 36 188 56 140 52 100 62 60 52 12 56 6 34z"
        fill="#7a4f31"
      />
      <path
        d="M36 28q20 -10 44 -6M108 24q22 -8 48 2"
        stroke="#96643f"
        strokeWidth={6}
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  splats: splats('#7a4f31'),
  splatswater: splats('#6cc6f2'),
  tub: (
    <>
      <ellipse cx={100} cy={26} rx={94} ry={15} fill="#e4ecfb" />
      <ellipse cx={100} cy={27} rx={84} ry={11} fill="#86d3f0" />
    </>
  ),
  /** ...and the side of it that is in front of who sits in it. */
  tubfront: (
    <>
      <path d="M6 26q94 26 188 0 2 54 -30 68H36Q4 80 6 26z" fill="#fff" />
      <path d="M6 26q94 26 188 0v8q-94 26 -188 0z" fill="#dbe5f8" />
      <path d="M44 94l-8 14M156 94l8 14" stroke="#ffcf3f" strokeWidth={10} strokeLinecap="round" />
      <g fill="#fff" stroke="#d3e4fb" strokeWidth={2}>
        <circle cx={36} cy={26} r={13} />
        <circle cx={58} cy={33} r={15} />
        <circle cx={84} cy={36} r={12} />
        <circle cx={150} cy={32} r={14} />
        <circle cx={128} cy={37} r={11} />
        <circle cx={170} cy={24} r={11} />
      </g>
    </>
  ),
  /** A stall with a striped roof. Whoever sells stands behind it. */
  fishshop: (
    <>
      <path d="M20 40v154M200 40v154" stroke="#96633b" strokeWidth={9} />
      <path d="M10 118h200v78H10z" fill="#4b9fd8" />
      <path d="M4 108h212v14H4z" fill="#f4f8ff" />
      <path d="M10 134h200v5H10z" fill="#2f7fb8" />
      <image href={emojiUrl('fish')} x={24} y={76} width={42} height={42} />
      <image href={emojiUrl('fish')} x={154} y={78} width={38} height={38} />
      <path d="M8 44 24 8H196L212 44z" fill="#fff" />
      <path d="M8 44 24 8h29l-8 36zM82 44l4 -36h29l3 36zM154 44 146 8h29l13 36z" fill="#e2574c" />
      <path d="M8 44h37a18 14 0 0 1 -37 0zM82 44h36a18 14 0 0 1 -36 0zM154 44h36a18 14 0 0 1 -36 0z" fill="#e2574c" />
      <path d="M45 44h37a18 14 0 0 1 -37 0zM118 44h36a18 14 0 0 1 -36 0zM190 44h22q-4 13 -12 13t-10 -13z" fill="#fff" />
      <text
        x={110}
        y={180}
        textAnchor="middle"
        fontSize={34}
        fontWeight={700}
        fill="#fff"
        fontFamily="'Little Stars Letters', sans-serif"
      >
        fish
      </text>
    </>
  ),
  dish: (
    <>
      <ellipse cx={80} cy={18} rx={78} ry={11} fill="#c7d3ea" />
      <ellipse cx={80} cy={13} rx={78} ry={11} fill="#fff" />
      <ellipse cx={80} cy={13} rx={56} ry={7} fill="#eaf0fb" />
    </>
  ),
  chips: (
    <>
      <path
        d="M20 46 14 10l9 -2 7 36zM32 44 30 4h10l2 40zM46 44 52 6l9 2 -6 38zM56 46 68 16l8 4 -10 28z"
        fill="#ffd65a"
      />
      <path d="M26 46 24 18h8l3 28zM42 46 44 16h8l-1 30z" fill="#f2b92f" />
      <path d="M10 40Q40 54 70 40L62 86Q40 92 18 86z" fill="#e2574c" />
      <path d="M22 48l4 38M40 51v39M58 48l-4 38" stroke="#fff" strokeWidth={6} />
    </>
  ),
  redsock: (
    <>
      <path d="M22 14H72V74Q72 84 84 88L98 92Q112 100 106 114 102 124 88 124H46Q22 124 22 96z" fill="#e2404f" />
      <path d="M22 40h50M22 56h50" stroke="#fff" strokeWidth={7} />
      <path d="M80 87q-10 14 -4 37h12q14 0 18 -10 6 -14 -8 -22z" fill="#b92c3b" />
      <path d="M22 88q18 0 22 36 -20 0 -22 -28z" fill="#b92c3b" />
      <path d="M18 6h58q5 0 5 7t-5 7H18q-5 0 -5 -7t5 -7z" fill="#ff7782" />
    </>
  ),
  /** The same on somebody's head. */
  sockhat: (
    <>
      <path d="M16 82Q12 44 44 34 76 26 92 8 108 0 108 18 104 40 84 54 80 66 80 82z" fill="#e2404f" />
      <path d="M17 66q32 -14 64 0M24 50q28 -14 54 0" stroke="#fff" strokeWidth={6} fill="none" />
      <path d="M12 76h72q5 0 5 7t-5 7H12q-5 0 -5 -7t5 -7z" fill="#ff7782" />
    </>
  ),
  ducksock: sockDuck(
    <path d="M66 30q6 5 12 0" stroke="#26233f" strokeWidth={4} strokeLinecap="round" fill="none" />,
    'M52 34 28 40q6 10 26 8z',
  ),
  ducksockstuck: sockDuck(
    <>
      <circle cx={70} cy={28} r={9} fill="#fff" />
      <circle cx={68} cy={29} r={4.6} fill="#26233f" />
    </>,
    'M54 32 26 28q2 8 18 11L28 50q12 6 28 -4z',
  ),
  /** Duck with the sock where it belongs. */
  duckinsock: (
    <>
      <image href={emojiUrl('duck')} x={8} y={0} width={112} height={112} />
      <path d="M52 100V122" stroke="#f3b02c" strokeWidth={8} strokeLinecap="round" />
      <path d="M40 126h20" stroke="#f3b02c" strokeWidth={8} strokeLinecap="round" />
      <path d="M72 92H94V112L104 116Q112 122 106 128H80Q72 128 72 116z" fill="#e2404f" />
      <path d="M72 102h22" stroke="#fff" strokeWidth={5} />
      <path d="M69 88h28q3 0 3 4t-3 4H69q-3 0 -3 -4t3 -4z" fill="#ff7782" />
    </>
  ),
  cucumbers: (
    <>
      <path d="M4 66q50 -20 102 0z" fill="#5fb05a" />
      <image href={emojiUrl('cucumber')} x={4} y={18} width={44} height={44} />
      <image href={emojiUrl('cucumber')} x={34} y={6} width={48} height={48} />
      <image href={emojiUrl('cucumber')} x={62} y={20} width={44} height={44} />
    </>
  ),
  // ------------------------------------------------- the goats, and Lebaran
  bridge: (
    <>
      <path d="M0 74Q160 -6 320 74V98Q160 18 0 98z" fill="#a86f45" />
      <path d="M0 74Q160 -6 320 74V81Q160 1 0 81z" fill="#c98b56" />
      <path
        d="M30 62v24M62 49v25M94 40v25M126 35v25M160 33v25M194 35v25M226 40v25M258 49v25M290 62v24"
        stroke="#8a5a3a"
        strokeWidth={3}
      />
      <g stroke="#8a5a3a" strokeWidth={9} strokeLinecap="round">
        <path d="M44 74V106M276 74V106" />
      </g>
      <g stroke="#b97a48" strokeWidth={6} strokeLinecap="round" fill="none">
        <path d="M18 64V40M86 39V16M160 30V6M234 39V16M302 64V40" />
        <path d="M18 42Q160 -28 302 42" />
      </g>
    </>
  ),
  troll: troll(
    'M42 52L64 58M110 52L88 58',
    TROLL_EYES,
    <path d="M56 112Q76 100 96 112" stroke="#3a2a1c" strokeWidth={5} strokeLinecap="round" fill="none" />,
  ),
  trollsad: troll(
    'M42 58L62 50M110 58L90 50',
    <>
      {TROLL_EYES}
      <path d="M46 80q-8 12 0 16 8 -4 0 -16zM106 80q-8 12 0 16 8 -4 0 -16z" fill="#8fd6fb" />
    </>,
    <path d="M62 112Q76 104 90 112" stroke="#3a2a1c" strokeWidth={5} strokeLinecap="round" fill="none" />,
  ),
  trollglad: troll(
    'M44 50Q54 44 64 50M88 50Q98 44 108 50',
    TROLL_EYES,
    <>
      <path d="M52 102Q76 110 100 102 96 126 76 126T52 102z" fill="#5a2b1c" />
      <path d="M62 105l5 7 5 -6zM82 106l5 6 5 -7z" fill="#fff" />
    </>,
  ),
  ketupat: (
    <>
      <path d="M45 18C30 8 34 -2 45 6 56 -2 60 8 45 18z" fill="#4fa04a" />
      <path d="M45 14L82 52 45 90 8 52z" fill="#8cc63f" />
      <g stroke="#f7e26b" strokeWidth={8}>
        <path d="M27 33L64 71M36 23L73 61M17 43L54 81" />
      </g>
      <g stroke="#5fae3c" strokeWidth={8}>
        <path d="M63 33L54 42M45 51L36 60M54 23L45 32M36 42L27 51M73 43L64 52M54 61L45 70" />
      </g>
      <path d="M45 14L82 52 45 90 8 52z" fill="none" stroke="#4b8f34" strokeWidth={3} strokeLinejoin="round" />
      <path d="M45 90Q40 104 26 116M45 90Q50 104 64 116M45 90V118" stroke="#8cc63f" strokeWidth={5} fill="none" />
    </>
  ),
  beduk: (
    <>
      <path d="M24 148L44 92M146 148L126 92M30 130H140" stroke="#8a5a3a" strokeWidth={9} strokeLinecap="round" />
      <path d="M42 20H132Q150 62 132 104H42Q24 62 42 20z" fill="#b5533c" />
      <path d="M56 20Q42 62 56 104M118 20Q132 62 118 104" stroke="#8f3d2b" strokeWidth={4} fill="none" />
      <ellipse cx={42} cy={62} rx={18} ry={44} fill="#8a5a3a" />
      <ellipse cx={41} cy={62} rx={14} ry={38} fill="#fbeed3" />
      <g fill="#f2c14e">
        <circle cx={80} cy={24} r={3.4} />
        <circle cx={100} cy={24} r={3.4} />
        <circle cx={80} cy={100} r={3.4} />
        <circle cx={100} cy={100} r={3.4} />
      </g>
      <path d="M4 34L30 56" stroke="#c98b56" strokeWidth={6} strokeLinecap="round" />
      <circle cx={31} cy={57} r={8} fill="#e2685c" />
    </>
  ),
  cookiejar: (
    <>
      <rect x={6} y={20} width={68} height={82} rx={14} fill="#e9f6fd" />
      <g fill="#e8a94a" stroke="#c98532" strokeWidth={2}>
        <circle cx={22} cy={88} r={10} />
        <circle cx={41} cy={90} r={10} />
        <circle cx={59} cy={87} r={10} />
        <circle cx={31} cy={72} r={10} />
        <circle cx={51} cy={71} r={10} />
        <circle cx={22} cy={57} r={10} />
        <circle cx={41} cy={55} r={10} />
        <circle cx={60} cy={56} r={10} />
      </g>
      <g fill="#8f2f3c">
        <circle cx={31} cy={72} r={3} />
        <circle cx={51} cy={71} r={3} />
        <circle cx={22} cy={57} r={3} />
        <circle cx={41} cy={55} r={3} />
        <circle cx={60} cy={56} r={3} />
        <circle cx={41} cy={90} r={3} />
      </g>
      <rect x={6} y={20} width={68} height={82} rx={14} fill="none" stroke="#b9dcee" strokeWidth={4} />
      <path d="M16 34v44" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      <rect x={2} y={8} width={76} height={18} rx={7} fill="#e2574c" />
      <rect x={32} y={0} width={16} height={10} rx={4} fill="#c94f4a" />
    </>
  ),
  /** As in Word Moles, half out of its hill. */
  mole: (
    <>
      <path d="M4 168C22 166 32 134 54 120 74 107 126 107 146 120c22 14 32 46 50 48z" fill="#8a5a38" />
      <ellipse cx={100} cy={125} rx={62} ry={14.5} fill="#3a2114" />
      <g transform="translate(34 2) scale(1.32)">
        <path d="M10 88V58C10 28 27 10 50 10s40 18 40 48v40H10z" fill="#85695b" />
        <path
          d="M14.6 34C11.6 41 10 49 10 58v38h8C16 80 17 56 14.6 34zM85.4 34C88.4 41 90 49 90 58v38h-8C84 80 83 56 85.4 34z"
          fill="#775c4f"
        />
        <path d="M23 62c0-14 11-22 27-22s27 8 27 22-12 24-27 24-27-10-27-24z" fill="#f8e2d4" />
        <path
          d="M27 58l-13-3M27 64l-13 2M73 58l13-3M73 64l13 2"
          stroke="#fff"
          strokeWidth={2}
          strokeLinecap="round"
          fill="none"
        />
        <circle cx={34.5} cy={36.5} r={5} fill="#2b211d" />
        <circle cx={65.5} cy={36.5} r={5} fill="#2b211d" />
        <circle cx={36.3} cy={34.6} r={1.7} fill="#fff" />
        <circle cx={67.3} cy={34.6} r={1.7} fill="#fff" />
        <circle cx={27} cy={50} r={4.6} fill="#ffb1a6" />
        <circle cx={73} cy={50} r={4.6} fill="#ffb1a6" />
        <path
          d="M50 60v6.5M38 65.5c2.5 4.5 9 5 12 1 3 4 9.5 3.5 12-1"
          stroke="#5b4438"
          strokeWidth={2.6}
          strokeLinecap="round"
          fill="none"
        />
        <ellipse cx={50} cy={52} rx={12.5} ry={9.8} fill="#ff7d95" />
        <ellipse cx={46} cy={48.4} rx={4.4} ry={2.5} fill="#ffd3dc" />
        <path
          d="M50 12C48 4 43 2 39 2M50 12c0-9 3-12 7-13M50 12c4-6 9-7 13-5"
          stroke="#775c4f"
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
        />
      </g>
      <path d="M38 125c8 19 116 19 124 0 10 12 18 40 34 43q-96 8-192 0c16-3 24-31 34-43z" fill="#a06c44" />
      <path d="M38 125c8 19 116 19 124 0 2 2.4 4 5.5 6 9-16 18-120 18-136 0 2-3.5 4-6.6 6-9z" fill="#b57f54" />
      <g fill="#ffab9f">
        <ellipse cx={52} cy={134} rx={15} ry={9} />
        <ellipse cx={148} cy={134} rx={15} ry={9} />
      </g>
    </>
  ),
  /** A pig for coins. */
  bank: (
    <>
      <path d="M36 84h18v26H36zM88 84h18v26H88z" fill="#f2789f" />
      <path d="M124 52q16 -2 12 -14 -4 -8 -10 0" stroke="#f2789f" strokeWidth={5} strokeLinecap="round" fill="none" />
      <ellipse cx={72} cy={60} rx={56} ry={40} fill="#ff9dbd" />
      <path d="M26 34L24 10 48 24z" fill="#f2789f" />
      <ellipse cx={18} cy={62} rx={13} ry={16} fill="#ffc2d6" />
      <path d="M14 56v9M21 56v9" stroke="#e0608b" strokeWidth={4} strokeLinecap="round" />
      <circle cx={38} cy={48} r={4.6} fill="#3a2233" />
      <circle cx={39.6} cy={46.4} r={1.5} fill="#fff" />
      <path d="M62 23h28" stroke="#b9436c" strokeWidth={6} strokeLinecap="round" />
      <path d="M92 40q16 6 20 20" stroke="#ffd0e0" strokeWidth={7} strokeLinecap="round" fill="none" />
    </>
  ),
  crow: (
    <>
      {crowBody}
      <g transform="translate(46 34)">{crowHead}</g>
    </>
  ),
  /** Bent over, with the beak in something low. */
  crowdrink: (
    <>
      <g transform="translate(0 10)">{crowBody}</g>
      <g transform="translate(40 58) rotate(-52)">{crowHead}</g>
    </>
  ),
  juglow: jug(112, 0),
  jugmid: jug(74, 6),
  jugfull: jug(22, 11),
  stones: (
    <>
      <ellipse cx={26} cy={28} rx={17} ry={11} fill="#8f97a8" />
      <ellipse cx={56} cy={31} rx={14} ry={8.5} fill="#a9b0bf" />
      <ellipse cx={42} cy={17} rx={13} ry={9} fill="#7b8394" />
      <ellipse cx={84} cy={29} rx={16} ry={10} fill="#8f97a8" />
      <ellipse cx={107} cy={32} rx={11} ry={7} fill="#a9b0bf" />
      <path d="M18 24q6 -5 13 -3M77 25q6 -4 12 -2" stroke="#c9cfdb" strokeWidth={3} strokeLinecap="round" fill="none" />
    </>
  ),
  /** The golden cucumber of the tale, on its leaves. */
  goldcucumber: (
    <>
      <path d="M16 84Q40 60 62 86 90 58 112 88 140 60 176 86 150 108 96 104 40 108 16 84z" fill="#4faf55" />
      <path d="M22 62C18 34 46 22 92 22 142 22 172 36 168 62 164 88 136 96 94 96 48 96 26 88 22 62z" fill="#ffc531" />
      <path d="M22 62C18 34 46 22 92 22 120 22 142 26 155 35 110 30 54 38 40 90 29 84 24 75 22 62z" fill="#ffd95a" />
      <path
        d="M52 40h1M78 34h1M108 36h1M136 46h1M70 60h1M100 58h1M128 66h1M60 78h1M92 80h1"
        stroke="#e39b10"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <path d="M166 56Q184 50 180 32" stroke="#3a9144" strokeWidth={7} strokeLinecap="round" fill="none" />
      <path d="M44 46Q60 32 84 32" stroke="#fff3c0" strokeWidth={6} strokeLinecap="round" fill="none" />
    </>
  ),
  /** The lower half of it, like a cradle. */
  goldopen: (
    <>
      <path d="M12 96Q40 72 62 98 90 72 112 100 142 74 180 98 150 120 96 116 40 120 12 96z" fill="#4faf55" />
      <ellipse cx={95} cy={62} rx={74} ry={15} fill="#f7f0c8" />
      <path d="M20 62C22 96 50 108 95 108 140 108 168 96 170 62 150 78 40 78 20 62z" fill="#ffc531" />
      <path d="M20 62C22 82 32 94 48 101 42 92 40 82 42 73 32 70 24 66 20 62z" fill="#ffd95a" />
      <path d="M62 92h1M92 96h1M124 92h1M78 84h1M108 84h1" stroke="#e39b10" strokeWidth={6} strokeLinecap="round" />
    </>
  ),
  bamboo: (
    <>
      {[
        [18, 24],
        [50, 4],
        [82, 18],
        [114, 0],
        [146, 14],
        [178, 6],
        [204, 26],
      ].map(([x, top], i) => (
        <g key={x}>
          <path d={`M${x} ${top}V200`} stroke={i % 2 ? '#6cbf57' : '#52a845'} strokeWidth={15} />
          <path d={`M${x - 3.5} ${top}V200`} stroke="#9bdc83" strokeWidth={3} />
          {[46, 92, 138, 184].map((y) => (
            <path
              key={y}
              d={`M${x - 8.5} ${y + (i % 3) * 8}h17`}
              stroke="#3a8a35"
              strokeWidth={4}
              strokeLinecap="round"
            />
          ))}
          <path
            d={`M${x} ${top + 30}q18 -16 32 -8 -12 14 -32 8zM${x} ${top + 66}q-18 -16 -30 -8 12 14 30 8z`}
            fill={i % 2 ? '#3f9a3c' : '#63b94e'}
          />
        </g>
      ))}
    </>
  ),
  pouch: (
    <>
      <path d="M20 20Q2 40 8 56 16 66 30 65 46 66 53 55 58 40 40 20z" fill="#c0553f" />
      <path d="M17 7Q30 14 43 7L40 21H20z" fill="#d97355" />
      <path d="M17 21h26" stroke="#ffcf3f" strokeWidth={5} strokeLinecap="round" />
      <path d="M30 34l3 6 7 1 -5 5 1 7 -6 -3.500 -6 3.500 1 -7 -5 -5 7 -1z" fill="#ffcf3f" />
    </>
  ),
  /** Thick mud, to lie in front of somebody who is stuck in it. */
  gluemud: (
    <>
      <path d="M6 44Q20 14 56 24 84 4 122 20 158 2 190 22 230 14 234 46 226 70 120 68 12 70 6 44z" fill="#7a5233" />
      <path
        d="M26 42q20 -10 44 -4M102 34q26 -8 48 0M170 44q20 -8 40 -2"
        stroke="#9a6d48"
        strokeWidth={5}
        strokeLinecap="round"
        fill="none"
      />
      <circle cx={84} cy={50} r={7} fill="#9a6d48" />
      <circle cx={156} cy={54} r={5} fill="#9a6d48" />
    </>
  ),
  eggleaf: (
    <>
      <path d={leafShape} fill="#5fb85a" />
      <path
        d="M8 60Q70 52 152 34M52 56q10 -18 30 -28M84 50q12 -14 30 -20M60 56q14 16 34 18M92 49q14 12 30 12"
        stroke="#3f9440"
        strokeWidth={3.5}
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx={74} cy={38} rx={8} ry={10} fill="#fffbe6" />
      <ellipse cx={71.5} cy={34} rx={2.5} ry={3.5} fill="#fff" />
    </>
  ),
  /** The same leaf, with bites out of its edge. */
  eatenleaf: (
    <>
      <path
        d="M8 60C18 39 36 25 56 18A14 14 0 0 0 82 14A12 12 0 0 0 104 15C120 18 137 25 152 34 148 41 143 48 137 54A15 15 0 0 0 116 72A13 13 0 0 0 96 80C66 86 34 80 8 60z"
        fill="#5fb85a"
      />
      <path
        d="M8 60Q70 52 152 34M52 56q8 -14 18 -20M60 56q14 14 26 16"
        stroke="#3f9440"
        strokeWidth={3.5}
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  twig: (
    <>
      <path d="M0 24Q70 10 130 20 176 28 220 18" stroke="#8a6a45" strokeWidth={10} strokeLinecap="round" fill="none" />
      <path d="M44 16q6 -14 22 -14 -2 14 -22 14zM168 24q8 16 26 16 -4 -16 -26 -16z" fill="#5fb85a" />
    </>
  ),
  chrysalis,
  chrysalisopen: (
    <>
      {chrysalis}
      <path d="M30 40C38 50 38 76 30 92 22 76 22 50 30 40z" fill="#3f5a2c" />
    </>
  ),
  /** Something low to hide under. */
  cupboard: (
    <>
      <rect x={12} y={88} width={14} height={22} rx={3} fill="#7b4f2e" />
      <rect x={164} y={88} width={14} height={22} rx={3} fill="#7b4f2e" />
      <rect x={4} y={6} width={182} height={84} rx={8} fill="#a86f42" />
      <rect x={14} y={16} width={76} height={64} rx={6} fill="#c08a58" />
      <rect x={100} y={16} width={76} height={64} rx={6} fill="#c08a58" />
      <circle cx={82} cy={48} r={4.5} fill="#ffcf3f" />
      <circle cx={108} cy={48} r={4.5} fill="#ffcf3f" />
    </>
  ),
  ...GINGER_ART,
  ...DUCKLING_ART,
  ...RAIN_ART,
  ...SEMUT_ART,
  ...KEDOU_ART,
  ...PASAR_ART,
  ...TOOTH_ART,
  ...LIGHTS_ART,
  ...LOMBA_ART,
  ...DIAOYU_ART,
  ...SOUP_ART,
  ...JACK_ART,
  ...DAXIANG_ART,
  ...BAWANG_ART,
}

export function PropArt({ id }: { id: PropId }) {
  return (
    <svg viewBox={PROPS[id]} aria-hidden="true">
      {ART[id]}
    </svg>
  )
}
