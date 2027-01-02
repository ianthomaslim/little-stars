/**
 * How a pot looks: round, lit from the left, and turning. Every dot of it on the screen is looked up on its skin,
 * which is the paint laid out flat, once round from left to right and from the rim down to the foot.
 */
import { GLAZES, kindOf, REACH, widthAt, type Glaze, type Kind, type Mark, type Pot } from './pots'

const TURN = Math.PI * 2
/** How far she looks down on it: a circle is this much flatter than it is wide. */
export const TILT = 0.2
/** Shining wet on the wheel, pale and dull when it has dried, and glazed when it has been in the kiln. */
export type Look = 'wet' | 'dry' | 'fired'
const CLAY: Record<Look, [number, number, number]> = {
  wet: [176, 134, 108],
  dry: [232, 211, 184],
  fired: [245, 232, 210],
}

/* ---------------------------------------------- the skin */

export type Skin = {
  ctx: CanvasRenderingContext2D
  /** Two halves of one picture: across, once round the pot, down, from the rim to the foot. */
  w: number
  h: number
  pixels: Uint8ClampedArray
}

export function makeSkin(w: number, h: number): Skin | null {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  return ctx && { ctx, w, h, pixels: new Uint8ClampedArray(w * h * 4) }
}

const fresh = ({ ctx, w, h }: Skin): Uint8ClampedArray => ctx.getImageData(0, 0, w, h).data

/** The same little marks in the clay every time: from a number, always the same one between 0 and 1. */
const chance = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453
  return x - Math.floor(x)
}

function bare({ ctx, w, h }: Skin, look: Look) {
  const [r, g, b] = CLAY[look]
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.globalAlpha = 1
  ctx.fillStyle = `rgb(${r} ${g} ${b})`
  ctx.fillRect(0, 0, w, h)
  if (look === 'wet') {
    // What fingers leave behind: lines round it, lighter and darker by turns, and stronger on one side.
    for (let i = 0; i < 46; i++) {
      const y = ((i + chance(i)) / 46) * h
      const from = chance(i + 50) * w
      ctx.fillStyle = i % 2 === 0 ? 'rgb(255 236 214 / 0.13)' : 'rgb(70 38 20 / 0.12)'
      const long = (0.3 + chance(i + 90) * 0.5) * w
      for (const back of [0, w]) {
        ctx.beginPath()
        ctx.ellipse(from + long / 2 - back, y, long / 2, h * (0.006 + 0.012 * chance(i + 130)), 0, 0, TURN)
        ctx.fill()
      }
    }
  }
  // Specks, by which the turning can be seen.
  const dark = { wet: 'rgb(66 36 20 / 0.34)', dry: 'rgb(150 108 70 / 0.34)', fired: 'rgb(148 106 66 / 0.3)' }[look]
  ctx.fillStyle = dark
  for (let i = 0; i < 90; i++) {
    const size = (0.0016 + chance(i + 7) * 0.0026) * w
    ctx.beginPath()
    ctx.ellipse(chance(i) * w, chance(i + 300) * h, size, size * 1.1, 0, 0, TURN)
    ctx.fill()
  }
}

/** Stamps, one wide to each side of their middle and one high. */
const SHAPES: Record<'star' | 'heart' | 'flower' | 'leaf', (ctx: CanvasRenderingContext2D) => void> = {
  star: (ctx) => {
    for (let i = 0; i < 10; i++) {
      const [a, far] = [(i / 10) * TURN - TURN / 4, i % 2 === 0 ? 1 : 0.46]
      ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * far, Math.sin(a) * far)
    }
    ctx.closePath()
  },
  heart: (ctx) => {
    ctx.moveTo(0, 0.95)
    ctx.bezierCurveTo(-1.5, -0.1, -0.85, -1.15, 0, -0.45)
    ctx.bezierCurveTo(0.85, -1.15, 1.5, -0.1, 0, 0.95)
  },
  flower: (ctx) => {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TURN - TURN / 4
      const [x, y] = [Math.cos(a) * 0.58, Math.sin(a) * 0.58]
      ctx.moveTo(x + 0.44, y)
      ctx.arc(x, y, 0.44, 0, TURN)
    }
  },
  leaf: (ctx) => {
    ctx.moveTo(-0.95, 0.6)
    ctx.quadraticCurveTo(-0.7, -0.95, 0.95, -0.75)
    ctx.quadraticCurveTo(0.9, 0.95, -0.95, 0.6)
  },
}

