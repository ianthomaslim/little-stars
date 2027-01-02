/** The kiln: a friendly oven of bricks. Its door shuts, it glows, and then the pot is hard. */
import type { Place } from './potpaint'

const TURN = Math.PI * 2
/** The opening, in the measure of the wheel: half as wide as this, and as high. The pot fits into it at `FITS`. */
const HALF = 0.56
const ARCH = 1.14
export const FITS = 0.94

/** The way round a shape that is straight at the sides and round at the top, standing on y = 0. */
function arch(ctx: CanvasRenderingContext2D, half: number, high: number) {
  ctx.beginPath()
  ctx.moveTo(-half, 0)
  ctx.lineTo(-half, -high + half * 0.9)
  ctx.ellipse(0, -high + half * 0.9, half, half * 0.9, 0, Math.PI, TURN)
  ctx.lineTo(half, 0)
  ctx.closePath()
}

/** The kiln with its dark inside. `heat` from 0 to 1 is how much it glows. */
export function drawKiln(ctx: CanvasRenderingContext2D, { x, y, unit }: Place, heat: number, at: number) {
  ctx.save()
  ctx.translate(x, y + 0.04 * unit)
  ctx.scale(unit, unit)
  // The chimney, and what comes out of it.
  ctx.fillStyle = '#a65a3c'
  ctx.fillRect(0.34, -1.62, 0.2, 0.4)
  ctx.fillStyle = '#8a4630'
  ctx.fillRect(0.31, -1.66, 0.26, 0.07)
  if (heat > 0.05) {
    for (let i = 0; i < 4; i++) {
      const gone = (at / 2400 + i / 4) % 1
      ctx.fillStyle = `rgb(255 255 255 / ${0.5 * heat * (1 - gone)})`
      ctx.beginPath()
      ctx.arc(0.44 + Math.sin(gone * 5 + i) * 0.04, -1.7 - gone * 0.34, 0.04 + gone * 0.07, 0, TURN)
      ctx.fill()
    }
  }
  arch(ctx, 0.78, 1.5)
  const wall = ctx.createLinearGradient(-0.78, 0, 0.78, 0)
  wall.addColorStop(0, '#d98a62')
  wall.addColorStop(0.35, '#e49a70')
  wall.addColorStop(1, '#b56443')
  ctx.fillStyle = wall
  ctx.fill()
  ctx.save()
  ctx.clip()
  ctx.strokeStyle = 'rgb(120 54 32 / 0.34)'
  ctx.lineWidth = 0.011
  ctx.beginPath()
  for (let row = 0; row < 13; row++) {
    const up = -row * 0.118
    ctx.moveTo(-0.8, up)
    ctx.lineTo(0.8, up)
    for (let i = 0; i < 9; i++) {
      const across = -0.8 + (i + (row % 2) * 0.5) * 0.21
      ctx.moveTo(across, up)
      ctx.lineTo(across, up - 0.118)
    }
  }
  ctx.stroke()
  ctx.restore()
  // A row of stones round the opening.
  arch(ctx, HALF + 0.07, ARCH + 0.07)
  ctx.fillStyle = '#f0c39c'
  ctx.fill()
  arch(ctx, HALF, ARCH)
  const inside = ctx.createRadialGradient(0, -0.2, 0.05, 0, -0.4, 1)
  inside.addColorStop(0, heat > 0 ? `rgb(${90 + 165 * heat} ${52 + 130 * heat} ${40 + 20 * heat})` : '#5a3428')
  inside.addColorStop(1, `rgb(${46 + 140 * heat} ${26 + 30 * heat} 24)`)
  ctx.fillStyle = inside
  ctx.fill()
  // Its face.
  ctx.fillStyle = '#2b2a4c'
  const shut = heat > 0.4 || at % 3700 < 130
  for (const side of [-1, 1]) {
    ctx.beginPath()
    if (shut) {
      ctx.strokeStyle = '#2b2a4c'
      ctx.lineWidth = 0.022
      ctx.lineCap = 'round'
      ctx.arc(side * 0.13, -1.33, 0.036, Math.PI * 1.1, Math.PI * 1.9)
      ctx.stroke()
    } else {
      ctx.ellipse(side * 0.13, -1.33, 0.03, 0.038, 0, 0, TURN)
      ctx.fill()
    }
    ctx.fillStyle = 'rgb(255 110 90 / 0.5)'
    ctx.beginPath()
    ctx.ellipse(side * 0.24, -1.285, 0.045, 0.028, 0, 0, TURN)
    ctx.fill()
    ctx.fillStyle = '#2b2a4c'
  }
  ctx.strokeStyle = '#2b2a4c'
  ctx.lineWidth = 0.02
  ctx.beginPath()
  ctx.arc(0, -1.31, 0.05, Math.PI * 0.2, Math.PI * 0.8)
  ctx.stroke()
  ctx.restore()
}

