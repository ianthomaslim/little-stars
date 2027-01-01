/**
 * The paint pot on a picture she has drawn herself: the colour runs out from where she taps, up to the lines.
 *
 * Small hands leave gaps, and a colour that runs out over the whole page is no fun. So it runs like something thick,
 * which does not fit through a narrow gap. Behind a narrow place there may also be a part of the same thing, as the face
 * beside a mouth: it goes there when that is small and closed. Then it runs into the corners. Plain numbers in and out,
 * so that it can be tested.
 */

/** Rows of pixels: y, the first x, and the x after the last one, again and again. */
export type Spans = number[]

export type Poured = {
  /** Where the colour goes. */
  fill: Spans
  /** The soft edge of the lines: there it goes underneath. */
  rim: Spans
}

/** So different (of 255) is another colour. The edge of a line is a little of both. */
const OTHER = 70
/** A large picture is looked at in blocks of pixels: as many as this of them. */
const BLOCKS = 300_000
/** So much thinner it is when it looks for what is behind a narrow place. */
const THIN = 0.35
/** What it finds there is a part of the same thing when it is no more than this much of it, and of the page. */
const OF_IT = 0.2
const OF_PAGE = 0.06
/** It runs so many times the width of a gap into a corner. */
const CORNER = 2.5
/** And she may tap so many times the width of a gap beside the part she means. */
const BESIDE = 2.4

type Colour = readonly [number, number, number]

/** What a pixel looks like on white paper. */
function seen(pixels: Uint8ClampedArray, at: number): Colour {
  const a = pixels[at * 4 + 3] / 255
  const on = (c: number) => c * a + 255 * (1 - a)
  return [on(pixels[at * 4]), on(pixels[at * 4 + 1]), on(pixels[at * 4 + 2])]
}

/** Every pixel that does not have this colour. */
function walls(pixels: Uint8ClampedArray, [r, g, b]: Colour): Uint8Array {
  const wall = new Uint8Array(pixels.length / 4)
  for (let i = 0, at = 0; i < wall.length; i++, at += 4) {
    const a = pixels[at + 3] / 255
    const paper = 255 * (1 - a)
    if (
      Math.abs(pixels[at] * a + paper - r) > OTHER ||
      Math.abs(pixels[at + 1] * a + paper - g) > OTHER ||
      Math.abs(pixels[at + 2] * a + paper - b) > OTHER
    )
      wall[i] = 1
  }
  return wall
}

/** Everything that is no more than `r` beside something, one way and then the other. */
function wider(from: Uint8Array, w: number, h: number, r: number): Uint8Array {
  const across = new Uint8Array(from.length)
  const out = new Uint8Array(from.length)
  const sweep = (source: Uint8Array, into: Uint8Array, start: number, step: number, count: number) => {
    let inside = 0
    for (let i = -r; i < count; i++) {
      if (i + r < count) inside += source[start + (i + r) * step]
      if (i - r - 1 >= 0) inside -= source[start + (i - r - 1) * step]
      if (i >= 0 && inside > 0) into[start + i * step] = 1
    }
  }
  for (let y = 0; y < h; y++) sweep(from, across, y * w, 1, w)
  for (let x = 0; x < w; x++) sweep(across, out, x, w, h)
  return out
}

/** Everything that can be reached from these places without crossing a wall, in so many steps. */
function reached(wall: Uint8Array, w: number, starts: number[], mask: Uint8Array, steps: number, most = Infinity) {
  let edge = starts
  let count = 0
  for (let step = 0; step < steps && edge.length > 0 && count < most; step++) {
    const next: number[] = []
    for (const at of edge) {
      const x = at % w
      for (const to of [x > 0 ? at - 1 : -1, x < w - 1 ? at + 1 : -1, at - w, at + w]) {
        if (to < 0 || to >= wall.length || wall[to] || mask[to]) continue
        mask[to] = 1
        count++
        next.push(to)
      }
    }
    edge = next
  }
  return edge.length === 0
}

/** Those at its edge: something beside them has not been reached. */
function edgeOf(mask: Uint8Array, w: number): number[] {
  const edge: number[] = []
  for (let at = 0; at < mask.length; at++) {
    if (!mask[at]) continue
    const x = at % w
    if ((x > 0 && !mask[at - 1]) || (x < w - 1 && !mask[at + 1]) || !mask[at - w] || !mask[at + w]) edge.push(at)
  }
  return edge
}

/** Adds what is behind a narrow place to what has been reached, where it is small and has lines all around it. */
function behind(run: Uint8Array, wall: Uint8Array, w: number, h: number, beside: number): void {
  const size = run.reduce((sum, on) => sum + on, 0)
  reached(wall, w, edgeOf(run, w), run, beside)
  const most = Math.min(size * OF_IT, w * h * OF_PAGE)
  const been = run.slice()
  for (const at of edgeOf(run, w))
    for (const from of [at - 1, at + 1, at - w, at + w]) {
      if (from < 0 || from >= run.length || wall[from] || been[from]) continue
      const part = [from]
      been[from] = 1
      let open = false
      for (let i = 0; i < part.length; i++) {
        const one = part[i]
        const x = one % w
        if (x === 0 || x === w - 1 || one < w || one >= w * (h - 1)) open = true
        for (const to of [x > 0 ? one - 1 : -1, x < w - 1 ? one + 1 : -1, one - w, one + w]) {
          if (to < 0 || to >= run.length || wall[to] || been[to]) continue
          been[to] = 1
          part.push(to)
        }
      }
      if (!open && part.length <= most) for (const one of part) run[one] = 1
    }
}

