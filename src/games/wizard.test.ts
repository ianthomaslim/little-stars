import { describe, expect, it } from 'vitest'
import {
  CVC_WORDS,
  MONSTERS,
  MONSTER_NAMES,
  changed,
  cvcClip,
  cvcPicture,
  cvcSounds,
  monsterLook,
  soundOfLetter,
} from '../data/cvc'
import { GAPS, LETTER_SOUNDS, soundAlike } from '../data/sounds'
import { GAMES } from '../data/games'
import { hasClip, isSentence } from '../lib/clips'
import { seededRng } from '../lib/random'
import {
  WIZARD_WORDS,
  againLine,
  goesBack,
  letterAt,
  madeInstead,
  makeWizardRound,
  solvedLine,
  turnsInto,
  wizardLevel,
  type WizardTask,
} from './wizard'

const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1)
const levels = (kinds: string) =>
  GAMES.wizard.levels.map((_, i) => i + 1).filter((level) => kinds.split(' ').includes(wizardLevel(level).kind))
const rounds = (level: number): WizardTask[][] => SEEDS.map((seed) => makeWizardRound(level, seededRng(seed)))

describe('the words', () => {
  it('are a consonant, a short vowel and a consonant, each with a picture', () => {
    for (const word of [...CVC_WORDS, ...MONSTER_NAMES]) expect(word).toMatch(/^[^aeiou][aeiou][^aeiou]$/)
    for (const word of CVC_WORDS) expect(cvcPicture(word), word).toBeTruthy()
    expect(new Set(CVC_WORDS).size).toBe(CVC_WORDS.length)
  })

  it('are written with letters whose sounds she learns', () => {
    const known = LETTER_SOUNDS.map((one) => one.sound)
    for (const letter of [...CVC_WORDS, ...MONSTER_NAMES].join('')) expect(known).toContain(soundOfLetter(letter))
  })

  it('has monsters that differ in one letter, always the same one, and mean nothing', () => {
    for (const names of MONSTERS) {
      const places = new Set(names.flatMap((a) => names.filter((b) => b !== a).map((b) => changed(a, b))))
      expect([...places], names.join()).toHaveLength(1)
      expect([...places][0]).not.toBeNull()
    }
    // Their colours differ too: there are seven.
    for (const names of MONSTERS) expect(new Set(names.map((name) => monsterLook(name, names) % 7)).size).toBe(3)
    expect(MONSTER_NAMES.filter((name) => CVC_WORDS.includes(name))).toEqual([])
  })

  it('turn into each other', () => {
    expect(turnsInto('cat', [0])).toEqual(expect.arrayContaining(['bat', 'hat', 'rat']))
    expect(turnsInto('cat', [2])).toEqual(expect.arrayContaining(['can', 'cap']))
    expect(turnsInto('hat', [1])).toEqual(expect.arrayContaining(['hot', 'hut']))
    expect(changed('cat', 'dog')).toBeNull()
  })
})

describe('changing a letter', () => {
  it.each(levels('change find'))('level %i: one letter makes the word, and only one', (level) => {
    const { places, tray, close } = wizardLevel(level)
    for (const round of rounds(level)) {
      expect(round).toHaveLength(WIZARD_WORDS)
      expect(new Set(round.map((task) => task.word)).size).toBe(WIZARD_WORDS)
      for (const task of round) {
        expect(places).toContain(task.slot)
        expect(changed(task.from!, task.word)).toBe(task.slot)
        expect(task.tray).toHaveLength(tray)
        const right = task.word[task.slot!]
        expect(task.tray.filter((letter) => soundOfLetter(letter) === soundOfLetter(right))).toEqual([right])
        expect(task.tray).not.toContain(task.from![task.slot!])
        if (!close)
          for (const letter of task.tray)
            if (letter !== right) expect(soundAlike(soundOfLetter(letter), soundOfLetter(right))).toBe(false)
      }
    }
  })

  it('goes on from the word before wherever it can', () => {
    const all = rounds(1).flatMap((round) => round.slice(1).map((task, i) => task.from === round[i].word))
    expect(all.filter(Boolean).length / all.length).toBeGreaterThan(0.6)
  })

  it('shows what a wrong letter makes when there is a picture of it', () => {
    const task = { from: 'cat', slot: 0, word: 'hat' } as WizardTask
    expect(madeInstead(task, 'b')).toBe('bat')
    expect(madeInstead(task, 'j')).toBeNull()
    expect(madeInstead({ from: null, slot: null, word: 'hat' } as WizardTask, 'b')).toBeNull()
  })
})

describe('making and reading a word', () => {
  it.each(levels('build name'))('level %i has the letters of the word, and some that do not belong', (level) => {
    for (const task of rounds(level).flat()) {
      expect(task.tray).toHaveLength(wizardLevel(level).tray)
      for (const letter of task.word) expect(task.tray).toContain(letter)
      const others = task.tray.filter((letter) => !task.word.includes(letter))
      const heard = [...task.word].map(soundOfLetter)
      for (const letter of others) expect(heard).not.toContain(soundOfLetter(letter))
    }
  })

  it('offers pictures that look alike when read, but not two for one thing', () => {
    for (const task of rounds(7).flat()) {
      expect(task.choices).toHaveLength(4)
      expect(new Set(task.choices).size).toBe(4)
      expect(task.choices).toContain(task.word)
      for (const pair of ['pup dog', 'cup mug', 'cap hat', 'web net'])
        expect(
          pair.split(' ').every((word) => task.choices.includes(word)),
          task.choices.join(),
        ).toBe(false)
    }
  })

  it('asks for a monster by a name that has to be read to the letter', () => {
    for (const task of rounds(8).flat()) {
      expect(task.choices).toHaveLength(3)
      expect(task.choices).toContain(task.word)
      for (const other of task.choices) if (other !== task.word) expect(changed(other, task.word)).not.toBeNull()
    }
  })
})

describe('what is heard', () => {
  it('has a recording for everything', () => {
    const names = GAMES.wizard.levels.flatMap((_, i) =>
      rounds(i + 1)
        .flat()
        .flatMap((task) => [...task.line, ...solvedLine(task), ...againLine(task, 150)]),
    )
    const missing = new Set(
      names.filter((part): part is string => typeof part === 'string' && !isSentence(part) && !hasClip(part)),
    )
    expect([...missing]).toEqual([])
  })

  it('hardly ever turns a word straight back into the one it came from', () => {
    for (const level of levels('change find')) {
      const links = rounds(level).map((tasks) => tasks.map(({ from, word }) => ({ from: from!, word })))
      const back = links.map(goesBack)
      expect(back.filter((n) => n > 0).length).toBeLessThanOrEqual(6)
    }
  })

  it('wakes the letters with the word itself, once the question has been asked', () => {
    for (const level of levels('change find build monster name'))
      for (const { line, wakeAt, word } of rounds(level).flat()) {
        expect([cvcClip(word), cvcSounds(word, GAPS[1])[0]]).toContain(line[wakeAt])
        expect(line.slice(0, wakeAt).filter(isSentence)).toHaveLength(1)
      }
  })

  it('knows which letter goes with each sound', () => {
    const line = solvedLine({ word: 'cat' } as WizardTask)
    expect(line.map((_, at) => letterAt(line, at)).filter((place) => place !== null)).toEqual([0, 1, 2])
  })
})
