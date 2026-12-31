/**
 * The Animal Band: who plays what in it, the songs for the bars, and the engine that keeps everybody in time.
 * All songs are old ones that belong to everybody.
 */
import { hiss, play, soundClock, stepFreq, type Note } from '../lib/sfx'

// ----------------------------------------------------------------- the players

export const PLAYERS = ['elephant', 'monkey', 'frog', 'bear', 'cat', 'bird'] as const
export type Player = (typeof PLAYERS)[number]

/** Eight to a bar, and four bars, after which it all begins again. */
export const STEPS = 32
/** Seconds from one step to the next. */
export const STEP_S = 0.29

/** The chord of each bar, by the steps of the scale: C, A minor, F, G. All the bars go well with them. */
const CHORDS = [
  [1, 3, 5],
  [-1, 1, 3],
  [-1, 1, 4],
  [0, 2, 5],
]
/** The lowest note of each chord, and the other one the bear goes to. */
const BASS: [root: number, other: number][] = [
  [-6, -2],
  [-1, -4],
  [-3, -6],
  [-2, -5],
]
/** What the bird whistles: the note for each step, and how many steps it lasts. */
const TUNE: Record<number, [step: number, long: number]> = {
  0: [12, 2],
  2: [13, 1],
  3: [15, 3],
  6: [13, 1],
  7: [12, 1],
  8: [10, 3],
  12: [12, 1],
  13: [10, 1],
  14: [8, 2],
  16: [13, 2],
  18: [12, 1],
  19: [13, 3],
  22: [12, 1],
  23: [10, 1],
  24: [9, 3],
  28: [10, 1],
  29: [9, 1],
  30: [12, 2],
}

type Sound = { notes: Note[]; hisses?: Parameters<typeof hiss>[0] }

/** What a player does at a step of the round, or null when it waits. */
export function soundOf(player: Player, step: number): Sound | null {
  const bar = Math.floor(step / 8)
  const beat = step % 8
  switch (player) {
    case 'elephant':
      if (beat !== 0 && beat !== 4 && !(beat === 3 && bar % 2 === 1)) return null
      return {
        notes: [
          { freq: 165, to: 52, dur: 0.26, gain: beat === 3 ? 0.18 : 0.3 },
          { freq: 330, to: 140, dur: 0.06, wave: 'triangle', gain: 0.08 },
        ],
      }
    case 'monkey':
      if (beat !== 2 && beat !== 6 && !(beat === 7 && bar === 3)) return null
      return { notes: [], hisses: [{ freq: 6200, to: 5200, dur: 0.2, gain: 0.07, tight: 0.7 }] }
    case 'frog':
      return { notes: [], hisses: [{ freq: 4200, dur: 0.05, gain: beat % 2 === 1 ? 0.075 : 0.035, tight: 1.4 }] }
    case 'bear': {
      if (beat !== 0 && beat !== 3 && beat !== 4 && beat !== 6) return null
      const freq = stepFreq(BASS[bar][beat === 4 ? 1 : 0])
      return {
        notes: [
          { freq, dur: 0.42, wave: 'triangle', gain: 0.24 },
          { freq: freq * 2, dur: 0.2, gain: 0.05 },
        ],
      }
    }
    case 'cat':
      if (beat !== 0 && beat !== 2 && beat !== 3 && beat !== 5 && beat !== 6) return null
      return {
        // A strum: one string after the other, downwards or up.
        notes: (beat === 3 || beat === 5 ? [...CHORDS[bar]].reverse() : CHORDS[bar]).flatMap((note, i) => [
          { freq: stepFreq(note), at: i * 0.018, dur: 0.34, wave: 'triangle' as const, gain: 0.07 },
          { freq: stepFreq(note) * 2, at: i * 0.018, dur: 0.16, gain: 0.025 },
        ]),
      }
    case 'bird': {
      const now = TUNE[step]
      if (!now) return null
      const freq = stepFreq(now[0])
      return { notes: [{ freq: freq * 0.97, to: freq, dur: now[1] * STEP_S * 0.92, gain: 0.07 }] }
    }
  }
}

/** Notes this far ahead are handed to the sound system, which plays them on time whatever the screen is doing. */
const AHEAD_S = 0.18
const LOOK_MS = 45

/** Keeps the players in time. `onHit` is told in how many milliseconds somebody will be heard. */
export class Band {
  readonly playing = new Set<Player>()
  private step = 0
  private next = 0
  private timer: ReturnType<typeof setInterval> | undefined
  private readonly onHit: (player: Player, ms: number) => void

