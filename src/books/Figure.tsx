/**
 * The people and animals in the books. Many of the app's pictures are only faces; here they get a body that can run,
 * pull, cheer and sleep, drawn in the colours of the face. A figure stands in a picture 100 wide and 150 high, with
 * its feet at the bottom, and looks to the right when it moves.
 */
import type { ReactNode } from 'react'
import { emojiUrl } from '../data/emoji'
import {
  CLOTH,
  LOOKS,
  boxOf,
  legColour,
  sleeveColour,
  type Cloth,
  type Look,
  type Outfit,
  type Pose,
  type Who,
} from './people'

type Limb = readonly [x1: number, y1: number, x2: number, y2: number, x3?: number, y3?: number]
type Stance = {
  arms: readonly [Limb, Limb]
  legs: readonly [Limb, Limb]
  /** How far it leans, in degrees, around its feet, and how far it is let down. */
  lean?: number
  down?: number
  /** How the head is held. */
  nod?: number
  /** The arms are in front of the body, or even of the face. */
  arm?: 'front' | 'over'
}

const down: Limb = [34, 74, 22, 96]
const STANDING: Stance['legs'] = [
  [42, 108, 40, 140],
  [58, 108, 60, 140],
]
const APART: Stance['legs'] = [
  [42, 108, 35, 140],
  [58, 108, 65, 140],
]
const STANCES: Record<Exclude<Pose, 'head' | 'sleep' | 'nap'>, Stance> = {
  stand: {
    arms: [down, [66, 74, 78, 96]],
    legs: [
      [42, 108, 40, 140],
      [58, 108, 60, 140],
    ],
  },
  wave: {
    arms: [down, [66, 74, 86, 54]],
    legs: [
      [42, 108, 40, 140],
      [58, 108, 60, 140],
    ],
    nod: 5,
  },
  cheer: {
    arms: [
      [34, 74, 14, 54],
      [66, 74, 86, 54],
    ],
    legs: [
      [42, 108, 34, 140],
      [58, 108, 66, 140],
    ],
  },
  hold: {
    arms: [
      [34, 76, 30, 96, 46, 100],
      [66, 76, 70, 96, 54, 100],
    ],
    legs: [
      [42, 108, 40, 140],
      [58, 108, 60, 140],
    ],
  },
  hang: {
    arms: [
      [36, 76, 22, 44, 34, 4],
      [64, 76, 78, 44, 66, 4],
    ],
    legs: [
      [43, 108, 42, 142],
      [57, 108, 58, 142],
    ],
  },
  walk: {
    arms: [
      [34, 76, 20, 92],
      [66, 76, 78, 90],
    ],
    legs: [
      [45, 108, 32, 139],
      [55, 108, 68, 140],
    ],
    lean: 3,
  },
  run: {
    arms: [
      [36, 76, 18, 84, 12, 70],
      [64, 76, 80, 84, 90, 70],
    ],
    legs: [
      [45, 106, 30, 120, 12, 118],
      [56, 106, 74, 116, 80, 138],
    ],
    lean: 11,
  },
  pull: {
    arms: [
      [56, 76, 98, 84],
      [64, 84, 98, 92],
    ],
    legs: [
      [46, 108, 56, 140],
      [58, 108, 78, 140],
    ],
    lean: -17,
    nod: -4,
  },
  sit: {
    arms: [
      [34, 74, 24, 94],
      [66, 74, 76, 94],
    ],
    legs: [
      [42, 110, 24, 116],
      [58, 110, 76, 116],
    ],
    down: 24,
  },
  doze: {
    arms: [
      [34, 74, 30, 94, 46, 100],
      [66, 74, 70, 94, 54, 100],
    ],
    legs: [
      [42, 110, 24, 116],
      [58, 110, 76, 116],
    ],
    down: 24,
    nod: 12,
  },
  droop: {
    arms: [
      [35, 76, 23, 101],
      [65, 76, 77, 101],
    ],
    legs: STANDING,
    nod: 9,
  },
  hips: {
    arms: [
      [35, 75, 14, 87, 29, 100],
      [65, 75, 86, 87, 71, 100],
    ],
    legs: APART,
    nod: -3,
  },
  gasp: {
    arms: [
      [35, 78, 15, 78, 19, 55],
      [65, 78, 85, 78, 81, 55],
    ],
    legs: STANDING,
    arm: 'over',
  },
  shy: {
    arms: [
      [35, 76, 32, 97, 46, 106],
      [65, 76, 68, 97, 54, 106],
    ],
    legs: [
      [43, 108, 42, 140],
      [57, 108, 50, 138],
    ],
    nod: 11,
    arm: 'front',
  },
  cry: {
    arms: [
      [35, 80, 19, 78, 30, 56],
      [65, 80, 81, 78, 70, 56],
    ],
    legs: STANDING,
    nod: 5,
    arm: 'over',
  },
  raise: {
    arms: [down, [64, 76, 90, 50, 90, 12]],
    legs: STANDING,
    nod: -4,
  },
  point: {
    arms: [
      [35, 75, 14, 87, 29, 100],
      [64, 76, 101, 70],
    ],
    legs: APART,
  },
  give: {
    arms: [
      [44, 80, 66, 94, 93, 86],
      [62, 76, 76, 88, 97, 82],
    ],
    legs: STANDING,
    lean: 3,
    arm: 'front',
  },
  hug: {
    arms: [
      [46, 76, 92, 82],
      [64, 74, 98, 68],
    ],
    legs: [
      [44, 108, 38, 139],
      [56, 108, 60, 140],
    ],
    lean: 7,
    arm: 'front',
  },
  ride: {
    arms: [
      [36, 77, 20, 72, 21, 48],
      [64, 77, 80, 72, 79, 48],
    ],
    legs: [
      [43, 110, 34, 124, 35, 138],
      [57, 110, 66, 124, 65, 138],
    ],
    arm: 'front',
  },
}

