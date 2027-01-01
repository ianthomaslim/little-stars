/**
 * What hangs on the wall of the Marble Run, drawn by hand: a hundredth of a cell is the unit, and every board lies where
 * the marbles feel it (see SHAPES in marbles.ts). Parts are drawn as they go down to the right; the other way is the
 * same picture turned round. What moves on its own is a picture of its own, so that only that is turned.
 */
import { memo, type ReactNode } from 'react'
import { MILL, SEESAW, SHAPES, type Kind, type Part } from './marbles'
import { noteAt, RIMS, type Wall } from './marblewall'

type Paint = { main: string; dark: string; light: string }

const PAINTS: Record<Kind, Paint> = {
  long: { main: '#f4754e', dark: '#b94a29', light: '#ffb597' },
  short: { main: '#ffc02e', dark: '#cf8a00', light: '#ffe49a' },
  curve: { main: '#4b9df2', dark: '#2668b5', light: '#a8d3fb' },
  bell: { main: '#ffc531', dark: '#c98d00', light: '#ffe9a8' },
  drum: { main: '#e8485f', dark: '#a82a40', light: '#ff97a5' },
  trampoline: { main: '#8e62e0', dark: '#5f3bab', light: '#c6abf7' },
  windmill: { main: '#3dbb78', dark: '#23834f', light: '#9fe2bd' },
  funnel: { main: '#1fb3ad', dark: '#127a77', light: '#8fe0db' },
  tunnel: { main: '#4a3b63', dark: '#2c2140', light: '#8b78ab' },
  seesaw: { main: '#ef6fae', dark: '#b23f7d', light: '#ffb9da' },
  basket: { main: '#d49a55', dark: '#9a6830', light: '#efc68c' },
  cat: { main: '#f5a04a', dark: '#c97322', light: '#ffd09a' },
}

/** One colour for each of the five notes. */
const BELLS: readonly Paint[] = [
  { main: '#ff6b6b', dark: '#c23e45', light: '#ffc0bd' },
  { main: '#ff9d3c', dark: '#c96c12', light: '#ffd6a8' },
  { main: '#ffcf33', dark: '#cb9700', light: '#fff0ae' },
  { main: '#4fc77f', dark: '#2a8c52', light: '#b5ebc9' },
  { main: '#5aa9f7', dark: '#2c6fbd', light: '#bcdcfd' },
]
const Svg = ({ w, h, children, className }: { w: number; h: number; children: ReactNode; className?: string }) => (
  <svg className={className} viewBox={`0 0 ${w * 100} ${h * 100}`} aria-hidden="true" focusable="false">
    {children}
  </svg>
)

/** A board with a shadow on the wall, a lit upper edge, and the pegs it hangs on. */
function Board({ d, paint, pegs = [] }: { d: string; paint: Paint; pegs?: readonly (readonly [number, number])[] }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} transform="translate(4 8)" stroke="#2b4a46" strokeWidth={17} opacity={0.16} />
      <path d={d} stroke={paint.dark} strokeWidth={17} />
      <path d={d} transform="translate(0 -1.6)" stroke={paint.main} strokeWidth={13} />
      <path d={d} transform="translate(0 -4.6)" stroke={paint.light} strokeWidth={3.6} />
      {pegs.map(([x, y]) => (
        <g key={x} stroke="none">
          <circle cx={x} cy={y} r={5} fill={paint.dark} />
          <circle cx={x - 0.6} cy={y - 0.9} r={3.4} fill="#fff8e8" />
        </g>
      ))}
    </g>
  )
}

const Curve = () => (
  <Svg w={2} h={2}>
    <Board
      d="M12 10A178 178 0 0 0 190 188"
      paint={PAINTS.curve}
      pegs={[
        [20, 64],
        [64, 136],
        [136, 180],
      ]}
    />
  </Svg>
)

