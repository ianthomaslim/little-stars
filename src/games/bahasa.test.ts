/** The three games in Bahasa Indonesia: the words and their syllables, what each level asks, and the songs. */
import { describe, expect, it } from 'vitest'
import {
  ALL_KATA,
  BESIDE,
  DOING_WORDS,
  ID_CLIPS,
  KATA,
  KATA_BY_ID,
  KATA_SETS,
  SHORT_END_WORDS,
  SPOKEN_SUKU,
  SUKU,
  SUKU_SETS,
  TINTED,
  TWICE_WORDS,
  kataClip,
  sukuClip,
  wordWith,
  written,
} from '../data/bahasa'
import { EMOJI_IDS } from '../data/emoji'
import { GAMES } from '../data/games'
import { KALIMAT, KALIMAT_CLIPS, KALIMAT_SETS, QUESTIONS, RIDDLES } from '../data/kalimat'
import { NEW_WEIGHT, SHAKY_WEIGHT, type Weigh } from '../lib/adapt'
import { clipNames, hasClip, type Line } from '../lib/clips'
import { seededRng } from '../lib/random'
import {
  BEAT_MS,
  SONGS,
  SONG_LINES,
  angklungLevel,
  askSuku,
  lineMs,
  makeAngklungRound,
  meetSuku,
  notesOf,
  parts,
} from './angklung'
import {
  CLUES,
  ISLANDS,
  SENTENCES as SENTENCES_TO_READ,
  TANYA,
  TEKA,
  TWO_WORDS,
  islandOf,
  makeTreasureMap,
  nameOf,
  treasureGuide,
  type Clue,
} from './harta'
import { SENTENCES, STICKS, makeSateRound, pieceClip, sateLevel, spelledOut, wantLine } from './sate'
import { FESTIVE_CLIPS } from '../data/festive'
import { COPYCAT_CLIPS } from '../toys/copycatwords'
import { DANCE_CLIPS } from '../toys/dancewords'
import { DRESSUP_CLIPS } from '../toys/dresswords'
import { WEATHER_CLIPS } from '../toys/weatherwords'
import { PET_CLIPS } from '../toys/petwords'
import { CARD_CLIPS } from '../toys/cardwords'
import { GARDEN_CLIPS } from '../toys/gardenwords'
import { PULAU_CLIPS } from '../data/nusantara'
import { WARUNG_CLIPS } from '../data/warung'
import { DOCTOR_CLIPS } from '../toys/doctorwords'
import { SONG_CLIPS } from '../toys/songs'
import { TRAIN_CLIPS } from '../toys/trainwords'

const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1)
const levelsOf = (game: 'angklung' | 'satay' | 'treasure') => GAMES[game].levels.map((_, i) => i + 1)
const clipsIn = (line: Line) => line.filter((part): part is string => typeof part === 'string')
const allNew: Weigh = () => NEW_WEIGHT

describe('the words', () => {
  it('are written once each, with a picture of their own', () => {
    expect(new Set(ALL_KATA.map((word) => word.id)).size).toBe(ALL_KATA.length)
    for (const word of ALL_KATA) expect(EMOJI_IDS, word.id).toContain(word.look.emoji)
    // A turtle is penyu at first and kura-kura later on: once in the first words, and once at any level after them.
    for (const words of [KATA, SHORT_END_WORDS, DOING_WORDS, TWICE_WORDS])
      expect(new Set(words.map((word) => word.look.emoji)).size).toBe(words.length)
  })
  it('are in the list for grown-ups, every one', () => {
    expect(KATA_SETS.flatMap((set) => set.words)).toEqual(ALL_KATA)
    expect(ALL_KATA.slice(0, KATA.length)).toEqual(KATA)
  })
  it('split into syllables with one vowel each, au and ai counting as one', () => {
    for (const word of ALL_KATA) {
      expect(word.suku.map(written).join(''), word.id).toBe(word.written.replace('-', ''))
      for (const suku of word.suku)
        expect(suku, word.id).toMatch(/^(ng|ny|[bcdghjklmnprstwy])?(ai|au|[aiueoə])(ng|[bdghklmnprst])?$/)
    }
  })
  it('never start a syllable with a vowel after a consonant that belongs to it', () => {
    // i-kan and not ik-an: a consonant between two vowels goes with the second.
    for (const word of ALL_KATA)
      for (let i = 1; i < word.suku.length; i++)
        if (/^[aiueoə]/.test(word.suku[i]) && i !== word.dash) expect(word.suku[i - 1], word.id).toMatch(/[aiueoə]$/)
  })
  it('are written with a dash when they are said twice', () => {
    for (const word of TWICE_WORDS) {
      const [one, two] = word.written.split('-')
      expect(two).toBe(one)
      expect(word.suku.slice(0, word.dash).map(written).join('')).toBe(one)
      expect(word.id).toBe(one + two)
    }
    expect(ALL_KATA.filter((word) => word.written.includes('-'))).toEqual(TWICE_WORDS)
  })
  it('have the syllables of the first sets in words she can read', () => {
    for (const suku of ['ba', 'bu', 'sa', 'su', 'ma', 'ku', 'ti', 'la']) {
      const word = wordWith(suku)
      expect(word?.suku, suku).toContain(suku)
    }
    // ng and ny do not start any of the words, so a word that has them will do.
    expect(wordWith('nga')?.suku).toContain('nga')
  })
})

