/**
 * Clay Pots: what a pot is, how the clay gives way to a finger, and what is painted on it. Nothing is drawn here.
 *
 * A pot is how wide it is at each height. Its paint is kept as what her finger did, all the way round and up and
 * down, and not as a picture: that is small, and as sharp on a shelf as on the wheel.
 */

/** So many places from the foot to the rim at which the clay has a width. */
export const RINGS = 28
/** In the measure of the wheel: 1 is as high as a pot can be. */
export const LOW = 0.2
export const HIGH = 1
export const THIN = 0.11
export const WIDE = 0.5

export const GLAZES = {
  white: '#fffaf0',
  yellow: '#ffc933',
  orange: '#f5862e',
  red: '#dd3f3f',
  pink: '#f58bb5',
  purple: '#8a5cc9',
  blue: '#2f74cf',
  green: '#4f9f3e',
  turquoise: '#25b0aa',
  brown: '#8a5230',
  black: '#33304a',
} as const
export type Glaze = keyof typeof GLAZES
export const GLAZE_IDS = Object.keys(GLAZES) as Glaze[]

/** Two brushes, five stamps, and the bucket the whole pot is dipped into. */
export const TOOLS = ['thin', 'thick', 'dot', 'star', 'heart', 'flower', 'leaf', 'dip'] as const
export type Tool = (typeof TOOLS)[number]
export const isBrush = (tool: Tool): boolean => tool === 'thin' || tool === 'thick'
export const isStamp = (tool: Tool): boolean => !isBrush(tool) && tool !== 'dip'
/** Half the width of a line, and how far a stamp reaches from its middle, in the measure of the wheel. */
export const REACH: Record<Exclude<Tool, 'dip'>, number> = {
  thin: 0.014,
  thick: 0.036,
  dot: 0.034,
  star: 0.066,
  heart: 0.06,
  flower: 0.066,
  leaf: 0.064,
}

/** Something painted. In `p`, two by two: how far round (1 is once round, and it may go on past that), how far up. */
export type Mark = { c: Glaze; t: Tool; p: number[] }
export type Pot = { h: number; r: number[]; paint: Mark[] }

/** No more points than these on one pot, so that a whole shelf of pots has room on the device. */
export const MOST_POINTS = 900
/** So many pots have a place on the shelves. */
export const PLACES = 12

const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n))
const round = (n: number) => Math.round(n * 1000) / 1000

/** What lies on the wheel to begin with: a low, thick, round piece of clay with a hollow in it. */
export function lump(): Pot {
  return {
    h: 0.36,
    r: Array.from({ length: RINGS }, (_, i) => {
      const v = i / (RINGS - 1)
      return 0.27 + 0.07 * Math.sin(Math.PI * (0.16 + v * 0.74))
    }),
    paint: [],
  }
}

/** How wide it is at a height from 0 (the foot) to 1 (the rim). */
export function widthAt(r: readonly number[], v: number): number {
  const at = clamp(v, 0, 1) * (r.length - 1)
  const i = Math.min(r.length - 2, Math.floor(at))
  const [a, b, c, d] = [r[Math.max(0, i - 1)], r[i], r[i + 1], r[Math.min(r.length - 1, i + 2)]]
  const t = at - i
  // Through every one of them, and round in between.
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
}

/** Clay hangs together: one place is never much wider or thinner than the one below it. */
const HOLD = 0.034
function together(r: number[]): number[] {
  const out = r.map((width) => clamp(width, THIN, WIDE))
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 1; i < out.length; i++) out[i] = clamp(out[i], out[i - 1] - HOLD, out[i - 1] + HOLD)
    for (let i = out.length - 2; i >= 0; i--) out[i] = clamp(out[i], out[i + 1] - HOLD, out[i + 1] + HOLD)
  }
  return out
}

/** A finger at the height `v` would have it `width` wide there. `much`, from 0 to 1, is how far it gets this time. */
export function press(pot: Pot, v: number, width: number, much: number): Pot {
  const spread = clamp(0.085 / pot.h, 0.1, 0.24)
  const r = pot.r.map((was, i) => {
    const off = (i / (RINGS - 1) - v) / spread
    return was + (clamp(width, THIN, WIDE) - was) * much * Math.exp(-off * off)
  })
  return { ...pot, r: together(r) }
}

