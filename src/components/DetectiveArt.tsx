/**
 * The drawings of Detective: the little monsters, made of parts so that a clue can be about any of them, what is on
 * the cards with the clues, and Twinkle with her hat and her magnifying glass.
 */
import { useId, type CSSProperties, type ReactNode } from 'react'
import { emojiUrl, type EmojiId } from '../data/emoji'
import {
  CRIMES,
  THING_EMOJI,
  type Clue,
  type Colour,
  type CrimeId,
  type Foot,
  type Hat,
  type Mark,
  type Monster,
  type Pic,
  type Sign,
} from '../games/detective'
import { Mascot, type Mood } from './Mascot'

const INK = '#2b2a4c'
const PAINT: Record<Colour, readonly [coat: string, edge: string]> = {
  blue: ['#5bb8f5', '#1f6fb0'],
  red: ['#f0605f', '#a92a36'],
  green: ['#7bc950', '#3a8120'],
  yellow: ['#ffd34f', '#b98206'],
  purple: ['#b58aeb', '#6c3db0'],
  orange: ['#ff9c50', '#c25a12'],
}

/** Each colour has a body of its own. They all stand on 106 and have their face at the same height. */
const BODY: Record<Colour, string> = {
  // A ball.
  blue: 'M50 31C77 31 89 50 89 70C89 92 73 106 50 106C27 106 11 92 11 70C11 50 23 31 50 31Z',
  // Tall, with two horns.
  red: 'M24 58C24 38 34 28 50 28C66 28 76 38 76 58V88C76 100 67 106 50 106C33 106 24 100 24 88Z',
  // A box with round corners.
  green: 'M24 34Q50 28 76 34Q84 36 85 45L88 91Q88 105 75 106H25Q12 105 12 91L15 45Q16 36 24 34Z',
  // A pear.
  yellow:
    'M50 28C65 28 72 39 74 53C77 65 91 74 90 90C89 102 73 106 50 106C27 106 11 102 10 90C9 74 23 65 26 53C28 39 35 28 50 28Z',
  // A little ghost: its hem is wavy.
  purple:
    'M50 29C73 29 84 46 84 67V99Q78 109 70 101Q62 111 55 102Q50 109 45 102Q38 111 30 101Q22 109 16 99V67C16 46 27 29 50 29Z',
  // A curly cloud.
  orange:
    'M50 31a14 13 0 0 1 21 7a15 15 0 0 1 15 21a15 15 0 0 1 2 24a16 15 0 0 1-17 19a19 11 0 0 1-42 0a16 15 0 0 1-17-19a15 15 0 0 1 2-24a15 15 0 0 1 15-21a14 13 0 0 1 21-7z',
}

/** What each has on its head when there is no hat on it. */
const TOP: Record<Colour, ReactNode> = {
  blue: (
    <>
      <path d="M50 33Q52 20 46 13" fill="none" stroke={PAINT.blue[1]} strokeWidth={4} strokeLinecap="round" />
      <circle cx={45} cy={11} r={6} fill="#ffe066" stroke={PAINT.blue[1]} strokeWidth={2.5} />
    </>
  ),
  red: (
    <g fill="#fff1cf" stroke={PAINT.red[1]} strokeWidth={2.5} strokeLinejoin="round">
      <path d="M30 40L21 14L44 30Z" />
      <path d="M70 40L79 14L56 30Z" />
    </g>
  ),
  green: (
    <path
      d="M30 35L33 17L42 30L50 12L58 30L67 17L70 35Z"
      fill={PAINT.green[1]}
      stroke={PAINT.green[1]}
      strokeWidth={3}
      strokeLinejoin="round"
    />
  ),
  yellow: (
    <g stroke="#3a8120" strokeWidth={2} strokeLinejoin="round">
      <path d="M50 31V18" strokeWidth={3.5} strokeLinecap="round" />
      <path d="M50 20Q36 20 32 8Q47 6 50 20Z" fill="#8bd45f" />
      <path d="M50 20Q64 20 68 8Q53 6 50 20Z" fill="#8bd45f" />
    </g>
  ),
  purple: (
    <g fill={PAINT.purple[0]} stroke={PAINT.purple[1]} strokeWidth={3} strokeLinejoin="round">
      <path d="M24 45Q16 22 24 14Q38 18 43 33Z" />
      <path d="M76 45Q84 22 76 14Q62 18 57 33Z" />
    </g>
  ),
  orange: (
    <path
      d="M50 34Q38 28 44 18Q50 10 57 17Q62 24 55 26Q50 26 52 21"
      fill="none"
      stroke={PAINT.orange[1]}
      strokeWidth={4.5}
      strokeLinecap="round"
    />
  ),
}

