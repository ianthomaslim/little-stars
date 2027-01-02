/** Wax, dye and cloth, drawn in dots: one piece of the pattern, and then the whole cloth out of many of them. */
import { seededRng } from '../lib/random'
import { copies, css, DYES, fold, inDye, isStamp, isWax, REACH, WHITE, type Cloth, type Dye, type Stamp, type Way, type Wax } from './batik' // prettier-ignore

/** One piece of the pattern is so many dots wide and high. */
export const TILE = 320
type Ctx = CanvasRenderingContext2D
export type Loom = {
  /** The cloth with the colours it has had so far. */
  cloth: Ctx
  /** Where there is wax. */
  wax: Ctx
  /** Both on top of each other. */
  piece: Ctx
  /** As many pieces as it takes before the pattern begins again. */
  sheet: Ctx
}

const board = (w: number, h: number, reads = false): Ctx | null => {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return canvas.getContext('2d', { willReadFrequently: reads })
}

export function makeLoom(): Loom | null {
  const cloth = board(TILE, TILE, true)
  const wax = board(TILE, TILE, true)
  const piece = board(TILE, TILE)
  const sheet = board(TILE, TILE)
  if (!cloth || !wax || !piece || !sheet) return null
  const loom = { cloth, wax, piece, sheet }
  clean(loom)
  return loom
}

export function clean({ cloth, wax }: Loom): void {
  wax.clearRect(0, 0, TILE, TILE)
  cloth.fillStyle = css(WHITE)
  cloth.fillRect(0, 0, TILE, TILE)
}

// ---------------------------------------------------------------- the wax

const round = (ctx: Ctx, x: number, y: number, r: number, ry = r, turn = 0) => {
  ctx.moveTo(x + r * Math.cos(turn), y + r * Math.sin(turn))
  ctx.ellipse(x, y, r, ry, turn, 0, Math.PI * 2)
}

/** Each in a circle of one. What lies in something else is a hole in it. */
const SHAPES: Record<Stamp, (ctx: Ctx) => void> = {
  kawung: (ctx) => {
    for (const [x, y] of [
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ]) {
      const turn = (Math.PI / 4) * x * y
      round(ctx, x * 0.5, y * 0.5, 0.52, 0.31, turn)
      round(ctx, x * 0.36, y * 0.36, 0.08)
      round(ctx, x * 0.62, y * 0.62, 0.08)
    }
    for (let i = 0; i < 4; i++) round(ctx, 0.62 * Math.cos((i * Math.PI) / 2), 0.62 * Math.sin((i * Math.PI) / 2), 0.1)
  },
  flower: (ctx) => {
    for (let i = 0; i < 8; i++) {
      const turn = (i * Math.PI) / 4
      round(ctx, 0.66 * Math.cos(turn), 0.66 * Math.sin(turn), 0.34, 0.22, turn)
      round(ctx, 0.7 * Math.cos(turn), 0.7 * Math.sin(turn), 0.16, 0.05, turn)
    }
    round(ctx, 0, 0, 0.23)
    round(ctx, 0, 0, 0.1)
  },
  leaf: (ctx) => {
    ctx.moveTo(0.62, -0.86)
    ctx.bezierCurveTo(0.86, 0, 0.3, 0.72, -0.42, 0.66)
    ctx.lineTo(-0.72, 0.96)
    ctx.lineTo(-0.82, 0.86)
    ctx.lineTo(-0.52, 0.56)
    ctx.bezierCurveTo(-0.72, -0.2, -0.16, -0.74, 0.62, -0.86)
    ctx.closePath()
    for (let i = 0; i < 4; i++) {
      const [x, y] = [0.34 - i * 0.2, -0.46 + i * 0.27]
      for (const [dx, dy] of [
        [0.3 - i * 0.02, -0.02],
        [-0.06, -0.3 + i * 0.02],
      ]) {
        const long = Math.hypot(dx, dy)
        round(ctx, x + dx * 0.56, y + dy * 0.56, long * 0.4, 0.038, Math.atan2(dy, dx))
      }
    }
  },
  star: (ctx) => {
    for (const size of [1, 0.56, 0.3]) {
      for (let i = 0; i < 10; i++) {
        const turn = (i * Math.PI) / 5 - Math.PI / 2
        const r = size * (i % 2 ? 0.5 : 1)
        if (i === 0) ctx.moveTo(r * Math.cos(turn), r * Math.sin(turn))
        else ctx.lineTo(r * Math.cos(turn), r * Math.sin(turn))
      }
      ctx.closePath()
    }
  },
  bird: (ctx) => {
    ctx.moveTo(-0.98, -0.16)
    ctx.lineTo(-0.72, -0.34)
    ctx.bezierCurveTo(-0.66, -0.66, -0.24, -0.66, -0.12, -0.34)
    ctx.bezierCurveTo(0.06, -0.14, 0.34, -0.16, 0.5, -0.34)
    ctx.bezierCurveTo(0.6, -0.62, 0.8, -0.84, 0.98, -0.9)
    ctx.bezierCurveTo(1.04, -0.5, 1, -0.1, 0.72, 0.14)
    ctx.bezierCurveTo(0.56, 0.52, 0.2, 0.7, -0.12, 0.66)
    ctx.bezierCurveTo(-0.52, 0.6, -0.72, 0.3, -0.72, -0.06)
    ctx.closePath()
    round(ctx, -0.46, -0.32, 0.075)
    ctx.moveTo(-0.22, 0.1)
    ctx.bezierCurveTo(0.04, -0.06, 0.3, 0, 0.46, 0.06)
    ctx.bezierCurveTo(0.34, 0.4, 0, 0.5, -0.22, 0.1)
    ctx.closePath()
  },
  butterfly: (ctx) => {
    for (const side of [1, -1]) {
      round(ctx, side * 0.52, -0.3, 0.46, 0.34, side * -0.5)
      round(ctx, side * 0.56, -0.34, 0.2, 0.13, side * -0.5)
      round(ctx, side * 0.42, 0.42, 0.34, 0.26, side * 0.6)
      round(ctx, side * 0.44, 0.44, 0.12, 0.09, side * 0.6)
      round(ctx, side * 0.24, -0.84, 0.07)
    }
    round(ctx, 0, 0.08, 0.085, 0.58)
  },
}