/** Pulled up it gets thinner, pushed down it gets wider: there is as much clay as before. */
export function pull(pot: Pot, height: number): Pot {
  const h = clamp(height, LOW, HIGH)
  const by = (pot.h / h) ** 0.4
  return { ...pot, h, r: together(pot.r.map((width) => width * by)) }
}

/* ---------------------------------------------- what it has become */

export const KINDS = ['vase', 'bowl', 'plate', 'cup', 'jar'] as const
export type Kind = (typeof KINDS)[number]

export function kindOf({ h, r }: Pot): Kind {
  const rim = r[r.length - 1]
  const belly = Math.max(...r)
  const neck = Math.min(...r.slice(Math.floor(r.length * 0.45)))
  if (h <= 0.34 && rim >= 0.36 && rim >= belly * 0.9) return 'plate'
  if (rim * 2 >= h * 1.12 && rim >= belly * 0.88) return 'bowl'
  if (neck < belly * 0.72) return h >= 0.5 ? 'vase' : 'jar'
  if (h > 0.7) return 'vase'
  return rim < belly * 0.86 ? 'jar' : 'cup'
}

/* ---------------------------------------------- the paint */

export const pointsOf = (paint: readonly Mark[]): number => paint.reduce((sum, { p }) => sum + p.length / 2, 0)

/** A line with only the points that matter: a ring all round the pot is two of them. */
export function simpler(p: readonly number[], off = 0.006): number[] {
  const last = p.length / 2 - 1
  if (last < 2) return p.map(round)
  const keep = new Set([0, last])
  const look = (from: number, to: number) => {
    const [ax, ay, bx, by] = [p[from * 2], p[from * 2 + 1], p[to * 2], p[to * 2 + 1]]
    const [dx, dy] = [bx - ax, by - ay]
    const long = Math.hypot(dx, dy)
    let [worst, at] = [off, -1]
    for (let i = from + 1; i < to; i++) {
      const [x, y] = [p[i * 2] - ax, p[i * 2 + 1] - ay]
      // Not only beside the line: a stroke that goes forth and back again has its turning point, too.
      const along = long === 0 ? 0 : clamp((x * dx + y * dy) / (long * long), 0, 1)
      const away = Math.hypot(x - along * dx, y - along * dy)
      if (away > worst) [worst, at] = [away, i]
    }
    if (at < 0) return
    keep.add(at)
    look(from, at)
    look(at, to)
  }
  look(0, last)
  return [...keep].toSorted((a, b) => a - b).flatMap((i) => [round(p[i * 2]), round(p[i * 2 + 1])])
}

const isNumber = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n)

function cleanMark(found: unknown): Mark | null {
  if (typeof found !== 'object' || found === null) return null
  const { c, t, p } = found as Partial<Mark>
  if (!GLAZE_IDS.includes(c!) || !TOOLS.includes(t!) || !Array.isArray(p) || !p.every(isNumber)) return null
  if (p.length % 2 !== 0 || (t !== 'dip' && p.length === 0) || p.length / 2 > MOST_POINTS) return null
  return { c: c!, t: t!, p: t === 'dip' ? [] : p }
}

/** What was kept may be from another version, or damaged: only a pot that makes sense is one. */
export function cleanPot(found: unknown): Pot | null {
  if (typeof found !== 'object' || found === null) return null
  const { h, r, paint } = found as Partial<Pot>
  if (!isNumber(h) || h < LOW || h > HIGH) return null
  if (!Array.isArray(r) || r.length !== RINGS || !r.every((n) => isNumber(n) && n >= THIN && n <= WIDE)) return null
  const marks = (Array.isArray(paint) ? paint : []).map(cleanMark).filter((mark) => mark !== null)
  return { h, r, paint: marks }
}

/** A pot as it is kept. */
export const forKeeping = ({ h, r, paint }: Pot): Pot => ({
  h: round(h),
  r: r.map((n) => clamp(round(n), THIN, WIDE)),
  paint,
})