/** Hats stand on (0, 0). None has the colour of a monster. */
const HAT: Record<Hat, ReactNode> = {
  top: (
    <>
      <path
        d="M-17 0L-15 -27Q0 -31 15 -27L17 0Z"
        fill="#4a4470"
        stroke={INK}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <path d="M-16.400 -9Q0 -5 16.400 -9L17 0Q0 4 -17 0Z" fill="#ff9dbb" />
      <ellipse cy={1} rx={27} ry={5.5} fill="#4a4470" stroke={INK} strokeWidth={2.5} />
    </>
  ),
  party: (
    <>
      <path
        d="M-18 4L0 -32L18 4Q0 10 -18 4Z"
        fill="#ff8fc0"
        stroke="#c44d86"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <g fill="#fff">
        <circle cx={-6} cy={-3} r={3} />
        <circle cx={6} cy={-9} r={3} />
        <circle cx={-2} cy={-17} r={2.6} />
        <circle cx={9} cy={2} r={2.6} />
      </g>
      <circle cy={-33} r={6} fill="#fff" stroke="#c44d86" strokeWidth={2} />
    </>
  ),
  bobble: (
    <>
      <path d="M-22 0Q-22 -25 0 -25T22 0Z" fill="#f6f1e7" stroke="#8f8577" strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M-12 -2Q-12 -18 -5 -23M0 -2V-24M12 -2Q12 -18 5 -23" fill="none" stroke="#d3c8b5" strokeWidth={2.5} />
      <rect x={-26} y={-6} width={52} height={12} rx={6} fill="#c9a3a8" stroke="#8f6a70" strokeWidth={2.5} />
      <circle cy={-28} r={7.5} fill="#c9a3a8" stroke="#8f6a70" strokeWidth={2.5} />
    </>
  ),
  cap: (
    <>
      <path d="M-22 2Q-23 -21 0 -21T22 2Z" fill="#8d7461" stroke="#54422f" strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M0 -21V0M-12 -18Q-15 -8 -13 1M12 -18Q15 -8 13 1" fill="none" stroke="#54422f" strokeWidth={1.6} />
      <path d="M6 1Q28 -5 42 5Q38 11 8 7Z" fill="#6b5543" stroke="#54422f" strokeWidth={2.5} strokeLinejoin="round" />
      <circle cy={-21} r={3} fill="#54422f" />
    </>
  ),
}

/** Where its eyes are, and how big. */
const EYES: Record<1 | 2 | 3, readonly (readonly [x: number, y: number, r: number])[]> = {
  1: [[50, 57, 14]],
  2: [
    [37.5, 57, 10],
    [62.5, 57, 10],
  ],
  3: [
    [32, 60, 7.6],
    [50, 52, 7.6],
    [68, 60, 7.6],
  ],
}

const Spots = ({ paint }: { paint: string }) => (
  <g fill={paint}>
    <circle cx={23} cy={86} r={7.5} />
    <circle cx={42} cy={95} r={8} />
    <circle cx={63} cy={92} r={7} />
    <circle cx={80} cy={82} r={7.5} />
    <circle cx={16} cy={66} r={5.5} />
    <circle cx={84} cy={62} r={5.5} />
    <circle cx={32} cy={38} r={5} />
    <circle cx={66} cy={37} r={5.5} />
    <circle cx={77} cy={101} r={5} />
  </g>
)
const Stripes = ({ paint }: { paint: string }) => (
  <g stroke={paint} strokeWidth={6} fill="none">
    <path d="M0 84Q50 92 100 84M0 97Q50 105 100 97M0 38Q50 45 100 38" />
  </g>
)

