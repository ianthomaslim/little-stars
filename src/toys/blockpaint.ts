/**
 * Draws the town of Little Builder on a canvas: every block as the solid it is, seen from above at an angle that can be
 * turned. What is further away is drawn first, so that what is nearer covers it.
 */
import { emojiUrl } from '../data/emoji'
import { cellAt, MOST, type Cap, type Cell, type Ink, type PlaceId, type Town, type Walker, type Who } from './blocks'

/** `tilt`: how flat the ground is seen. `rise`: how high a block is beside its width. */
export type View = { angle: number; k: number; cx: number; cy: number; side: number; tilt: number; rise: number }
type Point = readonly [number, number]
type Ctx = CanvasRenderingContext2D

/** From the side, and from higher up where the picture is tall enough: there the squares are easier to hit. */
const LOW = 0.5
const HIGH = 0.64
const riseOf = (tilt: number) => 0.82 - (tilt - LOW) * 0.4
/** Room above the highest block for a roof or a tree, and below the board for its edge. */
const ABOVE = 0.85
const EDGE = 0.42

export const angleOf = (turn: number): number => Math.PI / 4 + (turn * Math.PI) / 2

export function viewFor(width: number, height: number, side: number, angle: number, high = MOST): View {
  const across = side * Math.SQRT2
  const tall = (tilt: number) => across * tilt + (high * riseOf(tilt) + ABOVE) * 0.86 + EDGE
  const wide = (width * 0.97) / across
  const tilt = Math.min(HIGH, Math.max(LOW, LOW + ((height * 0.98) / wide - tall(LOW)) / (across - high * 0.4)))
  const k = Math.min(wide, (height * 0.98) / tall(tilt))
  const rise = riseOf(tilt)
  // The board lies in the middle, with the room that the towers need above it.
  return { angle, k, side, tilt, rise, cx: width / 2, cy: height / 2 + (((high * rise + ABOVE) * 0.86 - EDGE) * k) / 2 }
}

export function project({ angle, k, cx, cy, side, tilt, rise }: View, x: number, y: number, z: number): Point {
  const X = x - side / 2
  const Y = y - side / 2
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  return [cx + (X * cos - Y * sin) * k, cy + (X * sin + Y * cos) * k * tilt - z * rise * k]
}
/** The place on the board under a point of the picture, at a height. */
export function placeAt({ angle, k, cx, cy, side, tilt, rise }: View, px: number, py: number, z: number): Point {
  const a = (px - cx) / k
  const b = (py - cy + z * rise * k) / (k * tilt)
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  return [a * cos + b * sin + side / 2, -a * sin + b * cos + side / 2]
}
const depth = ({ angle, side }: View, x: number, y: number): number =>
  (x - side / 2) * Math.sin(angle) + (y - side / 2) * Math.cos(angle)

/** All squares, the furthest first. */
function byDepth(view: View): (readonly [number, number])[] {
  const all = Array.from({ length: view.side ** 2 }, (_, i) => [i % view.side, Math.floor(i / view.side)] as const)
  return all.sort((a, b) => depth(view, a[0], a[1]) - depth(view, b[0], b[1]))
}

// ---------------------------------------------------------------- where a finger points

const inside = (points: readonly Point[], x: number, y: number): boolean => {
  let hit = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, ay] = points[i]
    const [bx, by] = points[j]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit
  }
  return hit
}
const CORNERS = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
] as const

/** The stack or the empty square under a point of the picture: the nearest one that is there. */
export function pointed(view: View, town: Town, px: number, py: number): { x: number; y: number } | null {
  for (const [x, y] of byDepth(view).reverse()) {
    const { stack, cap } = cellAt(town, x, y)!
    const h = stack.length
    const at = (dx: number, dy: number, z: number) => project(view, x + dx, y + dy, z)
    const top = CORNERS.map(([dx, dy]) => at(dx, dy, h))
    if (inside(top, px, py)) return { x, y }
    for (let i = 0; i < 4 && h > 0; i++) {
      const [a, b] = [CORNERS[i], CORNERS[(i + 1) % 4]]
      if (inside([top[i], top[(i + 1) % 4], at(b[0], b[1], 0), at(a[0], a[1], 0)], px, py)) return { x, y }
    }
    if (cap) {
      const tip = at(0.5, 0.5, h + 0.85)
      for (let i = 0; i < 4; i++) if (inside([top[i], top[(i + 1) % 4], tip], px, py)) return { x, y }
    }
  }
  return null
}

