import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { softened } from '../lib/sfx'

const played: { at: number; freq: number }[] = []
let clock: number | null = 0
vi.mock('../lib/sfx', async (original) => ({
  ...(await original<typeof import('../lib/sfx')>()),
  soundClock: () => clock,
  play: (notes: { at?: number; freq: number }[]) => {
    for (const { at = 0, freq } of notes) played.push({ at: (clock ?? 0) + at, freq })
  },
  hiss: () => {},
}))

const { Band, BARS, lineAt, notesOf, PLAYERS, soundOf, SONGS, STEP_S, STEPS } = await import('./band')

describe('the songs of the band', () => {
  it.each(SONGS)('$name stays on the bars and fills its measures', (song) => {
    const notes = notesOf(song)
    for (const [step, beats] of notes) {
      expect(step - song.from).toBeGreaterThanOrEqual(0)
      expect(step - song.from).toBeLessThan(BARS)
      expect(beats).toBeGreaterThan(0)
    }
    const beats = notes.reduce((sum, [, n]) => sum + n, 0)
    expect(beats % song.meter).toBeCloseTo(0)
    // Long enough to be a song, short enough for a small child to see the end of it.
    const seconds = beats * song.beat
    expect(seconds).toBeGreaterThan(8)
    expect(seconds).toBeLessThan(30)
    // It comes home on the note it is built on: do, or fa for those that begin on the fifth below it.
    expect([1, 4]).toContain(notes[notes.length - 1][0])
  })

  it('are shown line by line', () => {
    for (const song of SONGS) {
      const whole = notesOf(song)
      whole.forEach((note, at) => {
        const { notes, first } = lineAt(song, at)
        expect(notes[at - first]).toBe(note)
      })
    }
  })

  it('have different names and pictures to tell them apart', () => {
    expect(new Set(SONGS.map(({ id }) => id)).size).toBe(SONGS.length)
    expect(new Set(SONGS.map(({ name }) => name)).size).toBe(SONGS.length)
  })
})

describe('the players', () => {
  it('each have something to do in every bar', () => {
    for (const player of PLAYERS)
      for (let bar = 0; bar < STEPS / 8; bar++) {
        const steps = Array.from({ length: 8 }, (_, i) => soundOf(player, bar * 8 + i))
        expect(steps.some((sound) => sound !== null)).toBe(true)
      }
  })

  it('are never too loud together', () => {
    for (let step = 0; step < STEPS; step++) {
      const loudness = PLAYERS.flatMap((player) => {
        const sound = soundOf(player, step)
        return [...(sound?.notes ?? []), ...(sound?.hisses ?? [])].map(({ gain }) => gain ?? 0.18)
      })
      expect(loudness.reduce((sum, gain) => sum + gain, 0)).toBeLessThan(1.4)
    }
  })
})

describe('keeping time', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    clock = 10
    played.length = 0
  })
  afterEach(() => vi.useRealTimers())

  const pass = (seconds: number) => {
    for (let t = 0; t < seconds * 1000; t += 45) {
      vi.advanceTimersByTime(45)
      if (clock !== null) clock += 0.045
    }
  }

  it('plays on the beat whatever the timers do, and stops when nobody plays', () => {
    const hits: string[] = []
    const band = new Band((player) => hits.push(player))
    expect(band.toggle('bird')).toBe(true)
    pass(6)
    expect(played.length).toBeGreaterThan(8)
    for (const { at } of played) {
      const steps = (at - played[0].at) / STEP_S
      expect(Math.abs(steps - Math.round(steps))).toBeLessThan(0.01)
    }
    expect(hits.length).toBe(played.length)
    expect(band.toggle('bird')).toBe(false)
    const before = played.length
    pass(3)
    expect(played.length).toBe(before)
  })

  it('goes on in time after the sound was away, without catching up', () => {
    const band = new Band(() => {})
    band.toggle('elephant')
    pass(1)
    clock = null
    pass(20)
    clock = 11
    played.length = 0
    pass(1)
    // Four eighths a second at most, with two sounds to a beat.
    expect(played.length).toBeLessThan(10)
    band.stop()
  })
})

describe('the way out', () => {
  it('leaves soft sounds alone and never lets a loud one through whole', () => {
    expect(softened(0.3)).toBe(0.3)
    expect(softened(-0.6)).toBe(-0.6)
    let before = 0
    for (let level = 0; level <= 3; level += 0.05) {
      const now = softened(level)
      expect(now).toBeGreaterThanOrEqual(before)
      expect(now).toBeLessThanOrEqual(0.98)
      expect(softened(-level)).toBeCloseTo(-now)
      before = now
    }
  })
})