function Bell({ paint }: { paint: Paint }) {
  return (
    <Svg w={1} h={1}>
      <circle cx={50} cy={7} r={5} fill="#5f7f78" />
      <circle cx={49} cy={6} r={2.4} fill="#e7f3ee" />
      <path d="M50 9v10" stroke="#5f7f78" strokeWidth={3.4} strokeLinecap="round" />
      <circle cx={50} cy={84} r={8.5} fill={paint.dark} />
      <path
        d="M50 17c-7 0 -10 4 -10.5 9 -14 5 -19 17 -19.5 31 -0.3 9 -2.5 13 -6.5 17q-3 6 3 6.5 33 4 67 0 6 -0.5 3 -6.5c-4 -4 -6.2 -8 -6.5 -17 -0.5 -14 -5.5 -26 -19.5 -31 -0.5 -5 -3.5 -9 -10.5 -9z"
        fill={paint.main}
      />
      <path d="M17 73q33 5 66 0l3.5 3q1.5 4 -3 4.5 -33 4 -67 0 -4.5 -0.5 -3 -4.5z" fill={paint.dark} opacity={0.55} />
      <path d="M33 62c0 -14 4 -23 11 -28" stroke={paint.light} strokeWidth={6} strokeLinecap="round" fill="none" />
    </Svg>
  )
}

const Drum = () => (
  <Svg w={1} h={1}>
    <ellipse cx={54} cy={92} rx={35} ry={5} fill="#2b4a46" opacity={0.16} />
    <path d="M14 36L20 86q30 10 60 0L86 36z" fill={PAINTS.drum.main} />
    <path d="M62 44L60 91q12 -1 20 -5L86 36q-10 6 -24 8z" fill={PAINTS.drum.dark} opacity={0.35} />
    <path
      d="M17 45L29 88 40 47 50 90 60 47 71 88 83 45"
      fill="none"
      stroke="#fff3d6"
      strokeWidth={3.4}
      strokeLinejoin="round"
    />
    <path d="M19 80q31 10 62 0l-1 8q-30 9 -60 0z" fill="#ffd35c" />
    <ellipse cx={50} cy={36} rx={40} ry={10} fill="#ffd35c" />
    <ellipse cx={50} cy={34} rx={36} ry={8} fill="#fffaf0" />
    <ellipse cx={50} cy={34} rx={13} ry={3} fill="#f0dfc0" />
  </Svg>
)

/** Seen a little from above, so that the cloth in the ring and the springs round it can be seen. */
const Trampoline = () => (
  <Svg w={2} h={1}>
    <ellipse cx={104} cy={95} rx={88} ry={4.5} fill="#2b4a46" opacity={0.16} />
    <path
      d="M24 38L20 92M66 54L62 94M134 64L138 94M176 62L180 92"
      stroke={PAINTS.trampoline.dark}
      strokeWidth={7}
      strokeLinecap="round"
    />
    <g transform="rotate(9.9 100 44)">
      <ellipse cx={100} cy={47} rx={88} ry={17} fill={PAINTS.trampoline.dark} />
      <ellipse cx={100} cy={43} rx={88} ry={16} fill={PAINTS.trampoline.main} />
      <ellipse cx={100} cy={43} rx={75} ry={11} fill="#4b3290" />
      <ellipse
        cx={100}
        cy={43}
        rx={70}
        ry={9.5}
        fill="none"
        stroke="#e9e2ff"
        strokeWidth={5}
        strokeDasharray="2.6 4.4"
      />
      <ellipse cx={100} cy={43.5} rx={64} ry={7.6} fill="#45c8ee" />
      <path d="M50 41Q72 37.6 100 37.6" stroke="#c9f2fd" strokeWidth={2.6} strokeLinecap="round" fill="none" />
    </g>
  </Svg>
)

/** The little mill behind the sails. */
const MillHouse = () => (
  <Svg w={2} h={2}>
    <ellipse cx={104} cy={194} rx={52} ry={4.5} fill="#2b4a46" opacity={0.16} />
    <path d="M72 84h56l16 106q-44 8 -88 0z" fill="#fff3dc" />
    <path d="M110 84h18l16 106q-14 3 -28 4z" fill="#e8d0a5" opacity={0.6} />
    <path d="M64 88Q70 46 100 42q30 4 36 46 -36 8 -72 0z" fill="#e8705a" />
    <path d="M86 192v-24q0 -14 14 -14t14 14v24z" fill="#9a6830" />
    <circle cx={109} cy={176} r={2.4} fill="#ffe08a" />
    <circle cx={100} cy={132} r={9} fill="#8fd0f5" stroke="#9a6830" strokeWidth={3.4} />
  </Svg>
)