/** One thing that is painted, or only what came to it: from the point `from` on. */
export function drawMark(skin: Skin, { h, r }: Pot, { c, t, p }: Mark, from = 0) {
  const { ctx, w: wide, h: high } = skin
  ctx.globalAlpha = 1
  ctx.fillStyle = GLAZES[c]
  ctx.strokeStyle = GLAZES[c]
  if (t === 'dip') {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.fillRect(0, 0, wide, high)
    return
  }
  const reach = REACH[t]
  /** So much of the skin is one in the measure of the wheel: where the pot is thin, it is drawn out sideways. */
  const across = (v: number) => wide / (TURN * widthAt(r, v))
  /** And where its wall leans, there is more of it than its height says. */
  const upward = (v: number) => high / h / Math.hypot(1, (widthAt(r, v + 0.025) - widthAt(r, v - 0.025)) / (0.05 * h))
  if (t !== 'thin' && t !== 'thick') {
    for (let i = from; i < p.length; i += 2) {
      const [turn, v] = [p[i] - Math.floor(p[i]), p[i + 1]]
      const sx = across(v) * reach
      for (const k of [-1, 0, 1]) {
        const x = (turn + k) * wide
        if (x < -sx || x > wide + sx) continue
        ctx.setTransform(sx, 0, 0, upward(v) * reach, x, (1 - v) * high)
        ctx.fillStyle = GLAZES[c]
        ctx.beginPath()
        if (t === 'dot') ctx.arc(0, 0, 1, 0, TURN)
        else SHAPES[t](ctx)
        ctx.fill()
        if (t === 'flower') {
          ctx.fillStyle = c === 'yellow' || c === 'white' || c === 'orange' ? '#a35a1e' : '#ffe066'
          ctx.beginPath()
          ctx.arc(0, 0, 0.3, 0, TURN)
          ctx.fill()
        } else if (t === 'leaf') {
          ctx.strokeStyle = 'rgb(255 255 255 / 0.45)'
          ctx.lineWidth = 0.09
          ctx.beginPath()
          ctx.moveTo(-0.8, 0.5)
          ctx.quadraticCurveTo(0, 0.2, 0.62, -0.5)
          ctx.stroke()
        }
      }
    }
    return
  }
  ctx.lineCap = 'round'
  const start = Math.max(0, from - 2)
  for (let i = start; i < p.length; i += 2) {
    const [ax, av] = [p[i], p[i + 1]]
    const [bx, bv] = i + 3 < p.length ? [p[i + 2], p[i + 3]] : [ax, av]
    if (i + 3 >= p.length && p.length > 2) break
    // Up and down the pot changes its width, and the brush must stay as broad as it is.
    const parts = Math.max(1, Math.ceil(Math.abs(bv - av) / 0.05))
    for (let n = 0; n < parts; n++) {
      const [x0, v0] = [ax + ((bx - ax) * n) / parts, av + ((bv - av) * n) / parts]
      const [x1, v1] = [ax + ((bx - ax) * (n + 1)) / parts, av + ((bv - av) * (n + 1)) / parts]
      const sx = across((v0 + v1) / 2)
      const sy = upward((v0 + v1) / 2)
      const edge = (reach * sx) / wide
      const most = Math.min(Math.max(x0, x1), Math.min(x0, x1) + 1)
      const least = Math.min(x0, x1)
      for (let k = Math.floor(least - edge); k <= Math.floor(most + edge); k++) {
        ctx.setTransform(sx, 0, 0, sy, 0, 0)
        ctx.lineWidth = reach * 2
        ctx.beginPath()
        // Once round is enough, however often the finger went on.
        ctx.moveTo(((least - k) * wide) / sx, ((1 - (x0 <= x1 ? v0 : v1)) * high) / sy)
        ctx.lineTo(((most - k) * wide) / sx + 1e-4, ((1 - (x0 <= x1 ? v1 : v0)) * high) / sy)
        ctx.stroke()
      }
    }
  }
}