/** Its door, which turns on the left: `closed` from 0 (flat against the wall) to 1. */
export function drawDoor(
  ctx: CanvasRenderingContext2D,
  { x, y, unit }: Place,
  closed: number,
  heat: number,
  at: number,
) {
  ctx.save()
  ctx.translate(x, y + 0.04 * unit)
  ctx.scale(unit, unit)
  // Hinged at the left: open, it points away from the opening.
  ctx.translate(-HALF, 0)
  const wide = -0.34 + closed * 1.34
  ctx.scale(Math.abs(wide) < 0.03 ? 0.03 : wide, 1)
  ctx.translate(HALF, 0)
  arch(ctx, HALF, ARCH)
  ctx.fillStyle = '#5d6480'
  ctx.fill()
  ctx.strokeStyle = '#454b66'
  ctx.lineWidth = 0.035
  ctx.stroke()
  ctx.fillStyle = '#7d86a6'
  for (const [bx, by] of [
    [-0.44, -0.1],
    [0.44, -0.1],
    [-0.44, -0.66],
    [0.44, -0.66],
  ]) {
    ctx.beginPath()
    ctx.arc(bx, by, 0.03, 0, TURN)
    ctx.fill()
  }
  // The round window, with the fire behind it.
  ctx.beginPath()
  ctx.arc(0, -0.6, 0.27, 0, TURN)
  ctx.fillStyle = '#3b4058'
  ctx.fill()
  ctx.beginPath()
  ctx.arc(0, -0.6, 0.22, 0, TURN)
  const glow = ctx.createRadialGradient(0, -0.5, 0.02, 0, -0.6, 0.24)
  glow.addColorStop(0, heat > 0.05 ? `rgb(255 ${170 + 70 * heat} ${90 + 60 * heat})` : '#4a3030')
  glow.addColorStop(1, heat > 0.05 ? `rgb(${120 + 125 * heat} ${50 + 60 * heat} 30)` : '#2e2026')
  ctx.fillStyle = glow
  ctx.fill()
  if (heat > 0.05) {
    ctx.save()
    ctx.clip()
    for (let i = 0; i < 5; i++) {
      const high = (0.15 + 0.07 * Math.sin(at / 130 + i * 1.9)) * heat
      const fx = -0.17 + i * 0.085
      ctx.fillStyle = i % 2 === 0 ? 'rgb(255 236 140 / 0.9)' : 'rgb(255 150 50 / 0.9)'
      ctx.beginPath()
      ctx.moveTo(fx - 0.05, -0.37)
      ctx.quadraticCurveTo(fx - 0.05, -0.37 - high * 0.7, fx + 0.01 * Math.sin(at / 170 + i), -0.4 - high)
      ctx.quadraticCurveTo(fx + 0.05, -0.37 - high * 0.7, fx + 0.05, -0.37)
      ctx.fill()
    }
    ctx.restore()
  }
  ctx.fillStyle = '#ffc94a'
  ctx.beginPath()
  ctx.roundRect(0.3, -0.34, 0.16, 0.07, 0.035)
  ctx.fill()
  ctx.restore()
}
