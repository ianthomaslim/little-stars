/**
 * Fireworks on a canvas: rockets that climb to a place in the sky and open there as a ball, a heart, a star...
 *
 * Where every spark is at a moment follows from when it was lit, so a slow device drops pictures but never the
 * thread, and each burst is drawn in a few strokes however many sparks it has.
 */
import { pick, randInt, shuffle, type Rng } from '../lib/random'

export const SKY_SHAPES = ['ball', 'heart', 'star', 'ring', 'flower', 'smile', 'willow', 'spiral'] as const
export type SkyShape = (typeof SKY_SHAPES)[number]

/** Bright on a night sky, and easy to tell apart. */
export const SKY_COLOURS = {
  red: '#ff5a5f',
  orange: '#ff9a3c',
  yellow: '#ffe066',
  green: '#5ff08a',
  blue: '#5cb8ff',
  purple: '#c58bff',
  pink: '#ff8ad4',
  white: '#ffffff',
} as const
export type SkyColour = keyof typeof SKY_COLOURS
/** One of these to a burst, or all of them. */
export type SkyPaint = SkyColour | 'rainbow'
const PAINTS = Object.keys(SKY_COLOURS) as SkyColour[]

/** A place in a shape, with the middle at 0, 0 and the edge at about 1. */
type Point = readonly [x: number, y: number]

const TURN = Math.PI * 2
const around = (n: number, at: (a: number) => Point): Point[] => Array.from({ length: n }, (_, i) => at((i / n) * TURN))

const HEART = around(46, (a) => [
  (16 * Math.sin(a) ** 3) / 16,
  -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16,
])

const STAR = Array.from({ length: 60 }, (_, i): Point => {
  const corner = (n: number): Point => {
    const r = n % 2 === 0 ? 1.08 : 0.45
    const a = (n * TURN) / 10 - TURN / 4
    return [r * Math.cos(a), r * Math.sin(a)]
  }
  const side = Math.floor(i / 6)
  const [x1, y1] = corner(side)
  const [x2, y2] = corner(side + 1)
  const f = (i % 6) / 6
  return [x1 + (x2 - x1) * f, y1 + (y2 - y1) * f]
})

const SMILE: Point[] = [
  ...around(36, (a) => [Math.cos(a), Math.sin(a)]),
  ...[-0.36, 0.36].flatMap((x) => around(4, (a): Point => [x + 0.07 * Math.cos(a), -0.3 + 0.1 * Math.sin(a)])),
  ...Array.from({ length: 13 }, (_, i): Point => {
    const a = TURN * (0.06 + (0.38 * i) / 12)
    return [0.58 * Math.cos(a), 0.08 + 0.52 * Math.sin(a)]
  }),
]

/** The numbers, as dots on a board of 5 by 7, for writing the new year in the sky. */
const DIGITS = [
  '01110100011001110101110011000101110',
  '00100011000010000100001000010001110',
  '01110100010000100010001000100011111',
  '11110000010000101110000010000111110',
  '00010001100101010010111110001000010',
  '11111100001111000001000011000101110',
  '00110010001000011110100011000101110',
  '11111000010001000100010000100001000',
  '01110100011000101110100011000101110',
  '01110100011000101111000010001001100',
]

function digits(text: string): Point[] {
  const wide = text.length * 6 - 1
  return [...text].flatMap((digit, n) =>
    [...DIGITS[Number(digit)]].flatMap((lit, i): Point[] =>
      lit === '1' ? [[((n * 6 + (i % 5) - (wide - 1) / 2) / wide) * 2, ((Math.floor(i / 5) - 3) / wide) * 2]] : [],
    ),
  )
}

/** A ball seen from the side: sparks fly every way, also towards her and away. */
function ball(rng: Rng, n: number): Point[] {
  return Array.from({ length: n }, () => {
    const a = rng() * TURN
    const z = rng() * 2 - 1
    const r = Math.sqrt(1 - z * z) * (0.82 + rng() * 0.18)
    return [r * Math.cos(a), r * Math.sin(a)]
  })
}

