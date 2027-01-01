/**
 * Copycats: somebody who says back whatever she says, each in a voice of their own. What is worked out here are plain
 * numbers: when she begins to speak and when she is done, and what becomes of her words in the other voice.
 * What she says is never kept and never sent anywhere. It is forgotten with the next thing she says.
 */
import { isTongue, type Tongue } from './tongues'

/** Who can be asked. */
export const COPYCATS = ['parrot', 'mouse', 'bear', 'robot', 'owl', 'bat'] as const
export type Copycat = (typeof COPYCATS)[number]
export const isCopycat = (id: unknown): id is Copycat => (COPYCATS as readonly unknown[]).includes(id)

export type Voice = {
  /** How much faster and higher than she said it. */
  rate: number
  /** Everything from the end to the beginning. */
  backwards?: boolean
  /** It hums along, this many times a second: a robot. */
  hum?: number
  /** It comes back from the walls: after so many seconds, so loud. */
  echo?: readonly (readonly [after: number, loud: number])[]
}

export const VOICES: Record<Copycat, Voice> = {
  parrot: { rate: 1.34 },
  mouse: { rate: 1.8 },
  bear: { rate: 0.72 },
  robot: { rate: 0.98, hum: 52 },
  owl: {
    rate: 0.94,
    echo: [
      [0.32, 0.5],
      [0.64, 0.26],
      [0.96, 0.12],
    ],
  },
  bat: { rate: 1.18, backwards: true },
}

// ------------------------------------------------------------------ listening

/** How loud a piece of sound is, from 0 to 1. */
export function loudness(samples: Float32Array): number {
  let sum = 0
  for (const one of samples) sum += one * one
  return samples.length > 0 ? Math.sqrt(sum / samples.length) : 0
}

/** She is done when it has been quiet for so long: children think in the middle of a sentence. */
export const PAUSE_MS = 850
/** Nobody can remember more than this. */
export const LONGEST_MS = 9000
/** Shorter than this was a knock on the table. */
const SHORTEST_MS = 160
/** However quiet the room is, this is nothing yet. */
const SILENCE = 0.011

/** Told how loud every little piece of sound is, it knows when she begins and when she is done. */
export class Listener {
  /** How loud the room is by itself. */
  private room = SILENCE / 2
  private spoke = 0
  private quiet = 0
  private total = 0
  speaking = false

  /** 'begins' and 'ends' are said once each; 'nothing' when it was only a knock. */
  hear(level: number, ms: number): 'quiet' | 'begins' | 'speaks' | 'ends' | 'nothing' {
    const loud = level > Math.max(SILENCE, this.room * (this.speaking ? 1.7 : 2.6))
    if (!this.speaking) {
      if (!loud) {
        // The room is what is heard all the time: a fan, the street. It is learned quickly when it gets quieter.
        this.room += (level - this.room) * (level < this.room ? 0.4 : 0.06)
        return 'quiet'
      }
      this.speaking = true
      this.spoke = ms
      this.total = ms
      this.quiet = 0
      return 'begins'
    }
    this.total += ms
    if (loud) {
      this.spoke += ms
      this.quiet = 0
    } else this.quiet += ms
    if (this.quiet < PAUSE_MS && this.total < LONGEST_MS) return 'speaks'
    this.speaking = false
    // A fan that was switched on is part of the room from now on.
    if (this.total >= LONGEST_MS && this.quiet === 0) this.room = Math.max(this.room, level * 0.6)
    return this.spoke < SHORTEST_MS ? 'nothing' : 'ends'
  }
}

// ------------------------------------------------------------------ saying it back

/** As loud as it may get, and no louder than so many times what it was: a whisper stays a little softer. */
const PEAK = 0.85
const MOST_GAIN = 9
/** So much is left of the quiet before and after her words, in seconds. */
const AROUND = 0.08

/** Only her words: without the quiet before and after them, and loud enough to be heard. */
export function onlyWords(samples: Float32Array, perSecond: number): Float32Array {
  const step = Math.max(1, Math.round(perSecond * 0.02))
  let peak = 0
  for (const one of samples) peak = Math.max(peak, Math.abs(one))
  if (peak === 0) return new Float32Array(0)
  let first = -1
  let last = 0
  for (let at = 0; at < samples.length; at += step)
    if (loudness(samples.subarray(at, at + step)) > peak * 0.06) {
      if (first < 0) first = at
      last = at + step
    }
  const around = Math.round(perSecond * AROUND)
  const words = samples.slice(Math.max(0, first - around), Math.min(samples.length, last + around))
  const gain = Math.min(MOST_GAIN, PEAK / peak)
  // It comes and goes softly: a sound that is cut off clicks.
  const soft = Math.min(Math.round(perSecond * 0.012), words.length >> 1)
  for (let i = 0; i < words.length; i++) words[i] *= gain * Math.min(1, (i + 1) / soft, (words.length - i) / soft)
  return words
}

/** What she said, in the voice of the other. */
export function inVoice(words: Float32Array, perSecond: number, voice: Voice): Float32Array {
  const { rate, backwards, hum, echo = [] } = voice
  const length = Math.floor(words.length / rate)
  const tail = Math.round(perSecond * Math.max(0, ...echo.map(([after]) => after + 0.05)))
  const out = new Float32Array(echo.length > 0 ? length + tail : length)
  for (let i = 0; i < length; i++) {
    const from = (backwards ? length - 1 - i : i) * rate
    const at = Math.floor(from)
    const next = words[Math.min(words.length - 1, at + 1)]
    let one = words[at] + (next - words[at]) * (from - at)
    if (hum) {
      const wave = Math.sin((2 * Math.PI * hum * i) / perSecond)
      one = one * 0.35 + one * wave * 0.95
    }
    out[i] = one
  }
  for (const [after, loud] of echo) {
    const late = Math.round(after * perSecond)
    for (let i = length - 1; i >= 0; i--) {
      const from = (backwards ? length - 1 - i : i) * rate
      out[i + late] += words[Math.min(words.length - 1, Math.floor(from))] * loud
    }
  }
  let peak = 0
  for (const one of out) peak = Math.max(peak, Math.abs(one))
  if (peak > PEAK) for (let i = 0; i < out.length; i++) out[i] *= PEAK / peak
  return out
}

/** How far the mouth is open, from 0 to 1, for every little while of it. */
export const MOUTH_MS = 45
export function mouthOf(samples: Float32Array, perSecond: number): number[] {
  const step = Math.round((perSecond * MOUTH_MS) / 1000)
  const all: number[] = []
  for (let at = 0; at < samples.length; at += step) all.push(loudness(samples.subarray(at, at + step)))
  const most = Math.max(0.0001, ...all)
  return all.map((one) => Math.min(1, (one / most) * 1.25))
}

// ------------------------------------------------------------------ what is kept

/** Who it was, and the language of the cards. Never what was said. */
export type Kept = { who: Copycat; tongue: Tongue }
export function cleanCopycat(raw: unknown): Kept {
  const { who, tongue } = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<keyof Kept, unknown>>
  return { who: isCopycat(who) ? who : 'parrot', tongue: isTongue(tongue) ? tongue : 'en' }
}
