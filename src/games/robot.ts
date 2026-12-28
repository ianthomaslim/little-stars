/**
 * Robot Talk: Beep the robot can only say a word one sound at a time:
 * "c... a... t". She puts the sounds together and picks the picture. First
 * by ear alone, then with the letters lighting up on the robot's screen as it
 * says them, and then she reads the letters by herself. This is how reading
 * starts. At the end it is two words together ("red bus"), each read as a
 * whole. This file chooses the words and the pictures.
 */
import type { Look, Thing, Tint } from '../data/chinese'
import { emojiName, type EmojiId } from '../data/emoji'
import {
  GAPS,
  sounds,
  HEARD_WORDS,
  LONGER_WORDS,
  LONG_WORDS,
  MAGIC_WORDS,
  PAIR_WORDS,
  SHORT_WORDS,
  WORD_PARTS,
  parts,
  phraseClip,
  soundAlike,
  spelledOut,
  wordClip,
  type WordPart,
} from '../data/sounds'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import type { Line } from '../lib/clips'
import { shuffle, type Rng } from '../lib/random'
import { apartFrom } from './ispy'

/** By ear only; with the letters shown as they are said; or read by herself, tapping a letter to hear it. */
export type RobotMode = 'hear' | 'show' | 'read'

/** Two words together, "red bus". No picture has a name with a space in it, so the two cannot be mixed up. */
export type PairId = `${string} ${string}`
/** What a card shows: a picture, or two words together. */
export type Shown = EmojiId | PairId

export type RobotTask = {
  key: string
  /** What the game does with her once, before she does one by herself. */
  guide: 'robot' | 'robot-magic' | 'robot-two'
  picture: Shown
  word: string
  parts: WordPart[]
  /** Where each word of two begins among the parts; a word by itself begins at 0. */
  starts: number[]
  mode: RobotMode
  choices: Shown[]
  /** The place of the right picture among the choices. */
  answer: number
  text: string
  /** Heard at the start of the turn. */
  line: Line
  /** Where in `line` the first run of sounds begins: they follow one another, with a pause after each. */
  soundsAt: number
}

/** Words in a round. */
export const ROBOT_WORDS = 5

const ids = (words: Partial<Record<EmojiId, WordPart[]>>) => Object.keys(words) as EmojiId[]
const ofLength = (list: EmojiId[], from: number, to: number) =>
  list.filter((id) => WORD_PARTS[id]!.length >= from && WORD_PARTS[id]!.length <= to)

const BY_EAR = ofLength([...ids(SHORT_WORDS), ...ids(PAIR_WORDS), ...ids(HEARD_WORDS)], 2, 3)

// ------------------------------------------------------- two words together

/** Words that describe, with their sounds. "small" is only ever said: it is not read yet. */
const DESCRIBING: Record<string, WordPart[]> = {
  red: parts('r e d'),
  green: parts('g r ee n'),
  black: parts('b l a ck'),
  big: parts('b i g'),
}
const PAINTED: Partial<Record<Thing, WordPart[]>> = {
  car: PAIR_WORDS.car,
  bus: SHORT_WORDS.bus,
  hat: SHORT_WORDS.hat,
  book: PAIR_WORDS.book,
  cup: parts('c u p'),
}
/** Animals that are read already, for a big one and a small one. */
const ANIMALS: EmojiId[] = ['dog', 'cat', 'pig', 'fox', 'fish', 'duck', 'goat', 'sheep', 'frog', 'crab']

const PAINTED_PAIRS = (['red', 'green', 'black'] as const).flatMap((tint) =>
  (Object.keys(PAINTED) as Thing[]).map((thing): PairId => `${tint} ${thing}`),
)
const BIG_PAIRS = ANIMALS.map((animal): PairId => `big ${animal}`)
export const PAIRS: PairId[] = [...PAINTED_PAIRS, ...BIG_PAIRS]

export const isPair = (id: Shown): id is PairId => id.includes(' ')
const wordsOf = (id: PairId) => id.split(' ') as [describing: string, thing: string]

/** The parts of each word of two. */
const partsOf = (id: PairId): WordPart[][] => {
  const [describing, thing] = wordsOf(id)
  return [DESCRIBING[describing], PAINTED[thing as Thing] ?? WORD_PARTS[thing as EmojiId]!]
}

export const nameOf = (id: Shown): string => (isPair(id) ? id : emojiName(id))

