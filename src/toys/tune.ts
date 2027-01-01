/** Plays a song of Sing Along in time: the tune, and softly under it a bass, two notes of the chord and a shaker. */
import { hiss, hold, play, soundClock, type Note } from '../lib/sfx'
import { pitchOf, type Song } from './songs'

/** Notes this far ahead are handed to the sound system, which plays them on time whatever the screen is doing. */
const AHEAD_S = 0.22
const LOOK_MS = 45

/** How a chord lies under the tune, by its lowest note. */
const UNDER: Record<number, readonly [low: number, one: number, two: number]> = {
  1: [-6, 3, 5],
  4: [-3, 4, 6],
  5: [-2, 2, 5],
}

const clap = (at: number) =>
  hiss([
    { at, dur: 0.035, freq: 1500, gain: 0.28 },
    { at: at + 0.018, dur: 0.11, freq: 1250, gain: 0.3 },
  ])
const tick = (at: number, first: boolean) =>
  play([{ freq: first ? 1180 : 880, at, dur: 0.07, wave: 'triangle', gain: 0.16 }])

/** What goes along with a beat of a bar. */
function along(song: Song, beat: number, at: number, beatS: number): void {
  const { from, meter, chords, key } = song
  const bar = Math.floor((beat - from) / meter)
  const chord = chords[bar]
  if (!chord) return
  const inBar = beat - from - bar * meter
  const [low, one, two] = UNDER[chord[0]]
  const bass = (step: number, long: number): Note[] => [
    { freq: pitchOf(key, step), at, dur: beatS * long, wave: 'triangle', gain: 0.1 },
    { freq: pitchOf(key, step) * 2, at, dur: beatS * long * 0.6, gain: 0.03 },
  ]
  const pluck = (): Note[] =>
    [one, two].flatMap((step) => [{ freq: pitchOf(key, step), at, dur: 0.24, wave: 'triangle' as const, gain: 0.035 }])
  const shake = (gain: number) => hiss([{ at, dur: 0.04, freq: 5200, gain }])
  if (meter === 6) {
    if (inBar === 0) play(bass(low, 2.6))
    if (inBar === 3) play(bass(low + 4, 2.4))
    if (inBar === 2 || inBar === 5) play(pluck())
    return shake(inBar % 3 === 0 ? 0.03 : 0.014)
  }
  if (inBar === 0) play(bass(low, 1.5))
  else if (meter === 4 && inBar === 2) play(bass(low + 4, 1.4))
  else play(pluck())
  shake(inBar === 0 ? 0.035 : 0.02)
}

export class Tune {
  private timer: ReturnType<typeof setInterval> | undefined
  /** When beat 0 is, or was, on the clock. */
  private zero = 0
  private beatS = 0.5
  private next = 0
  private nextBeat = 0
  private stopped = 0
  private ending: (() => void)[] = []
  private sounding = true
  private readonly song: Song
  private readonly onEnd: () => void

  constructor(song: Song, onEnd: () => void) {
    this.song = song
    this.onEnd = onEnd
    this.stopped = this.lead
  }

  /** The beat to start from: one bar of ticks goes before. */
  get lead(): number {
    return this.song.from - this.song.meter
  }
  get on(): boolean {
    return this.timer !== undefined
  }
  /** Where we are, in beats. */
  get beat(): number {
    return this.on ? (this.clock() - this.zero) / this.beatS : this.stopped
  }

  private clock(): number {
    // Without sound the words still go by in time.
    return (this.sounding ? soundClock() : null) ?? performance.now() / 1000
  }

  /** `mute`: her own voice is played back, and the music is on it already. */
  start(from: number, slow: number, mute = false): void {
    this.stop()
    this.sounding = soundClock() !== null
    this.beatS = this.song.beat * slow
    this.zero = this.clock() + 0.12 - from * this.beatS
    this.next = this.song.notes.findIndex(({ at }) => at >= from - 0.01)
    if (this.next < 0) this.next = this.song.notes.length
    this.nextBeat = Math.ceil(from - 0.01)
    this.timer = setInterval(() => this.look(mute), LOOK_MS)
    this.look(mute)
  }

  /** Stops at once. Where it was is kept in `beat`. */
  stop(): void {
    if (this.timer === undefined) return
    this.stopped = this.beat
    clearInterval(this.timer)
    this.timer = undefined
    for (const end of this.ending) end()
    this.ending = []
  }

  private look(mute: boolean): void {
    const { song, beatS } = this
    const until = this.beat + AHEAD_S / beatS
    const left = (beat: number) => Math.max(0, (beat - this.beat) * beatS)
    for (; this.nextBeat < until && this.nextBeat < song.beats; this.nextBeat++) {
      if (mute) continue
      const at = left(this.nextBeat)
      if (this.nextBeat < song.from) {
        // One, two, three ... and in six only the two that count.
        const n = this.nextBeat - this.lead
        if (this.nextBeat < 0 && (song.meter !== 6 || n % 3 === 0)) tick(at, n === 0)
      } else along(song, this.nextBeat, at, beatS)
    }
    for (; this.next < song.notes.length && song.notes[this.next].at < until; this.next++) {
      if (mute) continue
      const { at, beats, step, cue } = song.notes[this.next]
      if (cue === 'clap') {
        clap(left(at))
        continue
      }
      const freq = pitchOf(song.key, step)
      const dur = Math.max(0.12, beats * beatS * 0.94)
      this.ending = [
        ...this.ending.slice(-4),
        hold([
          { freq, at: left(at), dur, wave: 'triangle', gain: 0.17 },
          { freq: freq * 2, at: left(at), dur, gain: 0.045 },
          { freq: freq * 3, at: left(at), dur: dur * 0.7, gain: 0.014 },
        ]),
      ]
    }
    if (this.beat >= song.beats + 0.4) {
      this.stop()
      this.onEnd()
    }
  }
}
