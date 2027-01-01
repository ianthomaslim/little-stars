/**
 * How a dinosaur is put together, bones and skin from one and the same plan: a line from the tip of the tail to the
 * head with a thickness at every point, legs made the same way, and a head of its own. So the skeleton always fits
 * into the animal, and every piece that is dug up fits into the skeleton.
 */

/** Where, and how thick it is there. */
export type Spot = readonly [x: number, y: number, r: number]
export type Shape = {
  d: string
  /** A line this wide. Without it the shape is filled. */
  line?: number
  /** A hole in the bone, or a dark part of the skin. */
  ink?: string
}
export type PieceId = 'skull' | 'ribs' | 'tail' | 'back' | 'front' | 'plates' | 'wings'
export type Box = { x: number; y: number; w: number; h: number }
export type Head = {
  /** Where it sits on the neck, and how it is turned. */
  at: readonly [x: number, y: number]
  turn?: number
  size?: number
  skull: string[]
  holes: [x: number, y: number, rx: number, ry?: number][]
  teeth?: string
  skin: string[]
  /** Painted over the skin in a second colour. */
  trim?: string[]
  eye: readonly [x: number, y: number, r: number]
  /** The mouth, and a nostril. */
  marks: string
}
export type Plan = {
  spine: Spot[]
  /** Which points of the spine the ribs begin and end at. */
  hip: number
  shoulder: number
  back: Spot[]
  front: Spot[]
  /** The legs on the other side stand a little apart. */
  far: readonly [x: number, y: number]
  head: Head
  /** On its back or its tail, as bone; `horn` is how they look on the living animal. */
  plates?: string[]
  /** Wings: the arm with its long finger, and the skin that hangs from it. */
  wings?: { arm: Spot[]; web: string }[]
}

export const VIEW = { w: 240, h: 170 }

const n1 = (n: number) => Math.round(n * 10) / 10

/** A soft line through all the points. */
export function smooth(points: readonly Spot[], parts = 7): Spot[] {
  const out: Spot[] = []
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [points[i - 1] ?? points[i], points[i], points[i + 1], points[i + 2] ?? points[i + 1]]
    for (let n = 0; n < parts; n++) {
      const t = n / parts
      const at = (k: 0 | 1 | 2) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)
      out.push([at(0), at(1), Math.max(0.6, at(2))])
    }
  }
  out.push(points.at(-1)!)
  return out
}

/** Which way is across, at one point of a line: to its right when one walks along it. */
function across(line: readonly Spot[], i: number): [x: number, y: number] {
  const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]]
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  return [-(b[1] - a[1]) / long, (b[0] - a[0]) / long]
}

/** The outline of something round and long: a tail, a neck, a leg. `thick` makes it thicker or thinner. */
export function tube(points: readonly Spot[], thick = 1): string {
  const line = smooth(points)
  const side = (way: 1 | -1) =>
    line.map(([x, y, r], i) => {
      const [ax, ay] = across(line, i)
      return `${n1(x + ax * r * thick * way)} ${n1(y + ay * r * thick * way)}`
    })
  const end = line.at(-1)![2] * thick
  const start = line[0][2] * thick
  return `M${side(1).join('L')}A${n1(end)} ${n1(end)} 0 0 0 ${side(-1).at(-1)}L${side(-1).reverse().slice(1).join('L')}A${n1(start)} ${n1(start)} 0 0 0 ${side(1)[0]}Z`
}

/** One bone between two joints, with a knob at each end. */
function bone([x1, y1]: Spot, [x2, y2]: Spot, wide: number): Shape[] {
  const long = Math.hypot(x2 - x1, y2 - y1) || 1
  const [ux, uy] = [(x2 - x1) / long, (y2 - y1) / long]
  const knob = wide * 0.62
  const dot = (x: number, y: number) => `M${n1(x)} ${n1(y)}h0.01`
  const knobs = [
    [x1, y1],
    [x2, y2],
  ].flatMap(([x, y]) => [
    { d: dot(x - uy * knob * 0.7, y + ux * knob * 0.7), line: knob * 2 },
    { d: dot(x + uy * knob * 0.7, y - ux * knob * 0.7), line: knob * 2 },
  ])
  return [{ d: `M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}`, line: wide }, ...knobs]
}