/** The whole skin from the beginning. */
export function paintSkin(skin: Skin, pot: Pot, look: Look) {
  bare(skin, look)
  for (const mark of pot.paint) drawMark(skin, pot, mark)
  skin.pixels = fresh(skin)
}

/** After something was added to it. */
export const refresh = (skin: Skin) => void (skin.pixels = fresh(skin))

/* ---------------------------------------------- the pot itself */

/** Where it stands: the middle of its foot, and how many dots one in the measure of the wheel is. */
export type Place = { x: number; y: number; unit: number }

/** The part of the skin that is under a finger: how far round it lies and how high, or nothing beside the pot. */
export function touched(pot: Pot, { x, y, unit }: Place, turn: number, at: [number, number]) {
  const [X, Y] = [(at[0] - x) / unit, (y - at[1]) / unit]
  let v = Y / pot.h
  let width = widthAt(pot.r, v)
  for (let i = 0; i < 5; i++) {
    v = (Y + TILT * Math.sqrt(Math.max(0, width * width - X * X))) / pot.h
    width = widthAt(pot.r, v)
  }
  const beside = Math.abs(X) > width
  const round = Math.asin(Math.min(1, Math.max(-1, X / width))) / TURN
  return { across: X, up: Y, v, width, beside, turn: turn + round }
}

let scratch: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; image: ImageData } | null = null

function paper(w: number, h: number) {
  if (!scratch || scratch.canvas.width < w || scratch.canvas.height < h) {
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(w, scratch?.canvas.width ?? 0)
    canvas.height = Math.max(h, scratch?.canvas.height ?? 0)
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    scratch = { canvas, ctx, image: ctx.createImageData(canvas.width, canvas.height) }
  }
  return scratch
}

/** Where the light comes from: the left, above, and behind her. */
const LIGHT = [-0.5, 0.46, 0.73]
const SHINE: Record<Look, number> = { wet: 70, dry: 0, fired: 150 }
/** How bright it is in the shade, and how much the light adds to that. */
const SHADE: Record<Look, [number, number]> = { wet: [0.5, 0.56], dry: [0.62, 0.46], fired: [0.56, 0.52] }

/** The inside, as far as it can be seen: the far wall is lit, the near one and the bottom are in the dark. */
function hollow(ctx: CanvasRenderingContext2D, rx: number, ry: number, y: number, [r, g, b]: number[], deep: number) {
  const light = ctx.createLinearGradient(-rx, 0, rx, 0)
  const dark = (by: number) => `rgb(${r * by} ${g * by} ${b * by})`
  light.addColorStop(0, dark(0.42))
  light.addColorStop(0.55, dark(0.62))
  light.addColorStop(1, dark(0.86))
  ctx.fillStyle = light
  ctx.beginPath()
  ctx.ellipse(0, y, rx, ry, 0, 0, TURN)
  ctx.fill()
  const down = ctx.createRadialGradient(0, y + ry * 0.35, 0, 0, y + ry * 0.35, rx)
  down.addColorStop(0, `rgb(40 20 12 / ${0.62 * deep})`)
  down.addColorStop(0.75, `rgb(40 20 12 / ${0.3 * deep})`)
  down.addColorStop(1, 'rgb(40 20 12 / 0)')
  ctx.fillStyle = down
  ctx.fill()
}

/** The colour the pot was dipped into: that is how it is inside, too. */
const dipped = ({ paint }: Pot): Glaze | undefined => paint.findLast(({ t }) => t === 'dip')?.c
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

/** What is in it is drawn between its inside and its front: `fill` is told where the opening is. */
type Fill = (ctx: CanvasRenderingContext2D, rx: number, ry: number, y: number) => void

