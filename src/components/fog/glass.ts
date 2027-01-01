/**
 * The misted glass: a canvas in front of the picture of the garden. Where a finger has been, it is clear.
 * Everything drawn is kept as well, so that it is still there when the window changes its size.
 */
import { seededRng } from '../../lib/random'
import type { Pt } from '../../tracing/geometry'

/** How wide a small fingertip wipes, in hundredths of the writing box. */
const TIP = 11
/** More pixels than this to one on the screen are not seen in a mist. */
const SHARPEST = 2

/** The square in the middle of the glass where letters are written, in pixels of the page. */
export type Box = { x: number; y: number; size: number }

export type Glass = {
  box: Box
  /** Takes the size of the window, and draws everything again. */
  fit: (width: number, height: number) => void
  /** A finger goes from one place to another, both in hundredths of the box. */
  wipe: (from: Pt, to: Pt) => void
  /** A drop runs down from there. */
  drip: (from: Pt) => void
  /** It mists over, all at once or within so many milliseconds. */
  mist: (ms: number) => void
  /** The sun comes out: it clears from here to the edges. */
  clear: (from: Pt, ms: number) => void
  stop: () => void
}

/** The mist by itself: lighter towards the edges, in soft clouds, with tiny drops. */
function mistOf(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, width)
  canvas.height = Math.max(1, height)
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  const rng = seededRng(7)
  const sky = ctx.createLinearGradient(0, 0, 0, height)
  sky.addColorStop(0, '#dbe9f1')
  sky.addColorStop(1, '#bcd2de')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)
  const wide = Math.max(width, height)
  for (let i = 0; i < 46; i++) {
    const x = rng() * width
    const y = rng() * height
    const r = wide * (0.08 + rng() * 0.16)
    const cloud = ctx.createRadialGradient(x, y, 0, x, y, r)
    const white = rng() < 0.6
    cloud.addColorStop(0, white ? 'rgba(255,255,255,0.22)' : 'rgba(150,184,203,0.16)')
    cloud.addColorStop(1, white ? 'rgba(255,255,255,0)' : 'rgba(150,184,203,0)')
    ctx.fillStyle = cloud
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }
  for (let i = 0; i < 260; i++) {
    const r = wide * (0.0012 + rng() * 0.0028)
    const x = rng() * width
    const y = rng() * height
    ctx.fillStyle = 'rgba(255,255,255,0.5)'
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(95,136,160,0.28)'
    ctx.beginPath()
    ctx.arc(x + r * 0.3, y + r * 0.35, r * 0.6, 0, Math.PI * 2)
    ctx.fill()
  }
  return canvas
}

export function makeGlass(canvas: HTMLCanvasElement): Glass {
  const ctx = canvas.getContext('2d')
  const box: Box = { x: 0, y: 0, size: 100 }
  let dots = 1
  let mist: HTMLCanvasElement | null = null
  /** What has been wiped since it was last misted over. */
  let wiped: [Pt, Pt][] = []
  let open = false
  let frame = 0

  const at = ({ x, y }: Pt): [number, number] => [
    (box.x + (x / 100) * box.size) * dots,
    (box.y + (y / 100) * box.size) * dots,
  ]
  const cover = (strength = 1) => {
    if (!ctx || !mist) return
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = strength
    ctx.drawImage(mist, 0, 0)
    ctx.globalAlpha = 1
  }
  const line = (from: Pt, to: Pt, width: number, strength: number) => {
    if (!ctx) return
    const [ax, ay] = at(from)
    const [bx, by] = at(to)
    ctx.globalCompositeOperation = 'destination-out'
    ctx.strokeStyle = `rgba(0,0,0,${strength})`
    ctx.lineCap = 'round'
    ctx.lineWidth = (width / 100) * box.size * dots
    ctx.beginPath()
    ctx.moveTo(ax, ay)
    // A tap leaves a round spot.
    ctx.lineTo(bx + (ax === bx && ay === by ? 0.01 : 0), by)
    ctx.stroke()
  }
  const wipe = (from: Pt, to: Pt) => {
    line(from, to, TIP * 1.35, 0.35)
    line(from, to, TIP, 1)
  }
  /** Calls `step` with 0 to 1 for so many milliseconds. Whatever was going on before is over. */
  const run = (ms: number, step: (t: number) => void) => {
    cancelAnimationFrame(frame)
    if (ms <= 0) {
      step(1)
      return
    }
    const began = performance.now()
    const next = () => {
      const t = Math.min(1, (performance.now() - began) / ms)
      step(t)
      if (t < 1) frame = requestAnimationFrame(next)
    }
    frame = requestAnimationFrame(next)
  }

  return {
    box,
    fit: (width, height) => {
      dots = Math.min(SHARPEST, window.devicePixelRatio || 1)
      canvas.width = Math.round(width * dots)
      canvas.height = Math.round(height * dots)
      box.size = Math.min(width, height) * 0.94
      box.x = (width - box.size) / 2
      box.y = (height - box.size) / 2
      mist = mistOf(canvas.width, canvas.height)
      cancelAnimationFrame(frame)
      if (open) return
      cover()
      for (const [from, to] of wiped) wipe(from, to)
    },
    wipe: (from, to) => {
      wiped.push([from, to])
      wipe(from, to)
    },
    drip: (from) => {
      const long = 9 + Math.random() * 12
      let last = from
      run(900, (t) => {
        const to = { x: from.x, y: from.y + long * t * (2 - t) }
        line(last, to, 2.2, 0.9)
        last = to
      })
    },
    mist: (ms) => {
      wiped = []
      open = false
      run(ms, (t) => cover(t === 1 ? 1 : 0.07 + t * 0.12))
    },
    clear: (from, ms) => {
      wiped = []
      open = true
      const [x, y] = at(from)
      const far = Math.hypot(Math.max(x, canvas.width - x), Math.max(y, canvas.height - y)) * 1.35
      run(ms, (t) => {
        if (!ctx) return
        if (t === 1) {
          ctx.clearRect(0, 0, canvas.width, canvas.height)
          return
        }
        const r = Math.max(1, far * t)
        const sun = ctx.createRadialGradient(x, y, r * 0.6, x, y, r)
        sun.addColorStop(0, 'rgba(0,0,0,1)')
        sun.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.globalCompositeOperation = 'destination-out'
        ctx.fillStyle = sun
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
      })
    },
    stop: () => cancelAnimationFrame(frame),
  }
}
