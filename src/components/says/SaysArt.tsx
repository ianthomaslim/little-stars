/** The playroom of Twinkle Says: the toys in four colours, the furniture, and the window. */
import type { ReactNode } from 'react'
import { emojiUrl } from '../../data/emoji'
import { TALL, WIDE } from './places'
import type { Colour, Item, Outside, Thing } from '../../games/says'

const PAINT: Record<Colour, { main: string; dark: string; light: string }> = {
  red: { main: '#f2554f', dark: '#c93a38', light: '#ff9a94' },
  blue: { main: '#3f8cf0', dark: '#2a6ac4', light: '#9cc6ff' },
  yellow: { main: '#ffc931', dark: '#dd9d06', light: '#ffe893' },
  green: { main: '#43b65a', dark: '#2d8c42', light: '#a0e2ab' },
}

type Paint = (typeof PAINT)[Colour]

const DRAWN: Record<Thing, (p: Paint) => ReactNode> = {
  ball: ({ main, dark, light }) => (
    <>
      <circle cx={50} cy={52} r={38} fill={main} />
      <path d="M50 14C30 28 30 76 50 90M50 14C70 28 70 76 50 90" fill="none" stroke="#fff" strokeWidth={6} />
      <path d="M13 44Q50 60 87 44" fill="none" stroke="#fff" strokeWidth={6} />
      <circle cx={50} cy={52} r={38} fill="none" stroke={dark} strokeWidth={3.5} />
      <ellipse cx={33} cy={31} rx={8} ry={5} fill={light} transform="rotate(-38 33 31)" />
    </>
  ),
  car: ({ main, dark, light }) => (
    <>
      <path
        d="M10 69V55Q10 47 19 46L27 45L35 29Q37 25 42 25H63Q68 25 71 29L80 45Q92 46 92 58V69Q92 73 88 73H14Q10 73 10 69Z"
        fill={main}
        stroke={dark}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      <path d="M34 45L41 32H50V45ZM55 45V32H64L72 45Z" fill="#e5f6ff" />
      <rect x={10} y={55} width={9} height={7} rx={3} fill={light} />
      <rect x={83} y={54} width={9} height={8} rx={3} fill="#fff3bf" />
      {[30, 72].map((x) => (
        <g key={x}>
          <circle cx={x} cy={73} r={11.5} fill="#3b3a5a" />
          <circle cx={x} cy={73} r={5} fill="#e9ecf5" />
        </g>
      ))}
    </>
  ),
  cup: ({ main, dark, light }) => (
    <>
      <path d="M72 40Q94 36 92 56Q90 74 68 70" fill="none" stroke={dark} strokeWidth={9} />
      <path
        d="M16 28H76L71 80Q70 88 62 88H30Q22 88 21 80Z"
        fill={main}
        stroke={dark}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      <ellipse cx={46} cy={28} rx={30} ry={7} fill={dark} />
      <path d="M46 72C30 62 32 48 40 48Q45 48 46 54Q47 48 52 48C60 48 62 62 46 72Z" fill="#fff" opacity={0.92} />
      <path d="M25 42L28 74" stroke={light} strokeWidth={4.5} strokeLinecap="round" />
    </>
  ),
  hat: ({ main, dark, light }) => (
    <>
      <path d="M24 66L46 20Q50 13 54 20L76 66Z" fill={main} stroke={dark} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M33 47Q50 55 67 47L71 56Q50 65 29 56Z" fill="#fff" opacity={0.9} />
      <rect x={12} y={64} width={76} height={18} rx={9} fill={light} stroke={dark} strokeWidth={3.5} />
      <circle cx={50} cy={15} r={9.5} fill="#fff" stroke={dark} strokeWidth={3} />
    </>
  ),
  boat: ({ main, dark, light }) => (
    <>
      <path d="M50 12V62" stroke="#8a5a34" strokeWidth={5} strokeLinecap="round" />
      <path d="M54 14Q84 32 82 56H54Z" fill={light} stroke={dark} strokeWidth={3} strokeLinejoin="round" />
      <path d="M46 24Q26 38 24 56H46Z" fill="#fff" stroke={dark} strokeWidth={3} strokeLinejoin="round" />
      <path
        d="M8 62H92Q88 86 70 87H30Q12 86 8 62Z"
        fill={main}
        stroke={dark}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      <path d="M15 71H85" stroke="#fff" strokeWidth={4.5} opacity={0.85} />
    </>
  ),
  kite: ({ main, dark, light }) => (
    <>
      <path d="M44 74Q36 84 46 88T40 97" fill="none" stroke={dark} strokeWidth={3} strokeLinecap="round" />
      <path d="M52 6L82 36L44 76L22 32Z" fill={main} stroke={dark} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M52 6L48 34L22 32Z" fill={light} />
      <path d="M48 34L82 36L44 76Z" fill={light} opacity={0.5} />
      <path d="M52 6L44 76M22 32L82 36" stroke="#fff" strokeWidth={3} />
      <path d="M46 88l-9-4v8zM46 88l9-4v8z" fill={main} />
    </>
  ),
}

