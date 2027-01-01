/** The sand over the bones: how it is painted, how it is brushed away, and what has come to light. */
import { seededRng, shuffle, type Rng } from '../lib/random'
import type { Box, PieceId } from './dinoshape'

/** Where a piece lies in the ground. */
export type Buried = {
  piece: PieceId
  x: number
  y: number
  /** How many times as big as in the plan. */
  size: number
  turn: number
  /** Spread over it: when a finger has been at most of them, it has come to light. */
  points: { x: number; y: number; clear: boolean }[]
}

/** So much of it has to be seen. */
export const ENOUGH = 0.72
const ACROSS = 6
const DOWN = 5

/** Everything in a place of its own, a little crooked. */
export function bury(
  pieces: readonly PieceId[],
  boxes: (piece: PieceId) => Box,
  w: number,
  h: number,
  rng: Rng,
): Buried[] {
  const cols = w > h * 1.15 ? 3 : 2
  const rows = Math.ceil(Math.max(pieces.length, 6) / cols)
  const [cw, ch] = [(w * 0.94) / cols, (h * 0.94) / rows]
  const places = shuffle(
    rng,
    Array.from({ length: cols * rows }, (_, i) => i),
  )
  const most = Math.min(w, h) / 135
  return pieces.map((piece, n) => {
    const at = places[n]
    const { w: bw, h: bh } = boxes(piece)
    const turn = (rng() - 0.5) * 50
    const a = (Math.abs(turn) * Math.PI) / 180
    // It has to fit into its place, turned as it is.
    const [tw, th] = [bw * Math.cos(a) + bh * Math.sin(a), bh * Math.cos(a) + bw * Math.sin(a)]
    const size = Math.min((cw * 0.9) / tw, (ch * 0.86) / th, most)
    const [roomX, roomY] = [cw - tw * size, ch - th * size]
    const x = w * 0.03 + ((at % cols) + 0.5) * cw + (rng() - 0.5) * roomX * 0.7
    const y = h * 0.03 + (Math.floor(at / cols) + 0.5) * ch + (rng() - 0.5) * roomY * 0.7
    const [c, s] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)]
    const points = Array.from({ length: ACROSS * DOWN }, (_, i) => {
      const [px, py] = [
        (((i % ACROSS) + 0.5) / ACROSS - 0.5) * bw * size * 0.9,
        ((Math.floor(i / ACROSS) + 0.5) / DOWN - 0.5) * bh * size * 0.9,
      ]
      return { x: x + px * c - py * s, y: y + px * s + py * c, clear: false }
    })
    return { piece, x, y, size, turn, points }
  })
}

/** A stroke of the brush from one place to another. Tells which pieces have come to light with it. */
export function uncover(
  buried: readonly Buried[],
  [x0, y0]: readonly [number, number],
  [x1, y1]: readonly [number, number],
  wide: number,
): PieceId[] {
  const long = (x1 - x0) ** 2 + (y1 - y0) ** 2
  const out: PieceId[] = []
  for (const one of buried) {
    if (isOut(one)) continue
    for (const point of one.points) {
      const t =
        long === 0 ? 0 : Math.min(1, Math.max(0, ((point.x - x0) * (x1 - x0) + (point.y - y0) * (y1 - y0)) / long))
      if (Math.hypot(point.x - x0 - t * (x1 - x0), point.y - y0 - t * (y1 - y0)) < wide) point.clear = true
    }
    if (isOut(one)) out.push(one.piece)
  }
  return out
}
export const isOut = ({ points }: Buried): boolean =>
  points.filter(({ clear }) => clear).length >= points.length * ENOUGH

/** Dry sand with ripples of the wind, small stones and a shell here and there. */
export function paintSand(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  seed: number,
  buried: readonly Buried[],
  boxes: (piece: PieceId) => Box,
): void {
  const rng = seededRng(seed)
  ctx.globalCompositeOperation = 'source-over'
  const low = ctx.createLinearGradient(0, 0, 0, h)
  low.addColorStop(0, '#f3d9a0')
  low.addColorStop(1, '#e5bd78')
  ctx.fillStyle = low
  ctx.fillRect(0, 0, w, h)
  ctx.lineCap = 'round'
  for (let y = 14; y < h + 20; y += 24) {
    ctx.strokeStyle = 'rgba(196, 150, 84, 0.28)'
    ctx.lineWidth = 2.4
    const [shift, lift] = [rng() * 6, rng() * 10]
    ctx.beginPath()
    for (let x = -10; x <= w + 10; x += 12) ctx.lineTo(x, y + lift + Math.sin(x / 38 + shift) * 5)
    ctx.stroke()
  }
  // Where something lies, the sand is a little higher: lit from above, and darker below.
  for (const { piece, x, y, size, turn } of buried) {
    const { w: bw, h: bh } = boxes(piece)
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate((turn * Math.PI) / 180)
    ctx.scale((bw * size) / 2, (bh * size) / 2)
    const hump = ctx.createRadialGradient(-0.12, -0.3, 0, 0, 0, 1.05)
    hump.addColorStop(0, 'rgba(255, 246, 214, 0.95)')
    hump.addColorStop(0.62, 'rgba(244, 216, 158, 0.75)')
    hump.addColorStop(0.9, 'rgba(182, 132, 68, 0.4)')
    hump.addColorStop(1, 'rgba(182, 132, 68, 0)')
    ctx.fillStyle = hump
    ctx.beginPath()
    ctx.arc(0, 0, 1.05, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  for (let i = 0; i < (w * h) / 190; i++) {
    ctx.fillStyle = rng() < 0.5 ? 'rgba(255, 246, 216, 0.75)' : 'rgba(168, 120, 60, 0.42)'
    const size = 0.7 + rng() * 1.3
    ctx.fillRect(rng() * w, rng() * h, size, size)
  }
  for (let i = 0; i < 9; i++) {
    const [x, y, r] = [rng() * w, rng() * h, 3.5 + rng() * 5]
    ctx.fillStyle = 'rgba(120, 84, 40, 0.28)'
    ctx.beginPath()
    ctx.ellipse(x + 1.5, y + 2.5, r * 1.2, r * 0.8, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = ['#b9aa94', '#cdbfa8', '#a39785'][i % 3]
    ctx.beginPath()
    ctx.ellipse(x, y, r * 1.2, r * 0.8, rng(), 0, Math.PI * 2)
    ctx.fill()
  }
}

/** The sand is gone where the brush has been, and lies a little higher along the edge. */
export function brushAway(
  ctx: CanvasRenderingContext2D,
  from: readonly [number, number],
  to: readonly [number, number],
  wide: number,
): void {
  const line = () => {
    ctx.beginPath()
    ctx.moveTo(...from)
    ctx.lineTo(to[0] + 0.01, to[1])
    ctx.stroke()
  }
  ctx.lineCap = 'round'
  ctx.globalCompositeOperation = 'source-atop'
  ctx.strokeStyle = '#c99a55'
  ctx.lineWidth = wide * 2 + 9
  line()
  ctx.globalCompositeOperation = 'destination-out'
  ctx.strokeStyle = '#000'
  ctx.lineWidth = wide * 2
  line()
}
