import { describe, expect, it } from 'vitest'
import { emojiUrl } from '../data/emoji'
import { hasClip } from '../lib/clips'
import {
  beatsOf,
  clipOf,
  isSong,
  lineAt,
  pitchOf,
  SONG_CLIPS,
  SONG_IDS,
  SONG_WORDS,
  sleeveOf,
  songOf,
  standingAt,
} from './songs'

const songs = SONG_IDS.map(songOf)

describe('the notes', () => {
  it('are as long as they are written', () => {
    expect(beatsOf('')).toBe(1)
    expect(beatsOf('-')).toBe(2)
    expect(beatsOf('--')).toBe(3)
    expect(beatsOf('.')).toBe(0.5)
    expect(beatsOf(':')).toBe(1.5)
  })

  it('are as high as they are written', () => {
    expect(pitchOf(0, 1)).toBeCloseTo(261.63, 1)
    expect(pitchOf(0, 8)).toBeCloseTo(523.26, 1)
    expect(pitchOf(0, 6)).toBeCloseTo(440, 0)
    expect(pitchOf(0, 0)).toBeCloseTo(246.94, 1)
  })

  it('follow each other, and fill whole bars', () => {
    for (const { id, notes, beats, from, meter, chords } of songs) {
      for (let i = 1; i < notes.length; i++)
        expect(notes[i].at, id).toBeGreaterThanOrEqual(notes[i - 1].at + notes[i - 1].beats - 1e-9)
      expect(from, id).toBeLessThan(meter)
      // The last bar may be as much shorter as the song begins before the first.
      const over = (beats - from) % meter
      expect(Math.min(over, Math.abs(over + from - meter)), `${id} ${beats}`).toBeLessThan(0.01)
      expect(chords, id).toHaveLength(Math.ceil((beats - from) / meter))
      expect(chords.at(-1), id).toEqual([1, 3, 5])
    }
  })

  it('can be sung by a child: not too high, not too low, not too fast', () => {
    for (const { id, notes, key, beat } of songs)
      for (const { step, beats } of notes) {
        expect(pitchOf(key, step), id).toBeGreaterThan(190)
        expect(pitchOf(key, step), id).toBeLessThan(700)
        expect(beats * beat, id).toBeGreaterThan(0.14)
      }
  })

  it('end at home', () => {
    for (const { id, notes } of songs) expect([1, 8], id).toContain(notes.at(-1)!.step)
  })
})

describe('the words', () => {
  it('have at least one note to each syllable', () => {
    for (const { id, lines, notes } of songs)
      lines.forEach(({ words, text }, line) => {
        const sung = new Set(notes.filter((note) => note.line === line).map(({ syllable }) => syllable))
        expect([...sung], `${id}: ${text}`).toEqual(words.flat().map((_, i) => i))
      })
  })

  it('carry no marks', () => {
    for (const { lines } of songs)
      for (const { text, words } of lines) {
        expect(text).not.toMatch(/[-_+~*\d]/)
        for (const { text: one } of words.flat()) expect(one).toMatch(/\p{L}/u)
      }
  })

  it('in Mandarin have a sound for each character', () => {
    for (const { tongue, lines } of songs)
      if (tongue === 'zh')
        for (const { words, text } of lines)
          for (const { text: one, sound } of words.flat()) {
            expect(one.replace(/[^\p{L}]/gu, ''), text).toHaveLength(1)
            expect(sound, text).toMatch(/^[a-z]+[1-5]$/)
          }
  })

  it('are short enough to be read while they are sung', () => {
    for (const { lines } of songs) for (const { text } of lines) expect(text.length, text).toBeLessThan(66)
  })
})

describe('the stage', () => {
  it('knows what has happened until a beat', () => {
    const ducks = songOf('ducklings')
    expect(standingAt(ducks, -4)).toMatchObject({ line: 0, note: -1, come: 0 })
    const most = Math.max(...ducks.notes.map(({ at }) => standingAt(ducks, at).come))
    expect(most).toBe(10)
    for (const { at } of ducks.notes) expect(standingAt(ducks, at).come).toBeGreaterThanOrEqual(0)
    const farm = songOf('farm')
    expect(standingAt(farm, farm.beats).come).toBe(4)
    const stars = songOf('stars')
    expect(Math.max(...stars.notes.map(({ at }) => standingAt(stars, at).come))).toBe(7)
  })

  it('shows the line that is sung, and the next a moment early', () => {
    for (const song of songs) {
      for (const { at, line } of song.notes) expect(lineAt(song, at), song.id).toBe(line)
      expect(lineAt(song, song.starts[1] - 0.2)).toBe(1)
      expect(lineAt(song, song.starts[1] - 0.6)).toBe(0)
    }
  })
})

describe('the records', () => {
  it('have a title and a picture of their own each', () => {
    const sleeves = SONG_IDS.map(sleeveOf)
    expect(new Set(sleeves.map(({ title }) => title)).size).toBe(SONG_IDS.length)
    expect(new Set(sleeves.map(({ cover }) => cover)).size).toBe(SONG_IDS.length)
    for (const { cover } of sleeves) expect(emojiUrl(cover)).not.toBe('')
    expect(isSong('farm')).toBe(true)
    expect(isSong('moon')).toBe(false)
  })

  it('have every line read aloud', () => {
    for (const { tongue, lines } of songs)
      for (const line of lines)
        if (tongue === 'en') expect(SONG_WORDS).toContain(line.text)
        else expect(SONG_CLIPS.map(({ clip }) => clip)).toContain(clipOf(line, tongue))
    expect(SONG_CLIPS.filter(({ clip }) => !hasClip(clip)).map(({ text }) => text)).toEqual([])
  })
})
