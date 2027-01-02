/** What comes first, and what comes next: four pictures for each of five things to do. */
import type { ReactNode } from 'react'
import { emojiUrl } from '../../data/emoji'
import type { OrderId } from '../../data/lunch'

const SKIN = '#ffc83d'
const SHADE = '#f0a92b'
const WATER = '#5db9ef'

/** Two hands that are held out, one beside the other. */
const Hands = () => (
  <g stroke={SHADE} strokeWidth={1.6} strokeLinejoin="round" fill={SKIN}>
    <path d="M12 96Q8 74 20 64L28 47Q32 41 35 46V62Q44 60 46 68Q50 84 42 96Z" />
    <path d="M88 96Q92 74 80 64L72 47Q68 41 65 46V62Q56 60 54 68Q50 84 58 96Z" />
  </g>
)
const Tap = () => (
  <g>
    <path d="M34 4H66V12H56V18H70Q80 18 80 30H68Q68 28 64 28H36Q32 28 32 20Q32 18 36 18H44V12H34Z" fill="#b6c3d1" />
    <path d="M34 4H66V8H34Z" fill="#94a5b8" />
  </g>
)
const Stream = ({ to }: { to: number }) => (
  <path
    d={`M70 32Q69 50 71 ${to}M77 32Q78 50 76 ${to}`}
    stroke={WATER}
    strokeWidth={4}
    strokeLinecap="round"
    fill="none"
  />
)
const DROP = 'M0-6Q5 1 5 4A5 5 0 0 1-5 4Q-5 1 0-6Z'
const Drops = ({ at }: { at: readonly (readonly [number, number])[] }) => (
  <>
    {at.map(([x, y]) => (
      <path key={`${x}${y}`} d={DROP} transform={`translate(${x} ${y})`} fill={WATER} />
    ))}
  </>
)
const Bubbles = ({ at }: { at: readonly (readonly [number, number, number])[] }) => (
  <>
    {at.map(([x, y, r]) => (
      <g key={`${x}${y}`}>
        <circle cx={x} cy={y} r={r} fill="#fff" stroke="#cfe3f6" strokeWidth={1.4} />
        <path
          d={`M${x - r * 0.5} ${y - r * 0.1}a${r * 0.5} ${r * 0.5} 0 0 1 ${r * 0.4}-${r * 0.4}`}
          stroke="#9fd0f2"
          strokeWidth={1.6}
          strokeLinecap="round"
          fill="none"
        />
      </g>
    ))}
  </>
)
const Sparkle = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path
    d="M0-9Q1.500-1.500 9 0Q1.500 1.500 0 9Q-1.500 1.500-9 0Q-1.500-1.500 0-9Z"
    transform={`translate(${x} ${y}) scale(${s})`}
    fill="#ffd34d"
  />
)
/** A mouth from near, with two rows of teeth. */
const Mouth = ({ foam, shine }: { foam?: boolean; shine?: boolean }) => (
  <>
    <circle cx={50} cy={50} r={44} fill={SKIN} />
    <circle cx={33} cy={34} r={5} fill="#2b2a4c" />
    <circle cx={67} cy={34} r={5} fill="#2b2a4c" />
    <path d="M22 54Q50 48 78 54Q76 82 50 84Q24 82 22 54Z" fill="#a13a4a" />
    <path d="M24 54Q50 49 76 54V63Q50 67 24 63Z" fill="#fff" />
    <path d="M29 74Q50 68 71 74Q62 83 50 84Q38 83 29 74Z" fill="#fff" />
    <path d="M37 52V64M50 51V65M63 52V64" stroke="#dfe3ee" strokeWidth={1.6} />
    {foam && (
      <Bubbles
        at={[
          [30, 60, 5],
          [41, 66, 6],
          [54, 66, 5.5],
          [36, 73, 4],
        ]}
      />
    )}
    {shine && (
      <>
        <Sparkle x={74} y={47} s={1.3} />
        <Sparkle x={24} y={72} />
        <Sparkle x={84} y={66} s={0.7} />
      </>
    )}
  </>
)
const Brush = ({ x, y, turn, paste }: { x: number; y: number; turn: number; paste?: boolean }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <rect x={-6} y={-5} width={70} height={9} rx={4.5} fill="#f2545b" />
    <path d="M-4-5V-16H20V-5Z" fill="#dff1ff" />
    <path d="M2-5V-16M8-5V-16M14-5V-16" stroke="#9fd0f2" strokeWidth={2} />
    {paste && <path d="M-4-16Q-2-26 5-21Q9-27 13-21Q21-25 20-16Z" fill="#7fe0c8" />}
  </g>
)
/** A slice of bread that lies there, seen a little from above, and what is on it. */
const Lying = ({ y, children }: { y: number; children?: ReactNode }) => (
  <g transform={`translate(0 ${y})`}>
    <path d="M14 0H86V8Q86 15 79 15H21Q14 15 14 8Z" fill="#c98a4b" />
    <path d="M14 0Q14-12 30-12H70Q86-12 86 0Q86 6 79 6H21Q14 6 14 0Z" fill="#fbe3b6" />
    {children}
  </g>
)
const Cheese = ({ y }: { y: number }) => (
  <g transform={`translate(0 ${y})`}>
    <path d="M12 0L50-11L88 0L50 11Z" fill="#ffd34d" />
    <path d="M12 0L50 11L88 0V4L60 13L58 20L52 15L12 4Z" fill="#f3b62b" />
    <ellipse cx={38} cy={-1} rx={5} ry={2.4} fill="#f3b62b" />
    <ellipse cx={60} cy={2} rx={4} ry={2} fill="#f3b62b" />
  </g>
)
const Tomato = ({ y }: { y: number }) => (
  <g transform={`translate(0 ${y})`}>
    {[32, 66].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={2.5} rx={19} ry={9} fill="#c7323a" />
        <ellipse cx={x} cy={0} rx={19} ry={9} fill="#f2545b" />
        <ellipse cx={x} cy={0} rx={14.5} ry={6.3} fill="#ff8b86" />
        <path d={`M${x - 14} 0H${x + 14}M${x} -6V6`} stroke="#f2545b" strokeWidth={2.4} />
      </g>
    ))}
  </g>
)
const Board = () => <path d="M6 78H94V86Q94 90 90 90H10Q6 90 6 86Z" fill="#c9905a" />
const Glass = ({ fill }: { fill?: string }) => (
  <g>
    {fill && <path d="M31 44H69L66 86Q66 88 63 88H37Q34 88 34 86Z" fill={fill} />}
    <path d="M28 20H72L67 88Q67 92 62 92H38Q33 92 33 88Z" fill="#bfe3fb" opacity={0.45} />
    <path
      d="M28 20H72L67 88Q67 92 62 92H38Q33 92 33 88Z"
      fill="none"
      stroke="#8fc4e8"
      strokeWidth={3}
      strokeLinejoin="round"
    />
  </g>
)
/** Half an orange, as it looks when it is cut. */
const Half = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 20})`}>
    <circle r={20} fill="#ff8a1f" />
    <circle r={16.5} fill="#ffe3b0" />
    {[0, 60, 120, 180, 240, 300].map((turn) => (
      <path key={turn} d="M0-2L-5.500-13.500Q0-16 5.500-13.500Z" transform={`rotate(${turn})`} fill="#ffa63d" />
    ))}
  </g>
)
const Leaves = ({ y = 0 }: { y?: number }) => (
  <path
    d="M50 42V16M50 40Q36 32 34 16M50 40Q64 32 66 16"
    transform={`translate(0 ${y})`}
    stroke="#45a255"
    strokeWidth={6}
    strokeLinecap="round"
    fill="none"
  />
)
const Root = ({ y = 0 }: { y?: number }) => (
  <g transform={`translate(0 ${y})`}>
    <path d="M36 44Q50 36 64 44Q62 72 50 90Q38 72 36 44Z" fill="#ff8a2b" />
    <path d="M38 56H48M62 62H53M43 73H50" stroke="#e06f12" strokeWidth={2.6} strokeLinecap="round" />
  </g>
)

const PICTURES: Record<OrderId, readonly [ReactNode, ReactNode, ReactNode, ReactNode]> = {
  hands: [
    <>
      <Tap />
      <Stream to={62} />
      <Hands />
      <Drops
        at={[
          [22, 44],
          [44, 50],
          [86, 52],
          [50, 84],
        ]}
      />
    </>,
    <>
      <Hands />
      <rect x={31} y={42} width={38} height={22} rx={8} fill="#ff9ecb" stroke="#f277b2" strokeWidth={2} />
      <Bubbles
        at={[
          [24, 52, 8],
          [38, 34, 9],
          [56, 30, 7],
          [72, 42, 9],
          [80, 58, 6],
          [50, 72, 8],
          [34, 74, 6],
          [66, 74, 7],
        ]}
      />
    </>,
    <>
      <Tap />
      <Stream to={78} />
      <Hands />
      <Drops
        at={[
          [20, 46],
          [84, 48],
          [48, 50],
          [36, 84],
        ]}
      />
      <Bubbles
        at={[
          [30, 88, 6],
          [44, 92, 5],
          [60, 90, 6],
        ]}
      />
    </>,
    <>
      <Hands />
      <path d="M16 40H84V86Q72 80 62 86T38 86T16 86Z" fill="#7fc4f5" />
      <path d="M16 48H84M16 56H84" stroke="#fff" strokeWidth={3.4} />
      <path d="M16 40H84V44H16Z" fill="#57a9e2" />
      <Sparkle x={20} y={22} />
      <Sparkle x={80} y={20} s={1.3} />
      <Sparkle x={50} y={26} s={0.8} />
    </>,
  ],
  teeth: [
    <>
      <Brush x={22} y={66} turn={-8} paste />
      <g transform="translate(52 34) rotate(28)">
        <path d="M-22-12H24V12H-22Q-28 0-22-12Z" fill="#7fe0c8" />
        <path d="M-22-12L-34-5V5L-22 12Z" fill="#fff" stroke="#cfd6e4" strokeWidth={1.6} />
        <path d="M24-13H30V13H24Z" fill="#54c4a9" />
        <path d="M-12 0H14" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      </g>
    </>,
    <>
      <Mouth foam />
      <Brush x={42} y={69} turn={12} />
    </>,
    <>
      <Glass fill={WATER} />
      <Drops
        at={[
          [14, 40],
          [86, 34],
          [16, 66],
          [87, 60],
        ]}
      />
    </>,
    <>
      <Mouth shine />
    </>,
  ],
  sandwich: [
    <>
      <Board />
      <Lying y={63} />
    </>,
    <>
      <Board />
      <Lying y={63} />
      <Cheese y={50} />
    </>,
    <>
      <Board />
      <Lying y={63} />
      <Cheese y={50} />
      <Tomato y={41} />
    </>,
    <>
      <Board />
      <Lying y={63} />
      <Cheese y={50} />
      <Tomato y={41} />
      <Lying y={26} />
    </>,
  ],
  soup: [
    <>
      <Leaves />
      <path d="M0 42H100V100H0Z" fill="#a06a42" />
      <path d="M0 38Q25 32 50 38T100 38V47H0Z" fill="#7cc46c" />
      <ellipse cx={50} cy={66} rx={20} ry={28} fill="#84532f" />
      <Root />
    </>,
    <>
      <path d="M0 70H100V100H0Z" fill="#a06a42" />
      <path d="M0 66Q25 60 50 66T100 66V74H0Z" fill="#7cc46c" />
      <ellipse cx={50} cy={72} rx={14} ry={4.5} fill="#84532f" />
      <Leaves y={-14} />
      <Root y={-20} />
      <path d="M30 20Q38 10 46 14M70 20Q62 10 54 14" stroke={SKIN} strokeWidth={9} strokeLinecap="round" fill="none" />
      <path d="M16 60L10 52M84 60L90 52" stroke="#a06a42" strokeWidth={4} strokeLinecap="round" />
    </>,
    <>
      <Board />
      {[16, 30, 44].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={72} rx={8} ry={9} fill="#e06f12" />
          <ellipse cx={x + 2.5} cy={71} rx={7.5} ry={9} fill="#ff9b45" />
          <circle cx={x + 2.5} cy={71} r={3} fill="#ffc078" />
        </g>
      ))}
      <path d="M58 62Q74 58 92 66Q92 74 86 76H62Z" fill="#ff8a2b" />
      <path d="M52 20L60 16L64 70L55 72Z" fill="#cfd8e3" />
      <path d="M50 2H60Q63 2 63 6V18L51 22Q49 12 50 2Z" fill="#7a4f33" />
      <Drops
        at={[
          [22, 44],
          [36, 36],
          [82, 42],
        ]}
      />
    </>,
    <>
      <path d="M14 46H86V78Q86 92 72 92H28Q14 92 14 78Z" fill="#f2545b" />
      <path d="M2 54H14V62H6Q2 62 2 58ZM98 54H86V62H94Q98 62 98 58Z" fill="#c93a44" />
      <ellipse cx={50} cy={46} rx={37} ry={10} fill="#c93a44" />
      <ellipse cx={50} cy={46} rx={32} ry={7.6} fill="#ffa63d" />
      <ellipse cx={38} cy={45} rx={6} ry={2.8} fill="#ff7a1a" />
      <ellipse cx={58} cy={48} rx={6} ry={2.8} fill="#ff7a1a" />
      <ellipse cx={66} cy={43} rx={4.5} ry={2.2} fill="#6cbd6b" />
      <path
        d="M34 30q-6-7 0-13t0-13M52 30q-6-7 0-13t0-13M70 30q-6-7 0-13t0-13"
        stroke="#c9d6e6"
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
    </>,
  ],
  juice: [
    <>
      <image href={emojiUrl('orange')} x={10} y={10} width={80} height={80} />
    </>,
    <>
      <Board />
      <Half x={28} y={58} r={22} />
      <Half x={74} y={58} r={22} />
      <path d="M46 8L54 6L57 64L48 66Z" fill="#cfd8e3" />
    </>,
    <>
      <path d="M16 64H84Q82 90 62 92H38Q18 90 16 64Z" fill="#cfe7f7" />
      <path d="M22 72H78Q74 86 60 87H40Q26 86 22 72Z" fill="#ffb347" />
      <path d="M12 60H88V68H12Z" fill="#9cc6e2" />
      <path d="M50 30L66 60H34Z" fill="#dfeefa" />
      <g transform="rotate(180 50 36)">
        <path d="M28 36A22 22 0 0 1 72 36Z" fill="#ff8a1f" transform="rotate(180 50 36)" />
      </g>
      <path d="M26 34H74V38H26Z" fill="#ffe3b0" />
      <path d="M30 20Q38 2 62 6Q76 10 72 24Q50 14 30 20Z" fill={SKIN} stroke={SHADE} strokeWidth={1.6} />
      <g fill="#ffa63d">
        <path d={DROP} transform="translate(30 50)" />
        <path d={DROP} transform="translate(70 50)" />
        <path d={DROP} transform="translate(76 42) scale(.7)" />
      </g>
    </>,
    <>
      <Glass fill="#ffb347" />
      <Half x={72} y={20} r={14} />
      <path d="M44 84L50 4" stroke="#f2545b" strokeWidth={4.5} strokeLinecap="round" />
    </>,
  ],
}

export const StepArt = ({ order, step }: { order: OrderId; step: number }) => (
  <svg viewBox="0 0 100 100" className="lunch-step-art" aria-hidden="true">
    {PICTURES[order][step]}
  </svg>
)