function pointsOf(shape: SkyShape, rng: Rng): Point[] {
  switch (shape) {
    case 'heart':
      return HEART
    case 'star':
      return STAR
    case 'smile':
      return SMILE
    case 'ring': {
      const flat = 0.35 + rng() * 0.3
      const lean = (rng() - 0.5) * 1.2
      return [
        ...around(40, (a): Point => {
          const [x, y] = [Math.cos(a) * 1.1, Math.sin(a) * flat]
          return [x * Math.cos(lean) - y * Math.sin(lean), x * Math.sin(lean) + y * Math.cos(lean)]
        }),
        ...ball(rng, 16).map(([x, y]): Point => [x * 0.42, y * 0.42]),
      ]
    }
    case 'flower':
      return around(75, (a) => {
        const r = 0.55 + 0.45 * Math.cos(5 * a)
        return [r * Math.sin(a), -r * Math.cos(a)]
      })
    case 'spiral':
      return Array.from({ length: 66 }, (_, i): Point => {
        const f = (i >> 1) / 33
        const a = f * TURN * 1.3 + (i % 2) * Math.PI
        return [(0.12 + f * 0.95) * Math.cos(a), (0.12 + f * 0.95) * Math.sin(a)]
      })
    default:
      return ball(rng, 64)
  }
}

type Burst = {
  x: number
  y: number
  born: number
  life: number
  size: number
  /** How fast the sparks slow down, and how fast they fall. */
  drag: number
  fall: number
  /** Seconds of each spark's way that can be seen behind it. */
  tail: number
  width: number
  /** Sparks of one colour are drawn together. */
  sets: { colour: string; points: Point[] }[]
}
type Rocket = { x: number; from: number; y: number; to: number; born: number; climb: number; open: () => void }

/** No more than this at a time: the oldest go out first. */
const MOST = 22
/** Where the ground begins, as a part of the height, and how much of the sky shows in the water under it. */
type Water = { top: number; height: number }

export class Sky {
  private bursts: Burst[] = []
  private rockets: Rocket[] = []
  private rng: Rng
  /** Told of every burst, for the sound and the glow on those who watch. */
  onOpen: (x: number, y: number, colour: string, size: number) => void = () => {}

  constructor(rng: Rng = Math.random) {
    this.rng = rng
  }

  get busy(): boolean {
    return this.bursts.length > 0 || this.rockets.length > 0
  }

  clear(): void {
    this.bursts = []
    this.rockets = []
  }

  /** Sends one up to x, y (in px). `size` is how far the sparks fly. */
  launch(
    now: number,
    to: { x: number; y: number },
    from: number,
    shape: SkyShape,
    paint: SkyPaint,
    size: number,
  ): number {
    const climb = 0.55 + 0.45 * Math.min(1, Math.abs(from - to.y) / 700)
    this.rockets.push({
      x: to.x + (this.rng() - 0.5) * size * 0.5,
      from,
      y: to.y,
      to: to.x,
      born: now,
      climb,
      open: () => this.open(now + climb, to.x, to.y, shape, paint, size),
    })
    return climb
  }

  /** Writes a number in the sky, for a new year. */
  write(now: number, x: number, y: number, text: string, size: number): void {
    const points = digits(text)
    const dots = points.flatMap(([px, py]): Point[] => [
      [px, py],
      [px + 0.02, py + 0.02],
    ])
    this.add({
      x,
      y,
      born: now,
      life: 4.2,
      size,
      drag: 3.4,
      fall: 6,
      tail: 0.05,
      width: size / 34,
      sets: this.coloured(dots, 'rainbow', true),
    })
    this.onOpen(x, y, SKY_COLOURS.yellow, size)
  }

  /** Glitter that falls from her finger. */
  glitter(now: number, x: number, y: number, paint: SkyPaint): void {
    const colour = paint === 'rainbow' ? pick(this.rng, PAINTS) : paint
    const points = Array.from({ length: 3 }, (): Point => [(this.rng() - 0.5) * 2, this.rng() - 0.7])
    this.add({
      x,
      y,
      born: now,
      life: 0.7 + this.rng() * 0.5,
      size: 26,
      drag: 3,
      fall: 130,
      tail: 0.05,
      width: 3,
      sets: [{ colour: SKY_COLOURS[colour], points }],
    })
  }

  private add(burst: Burst): void {
    this.bursts.push(burst)
    // Glitter is small and short: only the big ones count.
    const big = this.bursts.filter((one) => one.size > 30)
    if (big.length > MOST) this.bursts.splice(this.bursts.indexOf(big[0]), 1)
  }