/** A leg: two long bones, the foot, and three toes. */
function leg(points: readonly Spot[], [dx, dy]: readonly [number, number]): Shape[] {
  const moved = points.map(([x, y, r]) => [x + dx, y + dy, r] as Spot)
  const bones = moved.slice(0, -1).flatMap((from, i) => {
    const wide = Math.max(2.6, Math.min(6, from[2] * 0.42))
    return i < moved.length - 2 ? bone(from, moved[i + 1], wide) : []
  })
  const [heel, toe] = moved.slice(-2)
  const toes = [-1, 0, 1].map((way) => ({
    d: `M${n1(heel[0])} ${n1(heel[1])}L${n1(toe[0] + way * 2)} ${n1(toe[1] + (1 - way) * 1.6 - 1)}`,
    line: 2.6,
  }))
  return [...bones, ...toes]
}

/** The bones of the back, one behind the other, smaller where it is thin. */
function row(line: readonly Spot[], gap = 7.5): Shape[] {
  const out: Shape[] = []
  let since = gap
  line.forEach(([x, y, r], i) => {
    if (i > 0) since += Math.hypot(x - line[i - 1][0], y - line[i - 1][1])
    const size = Math.max(1.5, Math.min(4.4, r * 0.34 + 1))
    if (since < Math.max(4.2, size * 1.75)) return
    since = 0
    const [ax, ay] = across(line, i)
    // Each has a little spike on its upper side.
    out.push({ d: `M${n1(x)} ${n1(y)}l${n1(-ax * size * 1.7)} ${n1(-ay * size * 1.7)}`, line: size * 0.9 })
    out.push({ d: `M${n1(x)} ${n1(y)}h0.01`, line: size * 2 })
  })
  return out
}

/** Long ones in the middle, short ones at both ends. */
function ribs(line: readonly Spot[]): Shape[] {
  const count = Math.max(5, Math.round(line.length / 2.4))
  return Array.from({ length: count }, (_, n) => {
    const i = Math.round(((n + 0.7) / (count + 0.4)) * (line.length - 1))
    const [x, y, r] = line[i]
    const [ax, ay] = across(line, i)
    const [tx, ty] = [ay, -ax]
    const long = r * (0.95 + 0.5 * Math.sin(((n + 0.8) / (count + 0.6)) * Math.PI))
    return {
      d: `M${n1(x)} ${n1(y)}Q${n1(x + ax * long * 0.7 - tx * 6)} ${n1(y + ay * long * 0.7 - ty * 6)} ${n1(x + ax * long + tx * 3)} ${n1(y + ay * long + ty * 3)}`,
      line: 2.7,
    }
  })
}

/** The spine lies high in the body, just under the skin of the back. */
const raised = (line: readonly Spot[]): Spot[] =>
  line.map(([x, y, r], i) => {
    const [ax, ay] = across(line, i)
    return [x - ax * r * 0.42, y - ay * r * 0.42, r]
  })

/** All numbers of a drawing, moved to where the head is. Only M, L, Q, C and Z, with capital letters. */
export function placed(d: string, { at, turn = 0, size = 1 }: Pick<Head, 'at' | 'turn' | 'size'>): string {
  const a = (turn * Math.PI) / 180
  const [c, s] = [Math.cos(a) * size, Math.sin(a) * size]
  return d.replace(
    /(-?[\d.]+)[ ,](-?[\d.]+)/g,
    (_, x: string, y: string) =>
      `${n1(at[0] + Number(x) * c - Number(y) * s)} ${n1(at[1] + Number(x) * s + Number(y) * c)}`,
  )
}