export function drawPot(
  ctx: CanvasRenderingContext2D,
  pot: Pot,
  skin: Skin,
  { x, y, unit }: Place,
  turn: number,
  look: Look,
  fill?: Fill,
) {
  const { h, r } = pot
  const widest = Math.max(...r)
  const half = Math.ceil(widest * unit) + 2
  const top = Math.ceil(h * unit) + 2
  const below = Math.ceil(TILT * widest * unit) + 3
  const [w, tall] = [half * 2, top + below]
  const sheet = paper(w, tall)
  if (!sheet) return
  const { image } = sheet
  const out = image.data
  const line = image.width * 4
  // The widths and how steep it is there, from the foot to the rim, in small steps.
  const steps = 400
  const widths = new Float32Array(steps + 1)
  for (let i = 0; i <= steps; i++) widths[i] = widthAt(r, i / steps)
  const { pixels, w: sw, h: sh } = skin
  const shine = SHINE[look]
  const [shade, glow] = SHADE[look]
  const begin = ((turn % 1) + 1) % 1
  const guess = new Float32Array(w).fill(1)
  const step = 1 / (unit * h)
  const body = h * unit
  const apart = (sh / body) * 0.27
  for (let row = 0; row < tall; row++) {
    const Y = (top - row - 0.5) / unit
    let o = row * line
    for (let column = 0; column < w; column++, o += 4) {
      const X = (column + 0.5 - half) / unit
      let v = guess[column] - step
      let width = 0
      for (let i = 0; i < 2; i++) {
        width = widths[v <= 0 ? 0 : v >= 1 ? steps : (v * steps) | 0]
        const deep = width * width - X * X
        v = (Y + (deep > 0 ? TILT * Math.sqrt(deep) : 0)) / h
      }
      guess[column] = v < 0 ? 0 : v > 1 ? 1 : v
      const at = v <= 0 ? 0 : v >= 1 ? steps : (v * steps) | 0
      width = widths[at]
      const edge = Math.min((width - Math.abs(X)) * unit + 0.5, v * body + 0.5, (1 - v) * body + 1.5)
      if (edge <= 0) {
        out[o + 3] = 0
        continue
      }
      const u = X / width > 1 ? 1 : X / width < -1 ? -1 : X / width
      const front = Math.sqrt(1 - u * u)
      const steep = ((widths[Math.min(steps, at + 5)] - widths[Math.max(0, at - 5)]) * steps) / (10 * h)
      const flat = 1 / Math.sqrt(1 + steep * steep)
      const lit = (u * LIGHT[0] + front * LIGHT[2] - steep * LIGHT[1]) * flat
      let bright = shade + glow * (lit > 0 ? lit : 0)
      // Close to the wheel there is less light.
      if (v < 0.12) bright *= 0.84 + 1.33 * (v < 0 ? 0 : v)
      const glint = lit > 0.86 && shine > 0 ? ((lit - 0.86) / 0.14) ** 3 * shine : 0
      let along = begin + Math.asin(u) / TURN
      along -= Math.floor(along)
      // Of two places in the skin, a little above and a little below, so that the edges of the paint are smooth.
      const down = (1 - v) * sh
      const beside = Math.min(sw - 1, (along * sw) | 0)
      const one = (Math.min(sh - 1, Math.max(0, (down - apart) | 0)) * sw + beside) * 4
      const two = (Math.min(sh - 1, Math.max(0, (down + apart) | 0)) * sw + beside) * 4
      const by = bright / 2
      out[o] = (pixels[one] + pixels[two]) * by + glint
      out[o + 1] = (pixels[one + 1] + pixels[two + 1]) * by + glint
      out[o + 2] = (pixels[one + 2] + pixels[two + 2]) * by + glint
      out[o + 3] = edge >= 1 ? 255 : edge * 255
    }
  }
  // Nothing of a bigger pot may be left beside it.
  sheet.ctx.clearRect(0, 0, w + 4, tall + 4)
  sheet.ctx.putImageData(image, 0, 0, 0, 0, w, tall)
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.drawImage(sheet.canvas, 0, 0, w, tall, -half, -top, w, tall)
  // The rim, and what is seen over it.
  const colour = dipped(pot)
  const inside = colour ? rgb(GLAZES[colour]) : CLAY[look]
  const rim = r[r.length - 1]
  const wall = Math.min(0.036, rim * 0.2)
  const [rx, ry, up] = [rim * unit, TILT * rim * unit, -h * unit]
  const lip = ctx.createLinearGradient(-rx, 0, rx, 0)
  const tone = (by: number) => `rgb(${inside.map((n) => Math.min(255, n * by)).join(' ')})`
  lip.addColorStop(0, tone(1.04))
  lip.addColorStop(0.35, tone(1.12))
  lip.addColorStop(1, tone(0.8))
  ctx.fillStyle = lip
  ctx.beginPath()
  ctx.ellipse(0, up, rx, ry, 0, 0, TURN)
  ctx.fill()
  const [ix, iy] = [(rim - wall) * unit, (rim - wall) * unit * TILT]
  hollow(ctx, ix, iy, up, inside, Math.min(1, h / rim / 1.1))
  if (fill) {
    // It comes out of the opening, and stays behind the wall that is in front.
    ctx.beginPath()
    ctx.rect(-unit * 3, up - unit * 4, unit * 6, unit * 4)
    ctx.ellipse(0, up, ix, iy, 0, 0, Math.PI)
    ctx.clip()
    fill(ctx, ix, iy, up)
  }
  ctx.restore()
}

