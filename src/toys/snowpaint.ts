/** Paper snowflakes: the folded piece with what was cut out of it, and the whole flake when it is opened. */
import { LONG, PIECE, type Cut, type Flake, type Paper } from './snow'

export const PAPER: Record<Paper, readonly [top: string, deep: string]> = {
  white: ['#ffffff', '#dfeefb'],
  ice: ['#c9ecff', '#8fd0f5'],
  lilac: ['#e6d9ff', '#bfa6f2'],
  rose: ['#ffdcec', '#f7a9cb'],
}

const along = (ctx: CanvasRenderingContext2D, cut: Cut) => {
  ctx.moveTo(cut[0], cut[1])
  for (let i = 2; i < cut.length; i += 2) ctx.lineTo(cut[i], cut[i + 1])
  ctx.closePath()
}

/** The folded piece, in thousandths: its point at 0, 0. The holes are holes: what is behind it can be seen. */
function piece(ctx: CanvasRenderingContext2D, { paper, cuts }: Flake) {
  const shade = ctx.createLinearGradient(0, 0, 0, LONG)
  shade.addColorStop(0, PAPER[paper][1])
  shade.addColorStop(0.55, PAPER[paper][0])
  shade.addColorStop(1, PAPER[paper][0])
  ctx.fillStyle = shade
  ctx.beginPath()
  along(ctx, PIECE)
  ctx.fill()
  ctx.globalCompositeOperation = 'destination-out'
  ctx.fillStyle = '#000'
  for (const cut of cuts) {
    ctx.beginPath()
    along(ctx, cut)
    ctx.fill()
  }
  ctx.globalCompositeOperation = 'source-over'
}

/** A canvas with the piece on it: as high as the paper is long, with its point at the bottom in the middle. */
export function foldedOn(canvas: HTMLCanvasElement, flake: Flake) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const scale = canvas.height / (LONG * 1.04)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.setTransform(scale, 0, 0, -scale, canvas.width / 2, canvas.height - scale * LONG * 0.02)
  piece(ctx, flake)
}

/** The whole flake. `folds` from 0 to 1: how much of it is open already. */
export function openedOn(canvas: HTMLCanvasElement, flake: Flake, open = 1) {
  const ctx = canvas.getContext('2d')
  const size = canvas.width
  const tile = document.createElement('canvas')
  // A little wider than the piece, for its edges to lie on each other.
  tile.width = Math.ceil(size * 0.32)
  tile.height = Math.ceil(size * 0.52)
  const on = tile.getContext('2d')
  if (!ctx || !on) return
  const scale = (size * 0.495) / LONG
  on.setTransform(scale, 0, 0, scale, tile.width / 2, 2)
  piece(on, flake)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, size, size)
  const many = Math.max(1, Math.round(open * 12))
  for (let k = 0; k < many; k++) {
    // Every second one is the back of the paper.
    const turn = k * (Math.PI / 6)
    ctx.setTransform(1, 0, 0, 1, size / 2, size / 2)
    ctx.rotate(turn + Math.PI)
    if (k % 2) ctx.scale(-1, 1)
    ctx.drawImage(tile, -tile.width / 2, -2)
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0)
}