describe('the recordings', () => {
  it('are all there, and none left over', () => {
    const mine = clipNames().filter((name) => /^[kid]-/.test(name))
    // What the toys say has lists of its own.
    const toys = [
      ...DOCTOR_CLIPS,
      ...DANCE_CLIPS,
      ...DRESSUP_CLIPS,
      ...WEATHER_CLIPS,
      ...PET_CLIPS,
      ...CARD_CLIPS,
      ...GARDEN_CLIPS,
      ...FESTIVE_CLIPS,
      ...COPYCAT_CLIPS,
      ...TRAIN_CLIPS,
      ...WARUNG_CLIPS,
      ...PULAU_CLIPS,
      ...SONG_CLIPS,
    ]
      .filter(({ tongue }) => tongue === 'id')
      .map(({ clip }) => clip)
    const wanted = [...ID_CLIPS, ...KALIMAT_CLIPS, ...toys]
    expect(wanted.filter((name) => !hasClip(name))).toEqual([])
    expect(mine.filter((name) => !wanted.includes(name))).toEqual([])
  })
  it('are named apart for the two sounds of e', () => {
    expect(new Set(SPOKEN_SUKU.map(sukuClip)).size).toBe(SPOKEN_SUKU.length)
    expect(sukuClip('sə')).toBe('k-se0')
  })
  it('cover every line of the games', () => {
    const lines: Line[] = [
      ...SUKU.flatMap((suku) => [askSuku(suku, 0), askSuku(suku, 1), meetSuku(suku).line]),
      ...KATA.map((word) => spelledOut(word)),
      ...levelsOf('satay').flatMap((level) =>
        SEEDS.flatMap((seed) =>
          makeSateRound(level, seededRng(seed)).flatMap((task) => [
            wantLine(task),
            task.pieces.map((piece) => pieceClip(task, piece)),
          ]),
        ),
      ),
      ...levelsOf('treasure').flatMap((level) =>
        SEEDS.flatMap((seed) => makeTreasureMap(level, seededRng(seed)).islands.map((island) => island.line)),
      ),
    ]
    expect(
      [...new Set(lines.flatMap(clipsIn))].filter((name) => ![...ID_CLIPS, ...KALIMAT_CLIPS].includes(name)),
    ).toEqual([])
  })
})

