/** The river, the gap in the bridge, the planks in it and the animals that want to cross. */
import { emojiUrl } from '../data/emoji'
import { SCENE_WIDTH, total, unitOf, type Bridge, type Verdict } from '../games/bridge'

const SCENE_HEIGHT = 214
/** The bottom of the river. */
const DEEP = 420
/** Where the animals walk, and how thick a plank is. */
const TOP = 104
const THICK = 24

type Props = {
  bridge: Bridge
  /** The planks that lie there by now. */
  chosen: readonly number[]
  /** A plank that is being tried and does not do. */
  trial: { at: number; verdict: Verdict } | null
  crossing: boolean
}

function Plank({ length, unit, look }: { length: number; unit: number; look: Bridge['cards'] }) {
  const width = length * unit
  if (look === 'blocks' || look === 'numbers')
    return (
      <>
        {Array.from({ length }, (_, i) => (
          <rect
            key={i}
            x={i * unit + 1}
            y={1}
            width={unit - 2}
            height={THICK - 2}
            rx={4}
            fill={i % 2 ? '#ffb84d' : '#ff9f43'}
            stroke="#c9742a"
            strokeWidth={1.6}
          />
        ))}
      </>
    )
  return (
    <>
      <rect
        x={0.8}
        y={0.8}
        width={width - 1.6}
        height={THICK - 1.6}
        rx={5}
        fill="#d99a55"
        stroke="#9c6430"
        strokeWidth={1.6}
      />
      <path
        d={`M8 7H${Math.max(10, width - 14)}M12 18H${Math.max(12, width - 9)}`}
        stroke="#c07f3e"
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      {look === 'cm' && (
        <text x={width / 2} y={THICK / 2 + 5} textAnchor="middle" className="plank-label">
          {length}
        </text>
      )}
    </>
  )
}

function Ruler({ from, to, x, unit }: { from: number; to: number; x: number; unit: number }) {
  const zero = x - from * unit
  return (
    <g transform={`translate(${zero} ${TOP + THICK + 8})`}>
      <rect x={-9} y={0} width={to * unit + 18} height={30} rx={4} fill="#ffe27a" stroke="#d9a91f" strokeWidth={1.6} />
      {Array.from({ length: to + 1 }, (_, i) => (
        <g key={i} transform={`translate(${i * unit} 0)`}>
          <path d="M0 1V10" stroke="#6b5310" strokeWidth={1.6} />
          <text y={24} textAnchor="middle" className="ruler-number" fontSize={unit < 16 ? 11 : 13}>
            {i}
          </text>
        </g>
      ))}
    </g>
  )
}

