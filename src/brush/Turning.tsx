/**
 * The picture turns into writing: first there is the sun, then a round drawing of it as people made them long ago, and
 * its lines move until it is the character 日.
 */
import { useEffect, useRef, type CSSProperties } from 'react'
import { Look } from '../components/Look'
import type { Chinese } from '../data/chinese'
import { strokesOf } from '../games/brush'
import { calm } from '../lib/hooks'
import { dist, pathData, type Pt } from '../tracing/geometry'
import { OLD_SHAPES } from '../tracing/oldshapes'

/** The picture is looked at, the drawing is looked at, and then it turns. */
const DRAWN_MS = 1000
const TURNS_MS = 1700
const TURNED_MS = 2900
const OVER_MS = 3300

const POINTS = 26

/** So many points, evenly along a line. */
function evenly(points: readonly Pt[]): Pt[] {
  const at = [0]
  for (let i = 1; i < points.length; i++) at.push(at[i - 1] + dist(points[i - 1], points[i]))
  const whole = at[at.length - 1]
  let i = 1
  return Array.from({ length: POINTS }, (_, n) => {
    const d = (whole * n) / (POINTS - 1)
    while (i < at.length - 1 && at[i] < d) i++
    const t = at[i] > at[i - 1] ? Math.min(1, (d - at[i - 1]) / (at[i] - at[i - 1])) : 0
    const [a, b] = [points[i - 1], points[i]]
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
  })
}

export function Turning({ word, onOver }: { word: Chinese; onOver: () => void }) {
  const lines = useRef<(SVGPathElement | null)[]>([])
  const over = useRef(onOver)
  const strokes = strokesOf(word.hanzi)
  useEffect(() => {
    over.current = onOver
  })

  useEffect(() => {
    if (calm()) {
      const timer = setTimeout(() => over.current(), TURNS_MS)
      return () => clearTimeout(timer)
    }
    const from = OLD_SHAPES[word.hanzi].map(evenly)
    const to = strokesOf(word.hanzi).map(({ points }) => evenly(points))
    const begun = performance.now()
    let frame = 0
    const draw = () => {
      const now = performance.now() - begun
      const t = Math.max(0, Math.min(1, (now - TURNS_MS) / (TURNED_MS - TURNS_MS)))
      const way = t * t * (3 - 2 * t)
      from.forEach((line, i) => {
        const mixed = line.map((p, n) => ({
          x: p.x + (to[i][n].x - p.x) * way,
          y: p.y + (to[i][n].y - p.y) * way,
        }))
        lines.current[i]?.setAttribute('d', pathData(mixed))
      })
      if (now < OVER_MS) frame = requestAnimationFrame(draw)
      else over.current()
    }
    draw()
    return () => cancelAnimationFrame(frame)
  }, [word])

  return (
    <div
      className="brush-turning"
      style={{ '--drawn': `${DRAWN_MS}ms`, '--turned': `${TURNED_MS}ms` } as CSSProperties}
      aria-hidden="true"
    >
      <Look look={word.look} className="brush-turning-picture" />
      <svg viewBox="0 0 100 100">
        {strokes.map((_, i) => (
          <path
            key={i}
            ref={(line) => {
              lines.current[i] = line
            }}
          />
        ))}
      </svg>
    </div>
  )
}