/** The shut eyes of someone asleep: a lid in the colour of the face over each, and its lashes. */
function Lids({ look: { eyes, skin, lid = skin } }: { look: Look }) {
  const [left, right, y, r] = eyes
  return (
    <>
      {[left, right].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={y} rx={r} ry={r * 1.12} fill={lid} />
          <path
            d={`M${x - 1.7} ${y}q1.7 1.7 3.4 0`}
            fill="none"
            stroke="#3a2a2a"
            strokeWidth={0.9}
            strokeLinecap="round"
          />
        </g>
      ))}
    </>
  )
}

/** The face, 66 wide, with its top left corner at 0, 0. */
export function Face({ who, asleep }: { who: Who; asleep: boolean }) {
  return (
    <g>
      <image href={emojiUrl(who)} width={66} height={66} />
      {asleep && (
        <g transform="scale(2.0625)">
          <Lids look={LOOKS[who]} />
        </g>
      )}
    </g>
  )
}

/** A foot without a shoe, with its middle at 0, 0, in a sandal that is a little too big, or in none. */
export function Foot({ sandal }: { sandal: boolean }) {
  return (
    <>
      {sandal && <ellipse cx={0.6} cy={3.2} rx={11.5} ry={4.2} fill="#2f6cd6" />}
      <ellipse cy={sandal ? 0 : 1} rx={8.4} ry={4.8} fill="#ffc83d" />
      {sandal && <path d="M-4 3Q1 -7 7 2.4" stroke="#2f6cd6" strokeWidth={2.8} strokeLinecap="round" fill="none" />}
    </>
  )
}

const limb = ([x1, y1, x2, y2, x3, y3]: Limb) => `M${x1} ${y1}L${x2} ${y2}${x3 === undefined ? '' : `L${x3} ${y3}`}`
const end = ([, , x2, y2, x3, y3]: Limb) => ({ x: x3 ?? x2, y: y3 ?? y2 })

