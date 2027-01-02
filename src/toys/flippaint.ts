/** How a page of the flip book is painted: its country, the lines and the pictures on it. */
import { emojiUrl } from '../data/emoji'
import { ACTORS, SIDE, type Actor, type Ink, type Page, type Scene, type Thing } from './flip'

export const INK: Record<Ink, string> = {
  black: '#2c2a45',
  red: '#e8413f',
  orange: '#ff9530',
  yellow: '#ffd02e',
  green: '#2fab55',
  blue: '#2f86e8',
  purple: '#9257d6',
  white: '#ffffff',
}

// ---------------------------------------------------------------- pictures

const pictures = new Map<Actor, HTMLImageElement>()
/** Calls back once they are all there: what was painted before then is without them. */
export function loadActors(then: () => void): () => void {
  let wanted = true
  const waiting = ACTORS.filter((is) => !pictures.has(is))
  if (waiting.length === 0) return () => undefined
  void Promise.all(
    waiting.map(
      (is) =>
        new Promise<void>((done) => {
          const image = new Image()
          image.onload = () => {
            pictures.set(is, image)
            done()
          }
          image.onerror = () => done()
          image.src = emojiUrl(is)
        }),
    ),
  ).then(() => wanted && then())
  return () => {
    wanted = false
  }
}

// ---------------------------------------------------------------- the country

type Shape = readonly [colour: string, path: string]
/** In units of the page, 800 by 800, from back to front. */
const COUNTRY: Record<Exclude<Scene, 'paper'>, readonly Shape[]> = {
  meadow: [
    ['#cfeeff', 'M0 0H800V800H0Z'],
    ['#fff1b8', 'M610 130a72 72 0 1 0 144 0 72 72 0 1 0-144 0Z'],
    ['#ffffff', 'M90 190a34 34 0 0 1 6-66 52 52 0 0 1 96-12 40 40 0 0 1 64 26 28 28 0 0 1 4 52Z'],
    ['#ffffff', 'M400 118a22 22 0 0 1 4-42 34 34 0 0 1 62-8 26 26 0 0 1 42 16 18 18 0 0 1 2 34Z'],
    ['#cdeebb', 'M0 560Q190 450 400 530T800 500V800H0Z'],
    ['#aadf97', 'M0 660Q260 590 480 640T800 620V800H0Z'],
  ],
  sea: [
    ['#bfeaf7', 'M0 0H800V800H0Z'],
    ['#a5def1', 'M0 210Q200 150 400 210T800 200V800H0Z'],
    ['#8bd0ea', 'M0 420Q200 360 400 420T800 410V800H0Z'],
    ['#f6e2b0', 'M0 690Q230 630 450 680T800 660V800H0Z'],
    ['#6cc59a', 'M92 720q-30-60 0-110t-4-96q52 40 34 100t4 106ZM150 730q-16-40 6-78t2-62q36 34 22 74t2 66Z'],
    ['#ff9f8e', 'M660 712v-62q-36-6-34-52h20q2 30 24 30v-62h24v84q20-4 20-32h20q0 48-40 56v38Z'],
  ],
  night: [
    ['#2d2f6b', 'M0 0H800V800H0Z'],
    ['#3a3d82', 'M0 380Q300 300 800 400V800H0Z'],
    ['#fff0b0', 'M640 70a82 82 0 1 0 66 130 66 66 0 0 1-66-130Z'],
    [
      '#ffe9a0',
      [
        [90, 110, 9],
        [220, 60, 6],
        [330, 170, 8],
        [470, 90, 6],
        [560, 250, 7],
        [140, 270, 6],
        [720, 330, 8],
        [400, 330, 5],
        [60, 420, 7],
      ]
        .map(([x, y, r]) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0 ${r} ${r} 0 1 0 ${-2 * r} 0Z`)
        .join(''),
    ],
    ['#232553', 'M0 700Q140 600 280 680T560 660T800 690V800H0Z'],
  ],
  room: [
    ['#ffeed6', 'M0 0H800V800H0Z'],
    ['#ffe2bd', Array.from({ length: 7 }, (_, i) => `M${i * 120 + 20} 0h46V620h-46Z`).join('')],
    ['#ffffff', 'M86 110H316V350H86Z'],
    ['#bfe6fb', 'M104 128H192V226H104ZM210 128H298V226H210ZM104 244H192V332H104ZM210 244H298V332H210Z'],
    ['#e3b27c', 'M0 612H800V800H0Z'],
    ['#fff6e8', 'M0 600H800V622H0Z'],
    ['#f59aa8', 'M150 722a250 46 0 1 0 500 0 250 46 0 1 0-500 0Z'],
  ],
}

const ready = new Map<Scene, readonly (readonly [string, Path2D])[]>()
function country(ctx: CanvasRenderingContext2D, scene: Scene) {
  if (scene === 'paper') {
    ctx.fillStyle = '#fffdf8'
    ctx.fillRect(0, 0, SIDE, SIDE)
    return
  }
  let shapes = ready.get(scene)
  if (!shapes) {
    shapes = COUNTRY[scene].map(([colour, path]) => [colour, new Path2D(path)] as const)
    ready.set(scene, shapes)
  }
  for (const [colour, path] of shapes) {
    ctx.fillStyle = colour
    ctx.fill(path)
  }
}

// ---------------------------------------------------------------- lines

function thing(ctx: CanvasRenderingContext2D, one: Thing) {
  if (one.k === 'pic') {
    const image = pictures.get(one.is)
    if (!image) return
    ctx.save()
    ctx.translate(one.x, one.y)
    ctx.rotate((one.r * Math.PI) / 180)
    ctx.drawImage(image, -one.s / 2, -one.s / 2, one.s, one.s)
    ctx.restore()
    return
  }
  const { p } = one
  ctx.strokeStyle = INK[one.ink]
  ctx.lineWidth = one.w
  ctx.beginPath()
  ctx.moveTo(p[0], p[1])
  // Round through the middles of its parts, so that a quick line has no corners. A sharp turn stays one.
  for (let i = 2; i + 2 < p.length; i += 2) {
    const [ax, ay, bx, by, cx, cy] = [p[i - 2], p[i - 1], p[i], p[i + 1], p[i + 2], p[i + 3]]
    const [ux, uy, vx, vy] = [bx - ax, by - ay, cx - bx, cy - by]
    const sharp = ux * vx + uy * vy < 0.35 * Math.hypot(ux, uy) * Math.hypot(vx, vy)
    if (sharp) ctx.lineTo(bx, by)
    else ctx.quadraticCurveTo(bx, by, (bx + cx) / 2, (by + cy) / 2)
  }
  ctx.lineTo(p.at(-2)! + (p.length === 2 ? 0.01 : 0), p.at(-1)!)
  ctx.stroke()
}

/** A page as it is seen. `ghost` is the page before it, pale, to see what is going to change. */
export function paintPage(canvas: HTMLCanvasElement, scene: Scene, page: Page, ghost?: Page, more?: Thing | null) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const scale = canvas.width / SIDE
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  country(ctx, scene)
  if (ghost) {
    ctx.globalAlpha = 0.2
    for (const one of ghost) thing(ctx, one)
    ctx.globalAlpha = 1
  }
  for (const one of page) thing(ctx, one)
  if (more) thing(ctx, more)
}
