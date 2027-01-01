/**
 * The end of a round of Memory: Twinkle goes up over the meadow with a bunch of balloons, one for each pair that was
 * found, with what was on its cards.
 */
import { emojiUrl } from '../data/emoji'
import { balloonText, type MemoryCard } from '../games/memory'
import { Mascot } from './Mascot'

/** A balloon and its darker edge: light enough for dark letters. */
const COLOURS: [body: string, edge: string][] = [
  ['#FF8A80', '#D9534A'],
  ['#FFD95A', '#DDA71C'],
  ['#8ED6A8', '#4FAE74'],
  ['#7CC4F2', '#3D8FC6'],
  ['#C9B3F7', '#9377DD'],
  ['#FFB970', '#E08A2C'],
  ['#F9A8CF', '#DE6BA3'],
  ['#A5DDE0', '#4FA9AF'],
]

/** Where the strings come together, just over her head. */
const KNOT = [160, 262] as const

/** A row of balloons, a little higher in the middle. */
const row = (count: number, y: number, step: number): [x: number, y: number][] =>
  Array.from({ length: count }, (_, i) => {
    const off = i - (count - 1) / 2
    return [160 + off * step, y + Math.abs(off) * 9]
  })

/** Where the balloons are, and how big, for so many pairs. Those in front are drawn last. */
function bunch(count: number): { at: [x: number, y: number][]; r: number } {
  if (count > 6) return { at: [...row(4, 46, 74), ...row(count - 4, 130, 74)], r: 35 }
  if (count > 4) return { at: [...row(3, 50, 92), ...row(count - 3, 146, 92)], r: 42 }
  return { at: row(count, 80, count > 3 ? 78 : 98), r: count > 3 ? 38 : 47 }
}

export function MemoryBalloons({ pairs }: { pairs: MemoryCard[][] }) {
  const { at, r } = bunch(pairs.length)
  return (
    <div className="memory-party" aria-hidden="true">
      <div className="memory-bunch">
        <svg viewBox="0 0 320 264">
          {at.map(([x, y], i) => (
            <path
              key={i}
              d={`M${x} ${y + r * 1.2}Q${(x + KNOT[0] * 2) / 3} ${(y + r + KNOT[1]) / 2} ${KNOT[0]} ${KNOT[1]}`}
              fill="none"
              stroke="#8C84A8"
              strokeWidth={2}
            />
          ))}
          {at.map(([x, y], i) => {
            const [body, edge] = COLOURS[i % COLOURS.length]
            const { visual } = pairs[i][0]
            const text = balloonText(pairs[i])
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                <path
                  d={`M0 ${r * 1.12}l${r * 0.13} ${r * 0.2}h${-r * 0.26}z`}
                  fill={edge}
                  stroke={edge}
                  strokeWidth={3}
                  strokeLinejoin="round"
                />
                <ellipse rx={r} ry={r * 1.14} fill={body} stroke={edge} strokeWidth={2.4} />
                <ellipse
                  cx={-r * 0.44}
                  cy={-r * 0.66}
                  rx={r * 0.2}
                  ry={r * 0.13}
                  fill="#fff"
                  opacity={0.75}
                  transform={`rotate(-38 ${-r * 0.44} ${-r * 0.66})`}
                />
                {visual.kind === 'emoji' ? (
                  <image href={emojiUrl(visual.id)} x={-r * 0.62} y={-r * 0.6} width={r * 1.24} height={r * 1.24} />
                ) : (
                  text && (
                    <text
                      className="visual-glyph"
                      textAnchor="middle"
                      y={r * Math.min(0.38, 1.1 / text.length)}
                      fontSize={r * Math.min(1.04, 3 / text.length)}
                    >
                      {text}
                    </text>
                  )
                )}
              </g>
            )
          })}
        </svg>
        <Mascot mood="cheer" className="memory-flyer" />
      </div>
    </div>
  )
}