  private coloured(points: readonly Point[], paint: SkyPaint, across = false): Burst['sets'] {
    if (paint !== 'rainbow') {
      // A little white in it makes it shine.
      const white = points.filter((_, i) => i % 7 === 3)
      return [
        { colour: SKY_COLOURS[paint], points: points.filter((_, i) => i % 7 !== 3) },
        { colour: paint === 'white' ? SKY_COLOURS.yellow : '#fff', points: white },
      ]
    }
    const sets = PAINTS.filter((id) => id !== 'white').map((id) => ({
      colour: SKY_COLOURS[id] as string,
      points: [] as Point[],
    }))
    for (const point of points) {
      const [x, y] = point
      const part = across ? (x + 1.02) / 2.06 : (Math.atan2(y, x) + Math.PI) / (TURN + 0.001)
      sets[Math.min(sets.length - 1, Math.max(0, Math.floor(part * sets.length)))].points.push(point)
    }
    return sets.filter((set) => set.points.length > 0)
  }

  private open(now: number, x: number, y: number, shape: SkyShape, paint: SkyPaint, size: number): void {
    const willow = shape === 'willow'
    const points = pointsOf(shape, this.rng)
    // A drawn shape has to be seen for what it is, so it stands longer before it falls.
    const drawn = shape !== 'ball' && !willow
    this.add({
      x,
      y,
      born: now,
      life: willow ? 2.7 : drawn ? 2.3 : 1.8,
      size: willow ? size * 1.15 : size,
      drag: willow ? 2.2 : drawn ? 4 : 3,
      fall: willow ? 62 : drawn ? 12 : 34,
      tail: willow ? 0.34 : drawn ? 0.07 : 0.13,
      width: Math.max(3, size / 30),
      sets: this.coloured(points, paint),
    })
    this.onOpen(x, y, SKY_COLOURS[paint === 'rainbow' ? pick(this.rng, PAINTS) : paint], size)
  }

  /** Draws the sky as it is at `now` (seconds). The canvas is w by h px, already scaled to the screen. */
  draw(ctx: CanvasRenderingContext2D, now: number, w: number, h: number, water?: Water): void {
    ctx.clearRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'lighter'
    ctx.lineCap = 'round'
    for (const rocket of [...this.rockets]) {
      const f = (now - rocket.born) / rocket.climb
      if (f >= 1) {
        this.rockets.splice(this.rockets.indexOf(rocket), 1)
        rocket.open()
        continue
      }
      this.drawRocket(ctx, rocket, f)
    }
    this.bursts = this.bursts.filter((burst) => now - burst.born < burst.life)
    for (const burst of this.bursts) this.drawBurst(ctx, burst, now - burst.born)
    if (water) this.mirror(ctx, w, water)
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }

  private drawRocket(ctx: CanvasRenderingContext2D, rocket: Rocket, f: number): void {
    // Fast at first, and slower and slower towards the top.
    const at = (part: number): Point => {
      const ease = 1 - (1 - Math.max(0, part)) ** 2
      return [rocket.x + (rocket.to - rocket.x) * ease, rocket.from + (rocket.y - rocket.from) * ease]
    }
    const [x, y] = at(f)
    for (const [back, width, alpha] of [
      [0.22, 2, 0.35],
      [0.12, 3, 0.7],
      [0.05, 4, 1],
    ]) {
      const [bx, by] = at(f - back)
      ctx.globalAlpha = alpha
      ctx.strokeStyle = '#ffdf8f'
      ctx.lineWidth = width
      ctx.beginPath()
      ctx.moveTo(bx, by)
      ctx.lineTo(x, y)
      ctx.stroke()
    }
  }

