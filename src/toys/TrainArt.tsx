/**
 * How everything on the Little Railway looks: rails, bridges and hills, the stations, what stands on the meadow, and the
 * cars. A cell is 100 wide and 100 high in all of these pictures, and what stands up in it reaches over its upper edge.
 */
import { memo, type ReactNode } from 'react'
import { emojiUrl, type EmojiId } from '../data/emoji'
import {
  isPlace,
  leadsTo,
  MEADOW,
  opposite,
  sidesOf,
  turnedBy,
  WATER,
  waysOf,
  type Decor,
  type Ground,
  type Place,
  type Side,
  type ThingKind,
} from './train'
import type { Wagon } from './trainlands'

/** The rails of a cell at its place on the button: what the tool draws. */
export const RailsIcon = memo(function RailsIcon() {
  return (
    <svg viewBox="-4 -4 108 108" aria-hidden="true">
      <g transform="translate(-10 10) scale(0.92)">
        <RailArt rails={0b0110} ground={MEADOW} />
      </g>
      <g transform="translate(40 2) rotate(38 20 30)">
        <path d="M8 0h22v46l-11 18L8 46z" fill="#ffcf3f" />
        <path d="M8 0h7v46H8z" fill="#ffe28a" />
        <path d="M8 46h22l-11 18z" fill="#f2d3a8" />
        <path d="M15 57h8l-4 7z" fill="#3b3f52" />
        <path d="M8 -8q0 -5 5 -5h12q5 0 5 5v10H8z" fill="#ff7a9c" />
      </g>
    </svg>
  )
})

/** A piece of rails where a wagon could stand. */
export const BuffersIcon = memo(function BuffersIcon() {
  return (
    <svg viewBox="0 0 110 100" aria-hidden="true">
      <path d="M4 97h102" stroke="#cdb888" strokeWidth={6} strokeLinecap="round" />
      <rect
        x={12}
        y={46}
        width={86}
        height={34}
        rx={9}
        fill="none"
        stroke="#cdb888"
        strokeWidth={5}
        strokeDasharray="11 9"
      />
    </svg>
  )
})

/** Water, a hill and a road, as they are on their buttons. */
export const LandIcon = memo(function LandIcon({ pick }: { pick: 'water' | 'hill' | 'gate' }) {
  if (pick === 'hill')
    return (
      <svg viewBox="-4 -14 158 172" aria-hidden="true">
        <HillArt rails={0b0100} look={0} solid />
      </svg>
    )
  if (pick === 'water')
    return (
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <g fill="none" strokeLinecap="round">
          <path d="M22 16Q84 26 56 52T78 88" stroke="#f3dfa6" strokeWidth={40} />
          <path d="M22 16Q84 26 56 52T78 88" stroke="#5cc1ec" strokeWidth={30} />
          <path d="M34 18q6 -6 11 0t11 0M54 46q6 -6 11 0M62 76q6 -6 11 0t8 0" stroke="#dff6ff" strokeWidth={4} />
        </g>
      </svg>
    )
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <RoadArt up rails />
      <RailArt rails={0b1010} ground={MEADOW} />
      <g strokeLinecap="round">
        <path d="M16 96V74" stroke="#3b3f52" strokeWidth={8} />
        <path d="M16 78H84" stroke="#fff" strokeWidth={9} />
        <path d="M24 78h10M46 78h10M68 78h10" stroke="#ef4b56" strokeWidth={9} strokeLinecap="butt" />
      </g>
    </svg>
  )
})

const Emoji = ({ id, x, y, size }: { id: EmojiId; x: number; y: number; size: number }) => (
  <image href={emojiUrl(id)} x={x} y={y} width={size} height={size} />
)

// ------------------------------------------------------------------ rails

/** From one side of the cell to another; at the end of a line only from one side to the buffers. */
type Route = readonly [from: Side, to?: Side]

/** The ways through a cell. Where three meet there are all of them. */
function routesOf(rails: number): Route[] {
  const sides = sidesOf(rails)
  if (sides.length === 1) return [[sides[0]]]
  if (sides.length === 2) return [[sides[0], sides[1]]]
  if (sides.length === 4) return [[0, 2], [1, 3]] // prettier-ignore
  const foot = sides.find((side) => !leadsTo(rails, opposite(side)))!
  return [[turnedBy(foot, 1), turnedBy(foot, 3)], [foot, turnedBy(foot, 1)], [foot, turnedBy(foot, 3)]] // prettier-ignore
}

const MIDS = [
  [50, 0],
  [100, 50],
  [50, 100],
  [0, 50],
] as const

/** So long is the last piece of a line. */
const LAST = 92

/** A line along the rails, or beside them: so far towards the inside of a bend. */
function track([from, to]: Route, beside = 0): string {
  const [x, y] = MIDS[from]
  if (to === undefined || to === opposite(from)) {
    const long = to === undefined ? LAST : 100
    const way = opposite(from)
    const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][way] // prettier-ignore
    const [a, b] = [x + Math.abs(dy) * beside, y + Math.abs(dx) * beside]
    return `M${a} ${b}L${a + dx * long} ${b + dy * long}`
  }
  const [cx, cy] = [from === 1 || to === 1 ? 100 : 0, from === 2 || to === 2 ? 100 : 0]
  const r = 50 - beside
  const at = (side: Side) => {
    const [mx, my] = MIDS[side]
    return `${cx + ((mx - cx) * r) / 50} ${cy + ((my - cy) * r) / 50}`
  }
  return `M${at(from)}A${r} ${r} 0 0 ${to === turnedBy(from, 1) ? 0 : 1} ${at(to)}`
}
const isBend = ([from, to]: Route) => to !== undefined && to !== opposite(from)

