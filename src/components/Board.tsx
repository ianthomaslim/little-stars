/**
 * The picture above the choices when there is something to count. Anything
 * countable can be tapped to count it, and the game can count it for her too.
 */
import { emojiUrl } from '../data/emoji'
import type { Part } from '../games/types'
import { Piece } from './Piece'
import { BUS_DOOR, boardsAt, busLeavesAt, countOf, type Scene, type Thing } from './scenes'

const PLACES = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th']

/** One cube, or a stick of ten of them with a line between each; or the empty place where one would go. */
function Block({ thing, w, h }: { thing: Thing; w: number; h: number }) {
  if (thing.empty) return <rect className="thing-empty" x={thing.x} y={thing.y} width={w} height={h} rx={4} />
  return (
    <g className="thing-block">
      <rect x={thing.x} y={thing.y} width={w} height={h} rx={3} fill={thing.block} />
      {thing.worth === 10 &&
        Array.from({ length: 9 }, (_, i) => (
          <line
            key={i}
            x1={thing.x}
            x2={thing.x + w}
            y1={thing.y + (h / 10) * (i + 1)}
            y2={thing.y + (h / 10) * (i + 1)}
          />
        ))}
    </g>
  )
}

/** Where the number goes on a piece, and how big it is: a triangle is widest at its foot. */
function badgeOn({ shape, x, y, w, h, turn = 0 }: Part): { cx: number; cy: number; r: number } {
  const off = shape === 'triangle' ? h * 0.14 : 0
  const round = (turn * Math.PI) / 180
  return {
    cx: x + w / 2 - Math.sin(round) * off,
    cy: y + h / 2 + Math.cos(round) * off,
    r: Math.min(9, Math.min(w, h) * 0.34),
  }
}

function Badge({ cx, cy, r, number }: { cx: number; cy: number; r: number; number: string }) {
  return (
    <g className="count-badge">
      <circle cx={cx} cy={cy} r={r} />
      <text
        x={cx}
        y={cy}
        fontSize={r * (number.length > 2 ? 0.84 : 1.08)}
        textAnchor="middle"
        dominantBaseline="central"
      >
        {number}
      </text>
    </g>
  )
}

type Props = {
  scene: Scene
  /** Things counted so far, in the order they were counted. */
  counted: number[]
  onCount: (index: number) => void
  label: string
  /** She has found the answer: what is in the picture hops for joy, and a line of animals gets on its bus. */
  glad?: boolean
}

export function Board({ scene, counted, onCount, label, glad = false }: Props) {
  // One after another, and the last of twenty soon enough to be seen.
  const apart = Math.min(80, 900 / scene.things.length)
  const boarding = glad && scene.places
  // Everybody gets on, each with the number of its place.
  const numbered = boarding ? scene.things.map((_, i) => i) : counted
  return (
    <svg
      className={`board ${boarding ? 'boarding' : ''}`}
      viewBox={`0 0 ${scene.width} ${scene.height}`}
      role="group"
      aria-label={label}
      style={boarding ? { ['--bus-leaves' as string]: `${busLeavesAt(scene.things.length)}ms` } : undefined}
    >
      {scene.back}
      {scene.things.map((t, i) => {
        const order = numbered.indexOf(i)
        // In a line the badge shows the place the way it is written: 1st, 2nd, 3rd.
        const number = scene.places ? PLACES[i] : countOf(scene, numbered.slice(0, order + 1))
        const w = t.w ?? t.size
        const h = t.h ?? t.size
        const cx = t.x + w / 2
        const cy = t.y + h / 2
        // Something thin is easier to tap, and to cross out, with a little room around it.
        const thin = t.block !== undefined && t.size < 30
        const room = thin ? t.size * 0.28 : 0
        // A stick of ten wears its number at the top, a pair of counters between the two.
        const badge = thin ? { cy: t.y + t.size / 2, r: t.size * 0.74 } : t.pair ? { cy, r: t.size * 0.32 } : null
        const hops = glad && !t.gone && !t.still && !t.empty && Boolean(t.emoji ?? t.dot ?? t.pair ?? t.block)
        const cross = thin ? { x: cx - t.size * 0.9, y: cy - t.size * 0.9, size: t.size * 1.8 } : t
        return (
          <g
            key={i}
            className={`thing ${order >= 0 ? 'counted' : ''} ${t.gone ? 'gone' : ''} ${t.still ? 'still' : ''} ${t.faded ? 'faded' : ''} ${hops ? 'hops' : ''}`}
            style={
              boarding
                ? { animationDelay: `${boardsAt(i)}ms`, ['--to-door' as string]: `${BUS_DOOR - cx}px` }
                : { animationDelay: `${hops ? i * apart : Math.min(i, 12) * 40}ms` }
            }
            onPointerDown={t.gone || t.still ? undefined : () => onCount(i)}
          >
            <rect x={t.x - room} y={t.y - room} width={w + room * 2} height={h + room * 2} fill="transparent" />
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
            {t.pair?.map((colour, row) => (
              <circle
                key={row}
                className="thing-dot"
                cx={cx}
                cy={t.y + t.size * (row + 0.5)}
                r={t.size * 0.36}
                fill={colour}
              />
            ))}
            {t.part && <Piece part={t.part} />}
            {t.block && <Block thing={t} w={w} h={h} />}
            {t.cell !== undefined && (
              <g className={t.cell === '?' ? 'thing-cell missing' : 'thing-cell'}>
                <rect x={t.x} y={t.y} width={t.size} height={t.size} />
                <text x={cx} y={cy} fontSize={t.size * 0.46} textAnchor="middle" dominantBaseline="central">
                  {order >= 0 ? number : t.cell}
                </text>
              </g>
            )}
            {t.empty && !t.block && <circle className="thing-empty" cx={cx} cy={cy} r={t.size * 0.33} />}
            {t.gone && (
              <path
                className="thing-cross"
                strokeWidth={cross.size * 0.1}
                d={`M${cross.x + cross.size * 0.18} ${cross.y + cross.size * 0.18}l${cross.size * 0.64} ${cross.size * 0.64}m0 ${-cross.size * 0.64}l${-cross.size * 0.64} ${cross.size * 0.64}`}
              />
            )}
            {order >= 0 && badge && <Badge cx={cx} cy={badge.cy} r={badge.r} number={number} />}
            {order >= 0 &&
              !badge &&
              !t.part &&
              t.cell === undefined &&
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
      {/* In a picture made of shapes one lies on another, so the numbers go on top of them all. */}
      {scene.things.map((t, i) => {
        const order = counted.indexOf(i)
        if (!t.part || order < 0) return null
        const number = countOf(scene, counted.slice(0, order + 1))
        return <Badge key={i} {...badgeOn(t.part)} number={number} />
      })}
    </svg>
  )
}