describe('Angklung', () => {
  it('asks for every syllable at some level', () => {
    expect(new Set(levelsOf('angklung').flatMap((level) => angklungLevel(level).pool))).toEqual(new Set(SUKU))
    expect(new Set(SUKU).size).toBe(SUKU.length)
    expect(GAMES.angklung.levels).toHaveLength(SUKU_SETS.length + 1)
    // The level that put them all together keeps to the ones there were.
    expect(angklungLevel(8).pool).toEqual(SUKU_SETS.slice(0, 7).flatMap((set) => set.suku))
  })
  it.each(levelsOf('angklung'))('level %i hangs different syllables, the right one among them', (level) => {
    const { rack, close } = angklungLevel(level)
    for (const weigh of [undefined, allNew])
      for (const seed of SEEDS) {
        const round = makeAngklungRound(level, seededRng(seed), weigh)
        expect(round).toHaveLength(SONG_LINES)
        for (const task of round) {
          expect(task.rack).toHaveLength(rack)
          expect(task.rack).toContain(task.suku)
          // se and sə look the same, so only one of them can hang there.
          expect(new Set(task.rack.map(written)).size).toBe(rack)
          if (close) continue
          const [start, rest] = parts(task.suku)
          for (const other of task.rack) {
            const [x, y] = parts(other)
            if (y === rest && x !== start)
              expect(['mn', 'nm', 'bp', 'pb', 'dt', 'td', 'bd', 'db'], other).not.toContain(start + x)
          }
        }
      }
  })
  it('puts syllables on the rack that share a letter with the right one, so that all of it has to be read', () => {
    for (const level of [1, 2, 3, 4, 5, 7, 9, 10, 11])
      for (const seed of SEEDS)
        for (const task of makeAngklungRound(level, seededRng(seed))) {
          const [start, rest] = parts(task.suku)
          const others = task.rack.filter((suku) => suku !== task.suku).map(parts)
          expect(
            others.some(([x]) => x === start) || others.some(([, y]) => y === rest || y.slice(1) === rest.slice(1)),
            `${task.suku} in ${task.rack}`,
          ).toBe(true)
        }
  })
  it('never puts ja beside a spoken je with a weak e, which sound nearly the same alone', () => {
    let weak = 0
    for (let level = 1; level <= 8; level++)
      for (let seed = 1; seed <= 60; seed++)
        for (const task of makeAngklungRound(level, seededRng(seed)))
          if (task.suku.includes('ə')) {
            weak++
            expect(task.rack).not.toContain(task.suku.replace('ə', 'a'))
          }
    expect(weak).toBeGreaterThan(10)
  })

  it('puts beside a short ending the same syllable with another one, but never a k beside a t', () => {
    for (const seed of SEEDS)
      for (const { suku, rack } of makeAngklungRound(10, seededRng(seed))) {
        const kin = rack.filter((other) => other !== suku && other.slice(0, -1) === suku.slice(0, -1))
        expect(kin.length, `${suku} in ${rack}`).toBeGreaterThan(0)
        for (const other of kin) expect(['kt', 'tk'], `${suku} ${other}`).not.toContain(suku.at(-1)! + other.at(-1)!)
      }
  })

  it('keeps pra away from bra, and tra from dra, by ear', () => {
    expect(parts('pra')).toEqual(['pr', 'a'])
    expect(parts('nyung')).toEqual(['ny', 'ung'])
    for (const seed of SEEDS)
      for (const { suku, rack } of makeAngklungRound(9, seededRng(seed)))
        for (const [one, two] of ['pra bra', 'pro bro', 'tra dra', 'kra gra'].map((pair) => pair.split(' ')))
          if (suku === one || suku === two) expect(rack.includes(one) && rack.includes(two), `${rack}`).toBe(false)
  })

  it('brings sound-alikes together on the level with all of them', () => {
    const near = SEEDS.flatMap((seed) => makeAngklungRound(8, seededRng(seed))).filter((task) => {
      const [, rest] = parts(task.suku)
      return task.rack.filter((suku) => parts(suku)[1] === rest).length > 1
    })
    expect(near.length).toBeGreaterThan(SEEDS.length * SONG_LINES * 0.6)
  })
  it('shows a new syllable first on the levels that bring new letters, and only once', () => {
    for (const level of levelsOf('angklung'))
      for (const seed of SEEDS) {
        const met = makeAngklungRound(level, seededRng(seed), allNew).filter((task) => task.meet)
        expect(new Set(met.map((task) => task.suku)).size).toBe(met.length)
        if ([1, 2, 3, 6, 9, 10, 11].includes(level)) expect(met.length).toBeGreaterThan(0)
        else expect(met).toHaveLength(0)
      }
  })
  it('has a line of a song for every question, short enough to wait for', () => {
    for (const { name, lines } of SONGS) {
      expect(lines, name).toHaveLength(SONG_LINES)
      for (const line of lines) {
        expect(line, name).toMatch(/^[1-7]'?( [1-7]'?)*$/)
        for (const freq of notesOf(line)) expect(freq).toBeGreaterThan(500)
        expect(lineMs(line)).toBe((line.split(' ').length + 1) * BEAT_MS)
        expect(lineMs(line)).toBeLessThan(2700)
      }
    }
  })
})