// ---------------------------------------------------------------- colours

export const INK: Record<Ink, string> = {
  red: '#f2555a',
  orange: '#ff9636',
  yellow: '#ffd43b',
  green: '#4fbf6b',
  blue: '#3f8ef0',
  purple: '#9a6be0',
  white: '#f6f3ec',
  wood: '#c98f57',
}
const GROUND: Record<PlaceId, readonly [string, string]> = {
  meadow: ['#8fd36e', '#84c963'],
  village: ['#8fd36e', '#84c963'],
  castle: ['#8bcf78', '#7fc46d'],
  island: ['#f3dd9c', '#ebd28c'],
  desert: ['#f5d48d', '#eec97c'],
  snow: ['#f4f9ff', '#e6f0fb'],
}
const SKY: Record<PlaceId, readonly [string, string]> = {
  meadow: ['#a9dcf8', '#eef9ff'],
  village: ['#a9dcf8', '#fdf3da'],
  castle: ['#b9d8f6', '#f6eafb'],
  island: ['#9fe0ee', '#e6fbf7'],
  desert: ['#ffd9a8', '#fff1d6'],
  snow: ['#c4dcf2', '#f5f9ff'],
}

const channels = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const mixed = new Map<string, string>()
/** One colour with some of another in it. */
function mix(hex: string, other: string, part: number): string {
  const share = Math.round(part * 50) / 50
  if (share <= 0) return hex
  const key = `${hex}${other}${share}`
  let made = mixed.get(key)
  if (!made) {
    const b = channels(other)
    made = `#${channels(hex)
      .map((c, i) =>
        Math.round(c + (b[i] - c) * share)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')}`
    mixed.set(key, made)
  }
  return made
}

// ---------------------------------------------------------------- pictures of the faces

const faces = new Map<Who, HTMLImageElement>()
/** The face of somebody, as soon as it is loaded. */
function faceOf(who: Who): HTMLImageElement | null {
  let image = faces.get(who)
  if (!image) {
    image = new Image()
    image.src = emojiUrl(who)
    faces.set(who, image)
  }
  return image.complete && image.naturalWidth ? image : null
}
const COATS: Record<Who, string> = {
  rabbit: '#ff8fb0',
  bear: '#3f8ef0',
  cat: '#4fbf6b',
  panda: '#f2555a',
  dog: '#ffb52e',
  monkey: '#9a6be0',
  duck: '#ffffff',
}

// ---------------------------------------------------------------- the scene

export type Shown = {
  town: Town
  /** 0 by day, 1 by night. */
  dark: number
  /** In milliseconds: for what sways, ripples and waves. 0 stands still. */
  time: number
  walkers: readonly Walker[]
  /** How far above its place a piece still is, in blocks: `level` is its number in the stack, or -1 for the cap. */
  lift?: (x: number, y: number, level: number) => number
  /** Where an idea has just been built, stars fly up: how much of that is over, from 0 to 1. */
  glow?: { spots: readonly { x: number; y: number }[]; part: number } | null
  /** Without the board and the sky: for a picture of an idea. */
  bare?: boolean
}

/** Something different for each square, and always the same for one. */
const some = (x: number, y: number, n: number): number => {
  const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453
  return v - Math.floor(v)
}

