/** The three sound games: what they ask, and that every recording they play is there. */
import { describe, expect, it } from 'vitest'
import { EMOJI_IDS, emojiName, type EmojiId } from '../data/emoji'
import { GAMES } from '../data/games'
import {
  BY_LETTERS,
  LETTER_SOUNDS,
  LONG_WORDS,
  PAIR_WORDS,
  PHRASES,
  SHORT_WORDS,
  SOUND_SETS,
  SPY_PICTURES,
  WORD_PARTS,
  firstSound,
  lastSound,
  letterSoundsOf,
  phraseClip,
  soundAlike,
  soundClip,
  wordClip,
  type PhraseId,
} from '../data/sounds'
import { NEW_WEIGHT } from '../lib/adapt'
import { clipNames, hasClip, type Line } from '../lib/clips'
import { seededRng } from '../lib/random'
import { CATCHES_EACH, FISH_TARGETS, fishLevel, makeFishRound, meetLine, nextFish, wrongLine } from './fishing'
import { SPY_TASKS, hasSound, makeSpyRound, mightStart, mistakable, ownSound, spyLevel } from './ispy'
import {
  GAPS,
  ROBOT_WORDS,
  alike,
  makeRobotRound,
  partAt,
  robotLevel,
  solvedLine,
  sounds,
  wrongPictureLine,
} from './robot'

const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1)
const levelsOf = (game: 'fishing' | 'ispy' | 'robot') => GAMES[game].levels.map((_, i) => i + 1)
const clipsIn = (line: Line) => line.filter((part): part is string => typeof part === 'string')

describe('Robot Talk with the voice off', () => {
  it('writes every word the way it is spelled', () => {
    for (const level of levelsOf('robot'))
      for (const seed of SEEDS)
        for (const task of makeRobotRound(level, seededRng(seed), false)) {
          expect(task.parts.map((part) => part.letters).join('')).toBe(emojiName(task.picture))
          expect(task.text).toBe(`Read the word: ${emojiName(task.picture)}`)
        }
  })
})

describe('the pictures of the sound games', () => {
  // The glass shows the letter of the sound once the picture is found, so the word has to be written with it.
  it('are spelled the way their sounds are written', () => {
    const starts = (id: EmojiId) => (firstSound(id) === 'k' ? /^[ck]/ : new RegExp(`^${firstSound(id)}`))
    expect(SPY_PICTURES.filter((id) => !starts(id).test(emojiName(id)))).toEqual([])
    const asked = new Set([5, 6].flatMap((level) => spyLevel(level).sounds))
    const ends = (id: EmojiId) => (lastSound(id) === 'k' ? /[ck]e?$/ : new RegExp(`${lastSound(id)}(e|s)?$`))
    expect(SPY_PICTURES.filter((id) => asked.has(lastSound(id)) && !ends(id).test(emojiName(id)))).toEqual(['juice'])
    for (const level of [5, 6])
      for (const seed of SEEDS)
        for (const task of makeSpyRound(level, seededRng(seed))) expect(task.pictures).not.toContain('juice')
  })
})

describe('other names for a picture', () => {
  it('never make a wrong picture right', () => {
    for (const level of [1, 2, 3, 4])
      for (const seed of SEEDS)
        for (const task of makeSpyRound(level, seededRng(seed)))
          for (const id of task.pictures) if (!hasSound(task, id)) expect(mightStart(id, task.sound)).toBe(false)
  })
})

describe('recordings', () => {
  it('has no recording that is never played', () => {
    const names = [
      ...LETTER_SOUNDS.flatMap((s) => [soundClip(s.sound), wordClip(s.picture)]),
      ...SPY_PICTURES.flatMap((id) => [wordClip(id), soundClip(firstSound(id)), soundClip(lastSound(id))]),
      ...(Object.keys(WORD_PARTS) as EmojiId[]).flatMap((id) => [
        wordClip(id),
        ...WORD_PARTS[id]!.map((part) => soundClip(part.sound)),
      ]),
      ...(Object.keys(PHRASES) as PhraseId[]).map(phraseClip),
    ]
    // The Chinese and Indonesian ones have tests of their own.
    const english = clipNames().filter((name) => !/^[zkid]-/.test(name))
    expect(english.filter((name) => !names.includes(name))).toEqual([])
  })

  it('has every sound, name and phrase the games can play', () => {
    const wanted = new Set<string>([
      ...LETTER_SOUNDS.flatMap((s) => [soundClip(s.sound), wordClip(s.picture)]),
      ...SPY_PICTURES.flatMap((id) => [wordClip(id), ...clipsIn(ownSound({ place: 'first' } as never, id).line)]),
      ...SPY_PICTURES.flatMap((id) => clipsIn(ownSound({ place: 'last' } as never, id).line)),
      ...(Object.keys(WORD_PARTS) as EmojiId[]).flatMap((id) => [
        wordClip(id),
        ...WORD_PARTS[id]!.map((part) => soundClip(part.sound)),
      ]),
      ...(Object.keys(PHRASES) as PhraseId[]).map(phraseClip),
    ])
    expect([...wanted].filter((name) => !hasClip(name))).toEqual([])
  })
})

