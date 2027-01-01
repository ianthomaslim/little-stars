/**
 * Sound effects, made on the fly with the Web Audio API, so they need no
 * files. Every sound is short and soft: nothing here should startle.
 */
import { getState } from './store'

type Wave = OscillatorType

let ctx: AudioContext | null = null

/** The browser's sound system, shared with the recorded voice (see clips.ts), or null where there is none. */
export function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (ctx) return ctx
  const Ctor =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  try {
    ctx = new Ctor()
  } catch {
    ctx = null
  }
  return ctx
}

/** Browsers keep audio silent until the first touch. Call this from a tap. */
export function unlockAudio(): void {
  const c = audio()
  if (c && c.state !== 'running' && c.state !== 'closed') void c.resume().catch(() => {})
}

/**
 * A phone switched to silent also silences web sounds, but not its own talking voice. This asks for the same for the
 * recorded one: without it a child hears nothing on a phone that somebody has switched to silent.
 */
export function playEvenOnSilent(): void {
  const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession
  if (session && session.type !== 'playback') session.type = 'playback'
}

const away = () => typeof document !== 'undefined' && document.visibilityState === 'hidden'

/** Settles as soon as the app can be seen: at once, unless it has been left for the moment. */
export function inSight(): Promise<void> {
  if (!away()) return Promise.resolve()
  return new Promise((resolve) => {
    const look = () => {
      if (away()) return
      document.removeEventListener('visibilitychange', look)
      resolve()
    }
    document.addEventListener('visibilitychange', look)
  })
}

/** Nothing more is heard while the app is out of sight. What was being said goes on when she is back. */
export function quietWhenAway(): void {
  let playing = false
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return
    if (away()) {
      playing = ctx.state === 'running'
      void ctx.suspend().catch(() => {})
    } else if (playing) {
      void ctx.resume().catch(() => {})
    }
  })
}

/** Waits until she is here, and sees to it that sound can be heard. False when the device does not allow it. */
export async function awake(c: AudioContext): Promise<boolean> {
  await inSight()
  playEvenOnSilent()
  if (c.state !== 'running')
    await Promise.race([c.resume().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 300))])
  return c.state === 'running'
}

/** With the clock of the sound system standing still for this long, nothing is coming any more. */
const STANDS_STILL_MS = 1500

/**
 * Waits until the sound that ends at `end` has been heard, or `current` says that it was cut short. By the clock
 * rather than by the "ended" event, which some browsers forget to send, and in small steps, so that whoever is waiting
 * hears at once when it is cut short. Now and then a device stops that clock without a word, after a phone call for
 * example. Then the wait is over, and the sound system is started afresh.
 */
export async function heard(c: AudioContext, end: number, current: () => boolean): Promise<void> {
  let at = c.currentTime
  let moved = performance.now()
  while (current() && c.currentTime < end) {
    await new Promise((resolve) => setTimeout(resolve, Math.min(100, Math.max(10, (end - c.currentTime) * 1000))))
    if (c.state !== 'running') {
      if (!(await awake(c))) return
      moved = performance.now()
    } else if (c.currentTime !== at) {
      at = c.currentTime
      moved = performance.now()
    } else if (performance.now() - moved > STANDS_STILL_MS) {
      void c
        .suspend()
        .then(() => c.resume())
        .catch(() => {})
      return
    }
  }
}

/** Up to here a sound goes out as it is. */
const KNEE = 0.6
/** Louder than this together never happens: it is as far as the curve goes. */
const LOUDEST = 3

/** What a level becomes on its way out: soft sounds stay as they are, and many at once are rounded off, not cut off. */
export const softened = (level: number): number => {
  const loud = Math.abs(level)
  if (loud <= KNEE) return level
  const room = 0.98 - KNEE
  return Math.sign(level) * (KNEE + room * Math.tanh((loud - KNEE) / room))
}

let door: { to: AudioNode; of: AudioContext } | null = null

