/** A face that shows how somebody feels: the eyes, the brows and the mouth, and tears or steam where they belong. */
import { headUrl, HEADS, type Friend, type Head } from './heads'
import type { Feeling } from './feelings'

const INK = '#35232b'
const WET = '#57bdfb'

type Eye = {
  /** Where the lid ends on the inner and the outer side: from -1, all open, to 1, shut. */
  lid?: readonly [inner: number, outer: number]
  /** How big the black of the eye is, and where it looks. */
  black?: number
  look?: readonly [x: number, y: number]
  /** Shut, as a bow: up when laughing, down when sleeping. */
  shut?: 'up' | 'down'
  size?: number
}
/** How high the brow is over the eye on its inner and its outer side, and how round. */
type Brow = readonly [inner: number, outer: number, round?: number]
type Look = { eye: Eye; brow?: Brow; mouth: keyof typeof MOUTHS; cheeks?: number; more?: keyof typeof MORE }

const line = { fill: 'none', stroke: INK, strokeWidth: 1.35, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

/** Each around 0, 0. */
const MOUTHS = {
  smile: <path d="M-4 -.9Q0 3.6 4 -.9" {...line} />,
  laugh: (
    <>
      <path d="M-4.6 -1.8Q0 -.7 4.6 -1.8 4.3 4.2 0 4.2T-4.6 -1.8z" fill="#7a1f3d" />
      <path d="M-2.6 3.1Q0 .9 2.6 3.1 1.5 4.2 0 4.2T-2.6 3.1z" fill="#ff7f93" />
    </>
  ),
  down: <path d="M-3.4 2Q0 -2.2 3.4 2" {...line} />,
  howl: (
    <>
      <path d="M-4 3.2Q-3.7 -2 0 -2T4 3.2Q0 1.5 -4 3.2z" fill="#7a1f3d" />
      <path d="M-1.9 2.2Q0 .6 1.9 2.2 0 1.7 -1.9 2.2z" fill="#ff7f93" />
    </>
  ),
  grit: (
    <>
      <path d="M-4.2 2.3Q-4.4 -1.3 0 -1.3T4.2 2.3Q0 .9 -4.2 2.3z" fill="#fff" stroke={INK} strokeWidth={1.1} />
      <path d="M-2.2 -.8V1.4M0 -1.2V1.2M2.2 -.8V1.4" stroke={INK} strokeWidth={0.6} />
    </>
  ),
  wave: <path d="M-4.2 .7Q-3.1 -1.3 -2 .5T0 .5 2 .5 4.2 .3" {...line} />,
  oh: (
    <>
      <ellipse cy={0.6} rx={2.3} ry={3} fill="#7a1f3d" />
      <ellipse cy={2.2} rx={1.4} ry={1} fill="#ff7f93" />
    </>
  ),
  yawn: (
    <>
      <ellipse cy={0.6} rx={3.1} ry={3.3} fill="#7a1f3d" />
      <path d="M-2.1 2.6Q0 .9 2.1 2.6 1.3 3.9 0 3.9T-2.1 2.6z" fill="#ff7f93" />
    </>
  ),
  beam: <path d="M-4.4 -1.2Q0 4.8 4.4 -1.2z" fill="#fff" stroke={INK} strokeWidth={1.1} strokeLinejoin="round" />,
  little: <path d="M-1.7 0Q.3 1.9 2 -.2" {...line} />,
  flat: <path d="M-2.3 .6Q0 -.5 2.3 .6" {...line} />,
  slant: <path d="M-2.8 1.1Q0 -.9 2.9 .1" {...line} />,
} as const

const drop = (x: number, y: number, s: number) => (
  <path
    d="M0 -2.4C1 -.7 1.7 .2 1.7 1.2A1.7 1.7 0 0 1 -1.7 1.2C-1.7 .2 -1 -.7 0 -2.4z"
    transform={`translate(${x} ${y}) scale(${s})`}
    fill={WET}
    stroke="#fff"
    strokeWidth={0.45}
  />
)
const puff = (x: number, y: number, s: number) => (
  <path
    d="M-3.6 1.5A2 2 0 0 1 -2.7 -1.7 2.6 2.6 0 0 1 2.2 -1.9 1.9 1.9 0 0 1 3.5 1.5z"
    transform={`translate(${x} ${y}) scale(${s} ${Math.abs(s)})`}
    fill="#fff"
    stroke="#b9c3d6"
    strokeWidth={0.5}
  />
)
const spark = (x: number, y: number, s: number) => (
  <path
    d="M0 -2.6Q.4 -.4 2.6 0 .4 .4 0 2.6 -.4 .4 -2.6 0 -.4 -.4 0 -2.6z"
    transform={`translate(${x} ${y}) scale(${s})`}
    fill="#ffc42e"
    stroke="#fff"
    strokeWidth={0.5}
  />
)

/** What else there is to be seen, by where the eyes are. */
const MORE = {
  tear: ({ eyes: [x1, , y, r] }: Head) => drop(x1 - r * 0.5, y + r + 1.9, 1.05),
  tears: ({ eyes: [x1, x2, y, r] }: Head) => (
    <>
      {drop(x1 - r * 0.7, y + r + 1.3, 1.1)}
      {drop(x2 + r * 0.7, y + r + 1.3, 1.1)}
      {drop(x1 - r * 1.5, y + r + 5.3, 0.9)}
      {drop(x2 + r * 1.5, y + r + 5.3, 0.9)}
    </>
  ),
  steam: () => (
    <>
      {puff(0.2, 5.5, 1.05)}
      {puff(31.8, 5.5, -1.05)}
    </>
  ),
  sweat: ({ eyes: [x1, x2, y, r] }: Head) => (
    <>
      {drop(x1 - r - 2.1, y - r - 0.3, 0.95)}
      {drop(x2 + r + 2.1, y - r - 0.3, 0.95)}
    </>
  ),
  sparks: () => (
    <>
      {spark(1.5, 4.5, 1.1)}
      {spark(30.5, 7, 0.8)}
    </>
  ),
} as const

const LOOKS: Record<Feeling, Look> = {
  happy: { eye: {}, brow: [1.5, 1.1, 1.1], mouth: 'smile', cheeks: 0.34 },
  glad: { eye: { shut: 'up' }, brow: [1.8, 1.3, 1.1], mouth: 'laugh', cheeks: 0.5 },
  calm: { eye: { lid: [-0.72, -0.72] }, mouth: 'little', cheeks: 0.26 },
  sad: { eye: { lid: [-0.85, -0.25], look: [0, 0.3] }, brow: [2.2, 0.1], mouth: 'down', more: 'tear' },
  crying: { eye: { shut: 'down' }, brow: [2.5, 0.2], mouth: 'howl', more: 'tears' },
  angry: {
    eye: { lid: [0.12, -0.7], black: 0.48, look: [0.1, 0.1] },
    brow: [-0.5, 2.1],
    mouth: 'grit',
    cheeks: 0.2,
    more: 'steam',
  },
  cross: { eye: { lid: [0, -0.6] }, brow: [0, 1.5], mouth: 'down', cheeks: 0.3 },
  scared: { eye: { black: 0.3, size: 1.18 }, brow: [2.6, 1.2], mouth: 'wave', more: 'sweat' },
  tired: { eye: { lid: [0.35, 0.55], look: [0, 0.35] }, brow: [0.9, 0.2], mouth: 'yawn' },
  surprised: { eye: { black: 0.46, size: 1.2 }, brow: [2.7, 2.5, 1.4], mouth: 'oh' },
  proud: { eye: { shut: 'up' }, brow: [2.1, 1.7, 1], mouth: 'beam', cheeks: 0.45, more: 'sparks' },
  shy: { eye: { lid: [-0.3, -0.1], look: [-0.45, 0.45] }, brow: [1.8, 0.7], mouth: 'little', cheeks: 0.85 },
  sorry: { eye: { lid: [-0.7, -0.15], look: [0, 0.4] }, brow: [2.2, 0.2], mouth: 'flat' },
  puzzled: { eye: { look: [0.1, -0.25] }, brow: [0.4, 1.8, 0.6], mouth: 'slant' },
  asleep: { eye: { shut: 'down' }, mouth: 'little', cheeks: 0.3 },
}

/** A piece of the round eye from its top down to a line between two heights, as a lid covers it. */
function lidPath(r: number, left: number, right: number): string {
  const at = (h: number) => Math.sqrt(Math.max(0, 1 - h * h)) * r
  const large = left + right > 0 ? 1 : 0
  return `M${-at(left)} ${left * r}A${r} ${r} 0 ${large} 1 ${at(right)} ${right * r}z`
}

/** One eye around 0, 0. The left one has its inner side to the right; the other is its mirror. */
function OneEye({ r, eye, brow, lid, inner }: { r: number; eye: Eye; brow?: Brow; lid: string; inner: 1 | -1 }) {
  const big = r * (eye.size ?? 1)
  const black = big * (eye.black ?? 0.62)
  const [lx, ly] = eye.look ?? [0.22, 0]
  const [lidIn, lidOut] = eye.lid ?? [-1, -1]
  const [left, right] = inner === 1 ? [lidOut, lidIn] : [lidIn, lidOut]
  const top = -big * 1.1
  return (
    <>
      {eye.shut ? (
        <path
          d={
            eye.shut === 'up'
              ? `M${-r} ${r * 0.45}Q0 ${-r * 1.15} ${r} ${r * 0.45}`
              : `M${-r} ${-r * 0.1}Q0 ${r * 1.1} ${r} ${-r * 0.1}`
          }
          {...line}
          strokeWidth={1.5}
        />
      ) : (
        <g transform="scale(1 1.1)">
          <circle r={big} fill="#fff" stroke={INK} strokeOpacity={0.28} strokeWidth={0.45} />
          <circle cx={lx * (big - black)} cy={ly * (big - black)} r={black} fill={INK} />
          <circle
            cx={lx * (big - black) - black * 0.32}
            cy={ly * (big - black) - black * 0.36}
            r={Math.max(0.5, black * 0.3)}
            fill="#fff"
          />
          {lidIn > -1 && <path d={lidPath(big + 0.25, left, right)} fill={lid} />}
        </g>
      )}
      {brow && (
        <path
          d={`M${-inner * big * 0.95} ${top - brow[1]}Q0 ${top - (brow[0] + brow[1]) / 2 - (brow[2] ?? 0)} ${inner * big * 0.95} ${top - brow[0]}`}
          {...line}
          strokeWidth={1.55}
        />
      )}
    </>
  )
}

/** The face, in a box of 32 by 32. */
export function Face({ who, feels }: { who: Friend; feels: Feeling }) {
  const head: Head = HEADS[who]
  const { eye, brow, mouth, cheeks = 0, more } = LOOKS[feels]
  const [x1, x2, y, r] = head.eyes
  const [mx, my, size] = head.mouth
  return (
    <g>
      <image href={headUrl(who)} width={32} height={32} />
      {cheeks > 0 && (
        <g fill="#ff4f6e" opacity={cheeks}>
          <ellipse cx={x1 - 3} cy={y + r + 2.7} rx={2.7} ry={1.8} />
          <ellipse cx={x2 + 3} cy={y + r + 2.7} rx={2.7} ry={1.8} />
        </g>
      )}
      {head.nose && <path d={head.nose} fill="#212121" />}
      <g transform={`translate(${mx} ${my}) scale(${size})`}>{MOUTHS[mouth]}</g>
      <g transform={`translate(${x1} ${y})`}>
        <OneEye r={r} eye={eye} brow={brow} lid={head.lid} inner={1} />
      </g>
      <g transform={`translate(${x2} ${y})`}>
        <OneEye r={r} eye={eye} brow={brow} lid={head.lid} inner={-1} />
      </g>
      {more && MORE[more](head)}
    </g>
  )
}
