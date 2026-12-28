/** The school bag, with what is in it looking out at the top. */
import { emojiUrl, type EmojiId } from '../data/emoji'

const COLOURS = [
  ['#ff7a90', '#d9506a'],
  ['#4aa8e0', '#2c7fb5'],
  ['#5fbf6a', '#3f9149'],
  ['#ffab3d', '#d9821c'],
  ['#9a7be0', '#7354bd'],
]

/** Where the things look out: the later ones stand in front. */
const SPOTS = [
  [48, 24, -10],
  [106, 24, 9],
  [77, 14, 0],
  [30, 34, -16],
  [122, 34, 15],
]

type Props = {
  things: readonly EmojiId[]
  /** Which of the bags of the round this is: each has its own colour. */
  nth: number
  shut: boolean
}

export function SchoolBag({ things, nth, shut }: Props) {
  const [light, dark] = COLOURS[nth % COLOURS.length]
  return (
    <svg className={`school-bag ${shut ? 'shut' : ''}`} viewBox="0 0 200 206" aria-hidden="true">
      <ellipse cx={100} cy={198} rx={76} ry={7} fill="rgba(60,40,90,0.13)" />
      <g className="bag-hop">
        <path d="M72 46q0 -34 28 -34t28 34" fill="none" stroke={dark} strokeWidth={9} strokeLinecap="round" />
        <path d="M30 78q0 -30 30 -30h80q30 0 30 30v40H30z" fill={dark} />
        <path d="M38 80q2 -23 26 -23h72q24 0 26 23z" fill="#3b2a52" />
        <g className="bag-things">
          {things.map((id, i) => {
            const [x, y, turn] = SPOTS[i % SPOTS.length]
            return (
              <g key={i} transform={`rotate(${turn} ${x + 23} ${y + 60})`}>
                <image className="bag-thing" href={emojiUrl(id)} x={x} y={y} width={46} height={46} />
              </g>
            )
          })}
        </g>
        <path d="M22 82q0 -8 9 -8h138q9 0 9 8v86q0 28 -28 28H50q-28 0 -28 -28z" fill={light} />
        <path d="M22 82q0 -8 9 -8h138q9 0 9 8v5H22z" fill={dark} opacity={0.55} />
        <rect x={46} y={140} width={108} height={44} rx={14} fill={dark} opacity={0.5} />
        <path d="M56 152h88" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeDasharray="7 5" />
        <circle cx={80} cy={108} r={6} fill="#2b2a4c" />
        <circle cx={120} cy={108} r={6} fill="#2b2a4c" />
        <circle cx={82} cy={106} r={2} fill="#fff" />
        <circle cx={122} cy={106} r={2} fill="#fff" />
        <path
          d={shut ? 'M86 117q14 17 28 0z' : 'M88 119q12 9 24 0'}
          fill={shut ? '#b3364f' : 'none'}
          stroke="#2b2a4c"
          strokeWidth={3.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={66} cy={119} r={6} fill="#fff" opacity={0.35} />
        <circle cx={134} cy={119} r={6} fill="#fff" opacity={0.35} />
        <g className="bag-flap">
          <path d="M26 80q0 -34 34 -34h80q34 0 34 34q0 12 -12 12H38q-12 0 -12 -12z" fill={dark} />
          <circle cx={100} cy={82} r={6} fill="#ffd54a" />
        </g>
      </g>
    </svg>
  )
}