/** Where all effects go through on their way to the speaker: a whole band and a sky full of fireworks must not crackle. */
function out(c: AudioContext): AudioNode {
  if (door?.of === c) return door.to
  let to: AudioNode = c.destination
  if (typeof c.createWaveShaper === 'function') {
    const inlet = c.createGain()
    inlet.gain.value = 1 / LOUDEST
    const shaper = c.createWaveShaper()
    const points = 1025
    shaper.curve = Float32Array.from({ length: points }, (_, i) => softened(((i / (points - 1)) * 2 - 1) * LOUDEST))
    inlet.connect(shaper).connect(c.destination)
    to = inlet
  }
  door = { to, of: c }
  return to
}

export type Note = {
  freq: number
  /** Seconds from now. */
  at?: number
  dur?: number
  wave?: Wave
  gain?: number
  /** Glide to this pitch by the end of the note. */
  to?: number
}

/** The time on the clock of the sound system, in seconds, or null while nothing can be heard. */
export const soundClock = (): number | null => {
  const c = audio()
  return c?.state === 'running' && getState().settings.sfx ? c.currentTime : null
}

/** Plays the notes. What it returns stops those that are still to come. */
export function play(notes: Note[]): () => void {
  if (!getState().settings.sfx) return () => {}
  const c = audio()
  if (!c || c.state !== 'running') return () => {}
  const playing: OscillatorNode[] = []
  const now = c.currentTime
  for (const n of notes) {
    const start = now + (n.at ?? 0)
    const dur = n.dur ?? 0.15
    const peak = n.gain ?? 0.18
    const osc = c.createOscillator()
    const amp = c.createGain()
    osc.type = n.wave ?? 'sine'
    osc.frequency.setValueAtTime(n.freq, start)
    if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to, start + dur)
    amp.gain.setValueAtTime(0.0001, start)
    amp.gain.exponentialRampToValueAtTime(peak, start + 0.012)
    amp.gain.exponentialRampToValueAtTime(0.0001, start + dur)
    osc.connect(amp).connect(out(c))
    osc.start(start)
    osc.stop(start + dur + 0.02)
    playing.push(osc)
  }
  return () => playing.forEach((osc) => osc.stop())
}

export type Hiss = {
  /** Seconds from now. */
  at?: number
  dur?: number
  gain?: number
  /** The pitch of the hiss, and where it goes by the end: low is a rumble, high a crackle. */
  freq: number
  to?: number
  /** Narrow (5) sounds like a whistle in the wind, wide (0.7) like a wave. */
  tight?: number
}

/** A second of noise, made once: what rain, a wave, a shaker and a crackle are made of. */
let noise: AudioBuffer | null = null