/** What a foot looks like from below, in a square of 100: on a monster, on a card, and as a print in the mud. */
export function Sole({ foot, mud = false }: { foot: Foot; mud?: boolean }) {
  const [paint, line] = mud ? ['#7a5233', '#c39468'] : SOLE[foot]
  const edge = { stroke: mud ? '#68442a' : line, strokeWidth: 3.5, strokeLinejoin: 'round' as const }
  if (foot === 'toes')
    return (
      <g fill={paint} {...edge}>
        <circle cx={23} cy={27} r={14} />
        <circle cx={50} cy={17} r={15} />
        <circle cx={77} cy={27} r={14} />
        <path d="M50 38C74 38 80 54 74 72C70 88 62 95 50 95C38 95 30 88 26 72C20 54 26 38 50 38Z" />
      </g>
    )
  if (foot === 'flipper')
    return (
      <>
        <path
          d="M50 96Q37 88 37 68L6 24Q20 27 28 13Q39 24 50 6Q61 24 72 13Q80 27 94 24L63 68Q63 88 50 96Z"
          fill={paint}
          {...edge}
        />
        <path d="M45 66L29 20M50 66V14M55 66L71 20" fill="none" stroke={line} strokeWidth={4} strokeLinecap="round" />
      </>
    )
  if (foot === 'star')
    return (
      <>
        <circle cx={50} cy={50} r={43} fill={paint} {...edge} />
        <path
          d="M50 21L58.500 39.500L78.500 42L63.800 56L67.600 76L50 66.200L32.400 76L36.200 56L21.500 42L41.500 39.500Z"
          fill={mud ? line : '#fff3b8'}
          strokeLinejoin="round"
        />
      </>
    )
  if (foot === 'waves')
    return (
      <>
        <path
          d="M50 4C73 4 79 26 73 46C69 60 74 72 68 86C62 98 38 98 32 86C26 72 31 60 27 46C21 26 27 4 50 4Z"
          fill={paint}
          {...edge}
        />
        <path
          d="M32 24q9-8 18 0t18 0M34 40q8-8 16 0t16 0M36 68q7-7 14 0t14 0M37 82q7-7 13 0t13 0"
          fill="none"
          stroke={mud ? line : '#ffe3cf'}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
      </>
    )
  return (
    <>
      <rect x={21} y={5} width={58} height={90} rx={17} fill={paint} {...edge} />
      <g fill={mud ? line : '#dbe8ef'}>
        {[22, 42, 78].flatMap((y) => [38, 62].map((x) => <circle key={`${x} ${y}`} cx={x} cy={y} r={7} />))}
        <path d="M21 58h58v6H21z" />
      </g>
    </>
  )
}
const SOLE: Record<Foot, readonly [string, string]> = {
  toes: ['#f9c3b0', '#c07a66'],
  flipper: ['#4fc3c9', '#1f7f88'],
  star: ['#8f7ad6', '#57429e'],
  waves: ['#dd7f4b', '#97481d'],
  dots: ['#6f8fa3', '#3d5868'],
}

export type Pose = 'sit' | 'wave' | 'shy'

function Arms({ paint, edge, pose, holds }: { paint: string; edge: string; pose: Pose; holds: boolean }) {
  const way =
    pose === 'shy'
      ? 'M17 80Q12 98 31 99M83 80Q88 98 69 99'
      : pose === 'wave'
        ? 'M15 74Q0 66 3 46M84 76Q99 78 97 60'
        : holds
          ? 'M15 78Q2 84 6 97M84 78Q96 84 93 73'
          : 'M15 78Q2 84 6 97M85 78Q98 84 94 97'
  return (
    <g fill="none" strokeLinecap="round">
      <path d={way} stroke={edge} strokeWidth={12} />
      <path d={way} stroke={paint} strokeWidth={7} />
    </g>
  )
}

