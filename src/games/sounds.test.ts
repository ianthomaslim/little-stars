/** The three sound games: what they ask, and that every recording they play is there. */
import { describe, expect, it } from 'vitest'
import { CVC_WORDS, MONSTER_NAMES, cvcClip } from '../data/cvc'
import { EMOJI_IDS, emojiName, type EmojiId } from '../data/emoji'
import { GAMES } from '../data/games'
import { UPPER_LOOKALIKES } from '../data/letters'
import {
  BY_LETTERS,
  GAPS,
  LETTER_SOUNDS,
  LONGER_WORDS,
  LONG_WORDS,
  MAGIC_WORDS,
  MIDDLES,
  PAIR_WORDS,
  PHRASES,
  QUICK_SOUNDS,
  RHYMES,
  SHORT_WORDS,
  SOUND_COUNTS,
  SOUND_SETS,
  SPY_PICTURES,
  TWO_STARTS,
  TWO_WAYS,
  WORD_PARTS,
  firstSound,
  lastSound,
  letterSoundsOf,
  lettersOf,
  middleSound,
  phraseClip,
  rhymeOf,
  soundAlike,
  soundClip,
  soundIn,
  sounds,
  spelledOut,
  twoSounds,
  twoStart,
  wordClip,
  type PhraseId,
} from '../data/sounds'
import { NEW_WEIGHT } from '../lib/adapt'
import { clipNames, hasClip, isSentence, type Line } from '../lib/clips'
import { seededRng } from '../lib/random'
import {
  CATCHES_EACH,
  FISH_TARGETS,
  WAYS_LEVEL,
  fishLevel,
  isCapital,
  makeFishRound,
  meetLine,
  nextFish,
  onFish,
  wrongLine,
} from './fishing'
import {
  SPY_TASKS,
  aboutSpot,
  hasSound,
  isRight,
  makeSpyRound,
  mightStart,
  mistakable,
  ownSound,
  spotsOf,
  spyGuide,
  spyLevel,
} from './ispy'
import {
  PAIRS,
  ROBOT_WORDS,
  alike,
  isPair,
  makeRobotRound,
  nameClips,
  nameOf,
  partAt,
  robotLevel,
  solvedLine,
  taskSounds,
  wrongPictureLine,
} from './robot'

const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1)
const levelsOf = (game: 'fishing' | 'ispy' | 'robot') => GAMES[game].levels.map((_, i) => i + 1)
/** The recordings of a line. Its sentences are with all the others, and tested in lib/recorded.test.ts. */
const clipsIn = (line: Line) => line.filter((part): part is string => typeof part === 'string' && !isSentence(part))

