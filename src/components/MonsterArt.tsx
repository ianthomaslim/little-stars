/**
 * Friendly monsters. Each has a body, a colour, a mouth and something on its head, and whatever is to be counted: as
 * many eyes, horns, legs, spots or toes as it is told. They stand in a picture 120 wide and 150 high.
 */
export type MonsterLook = { body: number; colour: number; mouth: number; hat: number }
export type MonsterCounts = { eyes?: number; horns?: number; legs?: number; spots?: number; toes?: number }

const MONSTER_COLOURS: readonly [body: string, dark: string, light: string][] = [
  ['#7ed07a', '#3f9346', '#d3f3cb'],
  ['#6fb8f2', '#3676bb', '#d5ebfc'],
  ['#f79ac1', '#c8558a', '#fddfeb'],
  ['#ffc24d', '#cf8a1e', '#ffecc2'],
  ['#b693ee', '#7c56c2', '#e9defc'],
  ['#ff8f6b', '#d05a34', '#ffdccd'],
  ['#5cc9bd', '#25877b', '#caf1ec'],
  ['#d3d257', '#97912a', '#f5f3c0'],
]

/** Fur: a ring of soft spikes around an oval. */
const fur = (() => {
  const spikes = 17
  const at = (turn: number, rx: number, ry: number) =>
    `${(60 + rx * Math.sin(turn)).toFixed(1)} ${(75 - ry * Math.cos(turn)).toFixed(1)}`
  let path = `M${at(0, 38, 42)}`
  for (let i = 0; i < spikes; i++) {
    const [from, to] = [(i / spikes) * 2 * Math.PI, ((i + 1) / spikes) * 2 * Math.PI]
    path += `Q${at(from + 0.06, 47, 50)} ${at((from + to) / 2, 47, 51)}Q${at(to - 0.1, 42, 46)} ${at(to, 38, 42)}`
  }
  return `${path}Z`
})()

const BODIES = [
  'M60 27C87 27 100 60 100 85C100 109 82 120 60 120S20 109 20 85C20 60 33 27 60 27Z',
  'M27 44Q27 28 43 28H77Q93 28 93 44L101 99Q103 120 82 120H38Q17 120 19 99Z',
  fur,
  'M21 110V68C21 42 38 27 60 27S99 42 99 68V110Q92 124 80 112Q70 124 60 113Q50 124 40 112Q28 124 21 110Z',
  'M29 112Q21 92 30 68Q32 28 60 28Q88 28 90 68Q99 92 91 112Q84 121 60 121Q36 121 29 112Z',
] as const

type Dot = readonly [x: number, y: number, r: number]
const EYES: Record<number, readonly Dot[]> = {
  1: [[60, 56, 15]],
  2: [
    [45, 56, 11.5],
    [75, 56, 11.5],
  ],
  3: [
    [37, 60, 10],
    [60, 49, 10],
    [83, 60, 10],
  ],
  4: [
    [36, 17, 9.5],
    [84, 17, 9.5],
    [46, 54, 10],
    [74, 54, 10],
  ],
  5: [
    [19, 35, 9],
    [38, 18, 9],
    [60, 12, 9],
    [82, 18, 9],
    [101, 35, 9],
  ],
}
const HORNS: Record<number, readonly [x: number, y: number, turn: number][]> = {
  2: [
    [36, 38, -24],
    [84, 38, 24],
  ],
  3: [
    [31, 42, -30],
    [60, 30, 0],
    [89, 42, 30],
  ],
}
const LEGS: Record<number, readonly number[]> = { 2: [43, 77], 4: [29, 50, 71, 92] }
/** Like the five on a die. */
const SPOTS: readonly Dot[] = [
  [42, 91, 5.5],
  [78, 91, 5.5],
  [60, 100, 5.5],
  [42, 109, 5.5],
  [78, 109, 5.5],
]