/** One little monster: sitting there, waving good-bye, or owning up with what it took in its hands. */
export function MonsterArt({ monster, pose = 'sit', took }: { monster: Monster; pose?: Pose; took?: CrimeId }) {
  const { colour, eyes, hat, glasses, coat, holds, number, foot } = monster
  const [paint, edge] = PAINT[colour]
  const clip = useId()
  const shy = pose === 'shy'
  const wave = pose === 'wave'
  return (
    <svg className="det-monster" viewBox="-10 -4 122 138" aria-hidden="true" focusable="false">
      <clipPath id={clip}>
        <path d={BODY[colour]} />
      </clipPath>
      {foot ? (
        <>
          <path d="M34 96V108M66 96V108" stroke={edge} strokeWidth={13} strokeLinecap="round" />
          <svg x={8} y={91} width={41} height={41} viewBox="-3 -3 106 106">
            <Sole foot={foot} />
          </svg>
          <svg x={51} y={91} width={41} height={41} viewBox="-3 -3 106 106">
            <Sole foot={foot} />
          </svg>
        </>
      ) : (
        <>
          <path d="M37 100V119M63 100V119" stroke={edge} strokeWidth={12} strokeLinecap="round" />
          <path d="M37 100V119M63 100V119" stroke={paint} strokeWidth={7} strokeLinecap="round" />
          <g fill={paint} stroke={edge} strokeWidth={3}>
            <ellipse cx={34} cy={124} rx={13} ry={7.5} />
            <ellipse cx={66} cy={124} rx={13} ry={7.5} />
          </g>
          <path d="M28 120v4M34 119v4M60 119v4M66 120v4" stroke={edge} strokeWidth={2} strokeLinecap="round" />
        </>
      )}
      {!hat && TOP[colour]}
      {!shy && <Arms paint={paint} edge={edge} pose={pose} holds={holds !== null} />}
      <path d={BODY[colour]} fill={paint} />
      <g clipPath={`url(#${clip})`}>
        {coat === 'spots' && <Spots paint={edge} />}
        {coat === 'stripes' && <Stripes paint={edge} />}
        <ellipse cx={34} cy={40} rx={11} ry={6} fill="#fff" opacity={0.28} transform="rotate(-28 34 40)" />
      </g>
      <path d={BODY[colour]} fill="none" stroke={edge} strokeWidth={3.2} strokeLinejoin="round" />
      {EYES[eyes].map(([x, y, r]) => (
        <g key={x}>
          <circle cx={x} cy={y} r={r} fill="#fff" stroke={edge} strokeWidth={1.6} />
          <circle cx={shy ? x - r * 0.3 : x} cy={y + r * (shy ? 0.34 : 0.1)} r={r * 0.54} fill={INK} />
          <circle cx={x + r * 0.22} cy={y - r * 0.2} r={r * 0.2} fill="#fff" />
        </g>
      ))}
      {glasses && (
        <g fill="rgba(190, 232, 255, 0.25)" stroke={INK} strokeWidth={4.4} strokeLinecap="round">
          {EYES[eyes].map(([x, y, r]) => (
            <circle key={x} cx={x} cy={y} r={r + 3.4} />
          ))}
          <path
            d={
              eyes === 1
                ? 'M32 55L18 50M68 55L82 50'
                : eyes === 2
                  ? 'M24 56L15 51M76 56L85 51M50.500 57h-1'
                  : 'M21.500 60L16 55M78.500 60L84 55M41 57l1-.500M59 57l-1-.500'
            }
            fill="none"
          />
        </g>
      )}
      {shy && (
        <g fill="#ff6f8d" opacity={0.75}>
          <ellipse cx={27} cy={73} rx={7} ry={4.5} />
          <ellipse cx={73} cy={73} rx={7} ry={4.5} />
        </g>
      )}
      {wave ? (
        <>
          <path d="M37 73Q50 77 63 73Q60 90 50 90T37 73Z" fill={INK} />
          <path d="M43 85Q50 79 57 85Q54 90 50 90T43 85Z" fill="#ff8fa3" />
        </>
      ) : (
        <>
          <path
            d={shy ? 'M41 78Q45.500 73 50 77T59 77' : 'M39 74Q50 84 61 74'}
            fill="none"
            stroke={INK}
            strokeWidth={3.4}
            strokeLinecap="round"
          />
          {!shy && <path d="M43 77l3.200 6.200 3.600-4.200z" fill="#fff" stroke={INK} strokeWidth={1} />}
        </>
      )}
      {hat && <g transform={`translate(50 ${colour === 'red' || colour === 'yellow' ? 33 : 35})`}>{HAT[hat]}</g>}
      {number !== null && !shy && (
        <>
          <rect x={27} y={80.5} width={46} height={25} rx={9} fill="#fff" stroke={edge} strokeWidth={2.6} />
          <text x={50} y={94} className="det-number" textAnchor="middle" dominantBaseline="central">
            {number}
          </text>
        </>
      )}
      {holds && !shy && !wave && <Held thing={THING_EMOJI[holds]} up={holds !== 'teddy'} />}
      {shy && took && <Loot crime={took} />}
      {shy && <Arms paint={paint} edge={edge} pose="shy" holds />}
    </svg>
  )
}

