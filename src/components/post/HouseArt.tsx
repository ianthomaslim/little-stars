/** A house in the street: 100 wide and 196 high, and it stands on its lower edge. */
import { emojiUrl } from '../../data/emoji'
import type { House, Roof, Yard } from '../../games/post'
import { PAINT } from './paint'

const WALLS = ['#FFE7C2', '#F9D7C8', '#DCEBD3', '#D5E6F5', '#EADDF2', '#F7EFDF']
const TILES = ['#C95B45', '#8A5A44', '#5B7C99', '#B5533C', '#6B7A8F', '#A0685A']

/** The glass, and what is behind it. */
function Window({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x - 2.5} y={y - 2.5} width={w + 5} height={h + 5} rx={3} fill="#fff" />
      <rect x={x} y={y} width={w} height={h} rx={1.5} fill="#9ED8F2" />
      <path d={`M${x} ${y + h}L${x + w * 0.7} ${y}H${x + w}L${x + w * 0.3} ${y + h}Z`} fill="#fff" opacity={0.35} />
      <path d={`M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}`} stroke="#fff" strokeWidth={2} />
      <rect x={x - 4} y={y + h + 2} width={w + 8} height={3.4} rx={1.5} fill="#00000026" />
    </g>
  )
}

const PANES: Record<number, [x: number, w: number][]> = {
  1: [[36, 28]],
  2: [
    [16, 26],
    [58, 26],
  ],
  3: [
    [9.5, 20],
    [40, 20],
    [70.5, 20],
  ],
}

function RoofArt({ roof, tiles }: { roof: Roof; tiles: string }) {
  const chimney = <path d="M70 6H82V34H70ZM68 3H84V8H68Z" fill="#9C5D4C" />
  if (roof === 'flat')
    return (
      <g>
        <path d="M72 18H84V40H72ZM70 15H86V20H70Z" fill="#9C5D4C" />
        <rect x={0} y={37} width={100} height={11} rx={2.5} fill={tiles} />
        <rect x={0} y={44} width={100} height={4} fill="#00000022" />
      </g>
    )
  if (roof === 'round')
    return (
      <g>
        {chimney}
        <path d="M1 48C1 16 24 6 50 6S99 16 99 48Z" fill={tiles} />
        <path
          d="M12 44C14 24 28 15 50 14"
          fill="none"
          stroke="#fff"
          strokeWidth={3}
          opacity={0.3}
          strokeLinecap="round"
        />
        <rect x={0} y={44} width={100} height={4} fill="#00000022" />
      </g>
    )
  return (
    <g>
      {chimney}
      <path d="M0 48L50 2L100 48Z" fill={tiles} stroke={tiles} strokeWidth={2} strokeLinejoin="round" />
      <path d="M13 42L46 12" stroke="#fff" strokeWidth={3} opacity={0.3} strokeLinecap="round" />
      <rect x={0} y={44} width={100} height={4} fill="#00000022" />
    </g>
  )
}

function YardArt({ yard }: { yard: Yard }) {
  if (yard === 'tree')
    return (
      <g>
        <rect x={82} y={164} width={6} height={32} rx={2.5} fill="#8A5A3B" />
        <circle cx={85} cy={152} r={14.5} fill="#3F9E57" />
        <circle cx={78} cy={160} r={8} fill="#3F9E57" />
        <circle cx={80} cy={147} r={5} fill="#7CCB80" opacity={0.7} />
      </g>
    )
  if (yard === 'bench')
    return (
      <g fill="#B0743E" stroke="#84522A" strokeWidth={1}>
        <rect x={70} y={170} width={28} height={5} rx={1.5} />
        <rect x={70} y={163} width={28} height={4.5} rx={1.5} />
        <rect x={69} y={180} width={30} height={5} rx={1.5} />
        <path d="M73 163V196M95 163V196" stroke="#6B3F1E" strokeWidth={3} strokeLinecap="round" />
      </g>
    )
  return (
    <g>
      {[
        [74, '#E5484D'],
        [84, '#FFC531'],
        [94, '#8E5BD9'],
      ].map(([x, colour], i) => (
        <g key={colour} transform={`translate(${x} ${i === 1 ? 168 : 173})`}>
          <path d={`M0 0V${i === 1 ? 28 : 23}`} stroke="#3F9E57" strokeWidth={2.4} />
          <path d="M0 16Q5 10 6 7Q0 8 0 16" fill="#3F9E57" />
          {[0, 72, 144, 216, 288].map((turn) => (
            <circle key={turn} cx={0} cy={-4.2} r={3.4} fill={String(colour)} transform={`rotate(${turn})`} />
          ))}
          <circle r={2.6} fill="#fff" />
        </g>
      ))}
    </g>
  )
}

