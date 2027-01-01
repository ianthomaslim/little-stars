/** The puppet theatre: curtains, something to hide in, on or under, and puppets on sticks that act out a sentence. */
import { emojiUrl, type EmojiId } from '../data/emoji'
import type { ActId, Prop, Scene, Where } from '../games/puppets'
import { Mascot } from './Mascot'

/** The boards of the stage, where everything stands. */
const FLOOR = 168

type Spot = { x: number; y: number; size: number; /** Drawn before the thing it is behind or in. */ back?: boolean }

/** Where a puppet goes, by the middle of it. The box floats up when somebody is under it. */
const SPOTS: Record<Prop, Record<Where, Spot>> = {
  box: {
    in: { x: 170, y: 138, size: 44, back: true },
    on: { x: 170, y: 79, size: 54 },
    under: { x: 170, y: 146, size: 42 },
    behind: { x: 128, y: 112, size: 58, back: true },
    'next to': { x: 246, y: 142, size: 54 },
  },
  tree: {
    in: { x: 170, y: 84, size: 42, back: true },
    on: { x: 170, y: 36, size: 40 },
    under: { x: 134, y: 146, size: 42 },
    behind: { x: 170, y: 143, size: 56, back: true },
    'next to': { x: 252, y: 142, size: 54 },
  },
  bed: {
    in: { x: 134, y: 97, size: 42, back: true },
    on: { x: 188, y: 80, size: 52 },
    under: { x: 176, y: 148, size: 38 },
    behind: { x: 184, y: 90, size: 56, back: true },
    'next to': { x: 268, y: 142, size: 54 },
  },
}

function PropBack({ prop }: { prop: Prop }) {
  switch (prop) {
    case 'box':
      return (
        <g>
          <rect x={138} y={104} width={64} height={64} rx={5} fill="#8a5a2b" />
          <rect x={144} y={110} width={52} height={52} rx={3} fill="#5f3b19" />
        </g>
      )
    case 'tree':
      return (
        <g>
          <path d="M159 168 C162 140 161 124 159 108 h22 C179 124 178 140 181 168 Z" fill="#9a6233" />
          <circle cx={148} cy={92} r={23} fill="#3fa45b" />
          <circle cx={192} cy={92} r={23} fill="#3fa45b" />
          <circle cx={170} cy={78} r={27} fill="#4db96a" />
        </g>
      )
    case 'bed':
      return (
        <g>
          <rect x={108} y={66} width={12} height={102} rx={5} fill="#b9773b" />
          <rect x={232} y={98} width={11} height={70} rx={5} fill="#b9773b" />
          <rect x={116} y={114} width={120} height={14} rx={4} fill="#d9955b" />
          <rect x={120} y={97} width={40} height={18} rx={9} fill="#fff" />
        </g>
      )
  }
}

function PropFront({ prop, full }: { prop: Prop; full: boolean }) {
  switch (prop) {
    case 'box':
      // The box is open in front: only its frame covers what is inside.
      return (
        <g>
          <path
            d="M138 104h64v64h-64z M145 111v50h50v-50z"
            fillRule="evenodd"
            fill="#c98a4b"
            stroke="#8a5a2b"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <path d="M145 150h50v11h-50z" fill="#c98a4b" />
        </g>
      )
    case 'tree':
      return full ? (
        <g fill="#5fcb7d">
          <circle cx={152} cy={104} r={13} />
          <circle cx={188} cy={104} r={13} />
          <circle cx={170} cy={109} r={12} />
          <circle cx={146} cy={84} r={8} />
          <circle cx={195} cy={82} r={8} />
        </g>
      ) : (
        <g fill="#5fcb7d" opacity={0.75}>
          <circle cx={156} cy={84} r={7} />
          <circle cx={184} cy={94} r={8} />
          <circle cx={174} cy={66} r={6} />
        </g>
      )
    case 'bed':
      return (
        <g>
          <path d="M146 104 q44 -10 90 0 v20 h-90z" fill="#6c8cff" />
          <path d="M146 104 q44 -10 90 0" fill="none" stroke="#fff" strokeWidth={4} />
        </g>
      )
  }
}