export function paintSky(ctx: Ctx, width: number, height: number, place: PlaceId, dark: number): void {
  const [high, low] = SKY[place]
  const sky = ctx.createLinearGradient(0, 0, 0, height)
  sky.addColorStop(0, mix(high, '#171a4d', dark * 0.92))
  sky.addColorStop(1, mix(low, '#3b3f86', dark * 0.9))
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)
  const unit = Math.min(width, height)
  const round = (x: number, y: number, r: number, fill: string) => {
    ctx.fillStyle = fill
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  // The sun goes down, and the moon comes up.
  const r = unit * 0.055
  const sunY = height * 0.1 + dark * height * 0.5
  ctx.globalAlpha = Math.max(0, 1 - dark * 1.6)
  round(width * 0.87, sunY, r * 1.5, 'rgba(255, 240, 170, 0.6)')
  round(width * 0.87, sunY, r, '#ffd84a')
  for (const [x, y, s] of [
    [0.62, 0.09, 1],
    [0.4, 0.05, 0.7],
  ]) {
    round(width * x, height * y, r * 0.62 * s, '#ffffff')
    round(width * x + r * 0.7 * s, height * y + r * 0.12 * s, r * 0.48 * s, '#ffffff')
    round(width * x - r * 0.7 * s, height * y + r * 0.14 * s, r * 0.44 * s, '#ffffff')
  }
  ctx.globalAlpha = Math.max(0, dark * 1.6 - 0.6)
  for (let i = 0; i < 26; i++)
    round(some(i, 1, 2) * width, some(i, 2, 3) * height * 0.5, unit * (0.002 + 0.0025 * some(i, 3, 4)), '#fff8d8')
  const moon = height * 0.1 + (1 - dark) * height * 0.4
  round(width * 0.84, moon, r, '#fdf3c4')
  round(width * 0.84 + r * 0.42, moon - r * 0.2, r * 0.86, mix(high, '#171a4d', 0.9 * dark))
  ctx.globalAlpha = 1
}