/** Sleepers at the same distance everywhere, also from one cell to the next. */
const sleepers = (route: Route) =>
  isBend(route)
    ? { strokeDasharray: '8 11.635', strokeDashoffset: -5.8 }
    : { strokeDasharray: '8 12', strokeDashoffset: -6 }

type RailProps = { rails: number; ground: Ground }
/** The rails of one cell, as they lead to the cells beside it; over water on a bridge of wood. */
export const RailArt = memo(function RailArt({ rails, ground }: RailProps) {
  const routes = routesOf(rails)
  const bridge = ground === WATER
  const lines = (width: number, stroke: string, extra: (route: Route) => object = () => ({})) =>
    routes.map((route) => (
      <path key={route.join()} d={track(route)} stroke={stroke} strokeWidth={width} {...extra(route)} />
    ))
  return (
    <g fill="none">
      {bridge ? (
        <>
          {lines(82, 'rgba(20, 70, 110, 0.22)')}
          {lines(70, '#8d5b33')}
          {lines(60, '#d9a066')}
          {lines(60, '#b97f48', (route) => ({
            strokeDasharray: isBend(route) ? '1.6 8.22' : '1.6 8.4',
            strokeDashoffset: -4,
          }))}
          {routes.flatMap((route) =>
            [-32, 32].map((side) => (
              <path
                key={`${route.join()} ${side}`}
                d={track(route, side)}
                stroke="#f2c48c"
                strokeWidth={5}
                strokeLinecap="round"
              />
            )),
          )}
        </>
      ) : (
        <>
          {lines(56, '#cdb888')}
          {lines(49, '#ecdcb4')}
          {waysOf(rails) < 3 ? (
            lines(42, '#a8713f', sleepers)
          ) : (
            <>
              {lines(42, '#a8713f')}
              {lines(42, '#8d5b33', (route) => ({ ...sleepers(route), strokeWidth: 42, strokeDasharray: '1.5 18.5' }))}
            </>
          )}
        </>
      )}
      {(['#6c7689', '#c9d2e0'] as const).map((colour, top) =>
        routes.flatMap((route) =>
          [-13, 13].map((side) => (
            <path
              key={`${colour} ${route.join()} ${side}`}
              d={track(route, side)}
              stroke={colour}
              strokeWidth={top ? 2 : 5.6}
            />
          )),
        ),
      )}
      {waysOf(rails) === 1 && <Buffers from={routes[0][0]} />}
    </g>
  )
})

/** Here the line ends. */
const Buffers = ({ from }: { from: Side }) => (
  <g transform={`rotate(${from * 90} 50 50)`}>
    <rect x={18} y={84} width={64} height={13} rx={5} fill="#b8323f" />
    <rect x={18} y={81} width={64} height={12} rx={5} fill="#f4545f" />
    <path d="M32 81h10l-5 12h-10zM55 81h10l-5 12h-10zM75 81h7v5l-3 7h-9z" fill="#fff" />
  </g>
)

/** The road that crosses the rails, or that waits in the meadow for some. `up` is a road from top to bottom. */
export const RoadArt = memo(function RoadArt({ up, rails }: { up: boolean; rails: boolean }) {
  return (
    <g transform={up ? undefined : 'rotate(90 50 50)'}>
      <rect x={21} y={-6} width={58} height={112} rx={9} fill="#b9bcc6" />
      <rect x={25} y={-6} width={50} height={112} rx={7} fill="#8b909e" />
      <path d="M50 0v16M50 84v16" stroke="#fff" strokeWidth={4.5} strokeLinecap="round" />
      {!rails && <path d="M50 30v14M50 58v14" stroke="#fff" strokeWidth={4.5} strokeLinecap="round" />}
    </g>
  )
})
/** Planks between the rails, so that a car can drive over them. */
export const PlanksArt = memo(function PlanksArt({ up }: { up: boolean }) {
  return (
    <g transform={up ? undefined : 'rotate(90 50 50)'}>
      <rect x={25} y={41} width={50} height={18} fill="#a5abb9" />
      <path d="M25 29h50M25 71h50" stroke="#a5abb9" strokeWidth={8} />
    </g>
  )
})

/** The platform of a station, drawn for rails above it: it reaches out of the cell, as far as the rails. */
export const PlatformArt = memo(function PlatformArt() {
  return (
    <g>
      <rect x={3} y={-20} width={94} height={40} rx={7} fill="#a8a08f" />
      <rect x={3} y={-20} width={94} height={36} rx={7} fill="#ddd5c4" />
      <path d="M9 -14H91" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeDasharray="9 9" />
      <path d="M30 -8V15M52 -8V15M74 -8V15" stroke="#c8bfac" strokeWidth={2.4} />
    </g>
  )
})

/** An arrow from where the train comes to where it will go. */
export const SignArt = memo(function SignArt({ from, to }: { from: Side; to: Side }) {
  const way: Route = [from, to]
  // The head of the arrow points out of the cell.
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx={50} cy={53} r={46} fill="#c98a12" />
      <circle cx={50} cy={48} r={46} fill="#ffcf3f" />
      <circle cx={50} cy={48} r={39} fill="#fff8df" />
      <g transform="translate(50 48) scale(0.6) translate(-50 -50)">
        <path d={track(way)} fill="none" stroke="#2c5fc9" strokeWidth={22} strokeLinecap="round" />
        <path
          transform={`rotate(${to * 90} 50 50)`}
          d="M50 -22L82 14Q50 4 18 14z"
          fill="#2c5fc9"
          stroke="#2c5fc9"
          strokeWidth={8}
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
})