function spansOf(mask: Uint8Array, w: number, h: number): Spans {
  const out: Spans = []
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!mask[y * w + x]) continue
      const from = x
      while (x < w && mask[y * w + x]) x++
      out.push(y, from, x)
    }
  }
  return out
}

/**
 * Pours at a point of the picture (in pixels). `gap` is half the width of the gaps it does not run through; `beside` is
 * true once it has looked next to a line.
 * Null when there is nothing to pour into.
 */
export function pour(
  pixels: Uint8ClampedArray,
  w: number,
  h: number,
  px: number,
  py: number,
  gap: number,
  beside = false,
): Poured | null {
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h
  const x0 = Math.min(w - 1, Math.max(0, Math.round(px)))
  const y0 = Math.min(h - 1, Math.max(0, Math.round(py)))
  const block = Math.max(1, Math.ceil(Math.sqrt((w * h) / BLOCKS)))
  const r = Math.max(1, Math.round(gap / block))
  const room = r * block + block

  /** There is nothing else around this point. */
  const open = (x: number, y: number, colour: Colour) => {
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -2; dx <= 2; dx++) {
        const nx = Math.round(x + (dx * room) / 2)
        const ny = Math.round(y + (dy * room) / 2)
        if (!inside(nx, ny)) continue
        const other = seen(pixels, ny * w + nx)
        if (other.some((c, i) => Math.abs(c - colour[i]) > OTHER)) return false
      }
    return true
  }

  let start = y0 * w + x0
  let colour = seen(pixels, start)
  let wall = walls(pixels, colour)
  const mask = new Uint8Array(w * h)

  let thick = open(x0, y0, colour)
  if (!thick) {
    // In a corner, in something small, or on a line. First: is there room close by, on this side of the lines?
    const near = new Uint8Array(w * h)
    near[start] = 1
    const all = reached(wall, w, [start], near, Math.round(room * BESIDE * 2))
    let best = -1
    let least = Infinity
    for (let y = Math.max(0, y0 - Math.round(room * BESIDE)); y < h && y <= y0 + room * BESIDE; y += 2)
      for (let x = Math.max(0, x0 - Math.round(room * BESIDE)); x < w && x <= x0 + room * BESIDE; x += 2) {
        const far = Math.hypot(x - x0, y - y0)
        if (far < least && near[y * w + x] && open(x, y, colour)) [best, least] = [y * w + x, far]
      }
    const paper = Math.min(...colour) > 200
    const crayon = Math.max(...colour) < 90
    if (best < 0 && !beside && !paper && (crayon || !all)) {
      // She has tapped on a line, which is black or goes on and on: she means what is next to it.
      const like = (x: number, y: number, other: Colour) =>
        inside(x, y) && seen(pixels, y * w + x).every((c, i) => Math.abs(c - other[i]) <= OTHER)
      for (let far = 2; far <= room * BESIDE; far++)
        for (let turn = 0; turn < 16; turn++) {
          const [dx, dy] = [Math.cos((turn * Math.PI) / 8), Math.sin((turn * Math.PI) / 8)]
          const x = Math.round(x0 + far * dx)
          const y = Math.round(y0 + far * dy)
          // Two pixels further on it is the same: this is not only the soft edge of the line.
          if (!inside(x, y) || like(x, y, colour)) continue
          if (like(Math.round(x + 2 * dx), Math.round(y + 2 * dy), seen(pixels, y * w + x)))
            return pour(pixels, w, h, x + 2 * dx, y + 2 * dy, gap, true)
        }
    }
    if (best >= 0) {
      start = best
      thick = true
    }
  }

  if (thick) {
    const gw = Math.ceil(w / block)
    const gh = Math.ceil(h / block)
    const blocked = new Uint8Array(gw * gh)
    for (let y = 0, at = 0; y < h; y++)
      for (let x = 0; x < w; x++, at++) if (wall[at]) blocked[Math.floor(y / block) * gw + Math.floor(x / block)] = 1
    const tight = wider(blocked, gw, gh, r)
    const first = Math.floor(Math.floor(start / w) / block) * gw + Math.floor((start % w) / block)
    if (tight[first]) thick = false
    else {
      const run = new Uint8Array(gw * gh)
      run[first] = 1
      reached(tight, gw, [first], run, Infinity)
      const thin = Math.round(r * THIN)
      const closer = thin > 0 ? wider(blocked, gw, gh, thin) : blocked
      behind(run, closer, gw, gh, r - thin + 1)
      const edge: number[] = []
      for (let y = 0, at = 0; y < h; y++)
        for (let x = 0; x < w; x++, at++) {
          const g = Math.floor(y / block) * gw + Math.floor(x / block)
          if (!run[g]) continue
          mask[at] = 1
          const gx = g % gw
          if ((gx > 0 && !run[g - 1]) || (gx < gw - 1 && !run[g + 1]) || (g >= gw && !run[g - gw]) || !run[g + gw])
            edge.push(at)
        }
      // And now into the corners.
      reached(wall, w, edge, mask, Math.round((thin + 1) * block * CORNER))
    }
  }
  if (!thick) {
    mask[start] = 1
    reached(wall, w, [start], mask, Infinity)
  }

  const rim = new Uint8Array(w * h)
  const edge = edgeOf(mask, w)
  const free = new Uint8Array(w * h)
  const grown = mask.slice()
  reached(free, w, edge, grown, 2)
  for (let at = 0; at < grown.length; at++) if (grown[at] && !mask[at]) rim[at] = 1
  return { fill: spansOf(mask, w, h), rim: spansOf(rim, w, h) }
}