describe('Fruit Satay', () => {
  it.each(levelsOf('satay'))(
    'level %i has the pieces of the word, and others that cannot be taken for them',
    (level) => {
      const { extras } = sateLevel(level)
      for (const seed of SEEDS) {
        const round = makeSateRound(level, seededRng(seed))
        expect(round).toHaveLength(STICKS)
        expect(new Set(round.map((task) => task.text)).size).toBe(STICKS)
        for (const { stick, pieces } of round) {
          expect(pieces).toHaveLength(stick.length + extras)
          const own = stick.map(written)
          const left = pieces.map(written)
          for (const suku of own) left.splice(left.indexOf(suku), 1)
          expect(left).toHaveLength(extras)
          for (const suku of left) expect(own).not.toContain(suku)
          expect(new Set(left).size).toBe(extras)
        }
      }
    },
  )
  it('gives the word to copy only at first, and leaves it unsaid only on the level with pictures alone', () => {
    const rounds = levelsOf('satay').map((level) => makeSateRound(level, seededRng(1))[0])
    expect(rounds.map((task) => task.ghost)).toEqual(rounds.map((_, i) => i === 0))
    expect(rounds.map((task) => task.said)).toEqual(rounds.map((_, i) => i !== 6))
  })
})

describe('sentences on the stick', () => {
  it('begin with a capital and end with a full stop, three words each', () => {
    for (const { text, words } of KALIMAT) {
      expect(text).toMatch(/^[A-Z][a-z]+ [a-z]+ [a-z]+\.$/)
      expect(words.join(' ')).toBe(text)
    }
    expect(new Set(KALIMAT.map(({ text }) => text)).size).toBe(KALIMAT.length)
    expect(new Set(KALIMAT.map(({ look }) => JSON.stringify(look))).size).toBe(KALIMAT.length)
  })
  it('come with one word too many, from a sentence much like it', () => {
    for (const seed of SEEDS)
      for (const { text, stick, pieces, look } of makeSateRound(SENTENCES, seededRng(seed))) {
        const [extra] = pieces.filter((piece) => !stick.includes(piece))
        const set = KALIMAT_SETS.find((sentences) => sentences.some((one) => one.text === text))!
        expect(set.some((one) => one.words.includes(extra))).toBe(true)
        expect(look.emoji && look.with).toBeTruthy()
      }
  })
  it('are of different kinds in one round', () => {
    for (const seed of SEEDS)
      expect(new Set(makeSateRound(SENTENCES, seededRng(seed)).map((task) => task.key)).size).toBeGreaterThan(2)
  })
})