// ------------------------------------------------------------------ hills

/** The openings of a hill to the right, to the front and to the left, and what frames them. */
const MOUTHS: Partial<Record<Side, { hole: string; frame: string; dark: readonly string[] }>> = {
  1: {
    hole: 'M138 132V96Q136 72 124 70 113 74 113 98V134z',
    frame: 'M140 133V92Q137 63 122 61 106 66 106 96V135z',
    dark: [
      'M138 132V96Q136 72 124 70 113 74 113 98V134z',
      'M130 133V76L124 70Q113 74 113 98V134z',
      'M122 134V70.5Q113 74 113 98V134z',
    ],
  },
  2: {
    hole: 'M46 156V108Q48 82 75 82T104 108V156z',
    frame: 'M38 155V104Q40 72 75 72T112 104V155z',
    dark: [
      'M46 156V108Q48 82 75 82T104 108V156z',
      'M46 142V108Q48 82 75 82T104 108V142z',
      'M46 128V108Q48 82 75 82T104 108V128z',
      'M46 114V108Q48 82 75 82T104 108V114z',
    ],
  },
  3: {
    hole: 'M12 132V96Q14 72 26 70 37 74 37 98V134z',
    frame: 'M10 133V92Q13 63 28 61 44 66 44 96V135z',
    dark: [
      'M12 132V96Q14 72 26 70 37 74 37 98V134z',
      'M20 133V76L26 70Q37 74 37 98V134z',
      'M28 134V70.5Q37 74 37 98V134z',
    ],
  },
}
/** Going away from her, rails vanish behind the top of the hill. */
const mouthsOf = (rails: number) => sidesOf(rails).flatMap((side) => MOUTHS[side] ?? [])

/**
 * A hill, with an opening where rails go in: there it can be looked through, so that the train drives into the dark. Its
 * cell is from 25 to 125 across and from 50 to 150 down. On a button nothing is behind it: it is `solid`.
 */
export const HillArt = memo(function HillArt({ rails, look, solid }: { rails: number; look: number; solid?: boolean }) {
  const mouths = mouthsOf(rails)
  // Hills with the same openings share the name, and are cut the same.
  const cut = `rail-cut-${rails & 0b1110}`
  return (
    <svg viewBox="0 0 150 156" aria-hidden="true">
      <clipPath id={cut}>
        <path clipRule="evenodd" d={`M-20 -40H170V180H-20z${mouths.map(({ hole }) => hole).join('')}`} />
      </clipPath>
      {solid && mouths.map(({ hole }) => <path key={hole} d={hole} fill="#8b7f9c" />)}
      <g clipPath={`url(#${cut})`}>
        <path d="M2 150C2 92 26 14 75 14S148 92 148 150Q75 162 2 150z" fill="#4f9f4c" />
        <path d="M8 142C10 88 32 18 74 18S138 84 141 136Q76 150 8 142z" fill="#6cbf57" />
        <path d="M26 84C36 44 52 24 74 22 92 22 108 40 116 66 96 48 52 52 26 84z" fill="#8ed46c" />
        <g stroke="#57a84e" strokeWidth={3.4} strokeLinecap="round" fill="none">
          <path d="M58 64q5 -7 10 0M88 58q5 -7 10 0M76 42q5 -7 10 0" />
        </g>
        {mouths.map(({ frame }) => (
          <path key={frame} d={frame} fill="#b9a98c" />
        ))}
        {leadsTo(rails, 2) && (
          <path d="M70 72h10l1 10H69zM48 82l8 -6 5 8 -7 7zM102 82l-8 -6 -5 8 7 7z" fill="#d8c9ab" />
        )}
      </g>
      {look % 3 === 0 && (
        <g>
          <path d="M78 24V10" stroke="#8a5a35" strokeWidth={5} />
          <path d="M78 -12L94 14H62z" fill="#2f8f5b" />
          <path d="M78 -12L86 14H62z" fill="#3fae6e" />
        </g>
      )}
      {look % 3 === 1 && (
        <g fill="#fff">
          <circle cx={86} cy={48} r={4} />
          <circle cx={50} cy={60} r={3.6} />
          <circle cx={104} cy={64} r={3.6} fill="#ffe066" />
        </g>
      )}
      {mouths.flatMap(({ dark }) =>
        dark.map((deep, i) => <path key={deep} d={deep} fill="#2a2440" opacity={0.34 + i * 0.16} />),
      )}
    </svg>
  )
})

// ------------------------------------------------------------------ stations