function Puppet({ id, spot, act, late }: { id: EmojiId | 'twinkle'; spot: Spot; act?: ActId; late: number }) {
  const half = spot.size / 2
  return (
    <g className="puppet" style={{ transform: `translate(${spot.x}px, ${spot.y}px)` }}>
      <g className={act ? `act-${act}` : 'act-wait'} style={{ animationDelay: `${late}s` }}>
        <path d={`M0 ${half * 0.7} V${half + 46}`} stroke="#e7c48f" strokeWidth={4} strokeLinecap="round" />
        <g className="puppet-body">
          {id === 'twinkle' ? (
            <svg x={-half} y={-half} width={spot.size} height={spot.size}>
              <Mascot />
            </svg>
          ) : (
            <image href={emojiUrl(id)} x={-half} y={-half} width={spot.size} height={spot.size} />
          )}
        </g>
        {act === 'sleeping' && (
          <g className="act-zzz" fill="#fff" fontWeight={700}>
            <text x={half * 0.5} y={-half * 0.7} fontSize={15}>
              z
            </text>
            <text x={half * 0.95} y={-half * 1.05} fontSize={20}>
              z
            </text>
          </g>
        )}
        {act === 'singing' && (
          <g className="act-notes" fill="#fff" fontWeight={700}>
            <text x={half * 0.8} y={-half * 0.5} fontSize={22}>
              ♪
            </text>
            <text x={-half * 1.35} y={-half * 0.75} fontSize={18}>
              ♫
            </text>
          </g>
        )}
      </g>
    </g>
  )
}

/** Side by side across the stage. */
function rowOf(count: number): Spot[] {
  const size = count === 1 ? 84 : count === 2 ? 74 : count === 3 ? 64 : 54
  const step = Math.min(92, 250 / count)
  return Array.from({ length: count }, (_, i) => ({
    x: 160 + (i - (count - 1) / 2) * step,
    y: FLOOR - size / 2 - 6,
    size,
  }))
}

type Props = {
  scene: Scene
  /** The curtains are closed: between two shows. */
  closed: boolean
  /** The show is over: the audience cheers. */
  cheering: boolean
}

/** The ears of everybody who came to see it, from the left: a cat, a bear, a rabbit, a mouse, a dog and a cat. */
const EARS = [
  'M-13 -8l-1 -16 12 8zM13 -8l1 -16 -12 8z',
  'M-18 -11a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0M5 -11a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0',
  'M-9 -10q-9 -22 -1 -23 8 1 6 21zM9 -10q9 -22 1 -23 -8 1 -6 21z',
  'M-24 -9a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M6 -9a9 9 0 1 0 18 0a9 9 0 1 0 -18 0',
  'M-10 -12q-12 -4 -13 12 8 8 11 -3zM10 -12q12 -4 13 12 -8 8 -11 -3z',
  'M-13 -8l-1 -16 12 8zM13 -8l1 -16 -12 8z',
]

/** The backs of their heads, in front of the stage. They are quiet until there is something to clap for. */
function Audience() {
  return (
    <g className="stage-crowd" fill="#4a3a9a" clipPath="url(#stage-hall)">
      {EARS.map((ears, i) => (
        <g key={i} transform={`translate(${35 + i * 50} 203)`}>
          <g className="stage-head">
            <path d={ears} />
            <ellipse rx={16.5} ry={15} />
          </g>
        </g>
      ))}
    </g>
  )
}

export function PuppetStage({ scene, closed, cheering }: Props) {
  const { prop, where, act } = scene
  const who = scene.who === 'twinkle' ? (['twinkle'] as const) : scene.who
  const under = prop === 'box' && where === 'under'
  // Next to the thing, a little apart, until the sentence says where.
  const spots: Spot[] = prop ? [where ? SPOTS[prop][where] : { x: 60, y: 138, size: 58 }] : rowOf(who.length)
  const puppets = (back: boolean) =>
    who.map((id, i) => {
      const spot = spots[i] ?? spots[0]
      return (spot.back ?? false) === back ? (
        <Puppet key={`${id}-${i}`} id={id} spot={spot} act={act} late={i * -0.23} />
      ) : null
    })
  return (
    <svg
      className={`stage ${closed ? 'closed' : ''} ${cheering ? 'cheering' : ''}`}
      viewBox="0 0 320 214"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="stage-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b4bb7" />
          <stop offset="1" stopColor="#8f7be0" />
        </linearGradient>
        <clipPath id="stage-inside">
          <rect x={10} y={8} width={300} height={180} rx={10} />
        </clipPath>
        <clipPath id="stage-hall">
          <rect x={4} y={120} width={312} height={90} rx={16} />
        </clipPath>
      </defs>
      <rect x={4} y={2} width={312} height={208} rx={16} fill="var(--game-shade)" />
      <g clipPath="url(#stage-inside)">
        <rect x={10} y={8} width={300} height={180} fill="url(#stage-sky)" />
        <g fill="#ffe9a8" opacity={0.8}>
          {[
            [62, 44],
            [98, 70],
            [118, 34],
            [214, 38],
            [258, 60],
            [236, 86],
            [80, 104],
            [272, 108],
          ].map(([x, y], i) => (
            <circle key={i} className="stage-star" cx={x} cy={y} r={i % 3 === 0 ? 2.6 : 1.8} />
          ))}
        </g>
        <path d={`M10 ${FLOOR - 6}h300v40h-300z`} fill="#d9a066" />
        <path d={`M10 ${FLOOR - 6}h300`} stroke="#b97f45" strokeWidth={3} />
        {puppets(true)}
        {prop && (
          <g className={`stage-prop ${under ? 'up' : ''}`}>
            {/* What is behind goes first, then the thing with whoever is in it, then its front. */}
            {!(where === 'in') && <PropBack prop={prop} />}
            {where === 'in' && (
              <>
                <PropBack prop={prop} />
                {puppets(true)}
              </>
            )}
            <PropFront prop={prop} full={where === 'in'} />
          </g>
        )}
        {scene.thing && (
          <g className={act ? `act-${act}` : 'act-wait'} style={{ transformOrigin: '160px 168px' }}>
            <image href={emojiUrl(scene.thing)} x={112} y={66} width={96} height={96} />
          </g>
        )}
        {puppets(false)}
        <g className="curtain left">
          <path d="M10 8h152v180H10z" fill="#e4576b" />
          <path d="M34 8v180M62 8v180M90 8v180M118 8v180M146 8v180" stroke="#c43f55" strokeWidth={5} opacity={0.6} />
        </g>
        <g className="curtain right">
          <path d="M158 8h152v180H158z" fill="#e4576b" />
          <path d="M286 8v180M258 8v180M230 8v180M202 8v180M174 8v180" stroke="#c43f55" strokeWidth={5} opacity={0.6} />
        </g>
      </g>
      {/* The front rail hides the hands that hold the sticks. */}
      <rect x={4} y={182} width={312} height={28} rx={10} fill="var(--game)" />
      <path
        d="M10 8h300v16q-15 13 -30 0q-15 13 -30 0q-15 13 -30 0q-15 13 -30 0q-15 13 -30 0q-15 13 -30 0q-15 13 -30 0q-15 13 -30 0q-15 13 -30 0q-15 13 -30 0z"
        fill="#ffc531"
        stroke="#e0a100"
        strokeWidth={2}
      />
      <Audience />
    </svg>
  )
}

