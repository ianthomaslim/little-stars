/** The pieces that can be cut from what has been read, and how each is cut. */
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { RATE } from './say.mjs'

/** Two pieces run into each other for 10 ms, as in src/lib/recorded.ts. */
const OVERLAP = RATE / 100
const NUMBERS =
  'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(
    ' ',
  )
const DIGITS = new Map(NUMBERS.map((word, i) => [word, String(i)]))

/** The name of a piece, as `pieceName` and the ends in src/lib/pieces.ts give it. */
export function idOfPart(part, last) {
  const words = part
    .split(/\s+/)
    .filter((word) => /[\p{L}\d]/u.test(word))
    .map((word) => word.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, ''))
    .map((word) => DIGITS.get(word.toLowerCase()) ?? word)
  const marks = part.match(/[,;:.!?]+\s*$/)?.[0].trim() ?? ''
  const mark = marks.match(/[!?.]/)?.[0] ?? marks[0] ?? (last ? '.' : '')
  const end = mark === '?' ? 'q' : mark === '.' || mark === '!' ? 'f' : mark ? 'c' : 'o'
  return `${words.join(' ')}|${end}`
}

/** Every piece there is, by its name. One from a longer sentence is preferred: a word all by itself sounds clipped. */
export function catalogue(dir = fileURLToPath(new URL('./read', import.meta.url))) {
  const all = new Map()
  for (const name of fs.readdirSync(dir)) {
    if (!name.endsWith('.json')) continue
    const { parts, spans } = JSON.parse(fs.readFileSync(`${dir}/${name}`))
    parts.forEach((part, i) => {
      const last = i === parts.length - 1
      const id = idOfPart(part, last)
      const poor = parts.length > 1 || part.length > 8 ? 0 : 1
      const was = all.get(id)
      if (was && was.poor <= poor) return
      all.set(id, {
        file: `${dir}/${name.replace('.json', '.wav')}`,
        i,
        span: spans[i],
        poor,
        startsClause: i === 0 || /[,;:.!?]\s*$/.test(parts[i - 1]),
        endsClause: !id.endsWith('|o'),
        last,
      })
    })
  }
  return all
}

export function loudness(x, from, to) {
  const a = Math.max(0, from)
  const b = Math.min(x.length, to)
  let sum = 0
  for (let i = a; i < b; i++) sum += x[i] * x[i]
  return Math.sqrt(sum / Math.max(1, b - a))
}

/** A sentence, made as loud as every other: by its loud parts, so that pauses do not count. */
export function evened(x) {
  const frames = []
  for (let t = 0; t + 480 <= x.length; t += 480) frames.push(loudness(x, t, t + 480))
  frames.sort((a, b) => b - a)
  const loud = frames.slice(0, Math.max(1, Math.floor(frames.length * 0.4)))
  const level = Math.sqrt(loud.reduce((sum, v) => sum + v * v, 0) / loud.length)
  const peak = x.reduce((most, v) => Math.max(most, Math.abs(v)), 0)
  const gain = Math.min(0.13 / level, 0.95 / peak)
  for (let i = 0; i < x.length; i++) x[i] *= gain
  return x
}

const waves = new Map()
function waveOf(file) {
  const known = waves.get(file)
  if (known) return known
  const bytes = fs.readFileSync(file)
  const x = evened(
    Float32Array.from({ length: (bytes.length - 44) / 2 }, (_, i) => bytes.readInt16LE(44 + i * 2) / 32767),
  )
  if (waves.size > 60) waves.delete(waves.keys().next().value)
  waves.set(file, x)
  return x
}

/** The quietest place near a moment, from so much before it to so much after it. */
export function quietest(x, at, before, after) {
  let best = at
  let low = Infinity
  for (let t = at - before; t <= at + after; t += 60) {
    const loud = loudness(x, t - 120, t + 120) * (1 + Math.abs(t - at) / 4000)
    if (loud < low) [low, best] = [loud, t]
  }
  return best
}

/**
 * Where one word gives way to the next. Never far from the time the voice gives for it: there is a moment of silence
 * inside words too, before every p, t, k, b, d and g, and a cut there would make "star" into "tar".
 */
const seam = (x, at) => quietest(x, at, 720, 720)

export const cut = (piece) => cutOut(waveOf(piece.file), piece)

/** The last word or words of a sentence, after a pause. */
export const cutFrom = (wave, span) =>
  cutOut(evened(wave), { span, i: 1, startsClause: true, endsClause: true, last: true })

function cutOut(x, piece) {
  const [start, stop] = piece.span
  let a
  let b
  if (piece.startsClause) {
    a = piece.i === 0 ? 0 : quietest(x, start, 1800, 600)
    while (a < Math.min(x.length, stop) && loudness(x, a, a + 240) < 0.0045) a += 60
    a -= 180
  } else a = seam(x, start) - OVERLAP / 2
  if (piece.endsClause) {
    // In a quick list there may be no pause at all: "tree, or cake?"
    b = piece.last ? x.length : Math.min(x.length, quietest(x, stop, 1800, 600))
    while (b > a + 480 && loudness(x, b - 240, b) < 0.0035) b -= 60
    b += 240
  } else b = seam(x, stop) + OVERLAP / 2

  const out = x.slice(Math.max(0, Math.floor(a)), Math.min(x.length, Math.floor(b)))
  const n = out.length
  const fadeIn = piece.startsClause ? 72 : OVERLAP
  const fadeOut = piece.endsClause ? 480 : OVERLAP
  // A seam keeps its loudness when both sides are faded along a quarter of a sine.
  const shape = (share, open) => (open ? Math.sin((share * Math.PI) / 2) : share)
  for (let i = 0; i < Math.min(fadeIn, n); i++) out[i] *= shape(i / fadeIn, !piece.startsClause)
  for (let i = 0; i < Math.min(fadeOut, n); i++) out[n - 1 - i] *= shape(i / fadeOut, !piece.endsClause)
  return out
}
