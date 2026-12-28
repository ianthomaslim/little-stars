/**
 * Works out what can be seen of each part of a picture, for the puzzles: a
 * part that another lies over shows only what is left, and that is the shape
 * of its puzzle piece.
 */
import type { Piece, Tile } from '../games/puzzle'
import type { Page } from './pages'

/** Pixels to a page unit, and page units of spare room round the page. */
const SCALE = 4
const ROOM = 6
const SIDE = (100 + ROOM * 2) * SCALE
/** Each shape is compared on a grid this fine. */
const GRID = 18

type Seen = Piece & { shape: boolean[] }

function look(ctx: CanvasRenderingContext2D): Seen | null {
  const data = ctx.getImageData(0, 0, SIDE, SIDE).data
  const solid = (x: number, y: number) => data[(y * SIDE + x) * 4 + 3] > 127
  let x0 = SIDE
  let y0 = SIDE
  let x1 = -1
  let y1 = -1
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      if (!solid(x, y)) continue
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
    }
  }
  if (x1 < 0) return null
  const w = x1 - x0 + 1
  const h = y1 - y0 + 1
  const shape: boolean[] = []
  for (let gy = 0; gy < GRID; gy++) {
    for (let gx = 0; gx < GRID; gx++) {
      shape.push(solid(Math.floor(x0 + ((gx + 0.5) / GRID) * w), Math.floor(y0 + ((gy + 0.5) / GRID) * h)))
    }
  }
  return { x: x0 / SCALE - ROOM, y: y0 / SCALE - ROOM, w: w / SCALE, h: h / SCALE, kind: -1, shape }
}

/** Two pieces look alike when they are about the same size and the same shape. */
function alike(a: Seen, b: Seen): boolean {
  if (Math.abs(a.w - b.w) > Math.max(a.w, b.w) * 0.12 || Math.abs(a.h - b.h) > Math.max(a.h, b.h) * 0.12) return false
  let same = 0
  for (let i = 0; i < a.shape.length; i++) if (a.shape[i] === b.shape[i]) same++
  return same >= a.shape.length * 0.93
}

/**
 * The squares of a cut-up picture as pieces. Two squares with nothing on them
 * and the same knobs and hollows look alike, so each may go in the other's place.
 */
export function measureTiles(page: Page, tiles: Tile[]): Piece[] {
  const empty = emptyTiles(page, tiles)
  const twin = (i: number) =>
    tiles.findIndex((other, j) => empty[j] && other.edges.every((edge, k) => edge === tiles[i].edges[k]))
  return tiles.map(({ x, y, w, h }, i) => ({ x, y, w, h, kind: empty[i] ? twin(i) : i }))
}

/** Which squares have nothing drawn on them. */
export function emptyTiles(page: Page, tiles: Tile[]): boolean[] {
  const canvas = document.createElement('canvas')
  canvas.width = 100 * SCALE
  canvas.height = 100 * SCALE
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return tiles.map(() => false)
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0)
  for (const d of [...page.regions.map((region) => region.d), ...(page.solids ?? [])]) ctx.fill(new Path2D(d))
  for (const d of [...(page.back ?? []), ...(page.lines ?? [])]) ctx.stroke(new Path2D(d))
  return tiles.map(({ x, y, w, h }) => {
    const { data } = ctx.getImageData(x * SCALE, y * SCALE, w * SCALE, h * SCALE)
    let seen = 0
    for (let i = 3; i < data.length; i += 4) if (data[i] > 60) seen++
    return seen < 30
  })
}

export function measurePieces(page: Page): Piece[] {
  // Where nothing can be drawn, every part is simply its whole box in the middle of the page.
  const blind = page.regions.map((_, i) => ({ x: 30, y: 30, w: 40, h: 40, kind: i }))
  const canvas = document.createElement('canvas')
  canvas.width = SIDE
  canvas.height = SIDE
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return blind
  const paths = page.regions.map((r) => new Path2D(r.d))
  const seen: Seen[] = []
  for (let i = 0; i < paths.length; i++) {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
    ctx.clearRect(0, 0, SIDE, SIDE)
    ctx.setTransform(SCALE, 0, 0, SCALE, ROOM * SCALE, ROOM * SCALE)
    ctx.fill(paths[i])
    ctx.globalCompositeOperation = 'destination-out'
    for (let above = i + 1; above < paths.length; above++) ctx.fill(paths[above])
    const piece = look(ctx)
    if (!piece) return blind
    const twin = seen.find((other) => alike(other, piece))
    piece.kind = twin ? twin.kind : i
    seen.push(piece)
  }
  return seen.map(({ x, y, w, h, kind }) => ({ x, y, w, h, kind }))
}