/** The small picture on a word card. */
export function CardLook({ look }: { look: { picture: EmojiId } | { act: ActId } | { where: Where } }) {
  if ('picture' in look) return <img className="card-look" src={emojiUrl(look.picture)} alt="" draggable={false} />
  if ('act' in look)
    return (
      <svg className="card-look" viewBox="-34 -36 68 68" aria-hidden="true">
        {look.act === 'running' && (
          <path d="M-31 -10h9M-33 0h9M-31 10h9" stroke="#b9b7d3" strokeWidth={3} strokeLinecap="round" />
        )}
        <g className={`act-${look.act}`}>
          {look.act === 'flying' && (
            <path
              d="M-14 0q-14 -16 -18 -4q-2 9 18 10zM14 0q14 -16 18 -4q2 9 -18 10z"
              fill="#8fd3ff"
              stroke="#4aa8e0"
              strokeWidth={2}
              strokeLinejoin="round"
            />
          )}
          <g className="puppet-body">
            <circle r={18} fill="#ffc531" />
            <circle cx={-6} cy={-3} r={2.6} fill="#2b2a4c" />
            <circle cx={6} cy={-3} r={2.6} fill="#2b2a4c" />
            <path d="M-6 5q6 6 12 0" fill="none" stroke="#2b2a4c" strokeWidth={2.4} strokeLinecap="round" />
          </g>
          {look.act === 'sleeping' && (
            <text x={12} y={-14} fontSize={16} fontWeight={700} fill="#6b6a85">
              z
            </text>
          )}
          {look.act === 'singing' && (
            <text x={14} y={-12} fontSize={22} fontWeight={700} fill="#6b6a85">
              ♪
            </text>
          )}
        </g>
      </svg>
    )
  const at: Record<Where, [number, number]> = {
    in: [0, 8],
    on: [0, -21],
    under: [0, 23],
    behind: [-15, -9],
    'next to': [26, 14],
  }
  const [x, y] = at[look.where]
  const ball = <circle cx={x} cy={y} r={9} fill="#ff6b6b" stroke="#c94a4a" strokeWidth={2} />
  const up = look.where === 'under' ? -14 : 0
  return (
    <svg className="card-look" viewBox="-36 -36 72 72" aria-hidden="true">
      {look.where === 'behind' && ball}
      <rect
        x={-14}
        y={-10 + up}
        width={28}
        height={34}
        rx={3}
        fill={look.where === 'in' ? '#8a5a2b' : '#c98a4b'}
        stroke="#8a5a2b"
        strokeWidth={3}
      />
      {look.where !== 'behind' && ball}
      {look.where === 'in' && <path d="M-14 15h28v9h-28z" fill="#c98a4b" stroke="#8a5a2b" strokeWidth={2} />}
    </svg>
  )
}