/** How high what is in it stands over the rim, so that a picture of it has room for that. */
export const ABOVE: Record<Kind, number> = { vase: 0.42, bowl: 0.2, plate: 0.34, cup: 0.3, jar: 0.16 }

/* ---------------------------------------------- the wheel */

export function drawWheel(ctx: CanvasRenderingContext2D, { x, y, unit }: Place, turn: number) {
  const [rx, ry, thick] = [0.64 * unit, 0.64 * TILT * unit, 0.055 * unit]
  ctx.save()
  ctx.translate(x, y)
  // The pillar it turns on.
  ctx.fillStyle = '#7d5a45'
  ctx.fillRect(-0.1 * unit, ry * 0.4, 0.2 * unit, unit)
  ctx.fillStyle = 'rgb(0 0 0 / 0.18)'
  ctx.fillRect(0.01 * unit, ry * 0.4, 0.09 * unit, unit)
  const side = ctx.createLinearGradient(-rx, 0, rx, 0)
  side.addColorStop(0, '#a9754c')
  side.addColorStop(0.3, '#c08a5d')
  side.addColorStop(1, '#7c5032')
  ctx.fillStyle = side
  ctx.beginPath()
  ctx.ellipse(0, thick, rx, ry, 0, 0, Math.PI)
  ctx.lineTo(-rx, 0)
  ctx.ellipse(0, 0, rx, ry, 0, Math.PI, TURN)
  ctx.fill()
  const wood = ctx.createLinearGradient(-rx, 0, rx, 0)
  wood.addColorStop(0, '#dca877')
  wood.addColorStop(1, '#bb8453')
  ctx.fillStyle = wood
  ctx.beginPath()
  ctx.ellipse(0, 0, rx, ry, 0, 0, TURN)
  ctx.fill()
  ctx.strokeStyle = 'rgb(110 66 34 / 0.35)'
  ctx.lineWidth = Math.max(1, unit * 0.006)
  for (const far of [0.9, 0.7]) {
    ctx.beginPath()
    ctx.ellipse(0, 0, rx * far, ry * far, 0, 0, TURN)
    ctx.stroke()
  }
  // Dots near its edge: they show that it turns.
  ctx.fillStyle = '#8f5b33'
  for (let i = 0; i < 8; i++) {
    const a = (i / 8 - turn) * TURN
    ctx.beginPath()
    ctx.ellipse(Math.sin(a) * rx * 0.8, Math.cos(a) * ry * 0.8, unit * 0.022, unit * 0.022 * 0.5, 0, 0, TURN)
    ctx.fill()
  }
  ctx.restore()
}