export function ThingArt({ thing, colour }: Pick<Item, 'thing' | 'colour'>) {
  return (
    <svg viewBox="0 0 100 100" className="says-thing" aria-hidden="true">
      {DRAWN[thing](PAINT[colour])}
    </svg>
  )
}

/** What is out there: she has to look before she knows what to do. */
export function WindowArt({ outside }: { outside: Outside }) {
  const dark = outside === 'night'
  const wet = outside === 'rain'
  return (
    <span className="says-window">
      <svg viewBox="0 0 150 110" aria-hidden="true">
        <rect x={3} y={3} width={144} height={98} rx={9} fill={dark ? '#26336f' : wet ? '#9fb4c8' : '#a9dfff'} />
        {dark && (
          <>
            <path d="M101 20a20 20 0 1 0 17 30A17 17 0 0 1 101 20Z" fill="#ffe79a" />
            {[
              [25, 24],
              [48, 40],
              [62, 18],
              [30, 58],
              [128, 66],
            ].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={2.2} fill="#fff" />
            ))}
          </>
        )}
        {wet && (
          <>
            <path
              d="M38 46a15 15 0 0 1 4-29a20 20 0 0 1 36-2a17 17 0 0 1 31 7a13 13 0 0 1 2 24Z"
              fill="#eef3f8"
              stroke="#c9d5e1"
              strokeWidth={2}
            />
            {[30, 48, 66, 84, 102, 120].map((x, i) => (
              <path
                key={x}
                d={`M${x} ${56 + (i % 2) * 8}l-5 13M${x - 9} ${80 - (i % 2) * 4}l-4 10`}
                stroke="#3f7fc4"
                strokeWidth={3.6}
                strokeLinecap="round"
              />
            ))}
          </>
        )}
        {!dark && !wet && (
          <>
            <g fill="#ffd23f">
              <circle cx={112} cy={33} r={15} />
              {Array.from({ length: 8 }, (_, i) => (
                <rect key={i} x={110} y={9} width={4} height={7} rx={2} transform={`rotate(${i * 45} 112 33)`} />
              ))}
            </g>
            <path d="M20 42a9 9 0 0 1 3-17a13 13 0 0 1 24 1a9 9 0 0 1 3 16Z" fill="#fff" />
          </>
        )}
        <path
          d="M3 84Q40 66 80 82T147 78V92Q147 101 138 101H12Q3 101 3 92Z"
          fill={dark ? '#2f5a4a' : wet ? '#7fae7a' : '#8fd47f'}
        />
      </svg>
      {outside === 'cat' && <img className="says-cat" src={emojiUrl('cat')} alt="cat" draggable={false} />}
      <svg viewBox="0 0 150 110" aria-hidden="true">
        <rect x={3} y={3} width={144} height={98} rx={9} fill="none" stroke="#fff" strokeWidth={7} />
        {outside !== 'cat' && <path d="M75 4V100" stroke="#fff" strokeWidth={4.5} />}
        <rect x={0} y={97} width={150} height={10} rx={4} fill="#fff" />
        <rect x={0} y={104} width={150} height={4} rx={2} fill="#dfe3ee" />
      </svg>
    </span>
  )
}

/* ------------------------------------------------------------ the room with its furniture
 *
 * Drawn twice: lying, for a wide screen, and standing, for a phone. Everything has its places in both.
 */

const Table = ({ x, y, w, h }: Record<'x' | 'y' | 'w' | 'h', number>) => (
  <g>
    <path
      d={`M${x + 16} ${y + 12}V${y + h}M${x + w - 16} ${y + 12}V${y + h}`}
      stroke="#a86a3a"
      strokeWidth={13}
      strokeLinecap="round"
    />
    <rect x={x} y={y} width={w} height={17} rx={8} fill="#cf8f55" />
    <rect x={x + 4} y={y + 2} width={w - 8} height={5} rx={2.5} fill="#e7b17c" />
  </g>
)

