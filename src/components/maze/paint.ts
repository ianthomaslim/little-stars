/**
 * What is painted over the maze while she plays: the footprints, and the dark
 * of the night with the light of the lantern in it. Both are canvases. There
 * may be hundreds of footprints, and the light moves with every step.
 */
import type { Point } from '../../games/mazeGrid'

const canvasOf = (canvas: HTMLCanvasElement, width: number, height: number): CanvasRenderingContext2D | null => {
  canvas.width = Math.max(1, Math.round(width))
  canvas.height = Math.max(1, Math.round(height))
  return canvas.getContext('2d')
}

/** One step: where, and which way it goes. */
export type Print = Point & { dx: number; dy: number }

/** Steps are so far apart, in cells. */
export const PRINT_EVERY = 0.26

/** What is left behind: the prints of paws, or, in the air, a dotted line. */
export type Feet = 'paws' | 'dots'

const PAW = [
  [0.052, -0.046],
  [0.07, 0],
  [0.052, 0.046],
]

/** Footprints, left and right in turn. */
export class Prints {
  private ctx: CanvasRenderingContext2D | null
  private cell: number
  private colour: string
  private feet: Feet
  private count = 0

  constructor(canvas: HTMLCanvasElement, cols: number, rows: number, cell: number, colour: string, feet: Feet) {
    const fine = Math.min(2, window.devicePixelRatio || 1)
    this.cell = cell * fine
    this.ctx = canvasOf(canvas, cols * this.cell, rows * this.cell)
    this.colour = colour
    this.feet = feet
  }

  add({ x, y, dx, dy }: Print): void {
    const { ctx, cell } = this
    if (!ctx) return
    const side = this.count++ % 2 ? 1 : -1
    ctx.save()
    ctx.translate(x * cell, y * cell)
    ctx.rotate(Math.atan2(dy, dx))
    ctx.scale(cell, cell)
    ctx.fillStyle = this.colour
    ctx.beginPath()
    if (this.feet === 'dots') {
      ctx.ellipse(0, 0, 0.042, 0.034, 0, 0, Math.PI * 2)
      ctx.fill()
    } else {
      ctx.translate(0, side * 0.085)
      ctx.ellipse(-0.012, 0, 0.042, 0.05, 0, 0, Math.PI * 2)
      for (const [tx, ty] of PAW) {
        ctx.moveTo(tx + 0.02, ty)
        ctx.ellipse(tx, ty, 0.021, 0.018, 0, 0, Math.PI * 2)
      }
      ctx.fill()
    }
    ctx.restore()
  }
}

/** Dark blue, and never quite black: everything can still be made out a little. */
const DARK = 'rgba(17, 22, 66, 0.9)'
/** The dark is soft anyway: painted at half the size it costs a quarter. */
const COARSE = 0.5

export type Light = Point & {
  /** In cells. */ reach: number
  /** How bright in the middle, from 0 to 1. */ bright: number
}

/** The night. What was lit once stays a little visible. */
export class Night {
  private ctx: CanvasRenderingContext2D | null
  private seen: HTMLCanvasElement
  private cell: number
  private left: number
  private top: number

  /** `left` and `top` say where the maze begins on the canvas. */
  constructor(canvas: HTMLCanvasElement, width: number, height: number, cell: number, left: number, top: number) {
    this.ctx = canvasOf(canvas, width * COARSE, height * COARSE)
    this.seen = document.createElement('canvas')
    this.cell = cell * COARSE
    this.left = left * COARSE
    this.top = top * COARSE
    const dark = canvasOf(this.seen, width * COARSE, height * COARSE)
    if (!dark) return
    dark.fillStyle = DARK
    dark.fillRect(0, 0, this.seen.width, this.seen.height)
    dark.globalCompositeOperation = 'destination-out'
  }

  private shine(ctx: CanvasRenderingContext2D, { x, y, reach, bright }: Light): void {
    const [cx, cy, r] = [this.left + x * this.cell, this.top + y * this.cell, reach * this.cell]
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
    glow.addColorStop(0, `rgba(0, 0, 0, ${bright})`)
    glow.addColorStop(0.55, `rgba(0, 0, 0, ${bright * 0.86})`)
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
  }

  /** From now on there is a little light here. */
  remember(light: Light): void {
    const ctx = this.seen.getContext('2d')
    if (ctx) this.shine(ctx, light)
  }

  draw(lights: readonly Light[]): void {
    const { ctx, seen } = this
    if (!ctx) return
    ctx.globalCompositeOperation = 'copy'
    ctx.drawImage(seen, 0, 0)
    ctx.globalCompositeOperation = 'destination-out'
    for (const light of lights) this.shine(ctx, light)
  }
}