/** A line in the mirror turns back at its edge, and must have a point there. */
function bent(p: readonly number[]): number[] {
  if (p.every((n) => n >= 0 && n <= 1)) return [...p]
  const out = [fold(p[0]), fold(p[1])]
  for (let i = 2; i < p.length; i += 2) {
    const [ax, ay, bx, by] = [p[i - 2], p[i - 1], p[i], p[i + 1]]
    const parts = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 0.03))
    for (let k = 1; k <= parts; k++) out.push(fold(ax + ((bx - ax) * k) / parts), fold(ay + ((by - ay) * k) / parts))
  }
  return out
}

/** Wax on the cloth, from one of its points on. */
export function drawWax({ wax: ctx }: Loom, way: Way, wax: Wax, from = 0): void {
  const reach = REACH[wax.t]
  const points = wax.p.slice(Math.max(0, from) * 2)
  if (points.length === 0) return
  const p = way === 'mirror' && !isStamp(wax.t) ? bent(points) : points
  ctx.fillStyle = '#eeb65a'
  ctx.strokeStyle = '#eeb65a'
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const [dx, dy] of copies(way, p, reach)) {
    ctx.setTransform(TILE, 0, 0, TILE, dx * TILE, dy * TILE)
    if (isStamp(wax.t)) {
      for (let i = 0; i < p.length; i += 2) {
        ctx.save()
        ctx.translate(way === 'mirror' ? fold(p[i]) : p[i], way === 'mirror' ? fold(p[i + 1]) : p[i + 1])
        ctx.scale(reach, reach)
        ctx.beginPath()
        SHAPES[wax.t](ctx)
        ctx.fill('evenodd')
        ctx.restore()
      }
    } else {
      ctx.beginPath()
      // Only tapped: a drop, somewhat rounder than the line.
      if (p.length === 2) {
        round(ctx, p[0], p[1], reach * 1.5)
        ctx.fill()
      } else {
        ctx.lineWidth = reach * 2
        ctx.moveTo(p[0], p[1])
        for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1])
        ctx.stroke()
      }
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0)
}

// ---------------------------------------------------------------- the dye

let cracks: Uint8ClampedArray | null = null
/** Wax breaks a little when the cloth is moved, and dye gets in: thin lines, as every real batik has them. */
function crackle(): Uint8ClampedArray {
  if (cracks) return cracks
  const ctx = board(TILE, TILE, true)
  if (!ctx) return new Uint8ClampedArray(TILE * TILE * 4)
  const rng = seededRng(17)
  ctx.lineJoin = 'round'
  for (let n = 0; n < 46; n++) {
    let [x, y, turn] = [rng() * TILE, rng() * TILE, rng() * Math.PI * 2]
    const line = [[x, y]]
    for (let k = 0; k < 4 + rng() * 6; k++) {
      turn += (rng() - 0.5) * 1.3
      const far = 10 + rng() * 22
      x += Math.cos(turn) * far
      y += Math.sin(turn) * far
      line.push([x, y])
    }
    ctx.strokeStyle = `rgb(0 0 0 / ${0.35 + rng() * 0.5})`
    ctx.lineWidth = 0.7 + rng() * 0.9
    for (const dx of [-TILE, 0, TILE])
      for (const dy of [-TILE, 0, TILE]) {
        ctx.beginPath()
        line.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px + dx, py + dy) : ctx.lineTo(px + dx, py + dy)))
        ctx.stroke()
      }
  }
  cracks = ctx.getImageData(0, 0, TILE, TILE).data
  return cracks
}