const SAILS = ['#ff6f61', '#ffc531', '#49b8f0', '#58c77c']
export const Sails = () => (
  <Svg w={2} h={2} className="mar-sails">
    {SAILS.map((fill, i) => (
      <g key={fill} transform={`rotate(${i * 90} 100 100)`}>
        <path
          d={`M${100 + MILL.r * 100 - 1} 91.5H132q-7 0 -7 8.5t7 8.5h${MILL.r * 100 - 33}q5 0 5 -5v-7q0 -5 -5 -5z`}
          fill={fill}
        />
        <path d={`M138 91.5v17M153 91.5v17M168 91.5v17`} stroke="#fff" strokeWidth={2.6} opacity={0.75} />
        <path d={`M100 100H${100 + MILL.r * 100}`} stroke="#7b5330" strokeWidth={6} strokeLinecap="round" />
      </g>
    ))}
    <circle cx={100} cy={100} r={13} fill="#7b5330" />
    <circle cx={100} cy={100} r={7.5} fill="#ffd35c" />
  </Svg>
)

const Funnel = () => (
  <Svg w={3} h={1}>
    <path d="M10 8H290L190 86H110z" fill={PAINTS.funnel.light} opacity={0.45} />
    <Board d="M10 12L114 86" paint={PAINTS.funnel} pegs={[[46, 37.6]]} />
    <Board d="M290 12L186 86" paint={PAINTS.funnel} pegs={[[254, 37.6]]} />
  </Svg>
)

/** The two ends have the same colour, and the same number of dots for whoever does not see colours well. */
function Tunnel({ pair = 0 }: { pair?: number }) {
  const rim = RIMS[pair] ?? RIMS[0]
  const spread = 26
  return (
    <Svg w={1} h={1}>
      <circle cx={53} cy={55} r={44} fill="#2b4a46" opacity={0.16} />
      <circle cx={50} cy={50} r={45} fill={rim} />
      <path
        d="M12 62A40 40 0 0 1 62 12"
        stroke="#fff"
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
        opacity={0.55}
      />
      <circle cx={50} cy={50} r={34} fill="#20152f" />
      <path d="M20 46a30 30 0 0 1 60 0q-30 -14 -60 0z" fill="#0f0918" />
      <path
        d="M31 62q19 15 38 0M37 54q13 9 26 0"
        stroke="#5a4580"
        strokeWidth={3.4}
        strokeLinecap="round"
        fill="none"
      />
      {Array.from({ length: pair + 1 }, (_, i) => (
        <circle key={i} cx={50} cy={89.5} r={4} fill="#fff" transform={`rotate(${(pair / 2 - i) * spread} 50 50)`} />
      ))}
    </Svg>
  )
}

const HINGE = { x: SEESAW.x * 100, y: SEESAW.y * 100 }
const SeesawFoot = () => (
  <Svg w={3} h={1}>
    <ellipse cx={154} cy={95} rx={34} ry={4} fill="#2b4a46" opacity={0.16} />
    <path d={`M${HINGE.x} ${HINGE.y - 4}L${HINGE.x + 25} 92q1 5 -5 5h-40q-6 0 -5 -5z`} fill="#6b8fd6" />
    <path d={`M${HINGE.x} ${HINGE.y - 4}L${HINGE.x + 25} 92q1 5 -5 5h-14z`} fill="#4668ae" opacity={0.55} />
  </Svg>
)
export const SeesawBar = () => (
  <Svg w={3} h={1} className="mar-bar">
    <g strokeLinecap="round">
      <path
        d={`M${HINGE.x - SEESAW.arm * 100} ${HINGE.y}h${SEESAW.arm * 200}M${HINGE.x} ${HINGE.y}v${-SEESAW.post * 100}`}
        stroke={PAINTS.seesaw.dark}
        strokeWidth={13}
      />
      <path
        d={`M${HINGE.x - SEESAW.arm * 100} ${HINGE.y - 1.5}h${SEESAW.arm * 200}M${HINGE.x - 1} ${HINGE.y}v${-SEESAW.post * 100}`}
        stroke={PAINTS.seesaw.main}
        strokeWidth={9}
      />
    </g>
    <circle cx={HINGE.x} cy={HINGE.y - SEESAW.post * 100} r={8} fill="#ffd35c" />
    <circle cx={HINGE.x} cy={HINGE.y} r={8} fill="#ffd35c" />
    <circle cx={HINGE.x} cy={HINGE.y} r={3.4} fill={PAINTS.seesaw.dark} />
  </Svg>
)