  private drawBurst(ctx: CanvasRenderingContext2D, burst: Burst, age: number): void {
    const { life, size, drag, fall, tail, width } = burst
    const out = (t: number) => size * (1 - Math.exp(-drag * Math.max(0, t)))
    const down = (t: number) => (t > 0 ? fall * t * t * 0.5 : 0)
    const left = 1 - age / life
    const thick = Math.max(1.4, width * (0.5 + 0.5 * left))
    const [r0, r1] = [out(age - tail), out(age)]
    const [d0, d1] = [down(age - tail), down(age)]
    // Towards the end the sparks begin to glitter: each time a part of them is dark.
    const dark = left < 0.45 ? 1 + Math.floor((0.45 - left) * 6) : 0
    const tick = Math.floor(age * 14)
    const bright = Math.min(1, left * 1.7)
    for (const { colour, points } of burst.sets) {
      const sparks = new Path2D()
      points.forEach(([px, py], i) => {
        if (dark > 0 && (i * 7 + tick * 3) % 4 < dark) return
        sparks.moveTo(burst.x + px * r0, burst.y + py * r0 + d0)
        sparks.lineTo(burst.x + px * r1 + 0.01, burst.y + py * r1 + d1)
      })
      ctx.strokeStyle = colour
      // A wide, faint stroke under the bright one: that is the glow.
      ctx.globalAlpha = bright * 0.28
      ctx.lineWidth = thick * 3.2
      ctx.stroke(sparks)
      ctx.globalAlpha = bright
      ctx.lineWidth = thick
      ctx.stroke(sparks)
    }
    // The flash in the middle, right at the start.
    if (age < 0.22) {
      const glow = ctx.createRadialGradient(burst.x, burst.y, 0, burst.x, burst.y, size * 0.7)
      glow.addColorStop(0, '#fff')
      glow.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.globalAlpha = 0.55 * (1 - age / 0.22)
      ctx.fillStyle = glow
      ctx.fillRect(burst.x - size, burst.y - size, size * 2, size * 2)
    }
  }

  /** What is in the sky lies on the water too: upside down, flatter and paler. */
  private mirror(ctx: CanvasRenderingContext2D, w: number, { top, height }: Water): void {
    const { canvas } = ctx
    const scale = canvas.width / w
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, top, w, height)
    ctx.clip()
    ctx.globalAlpha = 0.32
    ctx.translate(0, top + height)
    ctx.scale(1, -1)
    ctx.drawImage(canvas, 0, 0, canvas.width, top * scale, 0, 0, w, height)
    ctx.restore()
  }
}

/** One rocket of a show: when it goes up (seconds from the start), where (parts of the sky), and as what. */
export type Cue = { at: number; x: number; y: number; shape: SkyShape; paint: SkyPaint; size: number; note?: number }

/**
 * "Ode to Joy", which nobody owns: steps of the scale, one a beat, and half beats at the end of each line. Every
 * note of the show sends up one rocket.
 */
const JOY = [3, 3, 4, 5, 5, 4, 3, 2, 1, 1, 2, 3, 3, 2, 2, 3, 3, 4, 5, 5, 4, 3, 2, 1, 1, 2, 3, 2, 1, 1]
const BEAT = 0.52

/** The big show: a tune with a rocket to every note, higher notes higher up, and a sky full of everything at the end. */
export function makeShow(rng: Rng): Cue[] {
  const shapes = shuffle(rng, SKY_SHAPES)
  let at = 0.2
  const cues: Cue[] = JOY.map((step, i) => {
    const end = i === 14 || i === 29
    const cue: Cue = {
      at,
      note: step,
      // From side to side, so that none opens in the middle of the one before.
      x: 0.14 + (((i * 5) % 8) / 7) * 0.72,
      y: 0.62 - step * 0.09,
      shape: i % 3 === 0 ? shapes[(i / 3) % shapes.length] : 'ball',
      paint: i % 5 === 4 ? 'rainbow' : PAINTS[i % (PAINTS.length - 1)],
      size: end ? 1.25 : 0.85,
    }
    at += end ? BEAT * 2 : BEAT
    return cue
  })
  const last = at + 0.4
  for (let i = 0; i < 12; i++)
    cues.push({
      at: last + i * 0.16,
      x: 0.08 + rng() * 0.84,
      y: 0.12 + rng() * 0.45,
      shape: pick(rng, ['ball', 'willow', 'star', 'heart', 'flower'] as const),
      paint: pick(rng, [...PAINTS, 'rainbow'] as const),
      size: 0.9 + rng() * 0.5,
    })
  return cues
}

/** Now and then one by itself, for the start screen: calm, never two close together. */
export function calmCue(rng: Rng): Omit<Cue, 'at'> {
  return {
    x: 0.1 + rng() * 0.8,
    y: 0.12 + rng() * 0.36,
    shape: pick(rng, SKY_SHAPES),
    paint: randInt(rng, 0, 3) === 0 ? 'rainbow' : pick(rng, PAINTS),
    size: 0.8 + rng() * 0.4,
  }
}