export function paintTown(ctx: Ctx, view: View, shown: Shown): void {
  const { town, dark, time, walkers, lift = () => 0, glow = null, bare = false } = shown
  const { k, side, angle, tilt, rise } = view
  const night = (hex: string) => mix(hex, '#1b1e58', dark * 0.56)
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const at = (x: number, y: number, z: number) => project(view, x, y, z)

  const shape = (points: readonly Point[], fill: string, seam = 0.05) => {
    ctx.beginPath()
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.closePath()
    ctx.fillStyle = fill
    ctx.fill()
    if (!seam) return
    // The corners are a little round, as on a wooden block, and no gap shows between two.
    ctx.strokeStyle = fill
    ctx.lineWidth = seam * k
    ctx.lineJoin = 'round'
    ctx.stroke()
  }
  const blob = (x: number, y: number, z: number, r: number, fill: string, flat = 1) => {
    const [px, py] = at(x, y, z)
    ctx.fillStyle = fill
    ctx.beginPath()
    ctx.ellipse(px, py, r * k, r * k * flat, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  const stick = (from: Point, to: Point, wide: number, fill: string) => {
    ctx.strokeStyle = fill
    ctx.lineWidth = wide * k
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(from[0], from[1])
    ctx.lineTo(to[0], to[1])
    ctx.stroke()
  }

  /** The four sides of a box. Those that can be seen have their face to us, and the light comes from the left. */
  const SIDES = [
    { nx: 1, ny: 0, on: (a: number): Point => [1, a] },
    { nx: 0, ny: 1, on: (a: number): Point => [1 - a, 1] },
    { nx: -1, ny: 0, on: (a: number): Point => [0, 1 - a] },
    { nx: 0, ny: -1, on: (a: number): Point => [a, 0] },
  ].map((one) => ({ ...one, near: one.nx * sin + one.ny * cos, right: one.nx * cos - one.ny * sin }))
  const shade = (hex: string, right: number) => night(mix(hex, '#2b2358', 0.15 + 0.11 * right))
  const light = (hex: string) => night(mix(hex, '#ffffff', 0.24))

  /** A box on a square: from (x0,y0) to (x1,y1) inside it, from height z0 to z1. */
  const box = (
    x: number,
    y: number,
    hex: string,
    z0: number,
    z1: number,
    from = 0,
    to = 1,
    fromY = from,
    toY = to,
    hide: readonly boolean[] = [],
    lid = true,
  ) => {
    const place = ([a, b]: Point, z: number) => at(x + from + (to - from) * a, y + fromY + (toY - fromY) * b, z)
    SIDES.forEach((one, i) => {
      if (one.near <= 0.02 || hide[i]) return
      shape(
        [place(one.on(0), z0), place(one.on(1), z0), place(one.on(1), z1), place(one.on(0), z1)],
        shade(hex, one.right),
      )
    })
    if (lid)
      shape(
        CORNERS.map((corner) => place(corner, z1)),
        light(hex),
      )
  }
  /** Something flat on the sides that are seen: across from a to b, and up from z0 to z1. */
  const onSides = (
    x: number,
    y: number,
    hide: readonly boolean[],
    paint: (spot: (a: number, z: number) => Point, right: number) => void,
  ) =>
    SIDES.forEach((one, i) => {
      if (one.near <= 0.12 || hide[i]) return
      paint((a, z) => {
        const [dx, dy] = one.on(a)
        return at(x + dx, y + dy, z)
      }, one.right)
    })
  const quad = (spot: (a: number, z: number) => Point, a: number, b: number, z0: number, z1: number): Point[] => [
    spot(a, z0),
    spot(b, z0),
    spot(b, z1),
    spot(a, z1),
  ]
  const PANE = '#bfe8ff'
  const GLOW = '#ffe27a'
  const pane = (right: number) => mix(shade(PANE, right - 0.9), GLOW, dark)

  // ---------------------------------------------------------------- what stands on a stack

  const capAt = (x: number, y: number, z: number, { kind, ink }: Cap) => {
    const hex = INK[ink]
    const [mx, my] = [x + 0.5, y + 0.5]
    const sway = time ? Math.sin(time / 900 + x + y * 2) : 0
    switch (kind) {
      case 'roof': {
        const tip = at(mx, my, z + 0.86)
        for (const { on, right } of [...SIDES].sort((a, b) => a.near - b.near)) {
          const spot = (a: number): Point => {
            const [dx, dy] = on(a)
            return at(x + 0.5 + (dx - 0.5) * 1.16, y + 0.5 + (dy - 0.5) * 1.16, z - 0.02)
          }
          shape(
            [spot(0), spot(1), tip],
            night(mix(hex, right < 0 ? '#ffffff' : '#2b2358', right < 0 ? 0.1 : 0.16 * right)),
          )
        }
        return
      }
      case 'tower': {
        box(x, y, hex, z, z + 0.24, -0.04, 1.04)
        const posts = [
          [0, 0],
          [0.74, 0],
          [0, 0.74],
          [0.74, 0.74],
        ].sort((a, b) => depth(view, a[0], a[1]) - depth(view, b[0], b[1]))
        for (const [dx, dy] of posts) box(x, y, hex, z + 0.24, z + 0.5, dx - 0.04, dx + 0.3, dy - 0.04, dy + 0.3)
        return
      }
      case 'flag': {
        const top = at(mx, my, z + 1)
        stick(at(mx, my, z), top, 0.07, night('#a8a4bd'))
        const wave = (time ? Math.sin(time / 260 + x) : 0.4) * 0.05 * k
        const [w, h] = [0.5 * k, 0.34 * k]
        ctx.beginPath()
        ctx.moveTo(top[0], top[1])
        ctx.quadraticCurveTo(top[0] + w * 0.5, top[1] - wave * 2, top[0] + w, top[1] + h * 0.5)
        ctx.quadraticCurveTo(top[0] + w * 0.5, top[1] + h * 0.8 + wave * 2, top[0], top[1] + h)
        ctx.closePath()
        ctx.fillStyle = night(hex)
        ctx.fill()
        return blob(mx, my, z + 1.02, 0.055, night('#ffd43b'))
      }
      case 'tree': {
        blob(mx, my, z, 0.34, `rgba(30, 50, 40, ${0.16})`, tilt)
        const snowy = town.place === 'snow'
        if (town.place === 'desert' || town.place === 'island') {
          // A palm tree.
          const top = at(mx + 0.06, my, z + 0.82)
          stick(at(mx, my, z), top, 0.11, night('#a8713f'))
          for (let i = 0; i < 6; i++) {
            const way = (i / 6) * Math.PI * 2 + 0.3 + sway * 0.05
            const end: Point = [top[0] + Math.cos(way) * 0.44 * k, top[1] + Math.sin(way) * 0.2 * k + 0.1 * k]
            ctx.strokeStyle = night(i % 2 ? '#3fa65a' : '#57bd6d')
            ctx.lineWidth = 0.11 * k
            ctx.lineCap = 'round'
            ctx.beginPath()
            ctx.moveTo(top[0], top[1])
            ctx.quadraticCurveTo((top[0] + end[0]) / 2, Math.min(top[1], end[1]) - 0.13 * k, end[0], end[1])
            ctx.stroke()
          }
          return
        }
        stick(at(mx, my, z), at(mx, my, z + 0.4), 0.12, night('#9a6638'))
        if (snowy || some(x, y, 5) < 0.4) {
          for (const [low, wide] of [
            [0.22, 0.38],
            [0.48, 0.31],
            [0.74, 0.22],
          ]) {
            const [px, py] = at(mx, my, z + low)
            const peak = py - 0.42 * k
            const sides: Point[] = [
              [px - wide * k, py],
              [px + wide * k, py],
              [px + sway * 0.01 * k, peak],
            ]
            shape(sides, night('#3a9a63'))
            if (snowy)
              shape(
                [
                  [px - wide * 0.45 * k, py - 0.2 * k],
                  [px + wide * 0.45 * k, py - 0.2 * k],
                  [px, peak],
                ],
                night('#ffffff'),
              )
          }
          return
        }
        const [px, py] = at(mx, my, z + 0.72)
        const ball = (dx: number, dy: number, r: number, fill: string) => {
          ctx.fillStyle = night(fill)
          ctx.beginPath()
          ctx.arc(px + (dx + sway * 0.012) * k, py + dy * k, r * k, 0, Math.PI * 2)
          ctx.fill()
        }
        ball(-0.17, 0.08, 0.24, '#45a85c')
        ball(0.17, 0.08, 0.24, '#3b9a54')
        ball(0, -0.13, 0.29, '#57bd6d')
        if (some(x, y, 9) < 0.5)
          for (const [dx, dy] of [
            [-0.15, 0.04],
            [0.13, -0.08],
            [0.16, 0.16],
          ])
            ball(dx, dy, 0.05, '#f2555a')
        return
      }
      case 'flowers': {
        const colours = ['#ff6f9c', '#ffd43b', '#ffffff', '#b98bff', '#ff8a4c']
        const spots = [
          [0.28, 0.3],
          [0.7, 0.26],
          [0.5, 0.54],
          [0.24, 0.74],
          [0.76, 0.74],
        ].sort((a, b) => depth(view, a[0], a[1]) - depth(view, b[0], b[1]))
        for (const [dx, dy] of spots) {
          const n = Math.floor(some(x + dx, y + dy, 7) * colours.length)
          const head = at(x + dx, y + dy, z + 0.3)
          stick(at(x + dx, y + dy, z), head, 0.045, night('#3b9a54'))
          const [hx, hy] = [head[0] + sway * 0.02 * k, head[1]]
          ctx.fillStyle = night(colours[n])
          for (let i = 0; i < 5; i++) {
            const way = (i / 5) * Math.PI * 2
            ctx.beginPath()
            ctx.arc(hx + Math.cos(way) * 0.065 * k, hy + Math.sin(way) * 0.065 * k, 0.055 * k, 0, Math.PI * 2)
            ctx.fill()
          }
          ctx.fillStyle = night(colours[n] === '#ffd43b' ? '#ff8a4c' : '#ffc62e')
          ctx.beginPath()
          ctx.arc(hx, hy, 0.045 * k, 0, Math.PI * 2)
          ctx.fill()
        }
        return
      }
      case 'lamp': {
        const top = at(mx, my, z + 0.82)
        stick(at(mx, my, z), top, 0.085, night('#4a4870'))
        if (dark > 0.05) {
          const halo = ctx.createRadialGradient(top[0], top[1], 0, top[0], top[1], 1.25 * k)
          halo.addColorStop(0, `rgba(255, 226, 122, ${0.55 * dark})`)
          halo.addColorStop(1, 'rgba(255, 226, 122, 0)')
          ctx.fillStyle = halo
          ctx.fillRect(top[0] - 1.25 * k, top[1] - 1.25 * k, 2.5 * k, 2.5 * k)
        }
        ctx.fillStyle = mix('#fff6d0', '#ffe27a', dark)
        ctx.beginPath()
        ctx.arc(top[0], top[1], 0.17 * k, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = night('#4a4870')
        ctx.lineWidth = 0.045 * k
        ctx.stroke()
      }
    }
  }

  // ---------------------------------------------------------------- a stack

  const stackAt = (x: number, y: number, { stack, cap }: Cell) => {
    stack.forEach(({ kind, ink }, level) => {
      const up = lift(x, y, level)
      const z = level + up
      // A side that stands against another block cannot be seen.
      const hide = SIDES.map(
        ({ nx, ny }) =>
          up === 0 && (cellAt(town, x + nx, y + ny)?.stack.length ?? 0) > level && lift(x + nx, y + ny, level) === 0,
      )
      const covered = up === 0 && stack.length > level + 1 && lift(x, y, level + 1) === 0
      box(x, y, INK[ink], z, z + 1, 0, 1, 0, 1, hide, !covered)
      if (kind === 'window')
        onSides(x, y, hide, (spot, right) => {
          shape(
            quad(spot, 0.22, 0.78, z + 0.24, z + 0.8),
            shade(ink === 'white' ? '#9fb4d8' : '#ffffff', right - 0.9),
            0.06,
          )
          shape(quad(spot, 0.28, 0.72, z + 0.3, z + 0.74), pane(right), 0)
          const bar = shade(ink === 'white' ? '#9fb4d8' : '#ffffff', right - 0.9)
          stick(spot(0.5, z + 0.3), spot(0.5, z + 0.74), 0.05, bar)
          stick(spot(0.28, z + 0.52), spot(0.72, z + 0.52), 0.05, bar)
        })
      if (kind === 'door')
        onSides(x, y, hide, (spot, right) => {
          const wood = ink === 'wood' ? '#7c4f2a' : '#9a6234'
          shape(quad(spot, 0.28, 0.72, z + 0.02, z + 0.7), shade(wood, right), 0.09)
          shape(quad(spot, 0.4, 0.6, z + 0.46, z + 0.62), pane(right), 0.03)
          const [kx, ky] = spot(0.63, z + 0.34)
          ctx.fillStyle = night('#ffd43b')
          ctx.beginPath()
          ctx.arc(kx, ky, 0.035 * k, 0, Math.PI * 2)
          ctx.fill()
        })
    })
    if (cap) capAt(x, y, stack.length + lift(x, y, -1), cap)
  }

  // ---------------------------------------------------------------- somebody

  const walkerAt = (one: Walker) => {
    const { who, way, toX, toY, rest, jump } = one
    const x = one.x + (toX - one.x) * way
    const y = one.y + (toY - one.y) * way
    const from = cellAt(town, one.x, one.y)!.stack.length
    const to = cellAt(town, toX, toY)!.stack.length
    const walks = way < 1
    const hop = jump > 0 ? Math.abs(Math.sin((jump / 500) * Math.PI)) * 0.5 : 0
    const over = from === to ? 0 : Math.sin(way * Math.PI) * 0.5
    const z = from + (to - from) * way + hop + over
    const [px, py] = at(x + 0.5, y + 0.5, z)
    const right = (toX - one.x) * cos - (toY - one.y) * sin
    const face = faceOf(who)
    if (who === 'duck') {
      const bob = time ? Math.sin(time / 420 + x) * 0.02 * k : 0
      const s = 0.72 * k
      if (!face) return
      ctx.save()
      ctx.translate(px, py - s * 0.24 + bob)
      if (right > 0) ctx.scale(-1, 1)
      ctx.drawImage(face, -s / 2, -s / 2, s, s)
      ctx.restore()
      return
    }
    const step = walks ? Math.sin(way * Math.PI * 4) : 0
    const coat = night(COATS[who])
    // A little bigger than life, to be seen well.
    const u = 1.28 * k
    ctx.fillStyle = 'rgba(30, 30, 60, 0.18)'
    ctx.beginPath()
    ctx.ellipse(px, py + (hop + over) * rise * k, 0.2 * u, 0.1 * u, 0, 0, Math.PI * 2)
    ctx.fill()
    // Somebody made of wood, too: two legs, a round body and a head.
    stick([px - 0.08 * u, py - 0.2 * u], [px - 0.08 * u + step * 0.07 * u, py - 0.02 * u], 0.13, night('#5d5680'))
    stick([px + 0.08 * u, py - 0.2 * u], [px + 0.08 * u - step * 0.07 * u, py - 0.02 * u], 0.13, night('#5d5680'))
    shape(
      [
        [px - 0.17 * u, py - 0.14 * u],
        [px + 0.17 * u, py - 0.14 * u],
        [px + 0.1 * u, py - 0.42 * u],
        [px - 0.1 * u, py - 0.42 * u],
      ],
      coat,
      0.1,
    )
    const s = 0.52 * u
    if (face) {
      ctx.save()
      ctx.translate(px, py - 0.6 * u)
      ctx.rotate(walks ? step * 0.05 : rest > 0 && time ? Math.sin(time / 700 + x * 3) * 0.05 : 0)
      ctx.drawImage(face, -s / 2, -s / 2, s, s)
      ctx.restore()
    }
  }

  // ---------------------------------------------------------------- all together

  const order = byDepth(view)
  if (!bare) {
    const wet = town.place === 'island'
    const [one] = GROUND[town.place]
    box(0, 0, wet ? '#3f9fd0' : mix(one, '#8a5a34', 0.72), -EDGE, 0, 0, side, 0, side, [], false)
  }
  for (const [x, y] of order) {
    const cell = cellAt(town, x, y)!
    if (bare && cell.ground === 'grass') continue
    const square = (inset: number, z = 0) =>
      CORNERS.map(([dx, dy]) => at(x + inset + dx * (1 - 2 * inset), y + inset + dy * (1 - 2 * inset), z))
    const earth = GROUND[town.place][(x + y) % 2]
    if (cell.ground === 'water') {
      shape(square(0), night((x + y) % 2 ? '#5cb8ee' : '#66c1f2'), 0.03)
      const drift = time ? Math.sin(time / 1100 + x * 1.7 + y) * 0.12 : 0
      ctx.globalAlpha = 0.55
      for (const [dx, dy] of [
        [0.34, 0.36],
        [0.64, 0.68],
      ]) {
        const [px, py] = at(x + dx, y + dy, 0)
        stick([px + (drift - 0.12) * k, py], [px + (drift + 0.12) * k, py], 0.045, night('#e9f8ff'))
      }
      ctx.globalAlpha = 1
    } else {
      shape(square(0), night(earth), 0.03)
      if (cell.ground === 'path') {
        shape(square(0.03), night('#e2cfa6'), 0.06)
        for (const [dx, dy, r] of [
          [0.28, 0.3, 0.13],
          [0.68, 0.36, 0.11],
          [0.42, 0.7, 0.12],
          [0.78, 0.76, 0.09],
        ])
          blob(x + dx, y + dy, 0, r, night('#cdb88c'), tilt)
      }
    }
  }
  // Whoever is on the way from one square to the next is drawn between the two.
  const queue = walkers
    .map((one) => ({
      one,
      deep: depth(view, one.x + 0.5, one.y + 0.5) * (1 - one.way) + depth(view, one.toX + 0.5, one.toY + 0.5) * one.way,
    }))
    .sort((a, b) => a.deep - b.deep)
  let next = 0
  for (const [x, y] of order) {
    const here = depth(view, x + 0.5, y + 0.5)
    while (next < queue.length && queue[next].deep < here - 0.01) walkerAt(queue[next++].one)
    stackAt(x, y, cellAt(town, x, y)!)
  }
  while (next < queue.length) walkerAt(queue[next++].one)
  if (!glow) return
  const { spots, part } = glow
  const high = Math.max(...spots.map(({ x, y }) => cellAt(town, x, y)!.stack.length))
  const mid = (pick: 'x' | 'y') => spots.reduce((sum, spot) => sum + spot[pick], 0) / spots.length + 0.5
  const [gx, gy] = at(mid('x'), mid('y'), high / 2)
  const far = (0.9 + Math.sqrt(spots.length) * 0.6 + high * 0.25) * k
  ctx.globalAlpha = part < 0.7 ? 1 : (1 - part) / 0.3
  for (let i = 0; i < 14; i++) {
    const way = (i / 14) * Math.PI * 2 + part * 0.7
    const out = far * (0.45 + 0.75 * (1 - (1 - part) ** 2)) * (i % 2 ? 1 : 0.72)
    const size = (i % 2 ? 0.17 : 0.24) * k * (1 - part * 0.35)
    const points = Array.from({ length: 10 }, (_, n): Point => {
      const a = (n / 10) * Math.PI * 2 - Math.PI / 2 + part * 2
      const r = n % 2 ? size * 0.45 : size
      return [
        gx + Math.cos(way) * out + Math.cos(a) * r,
        gy + Math.sin(way) * out * 0.8 - part * 0.5 * k + Math.sin(a) * r,
      ]
    })
    shape(points, i % 3 ? '#ffd43b' : '#ffffff', 0.05)
  }
  ctx.globalAlpha = 1
}