/** Each place has its own picture, which is also what an animal thinks of that wants to go there. */
const PLACE_ART: Record<Place, ReactNode> = {
  beach: (
    <>
      <path d="M6 96Q24 74 52 80T96 90V112H6z" fill="#f6dc9b" />
      <path d="M6 104Q20 94 34 102T62 102 96 98V116H6z" fill="#4fbde6" />
      <path d="M8 108q8 -6 15 0t15 0 15 0 15 0 15 0" stroke="#dff6ff" strokeWidth={3} fill="none" />
      <path d="M56 92L46 30" stroke="#a8713f" strokeWidth={5} strokeLinecap="round" />
      <path d="M10 46Q16 12 44 10 74 8 86 34 48 26 10 46z" fill="#ff6b6b" />
      <path d="M22 41Q28 14 44 10 42 20 40 35zM58 31Q56 14 44 10 66 10 74 32z" fill="#fff" />
      <circle cx={80} cy={84} r={10} fill="#ffcf3f" />
      <path d="M72 78q8 4 16 0M71 88q9 -5 18 0" stroke="#fff" strokeWidth={3} fill="none" />
    </>
  ),
  forest: (
    <>
      <g fill="#8a5a35">
        <rect x={19} y={88} width={9} height={22} />
        <rect x={71} y={88} width={9} height={22} />
        <rect x={45} y={90} width={10} height={24} />
      </g>
      <path d="M23 28L44 62H38L50 92H-2L9 62H3z" fill="#2f8f5b" />
      <path d="M76 24L97 60H91L102 92H50L62 60H55z" fill="#2a8152" />
      <path d="M50 6L76 48H67L84 98H16L33 48H24z" fill="#3fae6e" />
      <path d="M50 6L76 48H67L84 98H58L50 48z" fill="#359a60" />
      <g fill="#ff6b6b">
        <path d="M76 110q0 -12 11 -12t11 12z" />
        <rect x={84} y={108} width={7} height={9} rx={2} fill="#fff3dc" />
        <circle cx={83} cy={105} r={2} fill="#fff" />
        <circle cx={91} cy={103} r={2} fill="#fff" />
      </g>
    </>
  ),
  farm: (
    <>
      <path d="M12 52L24 26 50 10 76 26 88 52V112H12z" fill="#d8434c" />
      <path d="M50 10L76 26 88 52V112H50z" fill="#c13742" />
      <path d="M6 56L20 22 50 4 80 22 94 56" stroke="#fff" strokeWidth={8} strokeLinejoin="round" fill="none" />
      <rect x={31} y={66} width={38} height={46} fill="#8d2530" />
      <path d="M31 66h38v46H31zM31 66l38 46M69 66l-38 46" stroke="#fff" strokeWidth={4.5} fill="none" />
      <rect x={41} y={32} width={18} height={18} rx={3} fill="#5b1f2a" stroke="#fff" strokeWidth={4} />
      <ellipse cx={88} cy={105} rx={12} ry={11} fill="#f0c04f" />
      <circle cx={88} cy={105} r={5} fill="none" stroke="#c9932a" strokeWidth={2.6} />
    </>
  ),
  school: (
    <>
      <rect x={6} y={58} width={88} height={54} fill="#ffd98a" />
      <path d="M2 60L14 42H86L98 60z" fill="#e0663f" />
      <path d="M30 112V46L50 28 70 46V112z" fill="#ffeab8" />
      <path d="M24 50L50 24 76 50" stroke="#e0663f" strokeWidth={8} strokeLinejoin="round" fill="none" />
      <circle cx={50} cy={54} r={10} fill="#fff" stroke="#5a6b9c" strokeWidth={3.5} />
      <path d="M50 48v6h5" stroke="#5a6b9c" strokeWidth={3} strokeLinecap="round" fill="none" />
      <path d="M41 112V84q9 -10 18 0v28z" fill="#8a5a35" />
      <g fill="#7ec8f2" stroke="#fff" strokeWidth={3}>
        <rect x={12} y={70} width={13} height={17} />
        <rect x={75} y={70} width={13} height={17} />
      </g>
      <path d="M50 24V2" stroke="#8a5a35" strokeWidth={3.6} />
      <path d="M51 2l22 6 -22 7z" fill="#4b8dff" />
    </>
  ),
  zoo: (
    <>
      <image href={emojiUrl('giraffe')} x={26} y={4} width={52} height={52} />
      <rect x={6} y={44} width={16} height={68} rx={4} fill="#9a6a3c" />
      <rect x={78} y={44} width={16} height={68} rx={4} fill="#9a6a3c" />
      <path d="M0 56Q50 26 100 56V72Q50 44 0 72z" fill="#3fae6e" />
      <g fill="#ffe066">
        {[20, 41, 62, 83].map((x, i) => (
          <circle key={x} cx={x - 2} cy={[58, 51.5, 51, 57][i]} r={4.6} />
        ))}
      </g>
      <image href={emojiUrl('elephant')} x={24} y={62} width={52} height={52} />
    </>
  ),
  market: (
    <>
      <rect x={10} y={46} width={6} height={66} fill="#9a6a3c" />
      <rect x={84} y={46} width={6} height={66} fill="#9a6a3c" />
      <rect x={6} y={80} width={88} height={32} rx={4} fill="#c98d52" />
      <path d="M6 90h88M6 101h88" stroke="#a8713f" strokeWidth={3} />
      <Emoji id="apple" x={10} y={60} size={26} />
      <Emoji id="banana" x={36} y={58} size={28} />
      <Emoji id="orange" x={64} y={60} size={26} />
      <path d="M12 16H88L98 48H2z" fill="#fff" />
      <path d="M12 16H31L24 48H2zM50 16H69L74 48H50z" fill="#ff7a59" />
      <path d="M2 48q11 16 22 0 13 16 26 0 12 16 24 0 12 16 24 0z" fill="#ffe3d6" />
      <path d="M2 48q11 16 22 0M50 48q12 16 24 0" fill="#ff7a59" />
    </>
  ),
  mountain: (
    <>
      <path d="M50 2L102 112H-2z" fill="#8d93ab" />
      <path d="M50 2L102 112H50z" fill="#767c96" />
      <path d="M50 2L71 46 60 42 51 52 41 42 29 47z" fill="#fff" />
      <path d="M50 2L71 46 60 42 51 52z" fill="#e3e8f5" />
      <path d="M-4 112Q14 82 34 96T72 94 104 112z" fill="#5fb25a" />
      <path d="M68 102V74" stroke="#8a5a35" strokeWidth={3.4} />
      <path d="M69 74l18 6 -18 7z" fill="#ff5d7a" />
    </>
  ),
  home: (
    <>
      <rect x={70} y={14} width={12} height={28} fill="#a8713f" />
      <rect x={14} y={50} width={72} height={62} fill="#fff1cf" />
      <rect x={50} y={50} width={36} height={62} fill="#ffe6b3" />
      <path d="M2 58L50 10 98 58 88 64 50 28 12 64z" fill="#4b8dff" />
      <path d="M50 28L76 53H24z" fill="#fff1cf" />
      <path d="M50 54C38 44 42 34 50 39 58 34 62 44 50 54z" fill="#ff5d7a" />
      <path d="M24 112V82q9 -9 18 0v30z" fill="#e0663f" />
      <circle cx={37} cy={97} r={2.4} fill="#ffe066" />
      <rect x={54} y={72} width={23} height={20} rx={2} fill="#7ec8f2" stroke="#fff" strokeWidth={3.6} />
      <path d="M65.500 72v20M54 82h23" stroke="#fff" strokeWidth={2.6} />
      <path d="M50 96h31v7H50z" fill="#8a5a35" />
      <g fill="#ff86c0">
        <circle cx={55} cy={94} r={4.4} />
        <circle cx={65} cy={93} r={4.4} fill="#ffcf3f" />
        <circle cx={75} cy={94} r={4.4} />
      </g>
    </>
  ),
}