/** Into the dye with it: everything takes the colour that has no wax on it. */
export function dip({ cloth, wax }: Loom, dye: Dye): void {
  const picture = cloth.getImageData(0, 0, TILE, TILE)
  const { data } = picture
  const cover = wax.getImageData(0, 0, TILE, TILE).data
  const broken = crackle()
  // A cloth has few colours on it, and many dots of each.
  const known = new Map<number, readonly number[]>()
  for (let i = 0; i < data.length; i += 4) {
    const gets = 1 - (cover[i + 3] / 255) * (1 - (broken[i + 3] / 255) * 0.6)
    if (gets < 0.01) continue
    const key = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2]
    let to = known.get(key)
    if (!to) {
      to = inDye([data[i], data[i + 1], data[i + 2]], dye)
      known.set(key, to)
    }
    for (let k = 0; k < 3; k++) data[i + k] += (to[k] - data[i + k]) * gets
  }
  cloth.putImageData(picture, 0, 0)
}

export const melt = ({ wax }: Loom): void => wax.clearRect(0, 0, TILE, TILE)

/** All that was done to a cloth, once more. */
export function replay(loom: Loom, { way, steps }: Cloth, done = false): void {
  clean(loom)
  for (const step of steps) {
    if (isWax(step)) drawWax(loom, way, step)
    else dip(loom, step.d)
  }
  if (done) melt(loom)
}

// ---------------------------------------------------------------- the whole cloth

/** The piece as it looks now, and the sheet that is laid side by side. */
export function compose({ cloth, wax, piece, sheet }: Loom, way: Way): HTMLCanvasElement {
  piece.globalAlpha = 1
  piece.drawImage(cloth.canvas, 0, 0)
  piece.save()
  // Wax lies on the cloth: it is thick, and the colour under it can still be seen.
  piece.globalAlpha = 0.66
  piece.shadowColor = 'rgb(96 52 0 / 0.55)'
  piece.shadowBlur = 2
  piece.shadowOffsetX = 1
  piece.shadowOffsetY = 1.6
  piece.drawImage(wax.canvas, 0, 0)
  piece.restore()
  const [columns, rows] = way === 'mirror' ? [2, 2] : way === 'step' ? [2, 1] : [1, 1]
  const { canvas } = sheet
  if (canvas.width !== columns * TILE || canvas.height !== rows * TILE)
    [canvas.width, canvas.height] = [columns * TILE, rows * TILE]
  sheet.setTransform(1, 0, 0, 1, 0, 0)
  if (way === 'mirror')
    for (const [x, y] of [
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ]) {
      sheet.setTransform(x, 0, 0, y, x < 0 ? 2 * TILE : 0, y < 0 ? 2 * TILE : 0)
      sheet.drawImage(piece.canvas, 0, 0)
    }
  else {
    sheet.drawImage(piece.canvas, 0, 0)
    if (way === 'step') {
      sheet.drawImage(piece.canvas, TILE, TILE / 2)
      sheet.drawImage(piece.canvas, TILE, -TILE / 2)
    }
  }
  return canvas
}

/** A cloth of any size, with the pattern beginning in its middle; `size` is how wide one piece is on it. */
export function spread(ctx: Ctx, sheet: HTMLCanvasElement, w: number, h: number, size: number): void {
  const pattern = ctx.createPattern(sheet, 'repeat')
  if (!pattern) return
  const k = size / TILE
  ctx.setTransform(k, 0, 0, k, w / 2, h / 2)
  ctx.fillStyle = pattern
  ctx.fillRect(-w / 2 / k, -h / 2 / k, w / k, h / k)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
}

/** The colour of a dye in its pot, and of the cloth in it. */
export const potOf = (dye: Dye) => css(inDye([255, 255, 255], dye))
export const deepOf = (dye: Dye) => `rgb(${DYES[dye].map((lets) => Math.round(lets * 205)).join(' ')})`

/** A stamp on its button, in the colour of wax. */
export function drawStamp(ctx: Ctx, stamp: Stamp, size: number, colour: string): void {
  ctx.clearRect(0, 0, size, size)
  ctx.save()
  ctx.translate(size / 2, size / 2)
  ctx.scale(size * 0.47, size * 0.47)
  ctx.beginPath()
  SHAPES[stamp](ctx)
  ctx.fillStyle = colour
  ctx.fill('evenodd')
  ctx.restore()
}

export type Picture = { href: string; pieces: [number, number] }
/** A finished cloth as a picture, to make things of. */
export function pictureOf(cloth: Cloth): Picture | null {
  const loom = makeLoom()
  if (!loom) return null
  replay(loom, cloth, true)
  const sheet = compose(loom, cloth.way)
  return { href: sheet.toDataURL('image/jpeg', 0.9), pieces: [sheet.width / TILE, sheet.height / TILE] }
}
