/**
 * Records what she says while she plays theatre. It is turned into small numbers that fit on the device, and goes
 * nowhere else.
 */
import { loudness } from './copycat'
import { Ear } from './microphone'

/** So many samples a second are enough for a voice. */
export const PER_SECOND = 16_000
/** A quiet child is made louder, by so much at most. */
const LOUDER = 6

export class Tape extends Ear {
  private rolling = false
  private pieces: Float32Array[] = []
  private perSecond = PER_SECOND
  /** How loud it is at the moment. */
  level = 0

  protected hear(samples: Float32Array, perSecond: number): void {
    this.level = loudness(samples)
    if (!this.rolling) return
    this.perSecond = perSecond
    this.pieces.push(samples.slice())
  }

  roll(): void {
    this.pieces = []
    this.rolling = true
  }

  /** The recording, small. Null when there is nothing on it. */
  cut(): Uint8Array<ArrayBuffer> | null {
    this.rolling = false
    const { pieces, perSecond } = this
    this.pieces = []
    return pieces.length === 0 ? null : packed(thinner(pieces, perSecond, PER_SECOND))
  }
}

/** Fewer samples a second: each is the middle of those it stands for. */
export function thinner(pieces: readonly Float32Array[], from: number, to: number): Float32Array {
  const all = pieces.reduce((sum, { length }) => sum + length, 0)
  const step = Math.max(1, from / to)
  const out = new Float32Array(Math.floor(all / step))
  let piece = 0
  let at = 0
  let next = 0
  for (let n = 0; n < out.length; n++) {
    next += step
    let sum = 0
    let many = 0
    for (; at < next && piece < pieces.length; at++) {
      let i = at - pieceStart(pieces, piece)
      if (i >= pieces[piece].length) {
        piece++
        i = 0
        if (piece >= pieces.length) break
      }
      sum += pieces[piece][i]
      many++
    }
    out[n] = many > 0 ? sum / many : 0
  }
  return out
}
const starts = new WeakMap<readonly Float32Array[], number[]>()
/** Where each piece begins, counted once. */
function pieceStart(pieces: readonly Float32Array[], piece: number): number {
  let all = starts.get(pieces)
  if (!all) {
    let sum = 0
    all = pieces.map(({ length }) => {
      const here = sum
      sum += length
      return here
    })
    starts.set(pieces, all)
  }
  return all[piece]
}

/** One byte for each sample: fine steps for what is soft, and coarse ones for what is loud (the way of the telephone). */
const MU = 255
export function packed(samples: Float32Array): Uint8Array<ArrayBuffer> {
  // As loud as its loud parts allow, without the one bang of a hand on the table.
  const sizes = Float32Array.from(samples, Math.abs).sort()
  const loud = sizes[Math.floor(sizes.length * 0.995)] ?? 0
  const gain = loud > 0.004 ? Math.min(LOUDER, 0.8 / loud) : 1
  const out = new Uint8Array(samples.length)
  for (let i = 0; i < samples.length; i++) {
    const x = Math.max(-1, Math.min(1, samples[i] * gain))
    const y = (Math.sign(x) * Math.log1p(MU * Math.abs(x))) / Math.log1p(MU)
    out[i] = Math.round((y + 1) * 127.5)
  }
  return out
}
export function unpacked(bytes: Uint8Array): Float32Array<ArrayBuffer> {
  const out = new Float32Array(bytes.length)
  for (let i = 0; i < bytes.length; i++) {
    const y = bytes[i] / 127.5 - 1
    out[i] = (Math.sign(y) * (Math.pow(1 + MU, Math.abs(y)) - 1)) / MU
  }
  return out
}
