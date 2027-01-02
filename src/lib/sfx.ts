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
  const type = listening ? 'play-and-record' : 'playback'
  if (session && session.type !== type) session.type = type
}

let listening = false
/** While the microphone is on (the Copycats), the same device has to be told that it is for both. */
export function micInUse(on: boolean): void {
  listening = on
  playEvenOnSilent()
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

/** The same for notes that are held, as a flute or a voice does: as loud at the end as at the beginning. */
export function hold(notes: Note[]): () => void {
  if (!getState().settings.sfx) return () => {}
  const c = audio()
  if (!c || c.state !== 'running') return () => {}
  const now = c.currentTime
  const playing = notes.map(({ freq, at = 0, dur = 0.3, wave = 'sine', gain = 0.1 }) => {
    const osc = c.createOscillator()
    const amp = c.createGain()
    const start = now + at
    osc.type = wave
    osc.frequency.setValueAtTime(freq, start)
    amp.gain.setValueAtTime(0.0001, start)
    amp.gain.linearRampToValueAtTime(gain, start + 0.025)
    amp.gain.linearRampToValueAtTime(gain * 0.72, start + Math.min(0.16, dur * 0.5))
    amp.gain.setValueAtTime(gain * 0.72, start + Math.max(dur * 0.5, dur - 0.06))
    amp.gain.linearRampToValueAtTime(0.0001, start + dur)
    osc.connect(amp).connect(out(c))
    osc.start(start)
    osc.stop(start + dur + 0.02)
    return osc
  })
  return () => playing.forEach((osc) => osc.stop())
}

/** How high a bird whistles, from 0 (low) to 1 (high): a bit more than an octave. */
const whistled = (height: number): number => 560 * 2 ** (Math.min(Math.max(height, -0.1), 1.1) * 1.25)

/** A bird whistles a tune: its heights, spread evenly over so many seconds. What it returns stops it. */
export function whistle(heights: readonly number[], seconds: number, loud = 1): () => void {
  if (!getState().settings.sfx || heights.length < 2) return () => {}
  const c = audio()
  if (!c || c.state !== 'running') return () => {}
  const start = c.currentTime + 0.02
  const osc = c.createOscillator()
  const amp = c.createGain()
  osc.frequency.setValueCurveAtTime(Float32Array.from(heights, whistled), start, seconds)
  amp.gain.setValueAtTime(0.0001, start)
  amp.gain.linearRampToValueAtTime(0.11 * loud, start + 0.05)
  amp.gain.setValueAtTime(0.11 * loud, start + seconds - 0.09)
  amp.gain.linearRampToValueAtTime(0.0001, start + seconds)
  osc.connect(amp).connect(out(c))
  osc.start(start)
  osc.stop(start + seconds + 0.03)
  return () => osc.stop()
}

/** A whistle that goes up and down with a finger, for as long as it is on the glass. */
export function whistling(height: number): { to: (height: number) => void; end: () => void } {
  const c = getState().settings.sfx ? audio() : null
  if (!c || c.state !== 'running') return { to: () => {}, end: () => {} }
  const osc = c.createOscillator()
  const amp = c.createGain()
  osc.frequency.value = whistled(height)
  amp.gain.setValueAtTime(0.0001, c.currentTime)
  amp.gain.linearRampToValueAtTime(0.09, c.currentTime + 0.06)
  osc.connect(amp).connect(out(c))
  osc.start()
  let over = false
  return {
    to: (next) => over || osc.frequency.setTargetAtTime(whistled(next), c.currentTime, 0.02),
    end: () => {
      if (over) return
      over = true
      amp.gain.cancelScheduledValues(c.currentTime)
      amp.gain.setTargetAtTime(0.0001, c.currentTime, 0.03)
      osc.stop(c.currentTime + 0.2)
    },
  }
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

/**
 * Something with an engine drives by: soft and dull while it is far away, loud and clear when it is here, and a little
 * lower as it goes. `low` is how deep it hums: a truck 60, a car 90, a motorbike 165.
 */
export function driveBy(low: number, seconds: number, loud = 0.2): void {
  if (!getState().settings.sfx) return
  const c = audio()
  if (!c || c.state !== 'running') return
  const start = c.currentTime
  const here = start + seconds * 0.55
  const end = start + seconds
  const amp = c.createGain()
  amp.gain.setValueAtTime(0.0001, start)
  amp.gain.exponentialRampToValueAtTime(loud * 0.22, start + seconds * 0.16)
  amp.gain.exponentialRampToValueAtTime(loud, here)
  amp.gain.exponentialRampToValueAtTime(0.0001, end)
  const dull = c.createBiquadFilter()
  dull.type = 'lowpass'
  dull.Q.value = 0.9
  dull.frequency.setValueAtTime(low * 3.5, start)
  dull.frequency.exponentialRampToValueAtTime(low * 11, here)
  dull.frequency.exponentialRampToValueAtTime(low * 3, end)
  // The engine turns: the hum flutters a little.
  const turning = c.createGain()
  turning.gain.value = 0.72
  const beat = c.createOscillator()
  const depth = c.createGain()
  beat.frequency.value = low / 4
  depth.gain.value = 0.28
  beat.connect(depth).connect(turning.gain)
  const voices = [
    [1, 'sawtooth'],
    [1.008, 'sawtooth'],
    [2.01, 'triangle'],
  ] as const
  const all = [
    beat,
    ...voices.map(([times, wave]) => {
      const osc = c.createOscillator()
      osc.type = wave
      osc.frequency.setValueAtTime(low * times * 1.05, start)
      osc.frequency.setValueAtTime(low * times * 1.05, here - seconds * 0.08)
      osc.frequency.exponentialRampToValueAtTime(low * times * 0.9, here + seconds * 0.14)
      osc.connect(turning)
      return osc
    }),
  ]
  turning.connect(dull).connect(amp).connect(out(c))
  for (const osc of all) {
    osc.start(start)
    osc.stop(end + 0.05)
  }
  // And the tyres on the road.
  hiss([
    { at: seconds * 0.12, dur: seconds * 0.8, freq: 500, to: 900, gain: loud * 0.5, tight: 0.5 },
    { at: seconds * 0.4, dur: seconds * 0.4, freq: 1100, to: 600, gain: loud * 0.55, tight: 0.5 },
  ])
}

/** The steps of a scale in C, from middle C up: 1 is do, 8 is the do above it. */
const SCALE = [0, 2, 4, 5, 7, 9, 11]
export const stepFreq = (step: number): number =>
  261.63 * 2 ** (Math.floor((step - 1) / 7) + SCALE[(((step - 1) % 7) + 7) % 7] / 12)

/** Who wants to know that an answer was right, also when the sound is off. */
const hearers = new Set<() => void>()
export function onCorrect(hear: () => void): () => void {
  hearers.add(hear)
  return () => {
    hearers.delete(hear)
  }
}

export const sfx = {
  tap: () => play([{ freq: 520, dur: 0.06, wave: 'triangle', gain: 0.12 }]),
  pop: () => play([{ freq: 700, to: 320, dur: 0.09, wave: 'sine', gain: 0.16 }]),
  flip: () => play([{ freq: 380, to: 560, dur: 0.07, wave: 'triangle', gain: 0.1 }]),
  correct: () => {
    for (const hear of hearers) hear()
    play([
      { freq: 784, dur: 0.14, wave: 'triangle' },
      { freq: 1175, at: 0.11, dur: 0.24, wave: 'triangle' },
    ])
  },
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
  /** One hit on a drum of skin: `deep` from 0 (a small hand drum) to 1 (the elephant's). */
  tomtom: (deep: number) =>
    play([
      { freq: 300 - 150 * deep, to: 120 - 60 * deep, dur: 0.2 + 0.1 * deep, wave: 'sine', gain: 0.34 },
      { freq: 620 - 260 * deep, to: 240 - 90 * deep, dur: 0.05, wave: 'triangle', gain: 0.09 },
    ]),
  /** A whole rhythm, each hit at its time in milliseconds. What it returns stops it. */
  drumming: (hits: readonly { ms: number; deep: number; soft?: boolean }[]): (() => void) =>
    play(
      hits.flatMap(({ ms, deep, soft }) => [
        {
          freq: 300 - 150 * deep,
          to: 120 - 60 * deep,
          at: ms / 1000,
          dur: 0.2 + 0.1 * deep,
          wave: 'sine' as const,
          gain: soft ? 0.14 : 0.32,
        },
        {
          freq: 620 - 260 * deep,
          to: 240 - 90 * deep,
          at: ms / 1000,
          dur: 0.05,
          wave: 'triangle' as const,
          gain: soft ? 0.03 : 0.08,
        },
      ]),
    ),
  /** A tune on wooden bars, each note at its time in milliseconds. What it returns stops it. */
  marimba: (notes: readonly { ms: number; step: number }[]): (() => void) =>
    play(
      notes.flatMap(({ ms, step }) => [
        { freq: stepFreq(step), at: ms / 1000, dur: 0.42, gain: 0.15 },
        { freq: stepFreq(step) * 4, at: ms / 1000, dur: 0.09, gain: 0.035 },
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
  /** Somebody has eaten well: short and deep, and it goes up at the end. */
  burp: () =>
    play([
      { freq: 92, to: 128, dur: 0.16, wave: 'sawtooth', gain: 0.09 },
      { freq: 128, to: 84, at: 0.15, dur: 0.2, wave: 'sawtooth', gain: 0.08 },
    ]),
  /** A camera: click-clack. */
  shutter: () =>
    play([
      { freq: 1900, to: 700, dur: 0.035, wave: 'triangle', gain: 0.14 },
      { freq: 1300, to: 420, at: 0.075, dur: 0.05, wave: 'triangle', gain: 0.14 },
    ]),
  /** A cuckoo clock calls the hour: so many times, one in every `ms`. Soft, for somebody is talking meanwhile. */
  cuckoo: (times: number, ms: number) =>
    play(
      Array.from({ length: times }, (_, i) => (i * ms) / 1000).flatMap((at) => [
        { freq: 784, at, dur: 0.11, wave: 'triangle' as const, gain: 0.075 },
        { freq: 622, at: at + ms / 2400, dur: 0.15, wave: 'triangle' as const, gain: 0.075 },
      ]),
    ),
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
  /** Something comes down on the seesaw, or the seesaw on the grass: the heavier (0 to 1), the lower and louder. */
  thump: (heavy: number) => {
    const loud = Math.sqrt(heavy)
    play([
      { freq: 210 - 70 * heavy, to: 60, dur: 0.16, wave: 'triangle', gain: 0.05 + 0.17 * loud },
      { freq: 480 - 200 * heavy, to: 150, dur: 0.045, wave: 'triangle', gain: 0.035 + 0.045 * loud },
    ])
  },
  /** The small voice of an animal that is tickled. The smaller it is, the higher: 1 for a mouse, 0 for an elephant. */
  squeak: (high: number) => {
    const freq = 240 * 2 ** (2.2 * high)
    play([
      { freq, to: freq * 1.5, dur: 0.09, wave: 'triangle', gain: 0.1 },
      { freq: freq * 1.35, to: freq * 0.95, at: 0.11, dur: 0.12, wave: 'triangle', gain: 0.1 },
    ])
  },
  /** Up we go! Soft, for somebody may be talking meanwhile. */
  whee: (high: number) => {
    const freq = 380 * 2 ** (1.1 * high)
    play([
      { freq, to: freq * 2.1, dur: 0.34, wave: 'sine', gain: 0.06 },
      { freq: freq * 2.1, to: freq * 1.4, at: 0.33, dur: 0.24, wave: 'sine', gain: 0.045 },
    ])
  },
  /** Thrown into the air. */
  fling: () =>
    play([
      { freq: 160, to: 640, dur: 0.2, wave: 'triangle', gain: 0.13 },
      { freq: 640, to: 420, at: 0.19, dur: 0.16, wave: 'sine', gain: 0.08 },
    ]),
  /** Somebody small who cannot keep quiet. */
  giggle: () =>
    play(
      [880, 990, 932, 1109, 988].map((freq, i) => ({ freq, to: freq * 1.18, at: i * 0.085, dur: 0.075, gain: 0.075 })),
    ),
  /** Little feet running off to hide. */
  patter: () =>
    play(
      Array.from({ length: 9 }, (_, i) => ({
        freq: i % 2 ? 330 : 280,
        to: 170,
        at: i * 0.075,
        dur: 0.04,
        wave: 'triangle' as const,
        gain: 0.13 * (1 - i * 0.08),
      })),
    ),
  /** Something light flies through the air. */
  whoosh: () =>
    play([
      { freq: 260, to: 920, dur: 0.2, gain: 0.08 },
      { freq: 920, to: 380, at: 0.16, dur: 0.2, gain: 0.06 },
    ]),
  /** A spring. */
  boing: () =>
    play([
      { freq: 160, to: 470, dur: 0.14, wave: 'triangle', gain: 0.14 },
      { freq: 470, to: 210, at: 0.13, dur: 0.16, wave: 'triangle', gain: 0.1 },
      { freq: 210, to: 320, at: 0.28, dur: 0.13, wave: 'triangle', gain: 0.06 },
    ]),
  /** A chicken: tock, tock, tockaw. */
  cluck: () =>
    play([
      { freq: 540, to: 310, dur: 0.06, wave: 'triangle', gain: 0.14 },
      { freq: 540, to: 310, at: 0.16, dur: 0.06, wave: 'triangle', gain: 0.14 },
      { freq: 470, to: 900, at: 0.31, dur: 0.13, wave: 'triangle', gain: 0.13 },
      { freq: 900, to: 520, at: 0.43, dur: 0.12, wave: 'triangle', gain: 0.1 },
    ]),
  /** A small trumpet. */
  toot: () =>
    play([
      { freq: 392, dur: 0.13, wave: 'triangle', gain: 0.13 },
      { freq: 784, dur: 0.13, wave: 'square', gain: 0.018 },
      { freq: 523, at: 0.16, dur: 0.34, wave: 'triangle', gain: 0.14 },
      { freq: 1046, at: 0.16, dur: 0.34, wave: 'square', gain: 0.018 },
    ]),
  /** A toy robot. */
  beep: () =>
    play([
      { freq: 880, dur: 0.07, wave: 'square', gain: 0.04 },
      { freq: 1320, at: 0.11, dur: 0.07, wave: 'square', gain: 0.04 },
      { freq: 660, at: 0.22, dur: 0.12, wave: 'square', gain: 0.04 },
    ]),
  /** A duck, twice. */
  quack: () =>
    play(
      [0, 0.2].flatMap((at) => [
        { freq: 430, to: 290, at, dur: 0.13, wave: 'sawtooth' as const, gain: 0.05 },
        { freq: 860, to: 560, at, dur: 0.1, wave: 'triangle' as const, gain: 0.05 },
      ]),
    ),
  /** A little bell. */
  ding: () =>
    play([
      { freq: 1568, dur: 0.5, gain: 0.11 },
      { freq: 3136, dur: 0.22, gain: 0.03 },
      { freq: 1568, at: 0.2, dur: 0.5, gain: 0.08 },
    ]),
  /** A toy car drives off. */
  zoom: () =>
    play([
      { freq: 110, to: 340, dur: 0.36, wave: 'sawtooth', gain: 0.045 },
      { freq: 340, to: 150, at: 0.34, dur: 0.32, wave: 'sawtooth', gain: 0.03 },
    ]),
  /** One "nee-naw", soft: somebody comes to help. */
  siren: () =>
    play([
      { freq: 622, dur: 0.2, wave: 'triangle', gain: 0.09 },
      { freq: 466, at: 0.2, dur: 0.2, wave: 'triangle', gain: 0.09 },
    ]),
  /** Bubbles going up. */
  bubble: () =>
    play([0, 0.1, 0.19, 0.27].map((at, i) => ({ freq: 420 + i * 110, to: 980 + i * 160, at, dur: 0.07, gain: 0.1 }))),
  /** A sheep. */
  baa: () =>
    play(
      Array.from({ length: 9 }, (_, i) => ({
        freq: i % 2 ? 300 : 335,
        at: i * 0.055,
        dur: 0.075,
        wave: 'triangle' as const,
        gain: 0.1 * (1 - i * 0.07),
      })),
    ),
  /** A chick. */
  cheep: () => play([0, 0.13, 0.24].map((at) => ({ freq: 2100, to: 2900, at, dur: 0.06, gain: 0.06 }))),
  /** A gull over the sea. */
  squawk: () =>
    play(
      [0, 0.34].flatMap((at) => [
        { freq: 880, to: 1450, at, dur: 0.1, wave: 'triangle' as const, gain: 0.07 },
        { freq: 1450, to: 820, at: at + 0.09, dur: 0.2, wave: 'triangle' as const, gain: 0.06 },
      ]),
    ),
  /** A little monster says something in its own language: from deep (0) to high (1). */
  mumble: (high: number) => {
    const freq = 150 * 2 ** (1.6 * high)
    play([
      { freq, to: freq * 1.5, dur: 0.09, wave: 'triangle', gain: 0.13 },
      { freq: freq * 1.6, to: freq * 1.1, at: 0.09, dur: 0.13, wave: 'triangle', gain: 0.11 },
    ])
  },
  /** A cat that is stroked. */
  purr: () =>
    play(
      Array.from({ length: 12 }, (_, i) => ({
        freq: i % 4 < 2 ? 82 : 74,
        at: i * 0.075,
        dur: 0.06,
        wave: 'sawtooth' as const,
        gain: i < 2 || i > 9 ? 0.03 : 0.055,
      })),
    ),
  /** Small feet on their way home. */
  trot: () =>
    play(
      [0, 1, 2, 3, 4, 5, 6].map((i) => ({
        freq: i % 2 ? 330 : 270,
        to: 160,
        at: i * 0.11,
        dur: 0.05,
        wave: 'triangle' as const,
        gain: 0.11 - i * 0.012,
      })),
    ),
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
  /** A marble on a board: the harder (0 to 1), the louder. There are many of them, so each is small. */
  tock: (hard: number) =>
    play([
      { freq: 430 + 130 * hard, to: 240, dur: 0.055, wave: 'triangle', gain: 0.02 + 0.075 * hard },
      { freq: 1250, to: 760, dur: 0.02, wave: 'sine', gain: 0.008 + 0.022 * hard },
    ]),
  /** A bell that a marble touches: softer and shorter than `bell`, for a whole run of them. */
  tinkle: (step: number) => {
    const freq = stepFreq(step + 7)
    play([
      { freq, dur: 0.75, wave: 'sine', gain: 0.1 },
      { freq: freq * 2.76, dur: 0.28, wave: 'sine', gain: 0.022 },
      { freq: freq * 5.4, dur: 0.09, wave: 'sine', gain: 0.008 },
    ])
  },
  /** Two marbles meet: glass on glass. */
  clink: (hard: number) =>
    play([
      { freq: 2480, dur: 0.06, gain: 0.014 + 0.03 * hard },
      { freq: 3900, dur: 0.035, gain: 0.006 + 0.012 * hard },
    ]),
  /** A little drum, by its step on the scale. */
  tom: (step: number, hard = 1) => {
    const freq = stepFreq(step - 7)
    play([
      { freq: freq * 1.5, to: freq * 0.72, dur: 0.22, wave: 'sine', gain: 0.08 + 0.13 * hard },
      { freq: freq * 2.6, to: freq * 1.3, dur: 0.05, wave: 'triangle', gain: 0.045 * hard },
    ])
  },
  /** Up from a trampoline. */
  spring: () =>
    play([
      { freq: 190, to: 520, dur: 0.13, wave: 'triangle', gain: 0.09 },
      { freq: 520, to: 400, at: 0.12, dur: 0.1, wave: 'sine', gain: 0.045 },
    ]),
  /** Something small falls into the bath. */
  plop: () =>
    play([
      { freq: 300, to: 130, dur: 0.07, wave: 'sine', gain: 0.1 },
      { freq: 260, to: 820, at: 0.06, dur: 0.09, wave: 'sine', gain: 0.085 },
    ]),
  /** Water from a can: a breath of it, with a few drops in it. */
  sprinkle: () => {
    hiss([{ freq: 5200, to: 4000, dur: 0.34, gain: 0.02, tight: 0.7 }])
    play(
      Array.from({ length: 4 }, (_, i) => ({
        freq: 950 + Math.random() * 700,
        to: 700,
        at: i * 0.08 + Math.random() * 0.03,
        dur: 0.04,
        wave: 'sine' as const,
        gain: 0.028,
      })),
    )
  },
  /** Something grows a little: up it goes, and a soft note on top, by its step on the scale. */
  grow: (step: number) => {
    const freq = stepFreq(step)
    play([
      { freq: freq / 2, to: freq, dur: 0.2, wave: 'triangle', gain: 0.07 },
      { freq: freq * 2, at: 0.16, dur: 0.5, wave: 'sine', gain: 0.075 },
      { freq: freq * 4, at: 0.16, dur: 0.16, wave: 'sine', gain: 0.012 },
    ])
  },
  /** Wheels over the joint of two rails: two small taps on wood, deeper on a bridge. Heard all the time, so very quiet. */
  clack: (bridge: boolean) =>
    play(
      [0, 0.095].flatMap((at, i) => [
        {
          freq: (bridge ? 240 : 400) - i * 45,
          to: bridge ? 150 : 250,
          at,
          dur: 0.05,
          wave: 'triangle' as const,
          gain: 0.034,
        },
        { freq: bridge ? 620 : 980, to: 500, at, dur: 0.018, wave: 'sine' as const, gain: 0.012 },
      ]),
    ),
  /** A piece of rail is laid: one short note on a bar of wood, by its step on the scale. A whole line of them is a tune. */
  plank: (step: number) => {
    const freq = stepFreq(step)
    play([
      { freq, dur: 0.24, gain: 0.085 },
      { freq: freq * 4, dur: 0.05, gain: 0.018 },
    ])
  },
  /** The board is clapped before a scene is filmed: one dry crack of wood on wood. */
  slate: () =>
    play([
      { freq: 1500, to: 520, dur: 0.035, wave: 'square', gain: 0.05 },
      { freq: 420, to: 170, dur: 0.09, wave: 'triangle', gain: 0.2 },
    ]),
  /** Into a tunnel (down) or out of it (up). */
  whirr: (up: boolean) => play([{ freq: up ? 330 : 760, to: up ? 820 : 260, dur: 0.17, wave: 'sine', gain: 0.07 }]),
  /** Mmm: somebody hums one tone, by its step on the scale. Two voices a little apart make it warm. In a big choir each is softer. */
  hum: (step: number, seconds = 1, loud = 1) => {
    const freq = stepFreq(step)
    play([
      { freq: freq * 0.94, to: freq, dur: seconds, wave: 'triangle', gain: 0.055 * loud },
      { freq: freq * 1.006, at: 0.05, dur: seconds, wave: 'sine', gain: 0.06 * loud },
      { freq: freq * 2, at: 0.05, dur: seconds * 0.8, wave: 'sine', gain: 0.012 * loud },
    ])
  },
  /** A very friendly lion. */
  roar: () =>
    play([
      { freq: 120, to: 190, dur: 0.14, wave: 'sawtooth', gain: 0.05 },
      { freq: 190, to: 95, at: 0.13, dur: 0.26, wave: 'sawtooth', gain: 0.05 },
      { freq: 240, to: 130, at: 0.1, dur: 0.24, wave: 'triangle', gain: 0.08 },
    ]),
  /** A frog: rib-bit. */
  ribbit: () =>
    play([
      { freq: 210, to: 300, dur: 0.09, wave: 'sawtooth', gain: 0.045 },
      { freq: 250, to: 430, at: 0.14, dur: 0.11, wave: 'sawtooth', gain: 0.05 },
    ]),
  /** A small pig, once. */
  oink: () =>
    play([
      { freq: 190, to: 290, dur: 0.08, wave: 'sawtooth', gain: 0.05 },
      { freq: 290, to: 160, at: 0.08, dur: 0.13, wave: 'sawtooth', gain: 0.045 },
    ]),
  /** A monkey: oo-oo-ah! */
  chatter: () =>
    play([
      { freq: 420, to: 560, dur: 0.09, wave: 'triangle', gain: 0.1 },
      { freq: 420, to: 560, at: 0.14, dur: 0.09, wave: 'triangle', gain: 0.1 },
      { freq: 620, to: 840, at: 0.28, dur: 0.14, wave: 'triangle', gain: 0.1 },
    ]),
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
  /** A finger on a soft little nose. */
  boop: () =>
    play([
      { freq: 330, to: 880, dur: 0.09, wave: 'sine', gain: 0.2 },
      { freq: 880, to: 560, at: 0.085, dur: 0.11, wave: 'sine', gain: 0.14 },
    ]),
  /** A mole that has been tickled: hee hee hee. Each of them has a voice of its own, by its step on the scale. */
  chuckle: (step: number) => {
    const freq = stepFreq(step + 3)
    play(
      [0, 1, 2, 3].map((i) => ({
        freq: freq * (i % 2 ? 1.12 : 1.26) * (1 - i * 0.03),
        to: freq * 0.94,
        at: i * 0.115,
        dur: 0.085,
        wave: 'triangle' as const,
        gain: 0.1 - i * 0.012,
      })),
    )
  },
  /** Somebody comes up through the earth: a soft crumble and a pop. Quiet, for the voice may be talking. */
  burrow: (step: number) => {
    const freq = 300 * 2 ** ((step * 2) / 12)
    hiss([{ freq: 420, to: 900, dur: 0.16, gain: 0.05, tight: 0.8 }])
    play([{ freq, to: freq * 2, at: 0.05, dur: 0.11, wave: 'sine', gain: 0.07 }])
  },
  /** ...and goes down again. */
  duck: () => {
    hiss([{ freq: 700, to: 260, dur: 0.15, gain: 0.035, tight: 0.8 }])
    play([{ freq: 420, to: 190, dur: 0.12, wave: 'sine', gain: 0.045 }])
  },
  /** A finger in a hedge: leaves. */
  rustle: () =>
    hiss([
      { freq: 3400, to: 2200, dur: 0.11, gain: 0.05, tight: 0.9 },
      { freq: 2600, to: 3800, at: 0.1, dur: 0.14, gain: 0.04, tight: 0.9 },
    ]),
  /** Somebody asleep: in, and out with a whistle. */
  snore: () => {
    hiss([{ freq: 260, to: 420, dur: 0.5, gain: 0.07, tight: 2.5 }])
    play([{ freq: 620, to: 1040, at: 0.58, dur: 0.42, wave: 'sine', gain: 0.03 }])
  },
  /** A bird sings. */
  tweet: () =>
    play(
      [
        [1800, 2500, 0],
        [2500, 2100, 0.1],
        [2200, 2900, 0.22],
        [2900, 2300, 0.3],
        [2300, 3000, 0.38],
      ].map(([freq, to, at]) => ({ freq, to, at, dur: 0.08, wave: 'sine' as const, gain: 0.06 })),
    ),
  /** An owl, soft and far away: hoo, hoo-hoo. */
  hoot: () =>
    play(
      [
        [0, 0.3],
        [0.5, 0.14],
        [0.68, 0.36],
      ].map(([at, dur]) => ({ freq: 372, to: 330, at, dur, wave: 'sine' as const, gain: 0.1 })),
    ),
  /** A wet brush on paper: a short breath of it, one after the other while she draws, brighter the faster (0 to 1) she goes. */
  brushing: (fast: number) =>
    hiss([{ freq: 800 + 1100 * fast, to: 620 + 600 * fast, dur: 0.17, gain: 0.02 + 0.022 * fast, tight: 0.9 }]),
  /** The end of a stroke: the brush leaves the paper. */
  swish: () => {
    hiss([{ freq: 2100, to: 520, dur: 0.24, gain: 0.07, tight: 0.8 }])
    play([{ freq: 620, to: 930, at: 0.05, dur: 0.12, wave: 'sine', gain: 0.045 }])
  },
  /** Scissors in paper: the blades slide, and meet. */
  snip: () => {
    hiss([
      { freq: 2600, to: 4600, dur: 0.085, gain: 0.05, tight: 0.9 },
      { freq: 5600, to: 4200, at: 0.085, dur: 0.03, gain: 0.07, tight: 1.4 },
    ])
  },
  /** A piece of paper is patted down where it sticks. */
  pat: () => hiss([{ freq: 620, to: 240, dur: 0.1, gain: 0.12, tight: 0.8 }]),
  /** A zip is done up: a soft little buzz on its way up. */
  zip: () => {
    hiss([{ freq: 1500, to: 4200, dur: 0.2, gain: 0.05, tight: 3 }])
    play([{ freq: 1900, to: 2700, at: 0.2, dur: 0.04, wave: 'sine', gain: 0.04 }])
  },
  /** A drop of ink, or of water. */
  drop: () => play([{ freq: 460, to: 1050, dur: 0.07, wave: 'sine', gain: 0.07 }]),
  /** Ink turns into something alive: little bells on their way up, and a soft puff. */
  awaken: () => {
    play(
      [1, 3, 5, 8, 10, 12].flatMap((step, i) => [
        { freq: stepFreq(step + 7), at: i * 0.07, dur: 0.5, wave: 'sine' as const, gain: 0.07 },
        { freq: stepFreq(step + 7) * 2.76, at: i * 0.07, dur: 0.16, wave: 'sine' as const, gain: 0.014 },
      ]),
    )
    hiss([{ freq: 700, to: 2600, dur: 0.42, gain: 0.045, tight: 0.7 }])
  },
  /** Small wings, or the pages of a book. */
  flutter: () =>
    hiss(
      Array.from({ length: 7 }, (_, i) => ({
        at: i * 0.085,
        dur: 0.06,
        gain: 0.06 - i * 0.005,
        freq: 1000 + (i % 2) * 500,
        tight: 1.1,
      })),
    ),
  /** Something big grows out of the ground, or a stone rolls. */
  rumble: () => {
    hiss([{ freq: 130, to: 300, dur: 0.6, gain: 0.13, tight: 0.8 }])
    play([{ freq: 70, to: 150, dur: 0.55, wave: 'triangle', gain: 0.12 }])
  },
  /** A small fire. */
  crackle: () =>
    hiss([
      { freq: 420, to: 520, dur: 0.7, gain: 0.035, tight: 0.7 },
      ...Array.from({ length: 9 }, (_, i) => ({
        at: i * 0.075 + Math.random() * 0.04,
        dur: 0.03,
        gain: 0.05,
        freq: 2400 + Math.random() * 2400,
        tight: 2,
      })),
    ]),
  /** Drops on a roof. */
  rain: () =>
    play(
      Array.from({ length: 12 }, (_, i) => ({
        freq: 1300 + Math.random() * 900,
        to: 900,
        at: i * 0.07 + Math.random() * 0.03,
        dur: 0.035,
        wave: 'sine' as const,
        gain: 0.05,
      })),
    ),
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