const BasketBack = () => (
  <Svg w={2} h={1}>
    <ellipse cx={104} cy={94} rx={74} ry={5} fill="#2b4a46" opacity={0.16} />
    <path d="M16 20H184L166 88Q100 98 34 88z" fill="#8a5a2c" />
    <path d="M20 26H180L176 42H24z" fill="#6b4320" opacity={0.6} />
    <path d="M16 20H184" stroke={PAINTS.basket.main} strokeWidth={9} strokeLinecap="round" />
  </Svg>
)
/** In front of the marbles in it. */
export const BasketFront = () => (
  <Svg w={2} h={1}>
    <path d="M21 52Q100 62 179 52L170 90Q100 101 30 90z" fill={PAINTS.basket.main} />
    <path
      d="M26 64Q100 74 174 64M28 77Q100 87 172 77"
      stroke={PAINTS.basket.dark}
      strokeWidth={3}
      fill="none"
      opacity={0.6}
    />
    <path
      d="M44 56L50 92M68 58L71 95M92 59L93 96M116 59L114 96M140 57L135 94M160 55L153 92"
      stroke={PAINTS.basket.dark}
      strokeWidth={3}
      opacity={0.45}
    />
    <path d="M18 51Q100 62 182 51" stroke={PAINTS.basket.light} strokeWidth={8} strokeLinecap="round" fill="none" />
    <path d="M100 64c-5 -11 -20 -11 -20 -2s13 9 20 2zM100 64c5 -11 20 -11 20 -2s-13 9 -20 2z" fill="#ee5d8a" />
    <circle cx={100} cy={63} r={5} fill="#c23f6b" />
  </Svg>
)

/** Curled up on a cushion, asleep. When marbles are about, its eyes are open and go after them. */
const Cat = () => (
  <Svg w={2} h={1}>
    <ellipse cx={104} cy={95} rx={88} ry={4} fill="#2b4a46" opacity={0.16} />
    <path d="M12 82Q10 70 30 70H170Q190 70 188 82 186 95 160 94H40Q14 95 12 82z" fill="#6f7fe0" />
    <path d="M16 78Q100 92 184 78" stroke="#aab5f7" strokeWidth={3.4} fill="none" strokeLinecap="round" />
    <path d="M64 78C54 40 74 17 104 17c40 0 70 26 70 58 0 6 -4 8 -12 8H78z" fill={PAINTS.cat.main} />
    <path
      d="M106 17l4 17M126 22l0 16M146 33l-5 15M162 50l-9 11"
      stroke={PAINTS.cat.dark}
      strokeWidth={6.5}
      strokeLinecap="round"
    />
    <path d="M168 76c-2 12 -42 12 -70 7" stroke={PAINTS.cat.dark} strokeWidth={10} strokeLinecap="round" fill="none" />
    <g className="mar-face">
      <path d="M31 46L29 22q0 -3 3 -1L50 32zM83 46L85 22q0 -3 -3 -1L64 32z" fill={PAINTS.cat.main} />
      <path d="M34 38L33 28 43 34zM80 38L81 28 71 34z" fill="#ffb9c6" />
      <path d="M57 29c19 0 31 11 31 27S75 82 57 82 26 72 26 56s12 -27 31 -27z" fill={PAINTS.cat.main} />
      <path d="M57 29v9M48 31l2 7M66 31l-2 7" stroke={PAINTS.cat.dark} strokeWidth={4} strokeLinecap="round" />
      <ellipse cx={57} cy={69} rx={14} ry={9.5} fill="#fff4e2" />
      <path d="M53.5 63h7l-3.5 4z" fill="#e0637f" />
      <path d="M57 67q-1 6 -7 5M57 67q1 6 7 5" stroke="#5c3a2a" strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <path
        d="M30 66l-14 -2M30 71l-13 3M84 66l14 -2M84 71l13 3"
        stroke="#fff"
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <path
        className="mar-shut"
        d="M36 54q6 6 12 0M66 54q6 6 12 0"
        stroke="#5c3a2a"
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
      <g className="mar-open">
        <circle cx={42} cy={53} r={8.5} fill="#fff" />
        <circle cx={72} cy={53} r={8.5} fill="#fff" />
        <g className="mar-pupils">
          <circle cx={42} cy={53} r={5} fill="#3a2a20" />
          <circle cx={72} cy={53} r={5} fill="#3a2a20" />
          <circle cx={43.5} cy={51} r={1.7} fill="#fff" />
          <circle cx={73.5} cy={51} r={1.7} fill="#fff" />
        </g>
      </g>
    </g>
  </Svg>
)