/** The pieces of a skeleton, each where it belongs. */
export function bonesOf(plan: Plan): Partial<Record<PieceId, Shape[]>> {
  const { spine, hip, shoulder, head } = plan
  const parts = 7
  const line = raised(smooth(spine, parts))
  const [from, to] = [hip * parts, shoulder * parts]
  const chest = line.slice(from, to + 1)
  const size = head.size ?? 1
  const skull: Shape[] = [
    ...row(line.slice(to + 1)),
    ...head.skull.map((d) => ({ d: placed(d, head) })),
    ...(head.teeth ? [{ d: placed(head.teeth, head), ink: '#fffdf4' }] : []),
    ...head.holes.map(([x, y, rx, ry = rx]) => {
      const [cx, cy] = placed(`${x} ${y}`, head).split(' ').map(Number)
      return {
        d: `M${n1(cx - rx * size)} ${cy}a${n1(rx * size)} ${n1(ry * size)} 0 1 0 ${n1(rx * size * 2)} 0a${n1(rx * size)} ${n1(ry * size)} 0 1 0 ${n1(-rx * size * 2)} 0Z`,
        ink: '#6d5636',
      }
    }),
  ]
  const pieces: Partial<Record<PieceId, Shape[]>> = {
    ribs: [...ribs(chest), ...row(chest)],
    skull,
  }
  // The tail of one that flies is too short to be found by itself: it stays with the ribs.
  const tail = row(line.slice(0, from))
  if (plan.wings) pieces.ribs!.push(...tail)
  else pieces.tail = tail
  if (plan.wings) pieces.wings = plan.wings.flatMap(({ arm }) => wing(arm))
  if (plan.back.length > 0) pieces.back = [...leg(plan.back, plan.far), ...leg(plan.back, [0, 0])]
  if (plan.front.length > 0)
    pieces.front = [...leg(plan.front, [plan.far[0] * 0.8, plan.far[1]]), ...leg(plan.front, [0, 0])]
  if (plan.plates) pieces.plates = plan.plates.map((d) => ({ d }))
  return pieces
}
const wing = (arm: readonly Spot[]): Shape[] =>
  arm.slice(0, -1).flatMap((from, i) => bone(from, arm[i + 1], Math.max(2, 4.6 - i * 0.9)))

/** In this order they are drawn over each other. */
export const LAYERS: readonly PieceId[] = ['wings', 'back', 'front', 'tail', 'ribs', 'plates', 'skull']

/** The lighter skin below: as the body runs, but lower and thinner. */
export function bellyOf(points: readonly Spot[]): string {
  const line = smooth(points, 4)
  return tube(
    line
      .map(([x, y, r], i) => {
        const [ax, ay] = across(line, i)
        return [x + ax * r * 0.72, y + ay * r * 0.72, r * 0.62] as Spot
      })
      .filter((_, i) => i % 3 === 0),
  )
}

/** Spots along the back, bigger where it is thicker. */
export function spotsOf(points: readonly Spot[]): { x: number; y: number; r: number }[] {
  const line = smooth(points, 6)
  return line
    .map(([x, y, r], i) => {
      const [ax, ay] = across(line, i)
      const deep = i % 2 === 0 ? 0.62 : 0.3
      return { x: n1(x - ax * r * deep), y: n1(y - ay * r * deep), r: n1(r * (i % 2 === 0 ? 0.2 : 0.13)) }
    })
    .filter(({ r }, i) => i % 3 !== 2 && r > 0.9)
}

/** Moved as a whole: the legs on the other side. */
export const aside = (points: readonly Spot[], [dx, dy]: readonly [number, number]): Spot[] =>
  points.map(([x, y, r]) => [x + dx, y + dy, r])

/** What a piece takes up, from all the points of its lines: a little generous. */
export function boxOf(shapes: readonly Shape[]): Box {
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity]
  for (const { d, line = 0 } of shapes) {
    // Small steps (l, h, a) start where the line has come to, and are short.
    for (const [, x, y] of d.replace(/[lha][^MLQCZ]*/g, ' ').matchAll(/(-?[\d.]+) (-?[\d.]+)/g)) {
      const room = line / 2 + 2
      left = Math.min(left, Number(x) - room)
      right = Math.max(right, Number(x) + room)
      top = Math.min(top, Number(y) - room)
      bottom = Math.max(bottom, Number(y) + room)
    }
  }
  return { x: n1(left), y: n1(top), w: n1(right - left), h: n1(bottom - top) }
}