/** What it looks like on a card. */
export function lookOf(id: Shown): Look {
  if (!isPair(id)) return { emoji: id }
  const [describing, thing] = wordsOf(id)
  if (describing === 'big' || describing === 'small') return { emoji: thing as EmojiId, size: describing }
  return { tint: describing as Tint, thing: thing as Thing }
}

/** The whole word, or both, as they are said. */
export const nameClips = (id: Shown): Line => {
  if (!isPair(id)) return [wordClip(id)]
  const [describing, thing] = wordsOf(id)
  return [`w-${describing}`, 40, `w-${thing}`]
}

/** The other three: right about one word only, and about neither, so that both have to be read. */
function besidePair(id: PairId, rng: Rng): PairId[] {
  const [describing, thing] = wordsOf(id)
  const painted = PAINTED_PAIRS.includes(id)
  const things = painted ? Object.keys(PAINTED) : ANIMALS
  const other = shuffle(
    rng,
    things.filter((one) => one !== thing),
  )[0]
  const way = painted
    ? shuffle(
        rng,
        ['red', 'green', 'black'].filter((tint) => tint !== describing),
      )[0]
    : 'small'
  return [`${describing} ${other}`, `${way} ${thing}`, `${way} ${other}`]
}

const pairKey = (id: PairId): string => `read2:${PAINTED_PAIRS.includes(id) ? 'colour' : 'size'}`

// ------------------------------------------------------------------- levels

type Level = { mode: RobotMode; words: Shown[]; choices: number; close: boolean }

export function robotLevel(level: number): Level {
  switch (level) {
    case 1:
      return { mode: 'hear', words: BY_EAR, choices: 3, close: false }
    case 2:
      return { mode: 'hear', words: ofLength(BY_EAR, 3, 3), choices: 4, close: true }
    case 3:
      return { mode: 'show', words: ids(SHORT_WORDS), choices: 3, close: false }
    case 4:
      return { mode: 'read', words: ids(SHORT_WORDS), choices: 4, close: true }
    case 5:
      return { mode: 'read', words: ids(PAIR_WORDS), choices: 3, close: true }
    case 6:
      return { mode: 'read', words: ids(LONG_WORDS), choices: 3, close: true }
    case 7:
      return {
        mode: 'read',
        words: [...ids(SHORT_WORDS), ...ids(PAIR_WORDS), ...ids(LONG_WORDS)],
        choices: 4,
        close: true,
      }
    case 8:
      return { mode: 'read', words: ids(LONGER_WORDS), choices: 4, close: true }
    case 9:
      return { mode: 'read', words: ids(MAGIC_WORDS), choices: 4, close: true }
    default:
      return { mode: 'read', words: PAIRS, choices: 4, close: true }
  }
}

/** The same for a whole task: with two words, a longer pause between them. */
export function taskSounds({ parts: all, starts }: RobotTask, gap: number): Line {
  return starts.flatMap((from, i) => {
    const line = sounds(all.slice(from, starts[i + 1]), gap)
    return i === 0 ? line : [gap + 420, ...line]
  })
}

/** How alike two words sound: a point for the same sound in the same place, counted from either end. */
export function alike(a: EmojiId, b: EmojiId): number {
  const [x, y] = [WORD_PARTS[a]!, WORD_PARTS[b]!]
  const same = (p: WordPart | undefined, q: WordPart | undefined) => (p && q && p.sound === q.sound ? 1 : 0)
  const near = (p: WordPart | undefined, q: WordPart | undefined) => (p && q && soundAlike(p.sound, q.sound) ? 0.4 : 0)
  let points = 0
  for (let i = 0; i < 2; i++) {
    points += Math.max(same(x[i], y[i]), near(x[i], y[i]))
    points += Math.max(same(x.at(-1 - i), y.at(-1 - i)), near(x.at(-1 - i), y.at(-1 - i)))
  }
  return points
}

export const robotKey = (mode: RobotMode, picture: Shown): string =>
  isPair(picture) ? pairKey(picture) : `${mode === 'hear' ? 'blend' : 'read'}:${emojiName(picture)}`