type ArtProps = {
  kind: Kind
  x?: number
  y?: number
  pair?: number
  /** With the front of the basket, where no marble can be in it. */
  whole?: boolean
}
/** The picture of a part, with what moves on it. */
export function PartArt({ kind, x = 0, y = 0, pair, whole }: ArtProps) {
  switch (kind) {
    case 'long':
      return (
        <Svg w={3} h={1}>
          <Board
            d="M10 13L290 88"
            paint={PAINTS.long}
            pegs={[
              [50, 23.7],
              [150, 50.5],
              [250, 77.3],
            ]}
          />
        </Svg>
      )
    case 'short':
      return (
        <Svg w={2} h={1}>
          <Board
            d="M10 28L190 82"
            paint={PAINTS.short}
            pegs={[
              [50, 40],
              [150, 70],
            ]}
          />
        </Svg>
      )
    case 'curve':
      return <Curve />
    case 'bell':
      return <Bell paint={BELLS[noteAt(x, y) % BELLS.length]} />
    case 'drum':
      return <Drum />
    case 'trampoline':
      return <Trampoline />
    case 'windmill':
      return (
        <>
          <MillHouse />
          <Sails />
        </>
      )
    case 'funnel':
      return <Funnel />
    case 'tunnel':
      return <Tunnel pair={pair} />
    case 'seesaw':
      return (
        <>
          <SeesawFoot />
          <SeesawBar />
        </>
      )
    case 'basket':
      return (
        <>
          <BasketBack />
          {whole && <BasketFront />}
        </>
      )
    case 'cat':
      return <Cat />
  }
}

// ------------------------------------------------------------------ the marbles

const GLASS: readonly (readonly [main: string, dark: string, swirl: string])[] = [
  ['#f2484f', '#9c1f2f', '#ffe066'],
  ['#3f8cf5', '#1c4aa3', '#ffffff'],
  ['#ffcf33', '#c98500', '#ff6b4a'],
  ['#35b96d', '#157341', '#d9f76a'],
  ['#9a63ee', '#5a2fa8', '#ffb3e6'],
  ['#ff8b2b', '#b95208', '#fff3c4'],
  ['#27c3cf', '#0d7883', '#fffbe0'],
  ['#ff74b8', '#b93579', '#ffffff'],
  ['#a6d836', '#5f8f10', '#2f9e62'],
  ['#4757d8', '#232c86', '#6ff0e0'],
  ['#f3f4ff', '#a5a8cf', '#f2597f'],
  ['#5c463c', '#2b1c16', '#ffb347'],
]

