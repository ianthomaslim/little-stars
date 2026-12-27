/**
 * Geometry for tracing. Everything is in a 100 × 100 box with y pointing
 * down, the same way the screen does.
 */
export type Pt = { x: number; y: number }

const round = (n: number) => Math.round(n * 100) / 100

export function dist(a: Pt, b: Pt): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

/** Straight segments through the given points. */
export function line(...points: [number, number][]): Pt[] {
  return points.map(([x, y]) => ({ x, y }))
}

/**
 * Part of an ellipse. Angles are in degrees: 0 is the right-hand side, 90 the
 * bottom, 180 the left, -90 the top. Going from a smaller angle to a larger
 * one moves clockwise on screen.
 */
export function arc(cx: number, cy: number, rx: number, ry: number, from: number, to: number): Pt[] {
  const steps = Math.max(2, Math.ceil(Math.abs(to - from) / 6))
  const points: Pt[] = []
  for (let i = 0; i <= steps; i++) {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180
    points.push({ x: round(cx + rx * Math.cos(a)), y: round(cy + ry * Math.sin(a)) })
  }
  return points
}

/** A gentle curve from `start` to `end`, pulled towards `control`. */
export function curve(start: [number, number], control: [number, number], end: [number, number]): Pt[] {
  const points: Pt[] = []
  for (let i = 0; i <= 12; i++) {
    const t = i / 12
    const u = 1 - t
    points.push({
      x: round(u * u * start[0] + 2 * u * t * control[0] + t * t * end[0]),
      y: round(u * u * start[1] + 2 * u * t * control[1] + t * t * end[1]),
    })
  }
  return points
}

/** Joins pieces end to end into one stroke. */
export function join(...parts: Pt[][]): Pt[] {
  const out: Pt[] = []
  for (const part of parts) {
    for (const p of part) {
      const prev = out[out.length - 1]
      if (!prev || dist(prev, p) > 0.01) out.push(p)
    }
  }
  return out
}

/** The same stroke as evenly spaced points, `step` apart, keeping both ends. */
export function resample(points: Pt[], step: number): Pt[] {
  if (points.length < 2) return [...points]
  const out: Pt[] = [points[0]]
  let carried = 0
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]
    const b = points[i]
    const segment = dist(a, b)
    if (segment === 0) continue
    let at = step - carried
    while (at <= segment) {
      const t = at / segment
      out.push({ x: round(a.x + (b.x - a.x) * t), y: round(a.y + (b.y - a.y) * t) })
      at += step
    }
    carried = segment - (at - step)
  }
  const end = points[points.length - 1]
  if (dist(out[out.length - 1], end) > 0.01) out.push(end)
  return out
}

/** SVG path data for a stroke, or for the first `count` points of it. */
export function pathData(points: Pt[], count = points.length): string {
  const shown = points.slice(0, Math.max(0, count))
  if (shown.length === 0) return ''
  // A single point still needs a segment for its round cap to be drawn.
  if (shown.length === 1) return `M${shown[0].x} ${shown[0].y}h0.01`
  return `M${shown.map((p) => `${p.x} ${p.y}`).join('L')}`
}

/**
 * Moves progress along a stroke. `index` is the last point reached (-1 before
 * the start). The finger only ever picks up the very next point, so the
 * stroke has to be followed in order and in the right direction; `reach` is
 * how far off the line a small finger is allowed to wander.
 */
export function advance(points: Pt[], index: number, finger: Pt, reach: number): number {
  let i = index
  while (i < points.length - 1 && dist(points[i + 1], finger) <= reach) i++
  return i
}

/** The direction of travel at a point, in degrees, for drawing the arrow. */
export function headingAt(points: Pt[], index: number): number {
  const a = points[Math.max(0, Math.min(index, points.length - 2))]
  const b = points[Math.max(1, Math.min(index + 3, points.length - 1))]
  return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
}