  constructor(onHit: (player: Player, ms: number) => void) {
    this.onHit = onHit
  }

  toggle(player: Player): boolean {
    if (this.playing.delete(player)) {
      if (this.playing.size === 0) this.stop()
      return false
    }
    this.playing.add(player)
    if (this.timer === undefined) {
      this.step = 0
      this.next = 0
      this.timer = setInterval(() => this.look(), LOOK_MS)
      this.look()
    }
    return true
  }

  stop(): void {
    clearInterval(this.timer)
    this.timer = undefined
    this.playing.clear()
  }

  private look(): void {
    const now = soundClock()
    if (now === null) return
    // At the start, or after the sound was away for a moment: on from here, without catching up.
    if (this.next < now) this.next = now + 0.05
    while (this.next < now + AHEAD_S) {
      const at = this.next - now
      for (const player of this.playing) {
        const sound = soundOf(player, this.step)
        if (!sound) continue
        if (sound.notes.length > 0) play(sound.notes.map((note) => ({ ...note, at: at + (note.at ?? 0) })))
        if (sound.hisses) hiss(sound.hisses.map((one) => ({ ...one, at })))
        this.onHit(player, at * 1000)
      }
      this.next += STEP_S
      this.step = (this.step + 1) % STEPS
    }
  }
}

// -------------------------------------------------------------------- the bars

export const INSTRUMENTS = ['xylophone', 'gamelan', 'angklung', 'piano'] as const
export type Instrument = (typeof INSTRUMENTS)[number]

/** How many bars there are: from do to the do above it. */
export const BARS = 8

/** One note of the instrument she plays. */
export function strike(instrument: Instrument, step: number): void {
  const freq = stepFreq(step)
  switch (instrument) {
    case 'xylophone':
      play([
        { freq: freq * 2, dur: 0.5, gain: 0.2 },
        { freq: freq * 8, dur: 0.09, gain: 0.05 },
        { freq: freq * 2, dur: 0.12, wave: 'triangle', gain: 0.07 },
      ])
      hiss([{ freq: 2400, dur: 0.02, gain: 0.05 }])
      return
    case 'gamelan':
      // Bronze: long, and two bars tuned a little apart, so that the sound shimmers.
      play([
        { freq, dur: 1.9, gain: 0.13 },
        { freq: freq * 1.012, dur: 1.9, gain: 0.11 },
        { freq: freq * 2.71, dur: 0.7, gain: 0.05 },
        { freq: freq * 5.2, dur: 0.25, gain: 0.02 },
      ])
      return
    case 'angklung':
      play(
        Array.from({ length: 8 }, (_, k) => k * 0.062).flatMap((at, k) => [
          { freq: freq * 2, at, dur: 0.17, gain: 0.13 * (1 - k * 0.07) },
          { freq: freq * 4, at: at + 0.012, dur: 0.12, gain: 0.06 * (1 - k * 0.07) },
        ]),
      )
      return
    case 'piano':
      play([
        { freq, dur: 1.1, wave: 'triangle', gain: 0.2 },
        { freq: freq * 2, dur: 0.7, gain: 0.07 },
        { freq: freq * 3, dur: 0.35, gain: 0.03 },
        { freq: freq * 4.02, dur: 0.18, gain: 0.02 },
      ])
  }
}

// -------------------------------------------------------------------- the songs

/** A note on the scale (1 is do), and how many beats it lasts. */
export type SongNote = [step: number, beats: number]
export type Song = {
  id: string
  name: string
  /** Seconds to a beat, when the band plays it for her. */
  beat: number
  /** The bars begin with this note: 1 is do. */
  from: number
  /** Beats to a bar. */
  meter: number
  lines: SongNote[][]
}

/** "5 5- 6. 8": a note is one beat, each - makes it one longer, a . half as long, and : one and a half times. */
const line = (text: string): SongNote[] =>
  text.split(' ').map((word) => {
    const [, step, marks] = /^(-?\d+)([-.:,]*)$/.exec(word)!
    let beats = 1
    for (const mark of marks) beats = mark === '-' ? beats + 1 : mark === ':' ? beats * 1.5 : beats * 0.5
    return [Number(step), beats]
  })
const lines = (...texts: string[]) => texts.map(line)