/** It can be seen who it was: what it took is in its hands, around its mouth, or on its nose. */
function Loot({ crime }: { crime: CrimeId }) {
  if (crime === 'sock')
    return (
      <g stroke="#a33a66" strokeWidth={2.2} strokeLinejoin="round">
        <path d="M41 70H59V84Q59 89 66 91Q75 94 73 101Q71 107 62 105L50 101Q41 98 41 88Z" fill="#ff8fb5" />
        <path d="M41 79H59M42 87H60" stroke="#fff" strokeWidth={4} />
        <rect x={38} y={63} width={24} height={9} rx={4} fill="#fff" />
      </g>
    )
  const crumbs = crime === 'cake' ? ['#fff', '#ffd0dd'] : ['#8a5a2b', '#c08a4d']
  return (
    <>
      {(crime === 'cake' || crime === 'cookie') &&
        [
          [37, 76, 4],
          [41, 83, 3],
          [63, 77, 4],
          [58, 84, 3],
          [33, 82, 2.4],
          [67, 84, 2.4],
        ].map(([x, y, r], i) => (
          <circle key={x} cx={x} cy={y} r={r} fill={crumbs[i % 2]} stroke={crumbs[1]} strokeWidth={0.8} />
        ))}
      <circle cx={50} cy={106} r={24} fill="#fffbe8" opacity={0.75} />
      <image href={emojiUrl(CRIMES[crime].emoji)} x={29} y={85} width={42} height={42} />
    </>
  )
}

