/** Rain and snow on a canvas, over the scene of the Weather Maker. */
import { sizeOf, isStorm, type Weather } from './weather'

/** The hills begin here, as a share of the picture from the top: above is the sky of `weather.ts`. */
export const HILLS = 0.64
const MOST = 520

type Bit = { x: number; y: number; to: number; snow: boolean; size: number; sway: number }
type Splash = { x: number; y: number; age: number }

export class Falling {
  private bits: Bit[] = []
  private splashes: Splash[] = []
  private due = 0
  private clear = true

  /** Sides in pixels; `calm` for whoever wants less to move. */
  draw(ctx: CanvasRenderingContext2D, w: number, h: number, now: Weather, dt: number, calm: boolean): void {
    const unit = Math.min(w, h)
    const snow = now.heat === 'cold'
    for (const cloud of now.clouds) {
      if (!cloud.falls) continue
      this.due += dt * (snow ? 34 : isStorm(cloud) ? 260 : 170) * (calm ? 0.35 : 1)
      for (; this.due >= 1; this.due--) {
        if (this.bits.length >= MOST) continue
        const half = unit * 0.13 * sizeOf(cloud)
        this.bits.push({
          x: cloud.x * w + (Math.random() * 2 - 1) * half,
          y: cloud.y * HILLS * h + unit * 0.06,
          to: h * (0.73 + Math.random() * 0.25),
          snow,
          size: unit * (0.006 + Math.random() * 0.006),
          sway: Math.random() * 6,
        })
      }
    }
    if (!this.bits.length && !this.splashes.length) {
      if (!this.clear) ctx.clearRect(0, 0, w, h)
      this.clear = true
      return
    }
    this.clear = false
    ctx.clearRect(0, 0, w, h)
    const side = now.wind * h * 0.4

    ctx.lineCap = 'round'
    ctx.strokeStyle = now.night ? 'rgb(170 205 245 / 0.8)' : 'rgb(48 128 208 / 0.8)'
    ctx.lineWidth = Math.max(1.6, unit * 0.008)
    ctx.beginPath()
    for (const bit of this.bits) {
      if (bit.snow) continue
      bit.x += side * dt
      bit.y += h * 1.5 * dt
      const long = unit * 0.035
      ctx.moveTo(bit.x, bit.y)
      ctx.lineTo(bit.x - (side / (h * 1.5)) * long, bit.y - long)
      if (bit.y >= bit.to && Math.random() < 0.4) this.splashes.push({ x: bit.x, y: bit.to, age: 0 })
    }
    for (const one of this.splashes) {
      one.age += dt
      const wide = unit * (0.006 + one.age * 0.09)
      ctx.moveTo(one.x - wide, one.y)
      ctx.ellipse(one.x, one.y, wide, wide * 0.4, 0, Math.PI, Math.PI * 2)
    }
    ctx.stroke()
    this.splashes = this.splashes.filter(({ age }) => age < 0.18)

    ctx.fillStyle = '#fff'
    ctx.beginPath()
    for (const bit of this.bits) {
      if (!bit.snow) continue
      bit.sway += dt * 2
      bit.x += (side * 0.6 + Math.cos(bit.sway) * unit * 0.05) * dt
      bit.y += h * 0.24 * dt
      ctx.moveTo(bit.x + bit.size, bit.y)
      ctx.arc(bit.x, bit.y, bit.size, 0, Math.PI * 2)
    }
    ctx.fill()
    this.bits = this.bits.filter((bit) => bit.y < bit.to)
  }
}
