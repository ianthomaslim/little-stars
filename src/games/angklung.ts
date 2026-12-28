/**
 * Angklung: a rack of bamboo instruments, each with a syllable on it. One is
 * said, and she shakes the one that carries it. Every right one plays the
 * next line of a song. This file chooses the syllables and holds the songs.
 */
import { FIRST_SUKU, SUKU_SETS, sukuClip, idPhrase, kataClip, wordWith, written, type Kata } from '../data/bahasa'
import { evenly, type Weigh } from '../lib/adapt'
import type { Line } from '../lib/clips'
import { pick, shuffle, type Rng } from '../lib/random'
import { roundWithNew } from './newthings'

export const sukuKey = (suku: string): string => `suku:${suku}`

export type AngklungTask = {
  key: string
  suku: string
  /** What is on the rack, the right one among them. */
  rack: string[]
  /** She has not met this syllable yet: it is shown to her first. */
  meet: boolean
}

/** Lines in a song, and so questions in a round. */
export const SONG_LINES = 6

type Level = { pool: string[]; rack: number; meet: boolean; close: boolean }

const sets = SUKU_SETS.map((set) => set.suku)

export function angklungLevel(level: number): Level {
  switch (level) {
    case 1:
      return { pool: sets[0], rack: 4, meet: true, close: false }
    case 2:
      return { pool: [...sets[0], ...sets[1]], rack: 4, meet: true, close: false }
    case 3:
      return { pool: [...sets[1], ...sets[2]], rack: 5, meet: true, close: false }
    case 4:
      return { pool: sets[3], rack: 5, meet: false, close: false }
    case 5:
      return { pool: sets[4], rack: 5, meet: false, close: false }
    case 6:
      return { pool: sets[5], rack: 4, meet: true, close: true }
    case 7:
      return { pool: sets[6], rack: 5, meet: false, close: false }
    case 8:
      return { pool: FIRST_SUKU, rack: 6, meet: false, close: true }
    case 9:
      return { pool: sets[7], rack: 5, meet: true, close: false }
    case 10:
      return { pool: [...sets[8], 'bah'], rack: 5, meet: true, close: false }
    default:
      return { pool: sets[9], rack: 5, meet: true, close: false }
  }
}

/** "nyu" is ny and u; "bek" is b and ek; "pra" is pr and a. */
export function parts(suku: string): [start: string, rest: string] {
  const start = /^[^aiueoə]*/.exec(suku)![0]
  return [start, suku.slice(start.length)]
}

/** Starts that are hard to tell apart by ear. They are kept off the same rack until the levels that are about them. */
const ALIKE = ['mn', 'bp', 'dt', 'kg', 'cj', 'bd', 'pt', 'td', 'gj', 'hw']
const soundAlike = (a: string, b: string): boolean => {
  // A short k and a short t at the end are nearly the same to the ear: lak and lat.
  if (a !== b && /[kt]$/.test(a) && /[kt]$/.test(b) && a.slice(0, -1) === b.slice(0, -1)) return true
  let [x, restX] = parts(a)
  let [y, restY] = parts(b)
  // Of two consonants the first one counts: pra and bra are as close as pa and ba.
  if (x.length === 2 && y.length === 2 && /[rl]$/.test(x) && x[1] === y[1])
    [x, restX, y, restY] = [x[0], x[1] + restX, y[0], y[1] + restY]
  if (restX !== restY || x === y) return false
  if (x.startsWith('n') && y.startsWith('n')) return true
  return ALIKE.some((pair) => pair === x + y || pair === y + x)
}

/** A weak e said by itself is close to an a: "ja" is never beside a spoken "je" of "jeruk". */
const weakAndA = (said: string, other: string): boolean => said.includes('ə') && said.replace('ə', 'a') === other

/** The ending after the vowel: the ng of "cing", and nothing for "bu". */
const endingOf = (suku: string): string => parts(suku)[1].slice(1)