/** The scene of the crime: where the thing was, and what is left. */
export function CrimeScene({ crime }: { crime: CrimeId }) {
  const shelf = (
    <>
      <path d="M22 62V72H32M98 62V72H88" fill="none" stroke="#9a6a38" strokeWidth={4} strokeLinejoin="round" />
      <rect x={4} y={56} width={112} height={8} rx={2.5} fill="#c98d3f" stroke="#9a6a38" strokeWidth={2} />
    </>
  )
  /** Here it was. */
  const gap = (x: number, y: number, r: number) => (
    <circle cx={x} cy={y} r={r} fill="#ffffff70" stroke="#7d6bb5" strokeWidth={2.5} strokeDasharray="5 4.5" />
  )
  const crumbs = (paint: string, ...at: readonly (readonly [number, number, number])[]) => (
    <g fill={paint}>
      {at.map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} />
      ))}
    </g>
  )
  const art: Record<CrimeId, ReactNode> = {
    cake: (
      <>
        {shelf}
        {gap(60, 24, 17)}
        <path d="M54 46H66L70 56H50Z" fill="#dfe6f4" stroke="#9fabc8" strokeWidth={2} />
        <ellipse cx={60} cy={44} rx={34} ry={6} fill="#fff" stroke="#9fabc8" strokeWidth={2.5} />
        {crumbs('#f0b95c', [40, 42, 3.4], [52, 44, 2.6], [71, 42, 3], [22, 54, 2.6], [98, 53.5, 3])}
        {crumbs('#e5485d', [82, 41, 4])}
      </>
    ),
    cookie: (
      <>
        {shelf}
        <rect x={40} y={16} width={40} height={40} rx={9} fill="#dff3ffc0" stroke="#7fa6c4" strokeWidth={3} />
        <rect x={45} y={11} width={30} height={8} rx={3} fill="#cfe8fa" stroke="#7fa6c4" strokeWidth={2.5} />
        {gap(60, 38, 10)}
        <path d="M84 56Q86 46 97 46T110 56Z" fill="#e5796b" stroke="#a8463a" strokeWidth={2.5} strokeLinejoin="round" />
        {crumbs('#a8713b', [14, 53.5, 2.8], [22, 54, 2], [31, 53, 3], [50, 52, 2.4], [70, 52.5, 2.6])}
      </>
    ),
    ball: (
      <>
        {shelf}
        {gap(38, 36, 17)}
        <image href={emojiUrl('teddy')} x={66} y={19} width={38} height={38} />
      </>
    ),
    key: (
      <>
        <rect x={12} y={12} width={96} height={20} rx={6} fill="#c98d3f" stroke="#9a6a38" strokeWidth={2.5} />
        {[32, 60, 88].map((x) => (
          <path key={x} d={`M${x} 20v7q0 5 5 4`} fill="none" stroke="#5f6d8f" strokeWidth={3} strokeLinecap="round" />
        ))}
        <image href={emojiUrl('key')} x={17} y={31} width={32} height={32} />
        {gap(61, 47, 14)}
        <image href={emojiUrl('key')} x={73} y={31} width={32} height={32} />
      </>
    ),
    sock: (
      <>
        <path d="M0 12Q60 26 120 10" fill="none" stroke="#7d6bb5" strokeWidth={2.5} />
        <g stroke="#a33a66" strokeWidth={2} strokeLinejoin="round">
          <path d="M26 20H42V38Q43 43 50 45Q57 48 54 55Q51 60 43 57L32 53Q26 50 26 42Z" fill="#ff8fb5" />
          <path d="M26 30H42M26 39H43" stroke="#fff" strokeWidth={4} />
        </g>
        {gap(86, 38, 17)}
        <path d="M34 11v13M78 14v12M94 12v12" stroke="#c98d3f" strokeWidth={5} strokeLinecap="round" />
      </>
    ),
    crayon: (
      <g fill="none" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
        <g stroke="#7ccf3a">
          <path d="M20 30a11 11 0 1 1 1 1M20 6v-3M37 15l4-4M2 15l-4-4M41 31l6 1M5 42l-5 4M24 47l1 7M37 42l5 4" />
          <path d="M62 62V38L78 22L95 38V62ZM74 62V49H83V62" />
        </g>
        <path
          d="M106 24Q100 10 112 12Q119 14 116 22Q113 29 105 35Q94 30 93 22Q93 13 101 14Q106 16 106 24"
          stroke="#f0605f"
        />
        <path d="M6 66q7-7 14 0t14 0 14 0M104 64V48M104 48q-8-6-3-10 5 2 3 10 5-8 9-4 0 6-9 4" stroke="#5b8df5" />
      </g>
    ),
  }
  return (
    <svg viewBox="-4 -2 128 78" aria-hidden="true" focusable="false">
      {art[crime]}
    </svg>
  )
}

/** What it has in its hand: a balloon goes up, a teddy is held at its side. */
const Held = ({ thing, up }: { thing: EmojiId; up: boolean }) => (
  <image
    href={emojiUrl(thing)}
    x={up ? 75 : 74}
    y={up ? (thing === 'balloon' ? 22 : 34) : 67}
    width={up ? 40 : 38}
    height={up ? 40 : 38}
  />
)

// ------------------------------------------------------------ the cards

