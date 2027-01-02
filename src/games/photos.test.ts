import { describe, expect, it } from 'vitest'
import notes from '../assets/books/notes.json'
import { bare } from '../books/book'
import { soundsOf, TRICKY } from '../books/soundout'
import { NEW_WORDS, NOTES_IN, READ_COLOURS, SAME_SPOT, WHOLE_WORDS, WORN_ON } from '../data/photos'
import { evenly } from '../lib/adapt'
import { seededRng } from '../lib/random'
import {
  asWritten,
  dressed,
  hasOn,
  isRight,
  makePhotoRound,
  nextStep,
  notesOf,
  parseNote,
  PHOTO_KINDS,
  PHOTO_LEVELS,
  PHOTO_TASKS,
  photosLabel,
  photoWordsOf,
  sameWear,
  tooMany,
  wrongWords,
  type Made,
  type PhotoTask,
} from './photos'

const levels = Array.from({ length: PHOTO_LEVELS }, (_, i) => i + 1)
const tasks = (level: number): PhotoTask[] =>
  Array.from({ length: 120 }, (_, seed) => makePhotoRound(level, seededRng(seed * 41 + level), evenly)).flat()
const allNotes = PHOTO_KINDS.flatMap(notesOf)
const wordsAt = (note: { words: readonly { text: string }[] }, at: readonly number[]) =>
  at.map((i) => note.words[i].text)

describe('the notes of Silly Photos', () => {
  it('takes a note apart', () => {
    const note = parseNote('The {cat} has a <black hat>. It is on the @moon@.')
    expect(note.text).toBe('The cat has a black hat. It is on the moon.')
    expect(note.people).toEqual([{ who: 'cat', wears: [{ noun: 'hat', colour: 'black' }], without: [] }])
    expect(note.spot).toBe('moon')
    expect(note.words.map(({ about }) => about?.part ?? '')).toEqual([
      '',
      'who',
      '',
      '',
      'colour',
      'noun',
      '',
      '',
      '',
      '',
      'spot',
    ])
  })

  it('knows a colour that comes later, and who he and she are', () => {
    const { people, text } = parseNote('{boy=His} <hat> is <+green>. {girl=Her} <bag> is <+pink>.')
    expect(text).toBe('His hat is green. Her bag is pink.')
    expect(people).toEqual([
      { who: 'boy', wears: [{ noun: 'hat', colour: 'green' }], without: [] },
      { who: 'girl', wears: [{ noun: 'bag', colour: 'pink' }], without: [] },
    ])
  })

  it('has one friend in a riddle, whatever is said about them', () => {
    for (const { people, spot, words } of notesOf('riddle')) {
      expect(people).toHaveLength(1)
      expect(spot).toBeTruthy()
      expect(words.filter(({ about }) => about?.part === 'who').length).toBeGreaterThan(0)
    }
  })

  it('has enough of each kind, and no marks left in the words', () => {
    expect(NOTES_IN).toHaveLength(16)
    for (const kind of PHOTO_KINDS) expect(notesOf(kind).length, kind).toBeGreaterThanOrEqual(12)
    expect(new Set(allNotes.map(({ text }) => text)).size).toBe(allNotes.length)
    for (const { text } of allNotes) expect(text, text).toMatch(/^[A-Z][A-Za-z ,.]+\.$/)
  })

  it('puts nothing on somebody that takes the place of something else', () => {
    for (const note of allNotes)
      for (const { wears, without } of note.people) {
        const places = [...wears.map(({ noun }) => noun), ...without].map((noun) => WORN_ON[noun])
        expect(new Set(places).size, note.text).toBe(places.length)
      }
  })

  it('can say every word by itself, and sounds out only what is written as it sounds', () => {
    const known = new Set((notes.words.en as unknown as [string, number][]).map(([word]) => word))
    const words = new Set(allNotes.flatMap(({ words }) => words.map(({ text }) => bare(text))))
    for (const word of words) {
      expect(known.has(word) || (NEW_WORDS as readonly string[]).includes(word), word).toBe(true)
      expect(WHOLE_WORDS.has(word) || TRICKY.has(word) || soundsOf(word) !== null, word).toBe(true)
    }
    for (const colour of READ_COLOURS)
      expect(
        soundsOf(colour)
          ?.map(({ letters }) => letters)
          .join(''),
      ).toBe(colour)
  })
})