/** The shadow under it. */
export function drawShadow(ctx: CanvasRenderingContext2D, pot: Pot, { x, y, unit }: Place) {
  ctx.save()
  ctx.translate(x + unit * 0.035, y)
  ctx.fillStyle = 'rgb(60 30 15 / 0.24)'
  ctx.beginPath()
  ctx.ellipse(0, 0, (pot.r[0] + 0.05) * unit, (pot.r[0] + 0.05) * TILT * unit, 0, 0, TURN)
  ctx.fill()
  ctx.restore()
}

/* ---------------------------------------------- what is in it */

export type Pictures = Partial<Record<(typeof FILLED)[number], HTMLImageElement>>
/** The pictures that are needed for what comes into a finished pot. */
export const FILLED = ['tulip', 'sunflower', 'rose', 'apple', 'banana', 'orange', 'grapes', 'cake', 'cookie'] as const

/** `out`, from 0 to 1, is how far it has come out yet, and `at` the time, for the steam. */
export function filling(pot: Pot, pictures: Pictures, out: number, at: number): Fill {
  const kind = kindOf(pot)
  return (ctx, rx, ry, y) => {
    const unit = rx / Math.max(0.01, pot.r[pot.r.length - 1] - Math.min(0.036, pot.r[pot.r.length - 1] * 0.2))
    const put = (name: keyof Pictures, px: number, up: number, size: number, lean = 0) => {
      const picture = pictures[name]
      if (!picture?.complete || picture.naturalWidth === 0) return
      ctx.save()
      ctx.translate(px * rx, y)
      ctx.rotate(lean)
      // From inside the pot: on its way it is still lower.
      ctx.translate(0, size * (1 - out) * 1.1)
      ctx.drawImage(picture, -size / 2, -size + up * size, size, size)
      ctx.restore()
    }
    if (kind === 'vase') {
      const size = 0.44 * unit
      ctx.strokeStyle = '#4b9440'
      ctx.lineWidth = unit * 0.016
      ctx.lineCap = 'round'
      put('rose', -0.25, 0.2, size * 0.92, -0.42)
      put('sunflower', 0.25, 0.2, size * 0.92, 0.42)
      put('tulip', 0, 0.16, size)
    } else if (kind === 'bowl') {
      const size = Math.min(0.3 * unit, rx * 0.95)
      put('grapes', -0.48, 0.36, size, -0.3)
      put('banana', 0.1, 0.3, size * 1.05, 0.1)
      put('orange', 0.5, 0.4, size * 0.85)
      put('apple', -0.08, 0.5, size * 0.9)
    } else if (kind === 'plate') {
      put('cake', 0, 0.2, Math.min(0.46 * unit, rx * 1.25))
    } else if (kind === 'jar') {
      const size = Math.min(0.24 * unit, rx * 1.15)
      put('cookie', -0.38, 0.42, size, -0.3)
      put('cookie', 0.4, 0.42, size, 0.5)
      put('cookie', 0, 0.34, size)
    } else {
      // Hot chocolate, with its steam.
      const low = ry * 0.5 + (1 - out) * ry
      ctx.fillStyle = '#6b3a20'
      ctx.beginPath()
      ctx.ellipse(0, y + low, rx * 0.97, ry * 0.97, 0, 0, TURN)
      ctx.fill()
      ctx.fillStyle = '#87502f'
      ctx.beginPath()
      ctx.ellipse(-rx * 0.1, y + low - ry * 0.1, rx * 0.66, ry * 0.5, 0, 0, TURN)
      ctx.fill()
      ctx.strokeStyle = `rgb(255 255 255 / ${0.62 * out})`
      ctx.lineWidth = unit * 0.022
      ctx.lineCap = 'round'
      for (const [n, px] of [-0.4, 0, 0.4].entries()) {
        const sway = Math.sin(at / 620 + n * 2.1) * 0.03 * unit
        const from = y - unit * 0.05 - (n % 2) * unit * 0.03
        ctx.beginPath()
        ctx.moveTo(px * rx, from)
        ctx.bezierCurveTo(
          px * rx + unit * 0.05 + sway,
          from - unit * 0.07,
          px * rx - unit * 0.05 + sway,
          from - unit * 0.13,
          px * rx + sway,
          from - unit * 0.2,
        )
        ctx.stroke()
      }
    }
  }
}