/** Somebody nobody knows yet. */
const Unknown = () => (
  <>
    <path d={BODY.blue} transform="translate(-4 -14) scale(1.08)" fill="#c9c6da" stroke="#8b87a8" strokeWidth={3} />
    <text x={50} y={62} className="det-question" textAnchor="middle" dominantBaseline="central">
      ?
    </text>
  </>
)
/** A bit of a coat: for spots and stripes, and for eyes. */
function Patch({ children }: { children?: ReactNode }) {
  const clip = useId()
  return (
    <>
      <clipPath id={clip}>
        <rect x={10} y={10} width={80} height={80} rx={26} />
      </clipPath>
      <rect x={10} y={10} width={80} height={80} rx={26} fill="#ece7f7" />
      <g clipPath={`url(#${clip})`}>{children}</g>
      <rect x={10} y={10} width={80} height={80} rx={26} fill="none" stroke="#8b7fb8" strokeWidth={3.5} />
    </>
  )
}
const MARK: Partial<Record<Mark, ReactNode>> = {
  // Two of them: any hat is a hat.
  hat: (
    <>
      <g transform="translate(66 62) scale(1.18) rotate(7)">{HAT.party}</g>
      <g transform="translate(37 82) scale(1.3) rotate(-5)">{HAT.top}</g>
    </>
  ),
  glasses: (
    <g fill="#d5efff" stroke={INK} strokeWidth={7} strokeLinecap="round">
      <circle cx={27} cy={54} r={18} />
      <circle cx={73} cy={54} r={18} />
      <path d="M46 52q4-4 8 0M9 52L4 40M91 52L96 40" fill="none" />
    </g>
  ),
  // None of the big ones lies where a cross would go.
  spots: (
    <Patch>
      <g fill="#6b5fa0">
        <circle cx={50} cy={25} r={10} />
        <circle cx={25} cy={50} r={9.5} />
        <circle cx={75} cy={52} r={10} />
        <circle cx={51} cy={77} r={10} />
        <circle cx={48} cy={50} r={6} />
        <circle cx={22} cy={22} r={5} />
        <circle cx={80} cy={24} r={5} />
        <circle cx={23} cy={80} r={5.5} />
        <circle cx={78} cy={79} r={5} />
      </g>
    </Patch>
  ),
  stripes: (
    <Patch>
      <path d="M0 28Q50 38 100 28M0 50Q50 60 100 50M0 72Q50 82 100 72" fill="none" stroke="#6b5fa0" strokeWidth={10} />
    </Patch>
  ),
}

function PicArt({ pic }: { pic: Pic }) {
  if ('mark' in pic) {
    const { mark } = pic
    return (
      MARK[mark] ?? (
        <image href={emojiUrl(THING_EMOJI[mark as keyof typeof THING_EMOJI])} x={8} y={8} width={84} height={84} />
      )
    )
  }
  if ('colour' in pic) {
    const [paint, edge] = PAINT[pic.colour]
    return (
      <path
        d={BODY[pic.colour]}
        transform="translate(-4 -19) scale(1.08 1.03)"
        fill={paint}
        stroke={edge}
        strokeWidth={4}
        strokeLinejoin="round"
      />
    )
  }
  if ('eyes' in pic)
    return (
      <Patch>
        <Eyes count={pic.eyes} />
      </Patch>
    )
  if ('foot' in pic) return <Sole foot={pic.foot} />
  return (
    <>
      <rect x={6} y={20} width={88} height={60} rx={16} fill="#fff" stroke="#8b7fb8" strokeWidth={4} />
      <Digits>{pic.text}</Digits>
    </>
  )
}
const Eyes = ({ count }: { count: number }) => {
  const [r, ...at] = count === 1 ? [19, 50] : count === 2 ? [14.5, 32, 68] : [10.5, 26, 50, 74]
  return at.map((x) => (
    <g key={x}>
      <circle cx={x} cy={50} r={r} fill="#fff" stroke={INK} strokeWidth={2.5} />
      <circle cx={x} cy={51} r={r * 0.52} fill={INK} />
    </g>
  ))
}
const Digits = ({ children }: { children: string }) => (
  <text x={50} y={52} className="det-digit" textAnchor="middle" dominantBaseline="central">
    {children}
  </text>
)

/** Pictures in a row, 100 wide each with a little room between. */
type Cell = { art: ReactNode; wide?: number }
const Cross = () => (
  <g strokeLinecap="round" fill="none">
    <path d="M14 14L86 86M86 14L14 86" stroke="#fff" strokeWidth={14} />
    <path d="M14 14L86 86M86 14L14 86" stroke="#e5383b" strokeWidth={8.5} />
  </g>
)
const Word = ({ children }: { children: string }) => (
  <text x={25} y={52} className="det-word" textAnchor="middle" dominantBaseline="central">
    {children}
  </text>
)
const Arrow = ({ turn }: { turn: number }) => (
  <path
    d="M25 30L44 54H33V72H17V54H6Z"
    transform={`rotate(${turn} 25 51)`}
    fill="#2fa66a"
    stroke="#1f7a4c"
    strokeWidth={3}
    strokeLinejoin="round"
  />
)

/** What it is not. What has to be read or counted stays in front of the cross. */
const Crossed = ({ pic }: { pic: Pic }) => (
  <>
    <PicArt pic={pic} />
    <Cross />
    {'text' in pic && <Digits>{pic.text}</Digits>}
    {'eyes' in pic && <Eyes count={pic.eyes} />}
  </>
)

