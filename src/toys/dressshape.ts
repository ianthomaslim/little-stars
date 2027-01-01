/**
 * Dressing Up: the figure as numbers. Everybody has the same arms, legs and middle, only wider or narrower, and a head
 * of their own. So whatever is sewn for one of them fits all of them. The middle of the figure is at x = 0, the top of
 * the head near y = 9, and it stands on y = 300.
 */
export type Point = readonly [x: number, y: number]
/** The middle line of an arm or a leg: from, by way of, to. */
export type Bone = readonly [from: Point, by: Point, to: Point]
export type Arm = 'down' | 'up'

/** The right one of each, as she sees it. The left one is its mirror image. */
export const ARMS: Record<Arm, Bone> = {
  down: [
    [31, 138],
    [56, 160],
    [65, 198],
  ],
  up: [
    [31, 138],
    [66, 190],
    [82, 141],
  ],
}
export const LEG: Bone = [
  [19, 208],
  [22, 246],
  [22, 286],
]
/** Where a thing is held. */
export const handOf = (arm: Arm): Point => {
  const [x, y] = ARMS[arm][2]
  return arm === 'up' ? [x + 1, y - 2] : [x + 1, y + 5]
}

const round = (n: number) => Math.round(n * 10) / 10
const along = ([a, b, c]: Bone, t: number): Point => {
  const s = 1 - t
  return [s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]
}
/** A point beside the line, `out` away from it. */
const beside = (bone: Bone, t: number, out: number): Point => {
  const [a, b, c] = bone
  const dx = 2 * (1 - t) * (b[0] - a[0]) + 2 * t * (c[0] - b[0])
  const dy = 2 * (1 - t) * (b[1] - a[1]) + 2 * t * (c[1] - b[1])
  const long = Math.hypot(dx, dy) || 1
  const [x, y] = along(bone, t)
  return [x + (dy / long) * out, y - (dx / long) * out]
}

/** A soft line through all the points, without the first "move to". */
export function smooth(points: readonly Point[]): string {
  let d = ''
  for (let i = 0; i + 1 < points.length; i++) {
    const [p0, p1, p2, p3] = [points[i - 1] ?? points[i], points[i], points[i + 1], points[i + 2] ?? points[i + 1]]
    d += `C${round(p1[0] + (p2[0] - p0[0]) / 6)} ${round(p1[1] + (p2[1] - p0[1]) / 6)} `
    d += `${round(p2[0] - (p3[0] - p1[0]) / 6)} ${round(p2[1] - (p3[1] - p1[1]) / 6)} ${round(p2[0])} ${round(p2[1])}`
  }
  return d
}

type Tube = {
  /** Which piece of the bone, from 0 to 1. */
  from?: number
  to?: number
  /** Half as wide as it is, at its beginning and at its end. */
  wide: readonly [number, number]
  /** How round its two ends are: 0 is cut straight off. */
  ends?: readonly [number, number]
}

/** A sleeve, a trouser leg, or the arm itself: all along a bone. */
export function tube(bone: Bone, { from = 0, to = 1, wide: [w0, w1], ends: [e0, e1] = [0.9, 0.25] }: Tube): string {
  const steps = Math.max(2, Math.round((to - from) * 8))
  const at = Array.from({ length: steps + 1 }, (_, i) => i / steps)
  const side = (sign: 1 | -1) => at.map((k) => beside(bone, from + (to - from) * k, sign * (w0 + (w1 - w0) * k)))
  const [one, other] = [side(1), side(-1).reverse()]
  const cap = (t: number, out: number, end: Point) => {
    const [ahead, here] = [along(bone, Math.min(1, t + 0.01)), along(bone, Math.max(0, t - 0.01))]
    const long = Math.hypot(ahead[0] - here[0], ahead[1] - here[1]) || 1
    const [x, y] = along(bone, t)
    const middle: Point = [x + ((ahead[0] - here[0]) / long) * out, y + ((ahead[1] - here[1]) / long) * out]
    return `Q${round(middle[0])} ${round(middle[1])} ${round(end[0])} ${round(end[1])}`
  }
  const [first] = one
  return (
    `M${round(first[0])} ${round(first[1])}${smooth(one)}${cap(to, w1 * 2 * e1, other[0])}` +
    `${smooth(other)}${cap(from, -w0 * 2 * e0, first)}Z`
  )
}

/** A star with five points, or a flower with soft petals. */
export const starPath = (x: number, y: number, r: number, turn = 0): string =>
  `M${Array.from({ length: 10 }, (_, i) => {
    const a = ((i * 36 - 90 + turn) * Math.PI) / 180
    const far = i % 2 ? r * 0.5 : r
    return `${round(x + far * Math.cos(a))} ${round(y + far * Math.sin(a))}`
  }).join('L')}Z`
export const heartPath = (x: number, y: number, r: number): string => {
  const p = (dx: number, dy: number) => `${round(x + dx * r)} ${round(y + dy * r)}`
  return `M${p(0, 1)}C${p(-1.5, 0)} ${p(-0.9, -1.1)} ${p(0, -0.35)}C${p(0.9, -1.1)} ${p(1.5, 0)} ${p(0, 1)}Z`
}
/** A glitter: four long points. */
export const glintPath = (x: number, y: number, r: number): string => {
  const q = r * 0.16
  return `M${round(x)} ${round(y - r)}Q${round(x + q)} ${round(y - q)} ${round(x + r * 0.7)} ${round(y)}Q${round(x + q)} ${round(y + q)} ${round(x)} ${round(y + r)}Q${round(x - q)} ${round(y + q)} ${round(x - r * 0.7)} ${round(y)}Q${round(x - q)} ${round(y - q)} ${round(x)} ${round(y - r)}Z`
}
/** An edge in little bows from one point to the next: a hem with a frill. */
export function frill(from: Point, to: Point, many: number, deep: number): string {
  const [dx, dy] = [(to[0] - from[0]) / many, (to[1] - from[1]) / many]
  return Array.from({ length: many }, (_, i) => {
    const long = Math.hypot(dx, dy) || 1
    const [x, y] = [from[0] + dx * (i + 0.5), from[1] + dy * (i + 0.5)]
    return `Q${round(x - (dy / long) * deep * 2)} ${round(y + (dx / long) * deep * 2)} ${round(from[0] + dx * (i + 1))} ${round(from[1] + dy * (i + 1))}`
  }).join('')
}