const Chair = ({ x, y, w, h, back }: Record<'x' | 'y' | 'w' | 'h' | 'back', number>) => (
  <g>
    <path
      d={`M${x + 8} ${y}V${y + h}M${x + w - 8} ${y}V${y + h}`}
      stroke="#2e7f8c"
      strokeWidth={11}
      strokeLinecap="round"
    />
    <rect x={x + 6} y={y - back} width={w - 12} height={back} rx={16} fill="#4fb3c2" />
    <rect x={x + 18} y={y - back + 12} width={w - 36} height={back - 12} rx={10} fill="#3c9dac" />
    <rect x={x - 4} y={y - 2} width={w + 8} height={16} rx={8} fill="#2e8b9a" />
    <rect x={x} y={y} width={w} height={5} rx={2.5} fill="#7fd0dc" />
  </g>
)

const Shelf = ({ x, y, w }: Record<'x' | 'y' | 'w', number>) => (
  <g>
    <path d={`M${x + 22} ${y}v22M${x + w - 22} ${y}v22`} stroke="#a86a3a" strokeWidth={9} strokeLinecap="round" />
    <rect x={x} y={y - 2} width={w} height={14} rx={6} fill="#cf8f55" />
    <rect x={x + 4} y={y} width={w - 8} height={4} rx={2} fill="#e7b17c" />
  </g>
)

const Window = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={124} height={92} rx={9} fill="#a9dfff" />
    <circle cx={94} cy={28} r={12} fill="#ffd23f" />
    <path d="M0 74Q34 58 66 70T124 64V84Q124 92 116 92H8Q0 92 0 84Z" fill="#8fd47f" />
    <path d="M62 0V92M0 46H124" stroke="#fff" strokeWidth={5} />
    <rect width={124} height={92} rx={9} fill="none" stroke="#fff" strokeWidth={8} />
  </g>
)

/** The back of the box, which is behind what is in it. */
const BoxBack = ({ x, y, w }: Record<'x' | 'y' | 'w', number>) => (
  <path d={`M${x} ${y}h${w}v34h${-w}z`} fill="#8f5fc0" />
)
/** And the front: drawn again on top of everything. */
const BoxFront = ({ x, y, w }: Record<'x' | 'y' | 'w', number>) => (
  <g>
    <path d={`M${x - 7} ${y}h${w + 14}l-7 72q-1 8 -9 8H${x + 9}q-8 0 -9 -8z`} fill="#b184e0" />
    <rect x={x - 11} y={y - 7} width={w + 22} height={15} rx={7} fill="#c9a4ee" />
    <path
      d={`M${x + w / 2} ${y + 22}l5.5 11 12 1.8 -8.7 8.5 2 12 -10.8 -5.7 -10.8 5.7 2 -12 -8.7 -8.5 12 -1.8z`}
      fill="#ffe07a"
    />
  </g>
)

const BOX = { wide: { x: 283, y: 314, w: 110 }, tall: { x: 151, y: 484, w: 110 } }

/** The same box, by itself. */
export const ChestArt = () => (
  <svg viewBox="0 0 140 94" className="says-chest" aria-hidden="true">
    <BoxFront x={15} y={10} w={110} />
  </svg>
)

export function RoomArt({ front = false }: { front?: boolean }) {
  if (front)
    return (
      <>
        <svg viewBox={`0 0 ${WIDE.w} ${WIDE.h}`} className="says-front is-wide" aria-hidden="true">
          <BoxFront {...BOX.wide} />
        </svg>
        <svg viewBox={`0 0 ${TALL.w} ${TALL.h}`} className="says-front is-tall" aria-hidden="true">
          <BoxFront {...BOX.tall} />
        </svg>
      </>
    )
  return (
    <>
      <svg viewBox={`0 0 ${WIDE.w} ${WIDE.h}`} className="says-back is-wide" aria-hidden="true">
        <Window x={250} y={34} />
        <Shelf x={430} y={131} w={180} />
        <ellipse cx={330} cy={388} rx={280} ry={26} fill="#f3c9a0" opacity={0.75} />
        <Table x={28} y={234} w={214} h={138} />
        <Chair x={450} y={281} w={104} h={96} back={104} />
        <BoxBack {...BOX.wide} y={BOX.wide.y - 26} />
      </svg>
      <svg viewBox={`0 0 ${TALL.w} ${TALL.h}`} className="says-back is-tall" aria-hidden="true">
        <Window x={34} y={34} />
        <Shelf x={215} y={131} w={166} />
        <ellipse cx={200} cy={500} rx={190} ry={44} fill="#f3c9a0" opacity={0.75} />
        <Table x={14} y={300} w={196} h={142} />
        <Chair x={262} y={351} w={100} h={106} back={104} />
        <BoxBack {...BOX.tall} y={BOX.tall.y - 26} />
      </svg>
    </>
  )
}