describe('the sounds of the letters', () => {
  it('teaches every letter of the alphabet once, each with a picture', () => {
    const letters = LETTER_SOUNDS.map((s) => s.letters)
    expect(new Set(letters).size).toBe(letters.length)
    for (const letter of 'abcdefghijklmnoprstuvwxyz') expect(letters).toContain(letter)
    for (const s of LETTER_SOUNDS) expect(EMOJI_IDS).toContain(s.picture)
  })

  it('spells words the way they are written', () => {
    for (const words of [SHORT_WORDS, PAIR_WORDS, LONG_WORDS]) {
      for (const id of Object.keys(words) as EmojiId[]) {
        expect(WORD_PARTS[id]!.map((part) => part.letters).join('')).toBe(emojiName(id))
      }
    }
  })

  it('only asks her to read spellings that Sound Fishing teaches, or a doubled letter', () => {
    const doubled = ['ck', 'll', 'gg', 'ss']
    for (const words of [SHORT_WORDS, PAIR_WORDS, LONG_WORDS]) {
      for (const part of Object.values(words).flat()) {
        expect(BY_LETTERS[part.letters] !== undefined || doubled.includes(part.letters), part.letters).toBe(true)
      }
    }
  })

  it('gives the sounds of a word only when every letter makes its own', () => {
    expect(letterSoundsOf('cat')).toEqual(['k', 'a', 't'])
    expect(letterSoundsOf('frog')).toEqual(['f', 'r', 'o', 'g'])
    for (const id of ['duck', 'cow', 'cake', 'tree', 'bee'] as EmojiId[]) expect(letterSoundsOf(id)).toBeNull()
  })

  it('agrees with itself about how a word starts and ends', () => {
    for (const id of Object.keys(WORD_PARTS) as EmojiId[]) {
      if (!SPY_PICTURES.includes(id)) continue
      const parts = WORD_PARTS[id]!
      if (firstSound(id)) expect(firstSound(id), id).toBe(parts[0].sound)
      expect(lastSound(id), id).toBe(parts[parts.length - 1].sound)
    }
  })
})

describe('sound fishing', () => {
  it.each(levelsOf('fishing'))('level %i asks only for its own sounds, each with a fair set of other fish', (level) => {
    const { asked, alike: close } = fishLevel(level)
    for (const seed of SEEDS) {
      const round = makeFishRound(level, seededRng(seed))
      expect(round).toHaveLength(FISH_TARGETS)
      for (const target of round) {
        expect(asked.map((s) => s.letters)).toContain(target.letters)
        expect(target.others.length).toBeGreaterThanOrEqual(3)
        expect(new Set(target.others).size).toBe(target.others.length)
        for (const other of target.others) {
          // c and k make the same sound: one is never a wrong answer for the other.
          expect(BY_LETTERS[other].sound).not.toBe(BY_LETTERS[target.letters].sound)
          if (!close) expect(soundAlike(BY_LETTERS[other].sound, BY_LETTERS[target.letters].sound)).toBe(false)
        }
      }
    }
  })

  it('shows a sound she has not met before asking for it, once', () => {
    const fresh = makeFishRound(1, seededRng(4), true, () => NEW_WEIGHT)
    expect(fresh.filter((t) => t.meet).map((t) => t.letters)).toEqual([...new Set(fresh.map((t) => t.letters))])
    expect(makeFishRound(1, seededRng(4), true, () => 1).some((t) => t.meet)).toBe(false)
  })

  it('hides the letter while it can be heard, and gives it when it cannot', () => {
    for (const target of makeFishRound(2, seededRng(2))) expect(target.text).not.toMatch(/ [a-z]{1,2}$/)
    for (const target of makeFishRound(2, seededRng(2), false))
      expect(target.text).toBe(`Catch the fish with ${target.letters}`)
  })

  it('sends the right fish about two times in five, and never lets three others pass in a row', () => {
    const target = makeFishRound(4, seededRng(1))[0]
    const rng = seededRng(9)
    let others = 0
    let right = 0
    for (let i = 0; i < 2000; i++) {
      const letters = nextFish(target, others, rng)
      if (letters === target.letters) right++
      others = letters === target.letters ? 0 : others + 1
      expect(others).toBeLessThanOrEqual(2)
    }
    expect(right / 2000).toBeGreaterThan(0.4)
    expect(right / 2000).toBeLessThan(0.62)
    expect(CATCHES_EACH).toBeGreaterThan(1)
  })

  it('says what a wrong fish is, and what to look for', () => {
    expect(clipsIn(wrongLine('c', 's'))).toEqual(['p-this', 's-k', 'p-find', 's-s'])
    expect(clipsIn(meetLine('c'))).toEqual(['p-new', 's-k', 's-k', 'w-cat'])
  })

  it('brings the letters in sets that grow, and pairs of letters last', () => {
    expect(
      SOUND_SETS.slice(0, 4)
        .flat()
        .every((s) => s.letters.length === 1 || s.letters === 'qu'),
    ).toBe(true)
    expect(
      SOUND_SETS.slice(4)
        .flat()
        .every((s) => s.letters.length === 2),
    ).toBe(true)
  })
})