describe('Robot Talk with the voice off', () => {
  it('writes every word the way it is spelled', () => {
    for (const level of levelsOf('robot'))
      for (const seed of SEEDS)
        for (const task of makeRobotRound(level, seededRng(seed), false)) {
          const words = task.starts.map((from, i) => spelledOut(task.parts.slice(from, task.starts[i + 1])))
          expect(words.join(' ')).toBe(nameOf(task.picture))
          expect(task.text).toMatch(new RegExp(`^Read the (word|two words): ${nameOf(task.picture)}$`))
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
      ...PAIRS.flatMap((id) => clipsIn(nameClips(id))),
      ...[...CVC_WORDS, ...MONSTER_NAMES].map(cvcClip),
      ...[RHYMES, TWO_STARTS].flatMap((groups) => Object.values(groups).flat().map(wordClip)),
      'w-small',
      ...(Object.keys(PHRASES) as PhraseId[]).map(phraseClip),
      ...QUICK_SOUNDS.map((sound) => soundIn(sound, GAPS[1])),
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
      ...PAIRS.flatMap((id) => clipsIn(nameClips(id))),
      ...[...CVC_WORDS, ...MONSTER_NAMES].map(cvcClip),
      ...[RHYMES, TWO_STARTS].flatMap((groups) => Object.values(groups).flat().map(wordClip)),
      'w-small',
      ...(Object.keys(PHRASES) as PhraseId[]).map(phraseClip),
      ...QUICK_SOUNDS.map((sound) => soundIn(sound, GAPS[1])),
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
    for (const words of [SHORT_WORDS, PAIR_WORDS, LONG_WORDS, LONGER_WORDS, MAGIC_WORDS]) {
      for (const id of Object.keys(words) as EmojiId[]) {
        expect(spelledOut(WORD_PARTS[id]!)).toBe(emojiName(id))
      }
    }
  })

  it('knows which letters of a word with a magic e belong together', () => {
    expect(lettersOf(WORD_PARTS.cake!)).toEqual([
      { letters: 'c', part: 0 },
      { letters: 'a', part: 1 },
      { letters: 'k', part: 2 },
      { letters: 'e', part: 1 },
    ])
    expect(lettersOf(WORD_PARTS.fish!).map(({ part }) => part)).toEqual([0, 1, 2])
  })

  it('only asks her to read spellings that Sound Fishing teaches, a doubled letter or a magic e', () => {
    const others = ['ll', 'gg', 'ss']
    for (const words of [SHORT_WORDS, PAIR_WORDS, LONG_WORDS, LONGER_WORDS, MAGIC_WORDS]) {
      for (const part of Object.values(words).flat()) {
        expect(BY_LETTERS[part.letters] !== undefined || others.includes(part.letters), part.letters).toBe(true)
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
        if (level === WAYS_LEVEL) expect(TWO_WAYS.some((ways) => ways.includes(target.letters))).toBe(true)
        else expect(asked.map((s) => s.letters)).toContain(target.letters)
        expect(target.others.length).toBeGreaterThanOrEqual(3)
        expect(new Set(target.others).size).toBe(target.others.length)
        for (const other of target.others) {
          // c and k make the same sound: one is never a wrong answer for the other.
          expect(onFish(other).sound).not.toBe(onFish(target.letters).sound)
          if (!close) expect(soundAlike(onFish(other).sound, onFish(target.letters).sound), other).toBe(false)
          expect(isCapital(other)).toBe(level === 8 || level === 9)
        }
      }
    }
  })

  it('keeps the levels she has played as they were', () => {
    const asked = [1, 2, 3, 4, 5, 6, 7].map((level) => fishLevel(level).asked.length)
    expect(asked).toEqual([6, 13, 19, 26, 26, 7, 14])
  })

  it('asks for all the capitals, and puts beside them others that look alike', () => {
    const letters = fishLevel(9).asked.map((s) => s.letters)
    expect([...letters].sort().join('')).toBe('ABCDEFGHIJKLMNOPRSTUVWXYZ')
    const near = SEEDS.flatMap((seed) => makeFishRound(9, seededRng(seed))).filter(({ letters, others }) =>
      others.some((o) => UPPER_LOOKALIKES[letters]?.includes(o)),
    )
    expect(near.length).toBeGreaterThan(SEEDS.length * FISH_TARGETS * 0.8)
    // With nothing to hear, a capital is asked for by its small letter.
    for (const target of makeFishRound(8, seededRng(3), false))
      expect(target.text).toBe(`Catch the capital letter for ${target.letters.toLowerCase()}`)
    expect(clipsIn(meetLine('S'))).toEqual(['p-this', 's-s', 's-s', 'w-sun'])
  })

  it('asks at last for two spellings of one sound, and sends both', () => {
    for (const ways of TWO_WAYS) expect(new Set(ways.map((one) => onFish(one).sound)).size, ways.join()).toBe(1)
    const seen = new Set<string>()
    for (const seed of SEEDS)
      for (const target of makeFishRound(WAYS_LEVEL, seededRng(seed))) {
        expect(new Set(target.rights).size).toBe(CATCHES_EACH)
        for (const letters of target.rights) {
          expect(onFish(letters).sound).toBe(onFish(target.letters).sound)
          seen.add(letters)
        }
        // Once one is caught, only the other one comes.
        const rng = seededRng(seed)
        const [one, two] = target.rights
        for (let i = 0; i < 20; i++) expect([two, ...target.others]).toContain(nextFish(target, 0, rng, [one]))
      }
    expect(seen.size).toBe(TWO_WAYS.flat().length)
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
        .every((s) => s.letters.length > 1 && s.letters !== 'qu'),
    ).toBe(true)
    // The later ones are other ways to write a sound that is known by then.
    const known = SOUND_SETS.slice(0, 6)
      .flat()
      .map((s) => s.sound)
    for (const { letters, sound } of SOUND_SETS.slice(6).flat()) expect(known, letters).toContain(sound)
  })
})