export const PlaceArt = ({ place }: { place: Place }) => <>{PLACE_ART[place]}</>

/** The picture of a place by itself: on a button, or in a thought. */
export const PlaceIcon = memo(function PlaceIcon({ place }: { place: Place }) {
  return (
    <svg viewBox="-6 -4 112 122" aria-hidden="true">
      {PLACE_ART[place]}
    </svg>
  )
})

// ------------------------------------------------------------------ what stands on the meadow

const ROOFS = ['#e0663f', '#4b8dff', '#8a5bd6', '#2f9e8f'] as const

const Cow = () => (
  <g>
    <path d="M24 84v24M36 86v22M62 86v22M74 84v24" stroke="#e8e2dc" strokeWidth={9} strokeLinecap="round" />
    <path d="M24 106v4M36 106v4M62 106v4M74 106v4" stroke="#5b4a4a" strokeWidth={9} strokeLinecap="round" />
    <path d="M82 62q12 4 8 24" stroke="#e8e2dc" strokeWidth={5} strokeLinecap="round" fill="none" />
    <circle cx={90} cy={88} r={5} fill="#7a4f3c" />
    <rect x={14} y={52} width={72} height={42} rx={20} fill="#fffaf3" />
    <path d="M42 52h22q4 18 -10 20 -14 0 -12 -20zM70 74q14 -6 16 2 -2 16 -14 17 -10 -8 -2 -19z" fill="#8a5a44" />
    <path d="M46 92q8 8 16 0z" fill="#ffb3b8" />
  </g>
)
const CowHead = () => (
  <g>
    <path d="M2 46q-10 -6 -12 2 4 8 14 6zM34 46q10 -6 12 2 -4 8 -14 6z" fill="#f2e6da" />
    <path d="M8 38q-4 -8 1 -12M28 38q4 -8 -1 -12" stroke="#e3c48f" strokeWidth={5} strokeLinecap="round" fill="none" />
    <rect x={2} y={34} width={32} height={36} rx={14} fill="#fffaf3" />
    <path d="M2 48q0 -14 14 -14 0 14 -6 18 -6 2 -8 -4z" fill="#8a5a44" />
    <ellipse cx={18} cy={64} rx={15} ry={10} fill="#ffb3b8" />
    <circle cx={12} cy={63} r={2.2} fill="#c9707c" />
    <circle cx={24} cy={63} r={2.2} fill="#c9707c" />
    <circle cx={11} cy={49} r={3.4} fill="#2b2a4c" />
    <circle cx={25} cy={49} r={3.4} fill="#2b2a4c" />
  </g>
)
const Sheep = () => (
  <g>
    <path d="M32 86v22M44 88v20M62 88v20M74 86v22" stroke="#5b5468" strokeWidth={7.5} strokeLinecap="round" />
    <g fill="#f4efe6">
      <circle cx={30} cy={74} r={17} />
      <circle cx={46} cy={62} r={19} />
      <circle cx={66} cy={62} r={18} />
      <circle cx={78} cy={76} r={16} />
      <circle cx={60} cy={82} r={19} />
      <circle cx={40} cy={82} r={18} />
    </g>
    <path
      d="M36 62q6 -7 12 0M56 70q6 -7 12 0M40 84q6 -7 12 0M66 86q6 -7 12 0"
      stroke="#d9d0c2"
      strokeWidth={3.4}
      strokeLinecap="round"
      fill="none"
    />
  </g>
)
const SheepHead = () => (
  <g>
    <path d="M4 48q-12 0 -12 8 8 6 14 0zM30 48q12 0 12 8 -8 6 -14 0z" fill="#5b5468" />
    <ellipse cx={17} cy={55} rx={14} ry={17} fill="#6d657c" />
    <g fill="#f4efe6">
      <circle cx={9} cy={40} r={8} />
      <circle cx={19} cy={37} r={9} />
      <circle cx={27} cy={42} r={7} />
    </g>
    <circle cx={12} cy={54} r={4} fill="#fff" />
    <circle cx={23} cy={54} r={4} fill="#fff" />
    <circle cx={12} cy={54.5} r={2.2} fill="#2b2a4c" />
    <circle cx={23} cy={54.5} r={2.2} fill="#2b2a4c" />
  </g>
)

/** A cow or a sheep: it eats grass, and lifts its head when the train comes by. */
const Beast = ({ kind }: { kind: 'cow' | 'sheep' }) => (
  <>
    {kind === 'cow' ? <Cow /> : <Sheep />}
    <g className="rail-head">{kind === 'cow' ? <CowHead /> : <SheepHead />}</g>
  </>
)