export function Tail({ kind, look }: { kind: NonNullable<Look['tail']>; look: Look }) {
  const line = { fill: 'none', stroke: look.limb, strokeWidth: 6, strokeLinecap: 'round' as const }
  switch (kind) {
    case 'puff':
      return <circle cx={27} cy={106} r={8} fill={look.belly} />
    case 'long':
      return <path d="M34 106C16 116 14 96 4 100" {...line} />
    case 'tuft':
      return (
        <>
          <path d="M34 106C18 116 16 98 6 96" {...line} strokeWidth={5} />
          <circle cx={6} cy={94} r={6.5} fill="#6d4534" />
        </>
      )
    case 'curl':
      return <path d="M31 104q-9 5 -10 -2t7 -4 1 8 -9 4" {...line} strokeWidth={4} />
    case 'bushy':
      return (
        <>
          <path d="M34 106C22 124 -2 118 0 96 8 104 20 90 34 100z" fill={look.limb} />
          <path d="M8 112C1 108 -1 102 0 96q4 5 9 4z" fill={look.belly} />
        </>
      )
  }
}

/** Its clothes, over the body: a body is an egg from 56 to 116. */
export function Clothes({ outfit }: { outfit: Outfit }) {
  const [kind, cloth] = outfit.split('-') as [string, Cloth]
  const [plain, deep] = CLOTH[cloth]
  switch (kind) {
    case 'dress':
      return (
        <>
          <path d="M34 66Q50 74 66 66 74 92 82 118 50 128 18 118 26 92 34 66z" fill={plain} />
          <path d="M19.5 113Q50 124 80.5 113L82 118Q50 128 18 118z" fill={deep} />
        </>
      )
    case 'shirt':
      return (
        <>
          <path d="M28 104Q50 112 72 104 72 118 50 118 28 118 28 104z" fill="#5a6b9c" />
          <path d="M33 66Q50 74 67 66 74 84 72 104 50 112 28 104 26 84 33 66z" fill={plain} />
        </>
      )
    case 'overalls':
      return (
        <>
          <path d="M33 66Q50 74 67 66 74 84 72 104 50 112 28 104 26 84 33 66z" fill="#fff" />
          <path d="M28 92Q50 98 72 92 74 118 50 118 26 118 28 92z" fill={plain} />
          <path d="M38 78h24v18H38z" fill={plain} />
          <path d="M40 80 34 66M60 80 66 66" stroke={deep} strokeWidth={4} />
        </>
      )
    case 'apron':
      return (
        <>
          <path d="M37 78q13 5 26 0l5 30q-18 8 -36 0z" fill={plain} stroke={deep} strokeWidth={1.4} />
          <path d="M38 78 34 68M62 78 66 68" stroke={deep} strokeWidth={2.6} />
        </>
      )
    default:
      return (
        <>
          <path d="M30 62Q50 74 70 62L70 71Q50 82 30 71z" fill={plain} />
          <path d="M58 72l8 22 -10 2 -4 -21z" fill={deep} />
        </>
      )
  }
}

/** Someone asleep: the head to the left on the paws, the rest curled up behind it. */
function Lying({
  who,
  look,
  outfit,
  box,
  face,
}: {
  who: Who
  look: Look
  outfit?: Outfit
  box: string
  face?: ReactNode
}) {
  const human = look.belly === look.skin
  const [kind, cloth] = (outfit ?? '').split('-') as [string, Cloth]
  const dressed = human || kind === 'shirt' || kind === 'overalls' || kind === 'dress'
  const [plain, deep] = dressed ? CLOTH[cloth] : [look.skin, look.limb]
  const paws = who === 'panda' ? look.limb : look.skin
  return (
    <svg viewBox={box} aria-hidden="true">
      {look.tail && (
        <g transform="translate(168 -42) scale(-1 1)">
          <Tail kind={look.tail} look={look} />
        </g>
      )}
      {human && (
        <>
          <path d="M112 58L140 66" stroke={look.limb} strokeWidth={11} strokeLinecap="round" />
          <ellipse cx={143} cy={66} rx={6} ry={8} fill="#6b4a3a" />
        </>
      )}
      <path d="M50 70C46 40 66 22 96 24 126 26 138 46 136 70z" fill={plain} />
      {!human && <ellipse cx={122} cy={64} rx={17} ry={9} fill={dressed ? deep : look.limb} />}
      {!human && <ellipse cx={136} cy={68} rx={9} ry={5} fill={paws} />}
      {human && <path d="M58 70q22 -20 78 -8l0 8z" fill={deep} />}
      {!dressed && <path d="M62 70q8 -20 34 -18 14 2 16 18z" fill={look.belly} />}
      <g transform="translate(2 1) rotate(-7 33 40)">{face ?? <Face who={who} asleep />}</g>
      <g fill={paws}>
        <ellipse cx={26} cy={69} rx={11} ry={5} />
        <ellipse cx={51} cy={69} rx={11} ry={5} />
      </g>
      {kind === 'scarf' && <path d="M58 56q8 6 14 2l2 8q-10 5 -18 -2z" fill={CLOTH[cloth][0]} />}
    </svg>
  )
}