describe('i spy', () => {
  it.each([1, 2, 3, 4, 5, 6])(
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

describe('i spy with rhymes, middles and two sounds', () => {
  const has: Record<number, (id: EmojiId) => string> = { 7: rhymeOf, 8: middleSound, 9: twoStart }

  it.each([7, 8, 9])('level %i shows one right picture and no two wrong ones of a kind', (level) => {
    for (const seed of SEEDS)
      for (const task of makeSpyRound(level, seededRng(seed))) {
        expect(task.pictures).toHaveLength(4)
        expect(new Set(task.pictures).size).toBe(4)
        const kinds = task.pictures.map(has[level])
        expect(kinds.filter((kind) => kind === task.sound)).toHaveLength(1)
        expect(task.pictures.filter((id) => hasSound(task, id))).toHaveLength(1)
        const others = kinds.filter((kind) => kind !== task.sound && kind !== '')
        // The one that begins alike may sound in the middle like another; two rhymes would look like the answer.
        if (level === 7) expect(new Set(others).size).toBe(others.length)
        for (const a of [...task.pictures, ...(task.asked ? [task.asked] : [])])
          for (const b of task.pictures) expect(mistakable(a, b), `${a} ${b}`).toBe(false)
      }
  })

  it('asks for a rhyme with a word that is not among the pictures', () => {
    for (const seed of SEEDS)
      for (const task of makeSpyRound(7, seededRng(seed))) {
        expect(rhymeOf(task.asked!)).toBe(task.sound)
        expect(task.pictures).not.toContain(task.asked)
        const right = task.pictures.find((id) => hasSound(task, id))!
        const wrong = task.pictures.find((id) => !hasSound(task, id))!
        expect(ownSound(task, right).line).toEqual([
          expect.stringMatching(new RegExp(`^${emojiName(right)} rhymes? with ${emojiName(task.asked!)}\\.$`, 'i')),
        ])
        expect(clipsIn(ownSound(task, wrong).line)).toEqual([wordClip(wrong), wordClip(task.asked!)])
      }
  })

  it('puts among the pictures one that only begins right', () => {
    const near = SEEDS.flatMap((seed) => makeSpyRound(9, seededRng(seed))).filter((task) =>
      task.pictures.some((id) => {
        const first = twoStart(id) ? twoSounds(twoStart(id))[0] : firstSound(id)
        return !hasSound(task, id) && first === twoSounds(task.sound)[0]
      }),
    )
    expect(near.length).toBeGreaterThan(SEEDS.length * SPY_TASKS * 0.9)
  })

  it('groups words by how they are really heard', () => {
    for (const [vowel, pictures] of Object.entries(MIDDLES))
      for (const id of pictures) {
        expect(WORD_PARTS[id], id).toHaveLength(3)
        expect(middleSound(id), id).toBe(vowel)
      }
    for (const [rhyme, pictures] of Object.entries(RHYMES)) {
      expect(pictures.length, rhyme).toBeGreaterThan(1)
      // Where the sounds are known, the last vowel and all that follows are the same.
      const ends = pictures
        .filter((id) => WORD_PARTS[id])
        .map((id) => {
          const heard = WORD_PARTS[id]!.map((part) => part.sound)
          const vowel = heard.findIndex((sound) => /^[aeiou]/.test(sound))
          return heard.slice(vowel).join(' ')
        })
      expect(new Set(ends).size, rhyme).toBeLessThanOrEqual(1)
    }
    const all = Object.values(RHYMES).flat()
    expect(new Set(all).size).toBe(all.length)
    for (const [start, pictures] of Object.entries(TWO_STARTS))
      for (const id of pictures) {
        expect(emojiName(id).startsWith(start), id).toBe(true)
        if (WORD_PARTS[id]) expect(WORD_PARTS[id]!.slice(0, 2).map((part) => part.sound)).toEqual(twoSounds(start))
      }
    for (const [count, pictures] of Object.entries(SOUND_COUNTS))
      for (const id of pictures) {
        expect(WORD_PARTS[id], id).toHaveLength(Number(count))
        expect(
          WORD_PARTS[id]!.some((part) => ['x', 'qu'].includes(part.sound)),
          id,
        ).toBe(false)
      }
  })

  it('counts the sounds of a word with cards of dots, and sounds it out after an answer', () => {
    for (const seed of SEEDS)
      for (const task of makeSpyRound(10, seededRng(seed))) {
        expect(spotsOf(task)).toEqual([2, 3, 4])
        const sounds = WORD_PARTS[task.asked!]!.length
        expect(spotsOf(task).filter((spot) => isRight(task, spot))).toEqual([sounds])
        const said = clipsIn(aboutSpot(task, 2).line)
        expect(said.slice(0, -1).every((clip) => clip.startsWith('s-'))).toBe(true)
        expect(said).toHaveLength(sounds + 1)
        expect(task.text).toBe(`How many sounds are in ${emojiName(task.asked!)}?`)
      }
  })

  it('does one of each new kind with her first', () => {
    const guides = [1, 5, 7, 8, 9, 10].map((level) => spyGuide(makeSpyRound(level, seededRng(1))[0]))
    expect(guides).toEqual(['ispy', 'ispy', 'ispy-rhyme', 'ispy-middle', 'ispy-two', 'ispy-count'])
  })

  it('writes what cannot be heard when the voice is off', () => {
    const text = (level: number) => makeSpyRound(level, seededRng(2), false)[0]
    expect(text(8).text).toBe(`Find what has ${text(8).sound} in the middle`)
    expect(text(9).text).toBe(`Find what starts with ${text(9).sound}`)
    expect(makeSpyRound(8, seededRng(2))[0].text).toBe('Find the sound in the middle')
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
          if (!isPair(other) && !isPair(task.picture))
            expect(mistakable(other, task.picture), `${other} ${task.picture}`).toBe(false)
        // Never the word itself on the screen while it is to be put together by ear.
        if (task.mode !== 'read') expect(task.text.split(/\W/)).not.toContain(task.word)
      }
    }
  })

  it('offers words that sound alike once the first level is done', () => {
    const closeness = (level: number) => {
      const all = SEEDS.flatMap((seed) => makeRobotRound(level, seededRng(seed))).flatMap((task) =>
        task.choices.filter((id) => id !== task.picture).map((id) => alike(id as EmojiId, task.picture as EmojiId)),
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
    expect(clipsIn(solvedLine(task)).at(-1)).toBe(wordClip(task.picture as EmojiId))
    const { line, soundsAt } = wrongPictureLine(task, 'dog')
    expect(clipsIn(line)[0]).toBe('w-dog')
    expect(partAt(line, soundsAt, soundsAt, 3)).toBe(0)
  })

  it('asks for two words so that both have to be read', () => {
    for (const seed of SEEDS)
      for (const task of makeRobotRound(10, seededRng(seed))) {
        const [one, two] = task.word.split(' ')
        const others = task.choices.filter((id) => id !== task.picture).map((id) => id.split(' '))
        expect(others.filter(([a, b]) => a === one && b !== two)).toHaveLength(1)
        expect(others.filter(([a, b]) => a !== one && b === two)).toHaveLength(1)
        expect(others.filter(([a, b]) => a !== one && b !== two)).toHaveLength(1)
        // All of one sort: a small dog is not to be told from a red cup.
        expect(new Set(task.choices.map((id) => ['big', 'small'].includes(id.split(' ')[0]))).size).toBe(1)
      }
  })

  it('takes a round of two words from both sorts, colours and sizes', () => {
    for (const seed of SEEDS)
      expect(new Set(makeRobotRound(10, seededRng(seed)).map((task) => task.key))).toEqual(
        new Set(['read2:colour', 'read2:size']),
      )
  })

  it('reads two words with a longer pause between them than inside them', () => {
    const task = makeRobotRound(10, seededRng(5))[0]
    const line = taskSounds(task, 100)
    const pauses = line.filter((part) => typeof part === 'number')
    expect(pauses.filter((ms) => ms > 400)).toHaveLength(1)
    expect(line.map((_, i) => partAt(line, i, 0, task.parts.length)).filter((n) => n !== null)).toEqual(
      task.parts.map((_, i) => i),
    )
    expect(clipsIn(solvedLine(task)).slice(-2)).toEqual(task.word.split(' ').map((word) => `w-${word}`))
  })
})