export const SONGS: Song[] = [
  {
    id: 'twinkle',
    name: 'Twinkle, Twinkle, Little Star',
    beat: 0.5,
    from: 1,
    meter: 4,
    lines: lines(
      '1 1 5 5 6 6 5-',
      '4 4 3 3 2 2 1-',
      '5 5 4 4 3 3 2-',
      '5 5 4 4 3 3 2-',
      '1 1 5 5 6 6 5-',
      '4 4 3 3 2 2 1-',
    ),
  },
  {
    id: 'lamb',
    name: 'Mary Had a Little Lamb',
    beat: 0.46,
    from: 1,
    meter: 4,
    lines: lines('3 2 1 2 3 3 3-', '2 2 2- 3 5 5-', '3 2 1 2 3 3 3 3', '2 2 3 2 1---'),
  },
  {
    id: 'boat',
    name: 'Row, Row, Row Your Boat',
    beat: 0.24,
    from: 1,
    meter: 6,
    lines: lines('1-- 1-- 1- 2 3--', '3- 2 3- 4 5-----', '8 8 8 5 5 5 3 3 3 1 1 1', '5- 4 3- 2 1-----'),
  },
  {
    id: 'bridge',
    name: 'London Bridge',
    beat: 0.44,
    from: 1,
    meter: 4,
    lines: lines('5: 6. 5 4 3 4 5-', '2 3 4- 3 4 5-', '5: 6. 5 4 3 4 5-', '2- 5- 3 1--'),
  },
  {
    id: 'farm',
    name: 'Old MacDonald Had a Farm',
    beat: 0.4,
    from: 1,
    meter: 4,
    lines: lines('4 4 4 1 2 2 1-', '6 6 5 5 4---', '4 4 4 1 2 2 1-', '6 6 5 5 4---'),
  },
  {
    id: 'bus',
    name: 'The Wheels on the Bus',
    beat: 0.42,
    from: 1,
    meter: 4,
    lines: lines('1 4 4. 4. 4 6 8 6 4-', '5 3 1- 8 6 4', '1 4 4. 4. 4 6 8 6 4-', '5- 1 1 4--'),
  },
  {
    id: 'tigers',
    name: 'Two Tigers',
    beat: 0.44,
    from: 1,
    meter: 4,
    lines: lines('1 2 3 1 1 2 3 1', '3 4 5- 3 4 5-', '5. 6. 5. 4. 3 1 5. 6. 5. 4. 3 1', '1 5 1- 1 5 1-'),
  },
  {
    id: 'jingle',
    name: 'Jingle Bells',
    beat: 0.34,
    from: 1,
    meter: 4,
    lines: lines(
      '3 3 3- 3 3 3-',
      '3 5 1: 2. 3---',
      '4 4 4: 4. 4 3 3 3. 3.',
      '3 2 2 3 2- 5-',
      '3 3 3- 3 3 3-',
      '3 5 1: 2. 3---',
      '4 4 4: 4. 4 3 3 3. 3.',
      '5 5 4 2 1---',
    ),
  },
  {
    id: 'joy',
    name: 'Ode to Joy',
    beat: 0.46,
    from: 1,
    meter: 4,
    lines: lines('3 3 4 5 5 4 3 2', '1 1 2 3 3: 2. 2-', '3 3 4 5 5 4 3 2', '1 1 2 3 2: 1. 1-'),
  },
  {
    id: 'birthday',
    name: 'Happy Birthday',
    beat: 0.52,
    from: -2,
    meter: 3,
    lines: lines('-2:. -2.. -1 -2 1 0-', '-2:. -2.. -1 -2 2 1-', '-2:. -2.. 5 3 1 0 -1', '4:. 4.. 3 1 2 1-'),
  },
  {
    id: 'jasmine',
    name: 'Jasmine Flower',
    beat: 0.6,
    from: 1,
    meter: 4,
    lines: lines(
      '3 3. 5. 6. 8. 8. 6.',
      '5 5. 6. 5-',
      '3 3. 5. 6. 8. 8. 6.',
      '5 5. 6. 5-',
      '5 5 5 3. 5.',
      '6 6 5-',
      '3 2. 3. 5 3. 2.',
      '1 1. 2. 1-',
    ),
  },
]

/** All its notes, one after another. */
export const notesOf = (song: Song): SongNote[] => song.lines.flat()

/** The line that a note of the song is in, and the number of the note it begins with. */
export function lineAt(song: Song, at: number): { notes: SongNote[]; first: number } {
  let first = 0
  for (const notes of song.lines) {
    if (at < first + notes.length) return { notes, first }
    first += notes.length
  }
  return { notes: song.lines[0], first: 0 }
}