function makePairTask(picture: PairId, rng: Rng, voice: boolean): RobotTask {
  const [one, two] = partsOf(picture)
  const shown = shuffle(rng, [picture, ...besidePair(picture, rng)])
  return {
    key: pairKey(picture),
    guide: 'robot-two',
    picture,
    word: picture,
    parts: [...one, ...two],
    starts: [0, one.length],
    mode: 'read',
    choices: shown,
    answer: shown.indexOf(picture),
    text: voice ? 'Read the two words' : `Read the two words: ${picture}`,
    line: [phraseClip('readtwo')],
    soundsAt: 1,
  }
}

function makeTask(picture: EmojiId, level: number, rng: Rng, voice: boolean): RobotTask {
  const { mode, choices, close } = robotLevel(level)
  const spoken = WORD_PARTS[picture]!
  const pool = shuffle(
    rng,
    ids(WORD_PARTS).filter((id) => id !== picture),
  )
  let others: EmojiId[]
  if (close) {
    // From the dozen that sound most like it, so that every sound of the word has to be heard or read.
    const nearest = [...pool].sort((a, b) => alike(b, picture) - alike(a, picture)).slice(0, 10)
    others = apartFrom([picture], shuffle(rng, nearest), choices - 1)
    if (others.length < choices - 1)
      others = [...others, ...apartFrom([picture, ...others], pool, choices - 1 - others.length)]
  } else {
    others = apartFrom(
      [picture],
      pool.filter((id) => alike(id, picture) < 0.8),
      choices - 1,
    )
  }
  const shown = shuffle(rng, [picture, ...others])
  const spelled = spelledOut(spoken)
  const intro: Line = mode === 'read' ? [phraseClip('read')] : [phraseClip('robot'), 300]
  return {
    guide: spoken.some((part) => part.letters.includes('_')) ? 'robot-magic' : 'robot',
    key: robotKey(mode, picture),
    picture,
    word: emojiName(picture),
    parts: spoken,
    starts: [0],
    // With nothing to be heard, the letters are the only way to know the word.
    mode: voice ? mode : 'read',
    choices: shown,
    answer: shown.indexOf(picture),
    text: mode === 'read' || !voice ? `Read the word${voice ? '' : `: ${spelled}`}` : 'What is the robot saying?',
    // Well apart, and then once more a little closer.
    line: mode === 'read' ? intro : [...intro, ...sounds(spoken, GAPS[0]), 650, ...sounds(spoken, GAPS[1])],
    soundsAt: intro.length,
  }
}

/** The words of one round at this level, all different. */
export function makeRobotRound(
  level: number,
  rng: Rng,
  voice = true,
  weigh: Weigh = evenly,
  count = ROBOT_WORDS,
): RobotTask[] {
  const { mode, words: all } = robotLevel(level)
  if (all.some(isPair)) {
    // Colours and sizes by turns, and no two words twice.
    const left = {
      [pairKey(PAINTED_PAIRS[0])]: shuffle(rng, PAINTED_PAIRS),
      [pairKey(BIG_PAIRS[0])]: shuffle(rng, BIG_PAIRS),
    }
    return chooseRound(rng, Object.keys(left), weigh, count, { again: true }).map((key) =>
      makePairTask(left[key].pop()!, rng, voice),
    )
  }
  // A word meant for the ear is not always written as it sounds. With nothing to hear it has to be.
  const words = voice || mode !== 'hear' ? all : ids(SHORT_WORDS)
  return chooseRound(rng, words as EmojiId[], (id) => weigh(robotKey(mode, id)), count).map((id) =>
    makeTask(id, level, rng, voice),
  )
}

/** The answer: "c-a-t... cat!" */
export const solvedLine = (task: RobotTask): Line => [...taskSounds(task, GAPS[2]), 160, ...nameClips(task.picture)]

/** After a wrong picture: what it is, and the word again. `soundsAt` is where its sounds begin. */
export function wrongPictureLine(task: RobotTask, tapped: Shown): { line: Line; soundsAt: number } {
  const before: Line = [...nameClips(tapped), 350, phraseClip('listen'), 250]
  return { line: [...before, ...taskSounds(task, GAPS[1])], soundsAt: before.length }
}

/** Which sound of the word each recording of a line is, given where its first run of sounds begins. */
export function partAt(line: Line, at: number, from: number, count: number): number | null {
  // The whole word, or a phrase: no single letter is being said.
  if (at < from || !String(line[at]).startsWith('s-')) return null
  const before = line.slice(from, at).filter((part) => String(part).startsWith('s-')).length
  return before % count
}