type FigureProps = {
  who: Who
  pose: Pose
  wears?: Outfit
  /** Another face than the one of the picture, 66 wide with its top left corner at 0, 0. */
  face?: ReactNode
  /** It is part of another drawing, and may reach beyond its own box there, too. */
  inside?: boolean
}

export function Figure({ who, pose, wears, face, inside }: FigureProps) {
  const look: Look = LOOKS[who]
  const outfit = wears ?? look.wears
  const box = `0 0 ${boxOf(pose).join(' ')}`
  if (pose === 'head' || pose === 'nap')
    return (
      <svg viewBox={box} aria-hidden="true">
        {face ?? <Face who={who} asleep={pose === 'nap'} />}
      </svg>
    )
  if (pose === 'sleep') return <Lying who={who} look={look} outfit={outfit} box={box} face={face} />
  const { arms, legs, lean = 0, down: sunk = 0, nod = 0, arm } = STANCES[pose]
  const [legs1, arms1] = [legColour(outfit, look), sleeveColour(outfit, look)]
  const paws = who === 'panda' ? look.limb : look.skin
  const human = look.belly === look.skin
  const barefoot = outfit?.split('-')[2]
  const front = arm === 'front' || pose === 'hold' || pose === 'doze' || pose === 'pull'
  const Arms = (
    <>
      {arms.map((arm, i) => (
        <path
          key={i}
          d={limb(arm)}
          stroke={arms1}
          strokeWidth={9.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      ))}
      {arms.map((arm, i) => (
        <circle key={i} cx={end(arm).x} cy={end(arm).y} r={5.4} fill={paws} />
      ))}
    </>
  )
  const body = (
    <g transform={`translate(0 ${sunk}) rotate(${lean} 50 144)`}>
      {look.tail && <Tail kind={look.tail} look={look} />}
      {legs.map((leg, i) => (
        <path
          key={i}
          d={limb(leg)}
          stroke={legs1}
          strokeWidth={11}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      ))}
      {legs.map((leg, i) => (
        <g key={i} transform={`translate(${end(leg).x + (sunk ? 0 : 3)} ${end(leg).y + 2})`}>
          {barefoot ? (
            <Foot sandal={barefoot === 'sandals' || i === 0} />
          ) : (
            <ellipse rx={8.5} ry={5.4} fill={human ? '#6b4a3a' : paws} />
          )}
        </g>
      ))}
      {!front && arm !== 'over' && Arms}
      <ellipse cx={50} cy={87} rx={22.5} ry={30} fill={look.skin} />
      {!human && <ellipse cx={50} cy={92} rx={14.5} ry={21} fill={look.belly} />}
      {who === 'cow' && <path d="M29 78q12 -6 14 6t-13 8zM70 96q-12 -2 -10 9t9 2z" fill="#636363" />}
      {who === 'tiger' && (
        <path
          d="M28 76l9 3M27 86l9 1M29 97l8 -2M72 76l-9 3M73 86l-9 1M71 97l-8 -2"
          stroke="#3a2a2a"
          strokeWidth={3}
          strokeLinecap="round"
        />
      )}
      {outfit && <Clothes outfit={outfit} />}
      {front && Arms}
      <g transform={`translate(17 0) rotate(${nod} 33 60)`}>{face ?? <Face who={who} asleep={pose === 'doze'} />}</g>
      {arm === 'over' && Arms}
    </g>
  )
  return (
    <svg viewBox={box} overflow={inside ? 'visible' : undefined} aria-hidden="true">
      {body}
    </svg>
  )
}