const Tree = ({ look }: { look: number }) =>
  look % 3 === 1 ? (
    <>
      <rect x={44} y={88} width={12} height={22} rx={3} fill="#8a5a35" />
      <path d="M50 10L76 50H67L86 94H14L33 50H24z" fill="#3fae6e" />
      <path d="M50 10L76 50H67L86 94H56L50 50z" fill="#359a60" />
    </>
  ) : (
    <>
      <path d="M44 110L46 76H55L57 110z" fill="#8a5a35" />
      <circle cx={32} cy={60} r={22} fill="#4fae55" />
      <circle cx={68} cy={60} r={22} fill="#459c4f" />
      <circle cx={50} cy={40} r={27} fill="#5fbf5f" />
      <circle cx={42} cy={34} r={14} fill="#7ed172" />
      {look % 3 === 2 && (
        <g fill="#ff5d5d">
          <circle cx={34} cy={62} r={5} />
          <circle cx={62} cy={46} r={5} />
          <circle cx={70} cy={68} r={5} />
          <circle cx={48} cy={66} r={5} />
        </g>
      )}
    </>
  )

const PETALS = ['#ff86c0', '#ffcf3f', '#fff', '#b98bff', '#ff8a63'] as const
const Flowers = ({ look }: { look: number }) => (
  <>
    {(
      [
        [24, 92, 1],
        [44, 78, 1.15],
        [66, 90, 1.05],
        [80, 74, 0.9],
        [36, 108, 0.95],
        [62, 110, 0.9],
      ] as const
    ).map(([x, y, size], i) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
        <path d="M0 0v16" stroke="#4fa049" strokeWidth={4} strokeLinecap="round" />
        <path d="M0 13q-9 -1 -11 -9 10 0 11 9z" fill="#5fb25a" />
        <g fill={PETALS[(look + i) % PETALS.length]}>
          {[0, 72, 144, 216, 288].map((turn) => (
            <circle key={turn} cy={-6.4} r={5.2} transform={`rotate(${turn})`} />
          ))}
        </g>
        <circle r={4.2} fill={(look + i) % PETALS.length === 1 ? '#e0803a' : '#ffc531'} />
      </g>
    ))}
  </>
)

const House = ({ look }: { look: number }) => {
  const roof = ROOFS[look % ROOFS.length]
  return (
    <>
      <rect x={66} y={22} width={11} height={24} fill="#a8713f" />
      <rect x={16} y={58} width={68} height={52} fill="#fff6e0" />
      <path d="M6 62L28 26H72L94 62z" fill={roof} />
      <path d="M6 62L28 26H40L24 62z" fill="#fff" opacity={0.22} />
      <path d="M42 110V84q8 -8 16 0v26z" fill="#8a5a35" />
      <g fill="#7ec8f2" stroke="#d9c9a5" strokeWidth={3}>
        <rect x={22} y={72} width={15} height={15} rx={2} />
        <rect x={63} y={72} width={15} height={15} rx={2} />
      </g>
    </>
  )
}

const DECOR_ART: Record<Exclude<Decor, 'gate'>, (look: number) => ReactNode> = {
  tree: (look) => <Tree look={look} />,
  flowers: (look) => <Flowers look={look} />,
  house: (look) => <House look={look} />,
  cow: () => <Beast kind="cow" />,
  sheep: () => <Beast kind="sheep" />,
}

const SHADE = { beach: 46, forest: 50, mountain: 54 } as Partial<Record<ThingKind, number>>

/** Anything that stands in one cell: the cell is from 0 to 100 across and from 20 to 120 down. */
export const ThingArt = memo(function ThingArt({
  kind,
  look = 0,
}: {
  kind: Exclude<ThingKind, 'gate'>
  look?: number
}) {
  return (
    <svg viewBox="0 0 100 120" aria-hidden="true">
      {kind !== 'flowers' && <ellipse cx={50} cy={110} rx={SHADE[kind] ?? 44} ry={8} fill="rgba(40, 80, 30, 0.22)" />}
      {isPlace(kind) ? PLACE_ART[kind] : DECOR_ART[kind](look)}
    </svg>
  )
})

/** Flowers are low: on a button they are drawn from nearer. */
export const FlowersIcon = memo(function FlowersIcon() {
  return (
    <svg viewBox="8 54 88 76" aria-hidden="true">
      <Flowers look={0} />
    </svg>
  )
})

// ------------------------------------------------------------------ the cars, from above

/**
 * A car is made of slices that lie above each other, each turned the way the car goes: so it has sides that can be seen,
 * whichever way that is. In a slice the car goes to the right, and its middle is at 0, 0.
 */
type Slice = { high: number; art: ReactNode }

const box = (long: number, wide: number, round: number, fill: string) => (
  <rect x={-long / 2} y={-wide / 2} width={long} height={wide} rx={round} fill={fill} />
)
const CHASSIS: Slice = {
  high: 0,
  art: (
    <>
      <rect x={-37} y={-20} width={74} height={47} rx={12} fill="rgba(40, 60, 30, 0.25)" />
      <rect x={-40} y={-4} width={80} height={8} rx={4} fill="#3b3f52" />
      {box(66, 46, 6, '#3b3f52')}
      <path d="M-24 -23v46M24 -23v46" stroke="#23263a" strokeWidth={13} strokeLinecap="round" />
    </>
  ),
}