/** Others for the rack: some that start the same and some that end the same, so that the whole syllable has to be read. */
function besideSuku(rng: Rng, suku: string, pool: readonly string[], count: number, close: boolean): string[] {
  const [start, rest] = parts(suku)
  const others = shuffle(rng, pool).filter(
    (other) => written(other) !== written(suku) && !weakAndA(suku, other) && (close || !soundAlike(other, suku)),
  )
  const sameStart = others.filter((other) => parts(other)[0] === start)
  const sameRest = others.filter((other) => parts(other)[1] === rest)
  const alike = close ? others.filter((other) => soundAlike(other, suku)) : []
  // Of the short ones, those that differ in their last letter only.
  const body = suku.slice(0, -1)
  const sameBody = /[hkst]$/.test(suku) ? others.filter((other) => other.length > 2 && other.slice(0, -1) === body) : []
  const ending = endingOf(suku)
  const sameEnding = ending ? others.filter((other) => endingOf(other) === ending) : []
  const half = Math.ceil(count / 2)
  return [
    ...new Set([
      ...alike.slice(0, 2),
      ...sameBody.slice(0, 2),
      ...sameStart.slice(0, half),
      ...sameRest.slice(0, count - 1),
      ...sameEnding.slice(0, 2),
      ...others,
    ]),
  ].slice(0, count)
}

export function makeAngklungRound(level: number, rng: Rng, weigh: Weigh = evenly): AngklungTask[] {
  const { pool, rack, meet, close } = angklungLevel(level)
  return roundWithNew(rng, pool, (suku) => weigh(sukuKey(suku)), SONG_LINES).map((turn) => ({
    key: sukuKey(turn.item),
    suku: turn.item,
    rack: shuffle(rng, [turn.item, ...besideSuku(rng, turn.item, pool, rack - 1, close)]),
    meet: meet && turn.meet,
  }))
}

// ------------------------------------------------------------- what is said

/** "Bunyikan... bu!" and, by turns, "Mana... bu?" */
export const askSuku = (suku: string, turn: number): Line => [
  idPhrase(turn % 2 === 0 ? 'bunyikan' : 'mana'),
  260,
  sukuClip(suku),
  620,
  sukuClip(suku),
]
export const sukuTwice = (suku: string): Line => [sukuClip(suku), 520, sukuClip(suku)]

/** "Ini baru! Bu... seperti buku." */
export const meetSuku = (suku: string): { line: Line; example: Kata | undefined } => {
  const example = wordWith(suku)
  return {
    line: [
      idPhrase('baru'),
      320,
      ...sukuTwice(suku),
      ...(example ? [420, idPhrase('seperti'), 60, kataClip(example.id)] : []),
    ],
    example,
  }
}

// ------------------------------------------------------------------- songs

/** Songs in six lines, as the numbers of the scale: 1 is do, and 1' the do above. */
export const SONGS: { name: string; lines: string[] }[] = [
  {
    name: 'Gundul-Gundul Pacul',
    lines: [
      '1 3 1 3 4 5 5',
      "7 1' 7 1' 7 5",
      '1 3 1 3 4 5 5',
      "7 1' 7 1' 7 5",
      '1 3 5 4 4 5 4 3 1 4 3 1',
      '1 3 5 4 4 5 4 3 1 4 3 1',
    ],
  },
  {
    name: 'Twinkle, Twinkle, Little Star',
    lines: ['1 1 5 5 6 6 5', '4 4 3 3 2 2 1', '5 5 4 4 3 3 2', '5 5 4 4 3 3 2', '1 1 5 5 6 6 5', '4 4 3 3 2 2 1'],
  },
  {
    name: 'Mary Had a Little Lamb',
    lines: ['3 2 1 2 3 3 3', '2 2 2 3 5 5', '3 2 1 2 3 3 3', '3 2 2 3 2 1', '3 2 1 2 3 3 3', '3 2 2 3 2 1'],
  },
]

/** Milliseconds for a note; the last of a line is held for two. */
export const BEAT_MS = 185

const STEPS = [0, 2, 4, 5, 7, 9, 11]

/** The notes of a line, in hertz, with do at C5. */
export const notesOf = (line: string): number[] =>
  line.split(' ').map((note) => 523.25 * 2 ** ((STEPS[Number(note[0]) - 1] + (note.endsWith("'") ? 12 : 0)) / 12))

export const lineMs = (line: string): number => (notesOf(line).length + 1) * BEAT_MS

export const pickSong = (rng: Rng) => pick(rng, SONGS)