export function MonsterArt({
  look,
  has = {},
  className = '',
}: {
  look: MonsterLook
  has?: MonsterCounts
  className?: string
}) {
  const [body, dark, light] = MONSTER_COLOURS[look.colour % MONSTER_COLOURS.length]
  const { eyes = 2, horns = 0, legs = 2, spots = 0, toes = 0 } = has
  // What stands on stalks or on the head leaves no room for a hat.
  const bare = eyes > 3 || horns > 0
  return (
    <svg viewBox="0 0 120 150" className={`monster ${className}`} aria-hidden="true">
      <g className="monster-arms" fill="none" stroke={dark} strokeWidth={9} strokeLinecap="round">
        <path className="is-left" d="M25 84Q8 88 6 106" />
        <path className="is-right" d="M95 84Q112 88 114 106" />
      </g>
      {toes > 0 ? (
        <g className="monster-part">
          {[34, 86].map((x) => (
            <g key={x}>
              <path d={`M${x} 112V132`} stroke={dark} strokeWidth={13} strokeLinecap="round" />
              <ellipse cx={x} cy={134} rx={25} ry={9} fill={dark} />
              {Array.from({ length: toes / 2 }, (_, n) => (
                <circle
                  key={n}
                  cx={x + (n - (toes / 2 - 1) / 2) * 10.6}
                  cy={140.5}
                  r={5.7}
                  fill={light}
                  stroke={dark}
                  strokeWidth={1.6}
                />
              ))}
            </g>
          ))}
        </g>
      ) : (
        <g className={legs > 2 ? 'monster-part' : ''}>
          {LEGS[legs].map((x) => (
            <g key={x}>
              <path d={`M${x} 110V136`} stroke={dark} strokeWidth={11} strokeLinecap="round" />
              <path
                d={`M${x - 8} 146Q${x - 9} 134 ${x} 134Q${x + 11} 134 ${x + 11} 146Z`}
                fill={legs > 2 ? '#fff' : light}
                stroke={dark}
                strokeWidth={2}
              />
            </g>
          ))}
        </g>
      )}
      {horns > 0 && (
        <g className="monster-part">
          {HORNS[horns].map(([x, y, turn]) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(${turn})`}>
              <path
                d="M-11 4Q-7 -20 0 -32Q7 -20 11 4Z"
                fill="#fff3d6"
                stroke="#d9a84f"
                strokeWidth={2}
                strokeLinejoin="round"
              />
              <path d="M-9 -7Q0 -3 9 -7M-6.500 -17Q0 -14 6.500 -17" stroke="#d9a84f" strokeWidth={2.5} fill="none" />
            </g>
          ))}
        </g>
      )}
      {eyes > 3 && (
        <g stroke={dark} strokeWidth={5} strokeLinecap="round">
          {EYES[eyes]
            .filter(([, y]) => y < 40)
            .map(([x, y]) => (
              <path key={x} d={`M${x} ${y}L${60 + (x - 60) * 0.55} 46`} />
            ))}
        </g>
      )}
      {!bare && <Hat kind={look.hat} dark={dark} />}
      <path d={BODIES[look.body % BODIES.length]} fill={body} stroke={dark} strokeWidth={2.5} strokeLinejoin="round" />
      <ellipse cx={60} cy={98} rx={spots ? 32 : 25} ry={18} fill={light} opacity={0.9} />
      {spots > 0 && (
        <g className="monster-part" fill={dark}>
          {SPOTS.slice(0, spots).map(([x, y, r]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
          ))}
        </g>
      )}
      <g className={has.eyes ? 'monster-part' : ''}>
        {EYES[eyes].map(([x, y, r]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r={r} fill="#fff" stroke={dark} strokeWidth={2} />
            <circle cx={x + r * 0.12} cy={y + r * 0.14} r={r * 0.54} fill="#2b2a4c" />
            <circle cx={x + r * 0.32} cy={y - r * 0.14} r={r * 0.19} fill="#fff" />
          </g>
        ))}
      </g>
      <Mouth kind={look.mouth} dark={dark} high={eyes > 4 ? 62 : 78} />
    </svg>
  )
}

function Mouth({ kind, dark, high }: { kind: number; dark: string; high: number }) {
  return (
    <g transform={`translate(60 ${high})`} strokeLinecap="round" strokeLinejoin="round">
      {kind === 0 && (
        <>
          <path d="M-13 -3Q0 11 13 -3" fill="none" stroke={dark} strokeWidth={3.5} />
          <path d="M-3 3.500H4V10H-3Z" fill="#fff" stroke={dark} strokeWidth={1.5} />
        </>
      )}
      {kind === 1 && (
        <>
          <path d="M-15 -4H15Q13 13 0 13T-15 -4Z" fill="#7c1f3c" stroke={dark} strokeWidth={2} />
          <path d="M-8 8Q0 2 8 8Q5 13 0 13T-8 8Z" fill="#ff8fa3" />
          <path d="M-9 -4H-2V1H-9Z" fill="#fff" />
        </>
      )}
      {kind === 2 && (
        <path d="M-15 -1L-10 5L-5 -1L0 5L5 -1L10 5L15 -1V-4H-15Z" fill="#fff" stroke={dark} strokeWidth={2.2} />
      )}
      {kind === 3 && <ellipse cy={2} rx={6} ry={7} fill="#7c1f3c" stroke={dark} strokeWidth={2} />}
      {kind === 4 && (
        <>
          <path d="M-14 0Q0 5 14 0" fill="none" stroke={dark} strokeWidth={3.5} />
          <path d="M-9 2L-6 10L-3 3M3 3L6 10L9 2" fill="#fff" stroke={dark} strokeWidth={1.6} />
        </>
      )}
    </g>
  )
}

function Hat({ kind, dark }: { kind: number; dark: string }) {
  switch (kind) {
    case 1:
      return (
        <g>
          <path d="M42 33L60 0L78 33Z" fill="#ff6f91" stroke="#c8446a" strokeWidth={2} strokeLinejoin="round" />
          <circle cx={56} cy={22} r={3} fill="#fff" />
          <circle cx={66} cy={26} r={3} fill="#fff" />
          <circle cx={60} cy={4} r={5} fill="#ffe066" />
        </g>
      )
    case 2:
      return (
        <g fill="#e8483f" stroke="#a92a25" strokeWidth={2} strokeLinejoin="round">
          <path d="M60 24L40 12V34ZM60 24L80 12V34Z" />
          <circle cx={60} cy={24} r={6} />
        </g>
      )
    case 3:
      return (
        <g fill="#39405e">
          <rect x={45} y={3} width={30} height={28} rx={3} />
          <rect x={36} y={26} width={48} height={7} rx={3.5} />
          <rect x={45} y={19} width={30} height={6} fill="#e8483f" />
        </g>
      )
    case 4:
      return (
        <g>
          <path d="M60 32V18" stroke="#3f9346" strokeWidth={4} />
          {[0, 72, 144, 216, 288].map((turn) => (
            <ellipse
              key={turn}
              cx={60}
              cy={5}
              rx={5}
              ry={7}
              fill="#fff"
              stroke="#d9c7ee"
              transform={`rotate(${turn} 60 13)`}
            />
          ))}
          <circle cx={60} cy={13} r={5} fill="#ffc531" />
        </g>
      )
    case 5:
      return (
        <path
          d="M40 34L37 10L49 21L60 5L71 21L83 10L80 34Z"
          fill="#ffd449"
          stroke="#cf8a1e"
          strokeWidth={2}
          strokeLinejoin="round"
        />
      )
    case 6:
      return <path d="M60 32Q40 26 44 8Q52 12 55 20Q54 8 62 1Q66 10 65 20Q70 10 79 11Q80 27 60 32Z" fill={dark} />
    default:
      return null
  }
}
