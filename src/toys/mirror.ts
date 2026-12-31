/**
 * Magic Mirror: every line she draws is drawn again all round the middle, so that a scribble becomes a butterfly, a
 * flower or a snowflake. The drawing is kept as a list of strokes, to be drawn again at any size and undone one by one.
 *
 * Positions are measured from the middle, in thousandths of half the short side of the paper.
 */
import { SKY_COLOURS, type SkyColour } from './sky'

export const FOLDS = {
  butterfly: { times: 1, mirrored: true, name: 'A butterfly' },
  flower: { times: 5, mirrored: true, name: 'A flower' },
  snowflake: { times: 6, mirrored: true, name: 'A snowflake' },
  wheel: { times: 8, mirrored: false, name: 'A wheel' },
} as const
export type Fold = keyof typeof FOLDS
export const FOLD_IDS = Object.keys(FOLDS) as Fold[]

export const BRUSHES = ['line', 'beads', 'stars'] as const
export type Brush = (typeof BRUSHES)[number]

export type MirrorColour = SkyColour | 'rainbow'
export type Stroke = { f: Fold; c: MirrorColour; b: Brush; w: number; p: number[] }

/** Three thicknesses, in the same measure as the positions. */
export const WIDTHS = [18, 34, 60]
/** Beads and stars are set down this many of their own widths apart. */
const APART = 1.7
/** A drawing with more strokes than this is full enough; what comes after it is still drawn, but the first ones are let go. */
export const MOST = 400

const colours = new Set<string>([...Object.keys(SKY_COLOURS), 'rainbow'])
const isNum = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n)

/** Only strokes that make sense: a damaged drawing must not break the toy. */
export function cleanStrokes(raw: unknown): Stroke[] {
  if (!Array.isArray(raw)) return []
  return (raw as Partial<Stroke>[]).filter(
    (s): s is Stroke =>
      !!s &&
      FOLD_IDS.includes(s.f as Fold) &&
      typeof s.c === 'string' &&
      colours.has(s.c) &&
      BRUSHES.includes(s.b as Brush) &&
      isNum(s.w) &&
      Array.isArray(s.p) &&
      s.p.length >= 2 &&
      s.p.length % 2 === 0 &&
      s.p.every(isNum),
  )
}

/** The rainbow changes along the line. */
const hue = (stroke: Stroke, length: number) =>
  Math.round((stroke.p[0] * 0.3 + stroke.p[1] * 0.2 + length * 0.28 + 720) % 360)
const paintOf = (stroke: Stroke, length: number) =>
  stroke.c === 'rainbow' ? `hsl(${hue(stroke, length)} 96% 64%)` : SKY_COLOURS[stroke.c]
/** The light inside the line that makes it shine. */
const coreOf = (stroke: Stroke, length: number) =>
  stroke.c === 'rainbow'
    ? `hsl(${hue(stroke, length)} 100% 86%)`
    : stroke.c === 'white'
      ? '#dfe9ff'
      : `color-mix(in srgb, ${SKY_COLOURS[stroke.c]} 45%, #fff)`

/** Does the same thing in every part of the paper. The middle of the drawing is at 0, 0. */
function everywhere(ctx: CanvasRenderingContext2D, fold: Fold, draw: () => void): void {
  const { times, mirrored } = FOLDS[fold]
  for (let i = 0; i < times; i++) {
    ctx.save()
    ctx.rotate((i / times) * Math.PI * 2)
    draw()
    if (mirrored) {
      ctx.scale(-1, 1)
      draw()
    }
    ctx.restore()
  }
}

function star(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, turn: number): void {
  ctx.beginPath()
  for (let n = 0; n < 10; n++) {
    const a = turn + (n / 10) * Math.PI * 2
    const at = n % 2 === 0 ? r : r * 0.46
    ctx.lineTo(x + at * Math.cos(a), y + at * Math.sin(a))
  }
  ctx.closePath()
  ctx.fill()
}

/** What is remembered of a stroke while it is drawn: its length so far, and where the last bead was. */
export type Pen = { length: number; bead: number }
export const newPen = (): Pen => ({ length: 0, bead: -Infinity })

/**
 * Draws what reaching point `i` adds to a stroke. The canvas is moved so that its middle is 0, 0, and `scale` turns
 * the measure of the positions into pixels.
 */
export function drawTo(ctx: CanvasRenderingContext2D, stroke: Stroke, i: number, scale: number, pen: Pen): void {
  const { p, w, b, f } = stroke
  const at = (n: number): [number, number] => [p[n * 2] * scale, p[n * 2 + 1] * scale]
  const [bx, by] = at(i)
  const step = i === 0 ? 0 : Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1])
  pen.length += step
  if (b !== 'line') {
    if (pen.length - pen.bead < w * APART) return
    pen.bead = pen.length
    ctx.fillStyle = paintOf(stroke, pen.length)
    const r = (w * scale) / 2
    everywhere(ctx, f, () => {
      if (b === 'stars') {
        star(ctx, bx, by, r * 1.5, pen.length)
        return
      }
      ctx.beginPath()
      ctx.arc(bx, by, r, 0, Math.PI * 2)
      ctx.fill()
    })
    return
  }
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  // From the middle of the last piece to the middle of this one, bending through the point between: a smooth line.
  const piece = (n: number): Path2D => {
    const path = new Path2D()
    if (i === 0) {
      path.moveTo(bx, by)
      path.lineTo(bx + 0.01, by)
      return path
    }
    const [x0, y0] = at(Math.max(0, n - 2))
    const [x1, y1] = at(n - 1)
    const [x2, y2] = at(n)
    path.moveTo((x0 + x1) / 2, (y0 + y1) / 2)
    path.quadraticCurveTo(x1, y1, (x1 + x2) / 2, (y1 + y2) / 2)
    return path
  }
  const now = piece(i)
  // The light of the piece before is drawn again: the colour of this one lies over its end.
  const before = i > 1 ? piece(i - 1) : null
  everywhere(ctx, f, () => {
    ctx.strokeStyle = paintOf(stroke, pen.length)
    ctx.lineWidth = w * scale
    ctx.stroke(now)
    ctx.strokeStyle = coreOf(stroke, pen.length)
    ctx.lineWidth = Math.max(1, w * scale * 0.34)
    if (before) ctx.stroke(before)
    ctx.stroke(now)
  })
}

/** The whole drawing, afresh. The canvas is moved to its middle already. */
export function drawAll(ctx: CanvasRenderingContext2D, strokes: readonly Stroke[], scale: number): void {
  for (const stroke of strokes) {
    const pen = newPen()
    for (let i = 0; i < stroke.p.length / 2; i++) drawTo(ctx, stroke, i, scale, pen)
  }
}

/** Notes that always sound well together, low near the middle and high at the edge. */
export const noteAt = (x: number, y: number): number => {
  const far = Math.min(1, Math.hypot(x, y) / 1000)
  return [1, 2, 3, 5, 6, 8, 9, 10, 12][Math.min(8, Math.floor(far * 9))]
}
