/**
 * The picture above the choices when there is something to count. Anything
 * countable can be tapped to count it, and the game can count it for her too.
 */
import { emojiUrl } from '../data/emoji'
import type { Scene } from './scenes'

const PLACES = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th']

type Props = {
  scene: Scene
  /** Things counted so far, in the order they were counted. */
  counted: number[]
  onCount: (index: number) => void
  label: string
}

export function Board({ scene, counted, onCount, label }: Props) {
  return (
    <svg className="board" viewBox={`0 0 ${scene.width} ${scene.height}`} role="group" aria-label={label}>
      {scene.back}
      {scene.things.map((t, i) => {
        const order = counted.indexOf(i)
        // In a line the badge shows the place the way it is written: 1st, 2nd, 3rd.
        const number = scene.places ? PLACES[i] : String(order + 1)
        const cx = t.x + t.size / 2
        const cy = t.y + t.size / 2
        return (
          <g
            key={i}
            className={`thing ${order >= 0 ? 'counted' : ''} ${t.gone ? 'gone' : ''}`}
            style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}
            onPointerDown={t.gone ? undefined : () => onCount(i)}
          >
            <rect x={t.x} y={t.y} width={t.size} height={t.size} fill="transparent" />
            {t.emoji && (
              <image
                href={emojiUrl(t.emoji)}
                x={t.x + t.size * 0.09}
                y={t.y + t.size * 0.09}
                width={t.size * 0.82}
                height={t.size * 0.82}
              />
            )}
            {t.dot && <circle className="thing-dot" cx={cx} cy={cy} r={t.size * 0.36} fill={t.dot} />}
            {t.empty && <circle className="thing-empty" cx={cx} cy={cy} r={t.size * 0.33} />}
            {t.gone && (
              <path
                className="thing-cross"
                strokeWidth={t.size * 0.1}
                d={`M${t.x + t.size * 0.18} ${t.y + t.size * 0.18}L${t.x + t.size * 0.82} ${t.y + t.size * 0.82}M${t.x + t.size * 0.82} ${t.y + t.size * 0.18}L${t.x + t.size * 0.18} ${t.y + t.size * 0.82}`}
              />
            )}
            {order >= 0 &&
              (t.emoji ? (
                <g className="count-badge">
                  <circle cx={t.x + t.size * 0.76} cy={t.y + t.size * 0.24} r={t.size * 0.19} />
                  <text
                    x={t.x + t.size * 0.76}
                    y={t.y + t.size * 0.25}
                    fontSize={t.size * (number.length > 2 ? 0.16 : 0.22)}
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {number}
                  </text>
                </g>
              ) : (
                // Counters are small: the number goes right on top.
                <text
                  className="thing-number"
                  x={cx}
                  y={cy}
                  fontSize={t.size * 0.46}
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {number}
                </text>
              ))}
          </g>
        )
      })}
    </svg>
  )
}
