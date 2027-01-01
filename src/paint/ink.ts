/**
 * Paint on the page: brush strokes, rubbing out, the paint pot and sticker stamps, kept as a
 * list so the picture can be redrawn at any size and undone a step at a time.
 *
 * Positions are in page units: the short side of the page is 100.
 */
import { emojiUrl, type EmojiId } from '../data/emoji'
import { COLORS, type ColorId } from '../data/shapes'
import type { Page, Region } from './pages'
import { pour, type Poured, type Spans } from './pour'

export type InkColour = ColorId | 'rainbow'

export type Stroke = { t: 's'; c: InkColour; w: number; p: number[] }
export type Rub = { t: 'e'; w: number; p: number[] }
export type Stamp = { t: 'm'; id: EmojiId; x: number; y: number; s: number }
/** The paint pot on a picture of her own: where she tapped. */
export type Pour = { t: 'f'; c: ColorId; x: number; y: number }
export type Op = Stroke | Rub | Stamp | Pour

/** The paint box, in rainbow order. */
export const PALETTE: ColorId[] = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'brown', 'black']

export const PAPER = '#ffffff'
export const LINE = '#2b2a4c'
export const LINE_WIDTH = 1.3
/** Half as wide as the gaps in her lines that the paint pot does not run through. */
const GAP = 1.5

/** The rainbow brush changes colour as it goes; where it starts depends on where the stroke began. */
function rainbow(op: Stroke, length: number): string {
  const start = (op.p[0] * 7 + op.p[1] * 13) % 360
  return `hsl(${Math.round((start + length * 3.4) % 360)} 92% 54%)`
}

function prepare(ctx: CanvasRenderingContext2D, op: Stroke | Rub, scale: number, length: number): void {
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = op.w * scale
  ctx.globalCompositeOperation = op.t === 'e' ? 'destination-out' : 'source-over'
  const colour = op.t === 'e' ? '#000' : op.c === 'rainbow' ? rainbow(op, length) : COLORS[op.c]
  ctx.strokeStyle = colour
  ctx.fillStyle = colour
}