export function BridgeScene({ bridge, chosen, trial, crossing }: Props) {
  const unit = unitOf(bridge)
  const width = bridge.gap * unit
  const x =
    bridge.ruler === null ? (SCENE_WIDTH - width) / 2 : bridge.kind === 'from' ? 96 : bridge.widest > 10 ? 38 : 56
  const end = x + width
  const lying = [...bridge.laid, ...chosen.map((i) => bridge.planks[i])]
  const whole = chosen.length === bridge.need
  const filled = total(lying) * unit
  const left = width - filled
  const tilt = trial?.verdict === 'long' ? -Math.min(32, (Math.atan2(THICK, Math.max(left, 20)) * 180) / Math.PI) : 0
  const misty = (bridge.widest * unit) / 2 + 26
  const picture = emojiUrl(bridge.who)

  return (
    <svg className="bridge-scene" viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} aria-hidden="true">
      <defs>
        <linearGradient id="bridge-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9fdcff" />
          <stop offset="1" stopColor="#e6f7ff" />
        </linearGradient>
      </defs>
      {/* On an upright phone there is more sky and a deeper river to be seen than the picture itself is high. */}
      <g>
        <rect y={-160} width={SCENE_WIDTH} height={320} fill="url(#bridge-sky)" />
        <circle cx={318} cy={32} r={16} fill="#ffd54a" />
        <path d="M0 96q50 -44 110 -16t120 -8t130 14v60H0z" fill="#bfe6b5" />
        <g className="bridge-cloud" fill="#fff">
          <ellipse cx={70} cy={34} rx={24} ry={9} />
          <ellipse cx={84} cy={27} rx={14} ry={10} />
        </g>
        <rect y={150} width={SCENE_WIDTH} height={DEEP - 150} fill="#4db4ea" />
        <rect y={214} width={SCENE_WIDTH} height={DEEP - 214} fill="#3a9fd8" />
        <image className="bridge-fish" href={emojiUrl('fish')} x={196} y={226} width={26} height={26} />
        <image className="bridge-fish late" href={emojiUrl('turtle')} x={150} y={262} width={28} height={28} />
        <g className="bridge-waves" fill="none" stroke="#9ad8f7" strokeWidth={3} strokeLinecap="round">
          {[164, 182, 200].map((y, row) =>
            Array.from({ length: 11 }, (_, i) => (
              <path key={`${y}-${i}`} d={`M${i * 42 - 30 + row * 14} ${y}q7 -6 14 0t14 0`} />
            )),
          )}
        </g>

        {/* The banks, each with a ledge for the plank to lie on. */}
        {[
          `M-4 ${TOP}H${x}V${TOP + THICK}h9v7H${x}L${x - 6} ${DEEP}H-4z`,
          `M${SCENE_WIDTH + 4} ${TOP}H${end}V${TOP + THICK}h-9v7H${end}L${end + 6} ${DEEP}H${SCENE_WIDTH + 4}z`,
        ].map((d) => (
          <path key={d} d={d} fill="#a9744a" />
        ))}
        <rect x={-4} y={TOP - 3} width={x + 4} height={10} rx={3} fill="#6cc35a" />
        <rect x={end} y={TOP - 3} width={SCENE_WIDTH - end + 4} height={10} rx={3} fill="#6cc35a" />
        <image href={emojiUrl('house')} x={SCENE_WIDTH - 40} y={TOP - 41} width={40} height={40} />

        {/* The gap, a square for each block while blocks are counted. */}
        {(bridge.cards === 'blocks' || bridge.cards === 'numbers') &&
          Array.from({ length: bridge.gap }, (_, i) => (
            <rect
              key={i}
              x={x + i * unit + 1.5}
              y={TOP + 1}
              width={unit - 3}
              height={THICK - 2}
              rx={4}
              fill="rgba(255,255,255,0.55)"
              stroke="#5b6b8c"
              strokeWidth={1.6}
              strokeDasharray="4 3"
            />
          ))}

        {bridge.ruler !== null && (
          <>
            <Ruler from={bridge.ruler} to={bridge.kind === 'from' ? 12 : bridge.widest} x={x} unit={unit} />
            {[x, end].map((at) => (
              <path
                key={at}
                d={`M${at} ${TOP + THICK + 9}l-5 -8h10z`}
                fill="#e5484d"
                stroke="#fff"
                strokeWidth={1}
                strokeLinejoin="round"
              />
            ))}
          </>
        )}

        {lying.map((length, i) => {
          const before = total(lying.slice(0, i)) * unit
          return (
            <g key={i} transform={`translate(${x + before} ${TOP})`}>
              <g className={i < bridge.laid.length ? '' : 'plank-drop'}>
                <Plank length={length} unit={unit} look={bridge.cards} />
              </g>
            </g>
          )
        })}

        {trial && (
          <g transform={`translate(${x + filled} ${TOP})`} style={{ ['--tilt' as string]: `${tilt}deg` }}>
            <g key={trial.at} className={`plank-${trial.verdict}`}>
              <Plank length={bridge.planks[trial.at]} unit={unit} look={bridge.cards} />
            </g>
          </g>
        )}
        {trial?.verdict === 'short' && (
          <g transform={`translate(${x + width / 2} 158)`} fill="#d5f0fd">
            <g className="bridge-splash">
              <circle cx={-16} cy={-6} r={4} />
              <circle cx={0} cy={-14} r={5} />
              <circle cx={16} cy={-6} r={4} />
            </g>
          </g>
        )}

        {bridge.told && !whole && (
          <g transform={`translate(${x} ${TOP - 14})`}>
            <path
              d={`M3 0H${width - 3}M3 0l7 -5M3 0l7 5M${width - 3} 0l-7 -5M${width - 3} 0l-7 5`}
              fill="none"
              stroke="#5a3e9b"
              strokeWidth={2.6}
              strokeLinecap="round"
            />
            <rect
              x={width / 2 - 25}
              y={-13}
              width={50}
              height={26}
              rx={13}
              fill="#fff"
              stroke="#5a3e9b"
              strokeWidth={2}
            />
            <text x={width / 2} y={6} textAnchor="middle" className="told-number">
              {bridge.gap} cm
            </text>
          </g>
        )}

        {bridge.mist && (
          <g className={`bridge-mist ${whole || trial ? 'blown' : ''}`} fill="#fff">
            {[-1, -0.62, -0.25, 0.12, 0.5, 0.88].map((at, i) => (
              <ellipse key={at} cx={SCENE_WIDTH / 2 + at * (misty - 40)} cy={TOP + 16 + (i % 2) * 8} rx={46} ry={24} />
            ))}
            <rect x={SCENE_WIDTH / 2 - misty} y={TOP + 8} width={misty * 2} height={DEEP} rx={28} />
          </g>
        )}

        {/* A big one and two small ones behind it. They cross one after the other. */}
        {[0, 1, 2].map((i) => {
          const size = i === 0 ? 38 : 27
          const from = x - 40 - i * 27
          const to = Math.min(end + 34, SCENE_WIDTH - 44) - i * 24
          return (
            <g key={i} transform={`translate(${from} ${TOP - size - 1})`}>
              <g
                className={`traveller ${crossing ? 'going' : ''}`}
                style={{ ['--far' as string]: `${to - from}px`, ['--nth' as string]: i }}
              >
                <g className="traveller-hop">
                  <image href={picture} width={size} height={size} />
                </g>
              </g>
            </g>
          )
        })}
      </g>
    </svg>
  )
}