/** The deep colour of the sides, the colour of the rim and the floor inside. */
const PAINT: Record<Wagon, readonly [deep: string, plain: string, floor: string]> = {
  coach: ['#2f6cd6', '#5b9bff', '#ffe9b0'],
  apples: ['#2f9552', '#55c97b', '#c98d52'],
  logs: ['#c96f1e', '#ff9d3f', '#a8713f'],
  balloon: ['#7a4fc4', '#a77bf0', '#e7d9ff'],
  piano: ['#d14c87', '#ff86b8', '#ffe0ee'],
}

const Log = ({ y, tone }: { y: number; tone: string }) => (
  <g>
    <rect x={-30} y={y - 7} width={60} height={14} rx={7} fill={tone} />
    <path d={`M-20 ${y - 2}h20M6 ${y + 2}h14`} stroke="#8d5b33" strokeWidth={2} strokeLinecap="round" />
    <ellipse cx={-27} cy={y} rx={4} ry={7} fill="#f0cf9b" />
    <ellipse cx={27} cy={y} rx={4} ry={7} fill="#f0cf9b" />
  </g>
)

function wagonSlices(wagon: Wagon): Slice[] {
  const [deep, plain, floor] = PAINT[wagon]
  const rim = (
    <>
      {box(70, 48, 11, plain)}
      {box(58, 36, 7, floor)}
      {wagon === 'coach' && <path d="M0 -18v36" stroke="#e0b65c" strokeWidth={4} />}
    </>
  )
  return [
    CHASSIS,
    { high: 7, art: box(70, 48, 11, deep) },
    { high: 12, art: box(70, 48, 11, deep) },
    { high: 17, art: rim },
    ...(wagon === 'logs'
      ? [
          { high: 20, art: <><Log y={-9} tone="#b97f48" /><Log y={9} tone="#b97f48" /></> }, // prettier-ignore
          { high: 30, art: <Log y={0} tone="#cf9458" /> },
        ]
      : []),
  ]
}

const ENGINE_SLICES: Slice[] = [
  {
    high: 0,
    art: (
      <>
        <rect x={-42} y={-21} width={84} height={49} rx={13} fill="rgba(40, 60, 30, 0.25)" />
        {box(80, 48, 9, '#3b3f52')}
        <path d="M-26 -24v48M2 -24v48M28 -23v46" stroke="#23263a" strokeWidth={13} strokeLinecap="round" />
        <path d="M38 -20q10 20 0 40z" fill="#ffcf3f" />
      </>
    ),
  },
  { high: 7, art: box(80, 48, 12, '#c9323f') },
  {
    high: 13,
    art: (
      <>
        {box(80, 48, 12, '#ef4b56')}
        <rect x={-35} y={-18} width={32} height={36} rx={7} fill="#7d1f2b" />
      </>
    ),
  },
  { high: 19, art: <rect x={0} y={-17} width={39} height={34} rx={13} fill="#b92a38" /> },
  { high: 25, art: <rect x={0} y={-17} width={39} height={34} rx={14} fill="#d83a47" /> },
  {
    high: 30,
    art: (
      <>
        <rect x={0} y={-16} width={38} height={32} rx={14} fill="#f4636c" />
        <rect x={4} y={-15} width={6} height={30} rx={3} fill="#ffcf3f" />
        <circle cx={19} r={10} fill="#3b3f52" />
      </>
    ),
  },
  { high: 37, art: <circle cx={19} r={9} fill="#4a4f66" /> },
  {
    high: 44,
    art: (
      <>
        <circle cx={19} r={11.5} fill="#ffcf3f" />
        <circle cx={19} r={6.5} fill="#3b3f52" />
      </>
    ),
  },
]

const Slices = ({ slices }: { slices: readonly Slice[] }) => (
  <>
    {slices.map(({ high, art }, i) => (
      <svg
        key={i}
        className="rail-slice"
        viewBox="-60 -60 120 120"
        style={{ top: `calc(var(--c) * ${-0.6 - high / 100})`, zIndex: high > 15 ? 2 : 0 }}
        aria-hidden="true"
      >
        {art}
      </svg>
    ))}
  </>
)
export const EngineArt = memo(function EngineArt() {
  return <Slices slices={ENGINE_SLICES} />
})
export const WagonArt = memo(function WagonArt({ wagon }: { wagon: Wagon }) {
  return <Slices slices={wagonSlices(wagon)} />
})

/** The eyes of the engine. They stand upright, one on each side of its nose. */
export const EyeArt = memo(function EyeArt() {
  return (
    <svg viewBox="-10 -10 20 20" aria-hidden="true">
      <circle r={9.5} fill="#fff" stroke="#3b3f52" strokeWidth={1} />
      <circle className="rail-pupil" r={4.8} fill="#2b2a4c" />
    </svg>
  )
})

export const DriverArt = memo(function DriverArt() {
  return (
    <svg viewBox="0 0 66 74" aria-hidden="true">
      <image href={emojiUrl('bear')} x={3} y={12} width={60} height={60} />
      <path d="M10 30Q10 6 33 6T56 30Q33 20 10 30z" fill="#2f6cd6" />
      <path d="M8 31Q33 18 58 31 60 36 55 37 33 26 11 37 6 36 8 31z" fill="#1f4ea3" />
      <circle cx={33} cy={17} r={4.6} fill="#ffcf3f" />
      <g className="rail-paw">
        <path d="M54 66Q70 54 72 32" stroke="#a56953" strokeWidth={13} strokeLinecap="round" fill="none" />
        <circle cx={72} cy={25} r={11} fill="#a56953" />
        <circle cx={72} cy={27} r={5.5} fill="#e0aa8f" />
      </g>
    </svg>
  )
})