/** Plays a hiss for each. Quiet where sounds are switched off, like `play`. */
export function hiss(parts: Hiss[]): void {
  if (!getState().settings.sfx) return
  const c = audio()
  if (!c || c.state !== 'running') return
  if (!noise || noise.sampleRate !== c.sampleRate) {
    noise = c.createBuffer(1, c.sampleRate, c.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  for (const { at = 0, dur = 0.2, gain = 0.1, freq, to, tight = 0.8 } of parts) {
    const start = c.currentTime + at
    const source = c.createBufferSource()
    source.buffer = noise
    source.loop = true
    const band = c.createBiquadFilter()
    band.type = 'bandpass'
    band.Q.value = tight
    band.frequency.setValueAtTime(freq, start)
    if (to) band.frequency.exponentialRampToValueAtTime(to, start + dur)
    const amp = c.createGain()
    amp.gain.setValueAtTime(0.0001, start)
    amp.gain.exponentialRampToValueAtTime(gain, start + Math.min(0.02, dur / 4))
    amp.gain.exponentialRampToValueAtTime(0.0001, start + dur)
    source.connect(band).connect(amp).connect(out(c))
    source.start(start, Math.random() * 0.5)
    source.stop(start + dur + 0.02)
  }
}

/** The steps of a scale in C, from middle C up: 1 is do, 8 is the do above it. */
const SCALE = [0, 2, 4, 5, 7, 9, 11]
export const stepFreq = (step: number): number =>
  261.63 * 2 ** (Math.floor((step - 1) / 7) + SCALE[(((step - 1) % 7) + 7) % 7] / 12)

export const sfx = {
  tap: () => play([{ freq: 520, dur: 0.06, wave: 'triangle', gain: 0.12 }]),
  pop: () => play([{ freq: 700, to: 320, dur: 0.09, wave: 'sine', gain: 0.16 }]),
  flip: () => play([{ freq: 380, to: 560, dur: 0.07, wave: 'triangle', gain: 0.1 }]),
  correct: () =>
    play([
      { freq: 784, dur: 0.14, wave: 'triangle' },
      { freq: 1175, at: 0.11, dur: 0.24, wave: 'triangle' },
    ]),
  /** A gentle low "boop": a nudge to try again, never a buzzer. */
  wrong: () => play([{ freq: 240, to: 190, dur: 0.2, wave: 'sine', gain: 0.14 }]),
  /** A friendly bus horn. */
  honk: () =>
    play([
      { freq: 392, dur: 0.14, wave: 'triangle', gain: 0.14 },
      { freq: 494, dur: 0.14, wave: 'triangle', gain: 0.1 },
      { freq: 392, at: 0.2, dur: 0.26, wave: 'triangle', gain: 0.14 },
      { freq: 494, at: 0.2, dur: 0.26, wave: 'triangle', gain: 0.1 },
    ]),
  /** The drum of the dragon dance: dong, dong, dong-dong-dong. */
  drums: () =>
    play(
      [0, 0.36, 0.72, 0.9, 1.08].flatMap((at) => [
        { freq: 170, to: 70, at, dur: 0.22, wave: 'sine' as const, gain: 0.3 },
        { freq: 340, to: 150, at, dur: 0.07, wave: 'triangle' as const, gain: 0.08 },
      ]),
    ),
  /** A line of a song on the angklung: bamboo tubes, two to a note and an octave apart, shaken as long as the note lasts. */
  angklung: (notes: readonly number[], beatMs: number): (() => void) => {
    const beat = beatMs / 1000
    const shake = 0.062
    return play(
      notes.flatMap((freq, n) => {
        const last = n === notes.length - 1
        return Array.from({ length: Math.round((beat * (last ? 2.4 : 1)) / shake) }, (_, k) => k).flatMap((k) => {
          const at = n * beat + k * shake
          const soft = last ? 1 / (1 + k * 0.35) : 1
          return [
            { freq, at, dur: 0.17, gain: 0.13 * soft },
            { freq: freq * 2, at: at + 0.012, dur: 0.12, gain: 0.07 * soft },
            { freq: freq * 5.1, at, dur: 0.025, wave: 'triangle' as const, gain: 0.018 * soft },
          ]
        })
      }),
    )
  },
  /** A hollow knock: an angklung that was not the one. */
  knock: () =>
    play([
      { freq: 210, to: 150, dur: 0.1, wave: 'triangle', gain: 0.16 },
      { freq: 190, to: 140, at: 0.13, dur: 0.12, wave: 'triangle', gain: 0.12 },
    ]),
  /** Something small to eat, gone in one bite. */
  munch: () =>
    play([
      { freq: 300, to: 130, dur: 0.07, wave: 'triangle', gain: 0.16 },
      { freq: 260, to: 110, at: 0.11, dur: 0.07, wave: 'triangle', gain: 0.13 },
    ]),
  /** A camera: click-clack. */
  shutter: () =>
    play([
      { freq: 1900, to: 700, dur: 0.035, wave: 'triangle', gain: 0.14 },
      { freq: 1300, to: 420, at: 0.075, dur: 0.05, wave: 'triangle', gain: 0.14 },
    ]),
  /** Something falls in the water. */
  splash: () =>
    play([
      { freq: 520, to: 120, dur: 0.16, wave: 'sine', gain: 0.16 },
      { freq: 300, to: 700, at: 0.14, dur: 0.09, wave: 'sine', gain: 0.09 },
      { freq: 420, to: 900, at: 0.22, dur: 0.08, wave: 'sine', gain: 0.07 },
    ]),
  /** Two or three bubbles on their way up. */
  bubbles: () =>
    play([
      { freq: 340, to: 760, dur: 0.08, wave: 'sine', gain: 0.08 },
      { freq: 430, to: 980, at: 0.1, dur: 0.07, wave: 'sine', gain: 0.07 },
      { freq: 390, to: 860, at: 0.22, dur: 0.08, wave: 'sine', gain: 0.05 },
    ]),
  /** A spade in the sand, twice. */
  dig: () =>
    play([
      { freq: 180, to: 90, dur: 0.09, wave: 'triangle', gain: 0.16 },
      { freq: 200, to: 95, at: 0.2, dur: 0.09, wave: 'triangle', gain: 0.16 },
    ]),
  /** Peekaboo! The lid comes off. */
  peekaboo: () =>
    play([
      { freq: 330, to: 880, dur: 0.22, wave: 'triangle', gain: 0.13 },
      { freq: 1175, at: 0.2, dur: 0.16, wave: 'triangle', gain: 0.12 },
    ]),
  /** One of a row popping up: each a step higher than the one before. */
  hop: (step: number) => {
    const freq = 392 * 2 ** ((Math.min(step, 14) * 2) / 12)
    play([{ freq, to: freq * 1.35, dur: 0.1, wave: 'sine', gain: 0.13 }])
  },
  /** A rocket goes up: a soft whistle, as long as it climbs. */
  rocket: (seconds: number) => {
    play([{ freq: 520, to: 1500, dur: seconds, wave: 'sine', gain: 0.028 }])
    hiss([{ freq: 900, to: 2600, dur: seconds, gain: 0.03, tight: 1.5 }])
  },
  /** ...and opens: a far, low thump, and the crackle of the sparks. */
  boom: () => {
    play([{ freq: 130, to: 42, dur: 0.42, wave: 'sine', gain: 0.24 }])
    hiss([
      { freq: 500, to: 160, dur: 0.3, gain: 0.09 },
      ...Array.from({ length: 7 }, (_, i) => ({
        at: 0.28 + i * 0.085 + Math.random() * 0.05,
        dur: 0.035,
        gain: 0.03 - i * 0.003,
        freq: 3200 + Math.random() * 2600,
        tight: 2,
      })),
    ])
  },
  /** A breath that blows out a candle. */
  puff: () => hiss([{ freq: 900, to: 380, dur: 0.38, gain: 0.16, tight: 0.7 }]),
  /** One note on little bells, by its step on the scale. */
  bell: (step: number) => {
    const freq = stepFreq(step + 7)
    play([
      { freq, dur: 0.9, wave: 'sine', gain: 0.14 },
      { freq: freq * 2.76, dur: 0.35, wave: 'sine', gain: 0.03 },
      { freq: freq * 5.4, dur: 0.12, wave: 'sine', gain: 0.012 },
    ])
  },
  /** The same bells, short and soft: for something that rings again and again while she draws. */
  chime: (step: number) => {
    const freq = stepFreq(step + 7)
    play([
      { freq, dur: 0.42, wave: 'sine', gain: 0.055 },
      { freq: freq * 2.76, dur: 0.14, wave: 'sine', gain: 0.012 },
    ])
  },
  star: () =>
    play([
      { freq: 1319, dur: 0.1, wave: 'sine', gain: 0.12 },
      { freq: 1760, at: 0.07, dur: 0.18, wave: 'sine', gain: 0.12 },
    ]),
  win: () =>
    play([
      { freq: 523, dur: 0.16, wave: 'triangle' },
      { freq: 659, at: 0.13, dur: 0.16, wave: 'triangle' },
      { freq: 784, at: 0.26, dur: 0.16, wave: 'triangle' },
      { freq: 1047, at: 0.39, dur: 0.5, wave: 'triangle' },
      { freq: 784, at: 0.39, dur: 0.5, wave: 'sine', gain: 0.1 },
    ]),
}

/** A tiny buzz on phones that support it (Android). */
export function buzz(ms = 12): void {
  if (!getState().settings.sfx) return
  try {
    navigator.vibrate?.(ms)
  } catch {
    // Not supported: nothing to do.
  }
}