describe('Treasure Map', () => {
  const same = (a: Clue, b: Clue) => JSON.stringify(a.look) === JSON.stringify(b.look)
  it.each(levelsOf('treasure').filter((level) => level !== TANYA))(
    'level %i hides five things on islands that all look different',
    (level) => {
      for (const seed of SEEDS) {
        const { clues, islands } = makeTreasureMap(level, seededRng(seed))
        expect(clues).toHaveLength(CLUES)
        expect(islands).toHaveLength(level === 1 ? 6 : ISLANDS)
        expect(new Set(clues).size).toBe(CLUES)
        for (const clue of clues) expect(islands).toContain(clue)
        for (const a of islands)
          for (const b of islands) if (a !== b) expect(same(a, b), `${a.text} / ${b.text}`).toBe(false)
        expect(new Set(islands.map((island) => island.text)).size).toBe(islands.length)
      }
    },
  )
  it('asks for two words so that neither will do alone', () => {
    for (const seed of SEEDS) {
      const { clues, islands } = makeTreasureMap(TWO_WORDS, seededRng(seed))
      for (const clue of clues) {
        const words = clue.text.split(' ')
        expect(words).toHaveLength(2)
        for (const word of words)
          expect(islands.filter((island) => island.text.split(' ').includes(word)).length, clue.text).toBeGreaterThan(1)
      }
    }
  })
  it('says which is on top and which is underneath, from both ends', () => {
    const texts = new Set<string>()
    for (const seed of SEEDS)
      for (const { text, look } of makeTreasureMap(TWO_WORDS + 1, seededRng(seed)).islands) {
        const above = text.includes(BESIDE.diatas)
        const [first, second] = text.split(` ${above ? BESIDE.diatas : BESIDE.dibawah} `)
        const [top, bottom] = above ? [first, second] : [second, first]
        expect(look.emoji, text).toBe(KATA_BY_ID[top].look.emoji)
        expect(look.below, text).toBe(KATA_BY_ID[bottom].look.emoji)
        texts.add(above ? 'above' : 'below')
      }
    expect(texts.size).toBe(2)
  })
  it('only counts, colours and sizes words that are there', () => {
    for (const [id] of TINTED) expect(KATA_BY_ID[id]).toBeDefined()
    expect(kataClip('diatas')).toBe('i-diatas')
  })
  it('has sentences that share who or what with the other islands, so that all of it is read', () => {
    for (const seed of SEEDS) {
      const { clues, islands } = makeTreasureMap(SENTENCES_TO_READ, seededRng(seed))
      expect(new Set(clues.map((clue) => clue.key)).size).toBe(2)
      for (const { text } of clues) {
        const [who, ...does] = text.split(' ')
        const others = islands.map((island) => island.text).filter((other) => other !== text)
        expect(others.some((other) => other.startsWith(who))).toBe(true)
        expect(others.some((other) => other.endsWith(does.join(' ')))).toBe(true)
      }
    }
  })
  it('asks riddles of two sentences, with the answers on the islands', () => {
    expect(new Set(RIDDLES.map(({ lines }) => lines.join(' '))).size).toBe(RIDDLES.length)
    for (const { answer, lines } of RIDDLES) {
      expect(KATA_BY_ID[answer], answer).toBeDefined()
      expect(lines.join(' ').toLowerCase()).not.toContain(answer)
      for (const line of lines) expect(line).toMatch(/^[A-Z][a-z-]*( [a-z-]+)*[.!]$/)
    }
    for (const seed of SEEDS) {
      const map = makeTreasureMap(TEKA, seededRng(seed))
      for (const clue of map.clues) {
        expect(islandOf(map, clue)).toBe(clue)
        // An island is called by its name when she sails there, and never by its riddle.
        expect(nameOf(clue).line).toEqual([kataClip(nameOf(clue).text)])
        expect(clue.text.split(/(?<=[.!?]) /)).toHaveLength(2)
      }
    }
  })
  it('asks questions about a picture, about as often ya as tidak, and always of different kinds', () => {
    let yes = 0
    for (const seed of SEEDS) {
      const map = makeTreasureMap(TANYA, seededRng(seed))
      expect(map.islands.map((island) => island.text)).toEqual(['Ya', 'Tidak'])
      expect(new Set(map.clues.map((clue) => clue.text)).size).toBe(CLUES)
      expect(new Set(map.clues.map((clue) => clue.key)).size).toBe(CLUES)
      const right = map.clues.filter((clue) => clue.yes).length
      expect([2, 3]).toContain(right)
      yes += right
      for (const clue of map.clues) {
        const question = QUESTIONS.find(({ text }) => text === clue.text)!
        expect(clue.yes ? question.yes : question.no).toContainEqual(clue.look)
        expect(islandOf(map, clue).text).toBe(clue.yes ? 'Ya' : 'Tidak')
      }
    }
    expect(yes / (SEEDS.length * CLUES)).toBeCloseTo(0.5, 1)
  })
  it('has a different picture for every answer to a question', () => {
    for (const { text, yes, no } of QUESTIONS) {
      expect(text).toMatch(/^Apakah [a-z ]+\?$/)
      const looks = [...yes, ...no].map((look) => JSON.stringify(look))
      expect(new Set(looks).size, text).toBe(looks.length)
    }
  })
  it('does the first riddle and the first question with her', () => {
    const guides = [1, SENTENCES_TO_READ, TEKA, TANYA].map((level) =>
      treasureGuide(makeTreasureMap(level, seededRng(1))),
    )
    expect(guides).toEqual(['treasure', 'treasure', 'treasure-teka', 'treasure-tanya'])
  })
  it('asks for the shaky kind of two words more often', () => {
    const count = (weigh?: Weigh) =>
      SEEDS.flatMap((seed) => makeTreasureMap(TWO_WORDS, seededRng(seed), weigh).clues).filter(
        (clue) => clue.key === 'kata2:size',
      ).length
    expect(count((key) => (key === 'kata2:size' ? SHAKY_WEIGHT + 1 : 1))).toBeGreaterThan(count())
  })
})