/** What is on the sign, in the size that fits. */
function Sign({ words, first }: { words: string; first: boolean }) {
  const number = /^\d/.test(words)
  return (
    <text
      x={50}
      y={number ? 133.4 : 131.6}
      textAnchor="middle"
      fontSize={number ? 22 : words.length > 5 ? 17 : 19}
      className="post-sign"
    >
      {first ? (
        <>
          <tspan className="post-first">{words[0]}</tspan>
          {words.slice(1)}
        </>
      ) : (
        words
      )}
    </text>
  )
}

type Props = {
  house: House
  /** The door stands open. */
  open?: boolean
  /** The sign that had fallen off is back, in chalk. */
  told?: boolean
  /** The first letter of the name is red. */
  first?: boolean
}

export function HouseArt({ house, open = false, told = false, first = false }: Props) {
  const [paint, edge] = PAINT[house.door]
  const shown = !house.lost || told
  return (
    <svg viewBox="0 0 100 196" className="post-house-art" aria-hidden="true" focusable="false">
      <rect x={3} y={44} width={94} height={152} fill={WALLS[house.wall]} />
      <rect x={3} y={186} width={94} height={10} fill="#00000014" />
      <RoofArt roof={house.roof} tiles={TILES[house.wall]} />
      {house.front === 'plain' ? (
        PANES[house.windows].map(([x, w]) => <Window key={x} x={x} y={60} w={w} h={34} />)
      ) : (
        <g>
          <rect x={20.5} y={52.5} width={59} height={54} rx={5} fill="#fff" />
          <rect x={24} y={56} width={52} height={47} rx={3} fill={house.front === 'face' ? '#7FC4E8' : '#F6C667'} />
          {house.front === 'face' ? (
            <image href={emojiUrl(house.who)} x={27.5} y={57.5} width={45} height={45} />
          ) : (
            <g stroke="#DFA23E" strokeWidth={1.4}>
              <path d="M24 56H50V103H24Z" fill="#FBD98C" />
              <path d="M50 56H76V103H50Z" fill="#FBD98C" />
              <path d="M31 58V102M38 58V102M44 58V102M56 58V102M62 58V102M69 58V102" />
            </g>
          )}
          <rect x={18} y={103} width={64} height={5} rx={2} fill={TILES[house.wall]} />
        </g>
      )}
      {house.sign && (
        <g>
          <rect
            x={11}
            y={114}
            width={78}
            height={23}
            rx={4.5}
            fill={shown ? '#fff' : '#ffffff55'}
            stroke={shown ? edge : '#00000040'}
            strokeWidth={2.2}
            strokeDasharray={shown ? undefined : '5 4'}
          />
          {shown && <Sign words={house.sign} first={first} />}
        </g>
      )}
      <path d="M31 196V156Q31 142 50 142T69 156V196Z" fill="#fff" />
      <path d="M34 196V157Q34 145 50 145T66 157V196Z" fill="#4A3550" />
      <g className={`post-door ${open ? 'open' : ''}`}>
        <path d="M34 196V157Q34 145 50 145T66 157V196Z" fill={paint} stroke={edge} strokeWidth={1.6} />
        <path d="M40 160Q40 151 50 151T60 160Z" fill="#fff" opacity={0.55} />
        <rect x={42} y={174} width={12} height={3.6} rx={1.6} fill={edge} />
        <circle cx={61} cy={174} r={2.3} fill="#FFE9A8" stroke={edge} strokeWidth={0.8} />
      </g>
      <rect x={28} y={193} width={44} height={3} rx={1} fill="#B8B2A7" />
      {house.yard && <YardArt yard={house.yard} />}
    </svg>
  )
}