function cellsOf({ pics, join, not = false }: Sign): Cell[] {
  const [one, other] = pics.map((pic): Cell => ({ art: not ? <Crossed pic={pic} /> : <PicArt pic={pic} /> }))
  const who: Cell = { art: <Unknown /> }
  const arrow = (turn: number): Cell => ({ art: <Arrow turn={turn} />, wide: 50 })
  const word = (text: string): Cell => ({ art: <Word>{text}</Word>, wide: 50 })
  switch (join) {
    case 'or':
      return [one, word('or'), other]
    case 'and':
      return [one, word('+'), other]
    case 'next':
      return [who, one, who]
    case 'left':
      return [who, arrow(-90), one]
    case 'right':
      return [one, arrow(90), who]
    case 'between':
      return [one, who, other]
    case 'ends': {
      const end = not
        ? {
            art: (
              <>
                <Unknown />
                <Cross />
              </>
            ),
          }
        : who
      return [end, word('…'), end]
    }
    case 'more':
      return [one, arrow(0)]
    case 'fewer':
      return [one, arrow(180)]
    case 'after':
      return [one, who]
    case 'before':
      return [who, one]
    default:
      return [one]
  }
}
const GAP = 6
const widthOf = (cells: readonly Cell[]): number =>
  cells.reduce((sum, { wide = 100 }) => sum + wide, 0) + GAP * (cells.length - 1)
/** What is known, as a picture: to remember it by, and for whoever cannot hear it. */
export function SignArt({ sign }: { sign: Sign }) {
  const cells = cellsOf(sign)
  return (
    <svg className="det-sign" viewBox={`0 0 ${widthOf(cells)} 100`} aria-hidden="true" focusable="false">
      {cells.map(({ art }, i) => (
        <g key={i} transform={`translate(${i === 0 ? 0 : widthOf(cells.slice(0, i)) + GAP} 0)`}>
          {art}
        </g>
      ))}
    </svg>
  )
}

/** A clue on the board: as wide as its pictures need it. Touched, it is said again. */
export const ClueCard = ({ clue: { say, sign }, lit, onTap }: { clue: Clue; lit: boolean; onTap: () => void }) => (
  <button
    className={`det-card clue ${lit ? 'lit' : 'old'}`}
    style={{ '--cells': widthOf(cellsOf(sign)) / 100 } as CSSProperties}
    onClick={onTap}
    aria-label={say}
  >
    <SignArt sign={sign} />
  </button>
)

// ------------------------------------------------------------ the detective

/** Twinkle on the case: a cap with two peaks, and one very big eye behind the glass. */
export const DetectiveStar = ({ mood = 'happy' }: { mood?: Mood }) => (
  <span className="det-twinkle">
    <Mascot mood={mood} />
    <svg viewBox="0 0 100 96" aria-hidden="true" focusable="false">
      <path d="M28 33Q26 8 50 6Q74 8 72 33Q50 25 28 33Z" fill="#c4935c" stroke="#7d5427" strokeWidth={2.2} />
      <path
        d="M38 9Q34 19 35 30M50 6V28M62 9Q66 19 65 30M30 18Q50 11 70 18M28 26Q50 18 72 26"
        fill="none"
        stroke="#9a6a38"
        strokeWidth={1.5}
      />
      <path
        d="M18 36Q50 20 82 36Q80 42 71 40Q50 32 29 40Q20 42 18 36Z"
        fill="#a8733d"
        stroke="#7d5427"
        strokeWidth={2.2}
      />
      <path d="M50 6Q42 -1 40 5T50 6Q58 -1 60 5T50 6Z" fill="#e5596a" stroke="#a9333f" strokeWidth={1.4} />
      <path d="M74 62L90 82" stroke="#7d5427" strokeWidth={8} strokeLinecap="round" />
      <circle cx={63} cy={49} r={16} fill="#e6f6ff" stroke="#5f6d8f" strokeWidth={4.4} />
      <circle cx={63} cy={50} r={9} fill={INK} />
      <circle cx={66.5} cy={46} r={3} fill="#fff" />
      <path d="M52 43Q55 37 61 36" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
    </svg>
  </span>
)