/** What stands upright on a wagon, 100 wide and 100 high, with its foot at the bottom. */
export const CargoArt = memo(function CargoArt({ wagon }: { wagon: Wagon }) {
  switch (wagon) {
    case 'apples':
      return (
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <Emoji id="apple" x={6} y={46} size={44} />
          <Emoji id="apple" x={50} y={46} size={44} />
          <Emoji id="apple" x={28} y={22} size={44} />
          <Emoji id="apple" x={28} y={54} size={44} />
        </svg>
      )
    case 'piano':
      return (
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <path d="M14 96V30q0 -8 8 -8h56q8 0 8 8v66z" fill="#8a4b2c" />
          <path d="M20 54V34q0 -6 6 -6h48q6 0 6 6v20z" fill="#6f3a20" />
          <path d="M8 58h84v16H8z" fill="#fff" />
          <path d="M20 58v16M32 58v16M44 58v16M56 58v16M68 58v16M80 58v16" stroke="#c9c2d6" strokeWidth={2} />
          <path d="M20 58v9M32 58v9M56 58v9M68 58v9M80 58v9" stroke="#2b2a4c" strokeWidth={5.5} />
          <path d="M8 74h84v7H8z" fill="#a8613c" />
          <rect x={36} y={32} width={28} height={18} rx={2} fill="#fff8e6" />
          <path d="M42 44v-7l12 -2v7" stroke="#2b2a4c" strokeWidth={2.6} fill="none" />
          <circle cx={40.5} cy={44} r={2.6} fill="#2b2a4c" />
          <circle cx={52.5} cy={42} r={2.6} fill="#2b2a4c" />
        </svg>
      )
    default:
      return null
  }
})
/** The balloon on its string, 100 wide and 160 high. */
export const BalloonArt = memo(function BalloonArt() {
  return (
    <svg viewBox="0 0 100 160" aria-hidden="true">
      <path d="M50 92Q40 118 52 134T50 160" stroke="#7a4fc4" strokeWidth={3} fill="none" />
      <path d="M50 6C80 6 92 28 88 50 84 72 64 88 50 92 36 88 16 72 12 50 8 28 20 6 50 6z" fill="#ff5d7a" />
      <path d="M43 98l7 -10 7 10z" fill="#d93f5e" />
      <ellipse cx={34} cy={32} rx={9} ry={14} fill="#fff" opacity={0.65} transform="rotate(24 34 32)" />
    </svg>
  )
})

/** A wagon from the side, for the buttons. */
export const WagonIcon = memo(function WagonIcon({ wagon }: { wagon: Wagon | 'engine' }) {
  const wheels = (...at: number[]) =>
    at.map((x) => (
      <g key={x}>
        <circle cx={x} cy={86} r={11} fill="#3b3f52" />
        <circle cx={x} cy={86} r={4} fill="#c9d2e0" />
      </g>
    ))
  if (wagon === 'engine')
    return (
      <svg viewBox="0 0 110 100" aria-hidden="true">
        <rect x={74} y={16} width={15} height={26} rx={3} fill="#3b3f52" />
        <rect x={70} y={10} width={23} height={10} rx={4} fill="#ffcf3f" />
        <rect x={42} y={38} width={60} height={42} rx={17} fill="#ef4b56" />
        <rect x={6} y={24} width={42} height={56} rx={7} fill="#c9323f" />
        <image href={emojiUrl('bear')} x={10} y={26} width={34} height={34} />
        <path d="M0 24q27 -14 54 0v6H0z" fill="#ffcf3f" />
        <circle cx={88} cy={54} r={8} fill="#fff" />
        <circle cx={90} cy={54} r={4} fill="#2b2a4c" />
        <path d="M84 68q8 6 14 -2" stroke="#7d1f2b" strokeWidth={3.4} strokeLinecap="round" fill="none" />
        {wheels(22, 56, 86)}
      </svg>
    )
  const [deep, plain] = PAINT[wagon]
  return (
    <svg viewBox="0 0 110 100" aria-hidden="true">
      <path d="M0 78h110" stroke="#3b3f52" strokeWidth={6} />
      {wagon === 'coach' && (
        <>
          <image href={emojiUrl('rabbit')} x={14} y={8} width={42} height={42} />
          <image href={emojiUrl('cat')} x={54} y={10} width={40} height={40} />
        </>
      )}
      {wagon === 'apples' && (
        <>
          <Emoji id="apple" x={34} y={4} size={34} />
          <Emoji id="apple" x={16} y={22} size={34} />
          <Emoji id="apple" x={56} y={22} size={34} />
        </>
      )}
      {wagon === 'logs' && (
        <g fill="#f0cf9b" stroke="#8d5b33" strokeWidth={5}>
          <circle cx={36} cy={40} r={12} />
          <circle cx={70} cy={40} r={12} />
          <circle cx={53} cy={20} r={12} />
        </g>
      )}
      {wagon === 'balloon' && (
        <g transform="translate(29 -14) scale(0.5)">
          <path d="M50 92V140" stroke="#7a4fc4" strokeWidth={5} />
          <path d="M50 10C84 10 96 34 92 54 88 76 66 90 50 94 34 90 12 76 8 54 4 34 16 10 50 10z" fill="#ff5d7a" />
          <ellipse cx={34} cy={36} rx={9} ry={14} fill="#fff" opacity={0.65} transform="rotate(24 34 36)" />
        </g>
      )}
      {wagon === 'piano' && (
        <svg x={26} y={-4} width={58} height={58}>
          <CargoArt wagon="piano" />
        </svg>
      )}
      <path d="M8 46h94l-6 32H14z" fill={deep} />
      <rect x={4} y={42} width={102} height={10} rx={5} fill={plain} />
      {wheels(28, 82)}
    </svg>
  )
})