describe('a round of Silly Photos', () => {
  it('has five notes of the kind that the level is about', () => {
    for (const level of levels) {
      const round = makePhotoRound(level, seededRng(level), evenly)
      expect(round).toHaveLength(PHOTO_TASKS)
      expect(new Set(round.map(({ note }) => note.text)).size).toBe(PHOTO_TASKS)
      for (const { kind } of round) expect(kind).toBe(PHOTO_KINDS[level - 1])
    }
  })

  it('is not right to begin with, and has everything that is needed', () => {
    for (const { kind, note, whos, racks, spots, start, notes, right } of levels.flatMap(tasks)) {
      if (kind === 'caption') {
        expect(notes).toHaveLength(3)
        expect(notes[right]).toBe(note)
        continue
      }
      expect(isRight(note, start), note.text).toBe(false)
      if (whos.length) expect(whos).toContain(note.people[0].who)
      expect(new Set(whos).size).toBe(whos.length)
      note.people.forEach(({ wears, without }, i) => {
        for (const wear of wears)
          expect(
            racks[i].some((one) => sameWear(one, wear)),
            note.text,
          ).toBe(true)
        for (const noun of without) expect(racks[i].map((one) => one.noun)).toContain(noun)
      })
      for (const rack of racks) expect(new Set(rack.map((one) => `${one.colour} ${one.noun}`)).size).toBe(rack.length)
      if (note.spot) expect(spots).toContain(note.spot)
      for (const pair of SAME_SPOT) expect(pair.every((spot) => spots.includes(spot))).toBe(false)
    }
  })

  it('cannot be guessed: there are at least seven ways to get a photo wrong', () => {
    for (const { kind, whos, racks, spots } of levels.flatMap(tasks))
      if (kind !== 'caption') {
        const ways =
          Math.max(1, whos.length) * Math.max(1, spots.length) * racks.reduce((n, rack) => n * rack.length, 1)
        // With things to put on and to take off, each is there or not.
        expect(kind === 'no' ? 2 ** racks[0].length : ways).toBeGreaterThanOrEqual(8)
      }
  })

  it('comes to the right photo when the hand is followed', () => {
    for (const task of levels.flatMap(tasks)) {
      let made: Made = task.start
      for (let i = 0; i < 9; i++) {
        const step = nextStep(task, made)
        if (step.row === 'shoot') break
        if (step.row === 'who') made = { ...made, who: [step.who] }
        else if (step.row === 'spot') made = { ...made, spot: step.spot }
        else made = dressed(made, step.person, step.wear)
      }
      expect(isRight(task.note, made), task.note.text).toBe(true)
    }
  })

  it('has two other notes that do not fit the photo, each because of something in it', () => {
    for (const { note, notes } of tasks(7))
      for (const other of notes)
        if (other !== note) {
          const wrong = wrongWords(other, asWritten(note))
          expect(wrong, `${other.text} / ${note.text}`).toHaveLength(1)
          expect(other.text).not.toBe(note.text)
        }
  })
})

describe('the words to read again', () => {
  const note = parseNote('The {dog} has <red boots>. It is in the @rain@.')
  const right = asWritten(note)
  it('are those that the photo does not agree with', () => {
    expect(wrongWords(note, right)).toEqual([])
    expect(wordsAt(note, wrongWords(note, { ...right, who: ['cat'] }))).toEqual(['dog'])
    expect(wordsAt(note, wrongWords(note, { ...right, spot: null }))).toEqual(['rain.'])
    expect(wordsAt(note, wrongWords(note, { ...right, wears: [[]] }))).toEqual(['red', 'boots.'])
  })
  it('are only the colour, or only the thing, when the other one is right', () => {
    expect(wordsAt(note, wrongWords(note, { ...right, wears: [[{ noun: 'boots', colour: 'green' }]] }))).toEqual([
      'red',
    ])
    expect(wordsAt(note, wrongWords(note, { ...right, wears: [[{ noun: 'hat', colour: 'red' }]] }))).toEqual(['boots.'])
  })
  it('are none when there is only something too many', () => {
    const made = dressed(right, 0, { noun: 'hat', colour: 'red' })
    expect(wrongWords(note, made)).toEqual([])
    expect(tooMany(note, made)).toBe(true)
    expect(isRight(note, made)).toBe(false)
  })
  it('name what should not be there', () => {
    const no = parseNote('The {bear} has a <hat>, but no <-scarf>.')
    expect(wordsAt(no, wrongWords(no, dressed(asWritten(no), 0, { noun: 'scarf', colour: null })))).toEqual(['scarf.'])
  })
})

describe('putting things on', () => {
  const nobody: Made = { who: ['cat'], wears: [[]], spot: null }
  it('takes off what is tapped again, and what was in the same place', () => {
    const hat = { noun: 'hat', colour: null } as const
    const crown = { noun: 'crown', colour: null } as const
    const made = dressed(nobody, 0, hat)
    expect(hasOn(made, 0, hat)).toBe(true)
    expect(dressed(made, 0, hat)).toEqual(nobody)
    expect(dressed(made, 0, crown).wears).toEqual([[crown]])
  })
})

describe('what is said and written', () => {
  it('has a line for the grown-up for everything it asks', () => {
    for (const { key } of levels.flatMap(tasks)) expect(photosLabel(key.replace('photos:', '')), key).toBeTruthy()
    expect(photosLabel('nothing-7')).toBeNull()
  })
  it('is short and whole', () => {
    for (const text of new Set(levels.flatMap(tasks).flatMap(photoWordsOf))) {
      expect(text, text).toMatch(/^[A-Z]/)
      expect(text, text).toMatch(/[.!?]$/)
      expect(text.length, text).toBeLessThan(90)
    }
  })
})