/** The first touch: a round dot. */
export function drawDot(ctx: CanvasRenderingContext2D, op: Stroke | Rub, scale: number): void {
  prepare(ctx, op, scale, 0)
  ctx.beginPath()
  ctx.arc(op.p[0] * scale, op.p[1] * scale, (op.w * scale) / 2, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalCompositeOperation = 'source-over'
}

/**
 * Draws the piece of a stroke that reaching point `i` adds. Pieces run
 * between the midpoints of the finger's positions and bend through the
 * positions themselves, which turns a jagged trail into a smooth line.
 * Returns the length of the stroke so far, for the rainbow.
 */
export function drawPiece(
  ctx: CanvasRenderingContext2D,
  op: Stroke | Rub,
  i: number,
  scale: number,
  length: number,
): number {
  const p = op.p
  const ax = p[i * 2 - 2]
  const ay = p[i * 2 - 1]
  const bx = p[i * 2]
  const by = p[i * 2 + 1]
  const fromX = i === 1 ? ax : (p[i * 2 - 4] + ax) / 2
  const fromY = i === 1 ? ay : (p[i * 2 - 3] + ay) / 2
  prepare(ctx, op, scale, length)
  ctx.beginPath()
  ctx.moveTo(fromX * scale, fromY * scale)
  ctx.quadraticCurveTo(ax * scale, ay * scale, ((ax + bx) / 2) * scale, ((ay + by) / 2) * scale)
  ctx.stroke()
  ctx.globalCompositeOperation = 'source-over'
  return length + Math.hypot(bx - ax, by - ay)
}

/** The last little piece, from the final midpoint to where the finger lifted. */
export function drawEnd(ctx: CanvasRenderingContext2D, op: Stroke | Rub, scale: number, length: number): void {
  const n = op.p.length / 2
  if (n < 2) return
  const ax = op.p[n * 2 - 4]
  const ay = op.p[n * 2 - 3]
  const bx = op.p[n * 2 - 2]
  const by = op.p[n * 2 - 1]
  prepare(ctx, op, scale, length)
  ctx.beginPath()
  ctx.moveTo(((ax + bx) / 2) * scale, ((ay + by) / 2) * scale)
  ctx.lineTo(bx * scale, by * scale)
  ctx.stroke()
  ctx.globalCompositeOperation = 'source-over'
}

// ---------------------------------------------------------------- stickers

const images = new Map<EmojiId, HTMLImageElement>()
const waiting = new Map<EmojiId, Promise<HTMLImageElement | null>>()

/** Fetches a sticker's picture so that it can be stamped. Resolves with null if it cannot be loaded. */
export function loadSticker(id: EmojiId): Promise<HTMLImageElement | null> {
  const have = images.get(id)
  if (have) return Promise.resolve(have)
  let pending = waiting.get(id)
  if (!pending) {
    pending = new Promise((resolve) => {
      const img = new Image()
      img.onload = () => {
        images.set(id, img)
        resolve(img)
      }
      img.onerror = () => resolve(null)
      img.src = emojiUrl(id)
    })
    waiting.set(id, pending)
  }
  return pending
}

function drawStamp(ctx: CanvasRenderingContext2D, op: Stamp, scale: number): boolean {
  const img = images.get(op.id)
  if (!img) return false
  ctx.globalCompositeOperation = 'source-over'
  ctx.drawImage(img, (op.x - op.s / 2) * scale, (op.y - op.s / 2) * scale, op.s * scale, op.s * scale)
  return true
}

// ---------------------------------------------------------------- the paint pot

/** Where the paint ran, for a canvas of that size: to find that out again at every undo would take too long. */
const ran = new WeakMap<Pour, { w: number; h: number; poured: Poured | null }>()

const fillRows = (ctx: CanvasRenderingContext2D, spans: Spans) => {
  for (let i = 0; i < spans.length; i += 3) ctx.fillRect(spans[i + 1], spans[i], spans[i + 2] - spans[i + 1], 1)
}

/** `sure` is false while something before it is still missing from the page. Returns whether there was room for paint. */
function drawPour(ctx: CanvasRenderingContext2D, op: Pour, scale: number, sure: boolean): boolean {
  const { width: w, height: h } = ctx.canvas
  let known = ran.get(op)
  if (!known || known.w !== w || known.h !== h) {
    const { data } = ctx.getImageData(0, 0, w, h)
    known = { w, h, poured: pour(data, w, h, op.x * scale, op.y * scale, GAP * scale) }
    if (sure) ran.set(op, known)
  }
  if (!known.poured) return false
  ctx.fillStyle = COLORS[op.c]
  ctx.globalCompositeOperation = 'source-over'
  fillRows(ctx, known.poured.fill)
  ctx.globalCompositeOperation = 'destination-over'
  fillRows(ctx, known.poured.rim)
  ctx.globalCompositeOperation = 'source-over'
  return true
}

/**
 * Draws one whole step. A sticker whose picture has not arrived yet is
 * skipped and reported, so the caller can draw again once it has.
 */
export function drawOp(ctx: CanvasRenderingContext2D, op: Op, scale: number, sure = true): boolean {
  if (op.t === 'm') return drawStamp(ctx, op, scale)
  if (op.t === 'f') return drawPour(ctx, op, scale, sure)
  const n = op.p.length / 2
  if (n < 1) return true
  drawDot(ctx, op, scale)
  let length = 0
  for (let i = 1; i < n; i++) length = drawPiece(ctx, op, i, scale, length)
  drawEnd(ctx, op, scale, length)
  return true
}

/** Wipes the canvas and draws everything again. Returns the stickers still to be fetched. */
export function redraw(ctx: CanvasRenderingContext2D, ops: Op[], scale: number): EmojiId[] {
  ctx.globalCompositeOperation = 'source-over'
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  const missing: EmojiId[] = []
  for (const op of ops) {
    if (!drawOp(ctx, op, scale, missing.length === 0) && op.t === 'm') missing.push(op.id)
  }
  return missing
}

// ---------------------------------------------------------------- pictures to colour

let probe: CanvasRenderingContext2D | null | undefined
const shapes = new WeakMap<Region, Path2D>()

function shape(region: Region): Path2D {
  let path = shapes.get(region)
  if (!path) {
    path = new Path2D(region.d)
    shapes.set(region, path)
  }
  return path
}

/** Which part of the picture is at this point: the one on top, or -1 for none. */
export function regionAt(page: Page, x: number, y: number): number {
  if (probe === undefined) probe = document.createElement('canvas').getContext('2d')
  if (!probe) return -1
  for (let i = page.regions.length - 1; i >= 0; i--) {
    if (probe.isPointInPath(shape(page.regions[i]), x, y)) return i
  }
  return -1
}

export type Snapshot = {
  /** Page size in page units. */
  w: number
  h: number
  ink: HTMLCanvasElement
  page: Page | null
  fills: (ColorId | null)[]
}

/** The finished picture as a PNG, for the celebration and for saving: paper, colours, paint, then the lines. */
export function exportPicture(shot: Snapshot, longSide = 1200): string {
  const scale = longSide / Math.max(shot.w, shot.h)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(shot.w * scale)
  canvas.height = Math.round(shot.h * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const page = shot.page
  if (page) {
    ctx.save()
    ctx.scale(scale, scale)
    page.regions.forEach((region, i) => {
      const colour = shot.fills[i]
      ctx.fillStyle = colour ? COLORS[colour] : PAPER
      ctx.fill(shape(region))
    })
    ctx.restore()
  }
  ctx.drawImage(shot.ink, 0, 0, canvas.width, canvas.height)
  if (page) {
    // Lines go on their own sheet: each part first clears what it covers, so hidden lines stay hidden.
    const sheet = document.createElement('canvas')
    sheet.width = canvas.width
    sheet.height = canvas.height
    const lines = sheet.getContext('2d')
    if (lines) {
      lines.scale(scale, scale)
      lines.lineJoin = 'round'
      lines.lineCap = 'round'
      lines.lineWidth = LINE_WIDTH
      lines.strokeStyle = LINE
      lines.fillStyle = LINE
      for (const d of page.back ?? []) lines.stroke(new Path2D(d))
      for (const region of page.regions) {
        lines.globalCompositeOperation = 'destination-out'
        lines.fill(shape(region))
        lines.globalCompositeOperation = 'source-over'
        lines.stroke(shape(region))
      }
      for (const d of page.lines ?? []) lines.stroke(new Path2D(d))
      for (const d of page.solids ?? []) lines.fill(new Path2D(d))
      ctx.drawImage(sheet, 0, 0)
    }
  }
  try {
    return canvas.toDataURL('image/png')
  } catch {
    return ''
  }
}

/** Hands the picture to the device: its share sheet where there is one, otherwise a download. */
export async function sharePicture(dataUrl: string): Promise<void> {
  const type = dataUrl.startsWith('data:image/jpeg') ? 'image/jpeg' : 'image/png'
  const name = `little-stars-painting.${type === 'image/jpeg' ? 'jpg' : 'png'}`
  try {
    const blob = await (await fetch(dataUrl)).blob()
    const file = new File([blob], name, { type })
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: 'My painting' })
      return
    }
  } catch (error) {
    // Closing the share sheet is a choice, not a failure.
    if (error instanceof DOMException && error.name === 'AbortError') return
  }
  const link = document.createElement('a')
  link.href = dataUrl
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
}