describe('i spy', () => {
  it.each(levelsOf('ispy'))(
    'level %i has the right number of pictures, and exactly the asked ones are right',
    (level) => {
      const { show, want, close, place } = spyLevel(level)
      const at = place === 'first' ? firstSound : lastSound
      for (const seed of SEEDS) {
        const round = makeSpyRound(level, seededRng(seed))
        expect(round).toHaveLength(SPY_TASKS)
        for (const task of round) {
          expect(task.pictures, task.key).toHaveLength(show)
          expect(new Set(task.pictures).size).toBe(show)
          expect(task.pictures.filter((id) => hasSound(task, id))).toHaveLength(want)
          for (const a of task.pictures)
            for (const b of task.pictures) expect(mistakable(a, b), `${a} ${b}`).toBe(false)
          if (close) continue
          for (const id of task.pictures) if (!hasSound(task, id)) expect(soundAlike(at(id), task.sound)).toBe(false)
        }
      }
    },
  )

  it('asks for nearly the same sounds later on', () => {
    const near = SEEDS.flatMap((seed) => makeSpyRound(4, seededRng(seed))).filter((task) =>
      task.pictures.some((id) => !hasSound(task, id) && soundAlike(firstSound(id), task.sound)),
    )
    expect(near.length).toBeGreaterThan(SEEDS.length * SPY_TASKS * 0.7)
  })
})

describe('robot talk', () => {
  it.each(levelsOf('robot'))('level %i offers the word among others that are fair to choose from', (level) => {
    const { choices, words } = robotLevel(level)
    for (const seed of SEEDS) {
      const round = makeRobotRound(level, seededRng(seed))
      expect(round).toHaveLength(ROBOT_WORDS)
      expect(new Set(round.map((task) => task.word)).size).toBe(ROBOT_WORDS)
      for (const task of round) {
        expect(words).toContain(task.picture)
        expect(task.choices).toHaveLength(choices)
        expect(new Set(task.choices).size).toBe(choices)
        expect(task.choices[task.answer]).toBe(task.picture)
        for (const other of task.choices)
          expect(mistakable(other, task.picture), `${other} ${task.picture}`).toBe(false)
        // Never the word itself on the screen while it is to be put together by ear.
        if (task.mode !== 'read') expect(task.text.split(/\W/)).not.toContain(task.word)
      }
    }
  })

  it('offers words that sound alike once the first level is done', () => {
    const closeness = (level: number) => {
      const all = SEEDS.flatMap((seed) => makeRobotRound(level, seededRng(seed))).flatMap((task) =>
        task.choices.filter((id) => id !== task.picture).map((id) => alike(id, task.picture)),
      )
      return all.reduce((sum, n) => sum + n, 0) / all.length
    }
    expect(closeness(1)).toBeLessThan(0.5)
    expect(closeness(2)).toBeGreaterThan(1)
    expect(closeness(7)).toBeGreaterThan(1)
  })

  it('shows the letters instead when nothing can be heard', () => {
    for (const task of makeRobotRound(1, seededRng(3), false)) expect(task.mode).toBe('read')
  })

  it('knows which letter to light up with each sound', () => {
    const task = makeRobotRound(3, seededRng(5)).find((t) => t.parts.length === 3)!
    const lit = task.line.map((part, i) =>
      typeof part === 'string' ? partAt(task.line, i, task.soundsAt, 3) : 'pause',
    )
    expect(lit.filter((n) => n !== 'pause')).toEqual([null, 0, 1, 2, 0, 1, 2])
    expect(clipsIn(sounds(task.parts, GAPS[0]))).toHaveLength(3)
    expect(clipsIn(solvedLine(task)).at(-1)).toBe(wordClip(task.picture))
    expect(clipsIn(wrongPictureLine(task, 'dog'))[0]).toBe('w-dog')
  })
})