/** What is inside the glass: that it turns is how one sees it roll. */
export function Glass({ id }: { id: number }) {
  const [main, dark, swirl] = GLASS[id % GLASS.length]
  return (
    <svg viewBox="-20 -20 40 40" aria-hidden="true" focusable="false">
      <circle r={20} fill={main} />
      {id % 4 === 0 && (
        <>
          <path d="M-17 -5Q-6 -15 0 0T17 5Q6 15 0 0T-17 -5z" fill={swirl} />
          <path d="M-13 9Q-4 16 6 13" stroke={dark} strokeWidth={3.4} strokeLinecap="round" fill="none" opacity={0.5} />
        </>
      )}
      {id % 4 === 1 && (
        <>
          <path d="M-20 0A20 20 0 0 1 -14 -14L14 14A20 20 0 0 1 0 20 20 20 0 0 1 -20 0z" fill={dark} opacity={0.5} />
          <path d="M-14.5 -14.5L14.5 14.5" stroke={swirl} strokeWidth={6.5} />
        </>
      )}
      {id % 4 === 2 && (
        <path
          d="M0 -14.5L4 -4.8 14 -4 6.3 2.5 8.7 12.5 0 7.2 -8.7 12.5 -6.3 2.5 -14 -4 -4 -4.8z"
          fill={swirl}
          stroke={swirl}
          strokeWidth={2}
          strokeLinejoin="round"
        />
      )}
      {id % 4 === 3 && (
        <g fill={swirl}>
          <circle cx={-7} cy={-7} r={4.6} />
          <circle cx={8} cy={-4} r={3.8} />
          <circle cx={-3} cy={9} r={4.2} />
          <circle cx={10} cy={9} r={2.6} />
          <circle cx={-14} cy={4} r={2.6} />
        </g>
      )}
      <circle r={19} fill="none" stroke={dark} strokeWidth={2} opacity={0.55} />
    </svg>
  )
}

// ------------------------------------------------------------------ a whole wall, very small

/** What a wall looks like from far away, for choosing one. */
export const SmallWall = memo(function SmallWall({ wall }: { wall: Wall }) {
  const { cols, rows, parts } = wall
  return (
    <svg className="mar-small" viewBox={`-0.3 -0.3 ${cols + 0.6} ${rows + 0.6}`} aria-hidden="true" focusable="false">
      {parts.map((part) => (
        <SmallPart key={part.id} part={part} />
      ))}
    </svg>
  )
})

function SmallPart({ part: { kind, x, y, turn, pair } }: { part: Part }) {
  const { w, lines } = SHAPES[kind]
  const { main } = PAINTS[kind]
  const place = `translate(${x} ${y})${turn ? ` translate(${w} 0) scale(-1 1)` : ''}`
  const stroke = { stroke: main, strokeWidth: 0.24, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  switch (kind) {
    case 'bell':
      return <circle cx={x + 0.5} cy={y + 0.55} r={0.36} fill={BELLS[noteAt(x, y) % BELLS.length].main} />
    case 'tunnel':
      return <circle cx={x + 0.5} cy={y + 0.5} r={0.34} fill="#20152f" stroke={RIMS[pair ?? 0]} strokeWidth={0.18} />
    case 'windmill':
      return <path d="M0.3 0.7L1.7 1.3M0.7 1.7L1.3 0.3" transform={place} {...stroke} strokeWidth={0.3} />
    case 'seesaw':
      return <path d="M0.5 0.4L2.5 0.88M1.5 0.64L1.62 0.15" transform={place} {...stroke} />
    case 'curve':
      return <path d="M0.12 0.1A1.78 1.78 0 0 0 1.9 1.88" transform={place} {...stroke} fill="none" />
    case 'drum':
      return <path d="M0.2 0.35H0.8L0.76 0.85H0.24z" transform={place} {...stroke} fill={main} />
    case 'basket':
      return <path d="M0.2 0.3H1.8L1.62 0.85H0.38z" transform={place} {...stroke} fill={main} />
    case 'cat':
      return <path d="M0.2 0.85Q0.3 0.25 1 0.22T1.8 0.85z" transform={place} {...stroke} fill={main} />
    default:
      return (
        <path
          d={lines.map(([x1, y1, x2, y2]) => `M${x1} ${y1}L${x2} ${y2}`).join('')}
          transform={place}
          {...stroke}
          fill="none"
        />
      )
  }
}
