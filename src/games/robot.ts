/**
 * Robot Talk: Beep the robot can only say a word one sound at a time:
 * "c... a... t". She puts the sounds together and picks the picture. First
 * by ear alone, then with the letters lighting up on the robot's screen as it
 * says them, and at last she reads the letters by herself. This is how
 * reading starts. This file chooses the words and the pictures.
 */
import { emojiName, type EmojiId } from '../data/emoji'
import {
  HEARD_WORDS,
  LONG_WORDS,
  PAIR_WORDS,
  SHORT_WORDS,
  WORD_PARTS,
  phraseClip,
  soundAlike,
  soundClip,
  wordClip,
  type WordPart,
} from '../data/sounds'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import type { Line } from '../lib/clips'
import { shuffle, type Rng } from '../lib/random'
import { apartFrom } from './ispy'

/** By ear only; with the letters shown as they are said; or read by herself, tapping a letter to hear it. */
export type RobotMode = 'hear' | 'show' | 'read'

export type RobotTask = {
  key: string
  picture: EmojiId
  word: string
  parts: WordPart[]
  mode: RobotMode
  choices: EmojiId[]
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

/** The pause between the sounds of a word: well apart, closer, and run together. */
export const GAPS = [430, 150, -40] as const

const ids = (words: Partial<Record<EmojiId, WordPart[]>>) => Object.keys(words) as EmojiId[]
const ofLength = (list: EmojiId[], from: number, to: number) =>
  list.filter((id) => WORD_PARTS[id]!.length >= from && WORD_PARTS[id]!.length <= to)

const BY_EAR = ofLength([...ids(SHORT_WORDS), ...ids(PAIR_WORDS), ...ids(HEARD_WORDS)], 2, 3)

type Level = { mode: RobotMode; words: EmojiId[]; choices: number; close: boolean }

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
    default:
      return {
        mode: 'read',
        words: [...ids(SHORT_WORDS), ...ids(PAIR_WORDS), ...ids(LONG_WORDS)],
        choices: 4,
        close: true,
      }
  }
}

/** The sounds of a word, one after another, with this pause between them. */
export function sounds(parts: readonly WordPart[], gap: number): Line {
  return parts.flatMap((part, i) => (i === 0 ? [soundClip(part.sound)] : [gap, soundClip(part.sound)]))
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

export const robotKey = (mode: RobotMode, picture: EmojiId): string =>
  `${mode === 'hear' ? 'blend' : 'read'}:${emojiName(picture)}`

function makeTask(picture: EmojiId, level: number, rng: Rng, voice: boolean): RobotTask {
  const { mode, choices, close } = robotLevel(level)
  const parts = WORD_PARTS[picture]!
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
  const spelled = parts.map((part) => part.letters).join('')
  const intro: Line = mode === 'read' ? [phraseClip('read')] : [phraseClip('robot'), 300]
  return {
    key: robotKey(mode, picture),
    picture,
    word: emojiName(picture),
    parts,
    // With nothing to be heard, the letters are the only way to know the word.
    mode: voice ? mode : 'read',
    choices: shown,
    answer: shown.indexOf(picture),
    text: mode === 'read' || !voice ? `Read the word${voice ? '' : `: ${spelled}`}` : 'What is the robot saying?',
    // Well apart, and then once more a little closer.
    line: mode === 'read' ? intro : [...intro, ...sounds(parts, GAPS[0]), 650, ...sounds(parts, GAPS[1])],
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
  // A word meant for the ear is not always written as it sounds. With nothing to hear it has to be.
  const words = voice || mode !== 'hear' ? all : ids(SHORT_WORDS)
  return chooseRound(rng, words, (id) => weigh(robotKey(mode, id)), count).map((id) => makeTask(id, level, rng, voice))
}

/** The answer: "c-a-t... cat!" */
export const solvedLine = (task: RobotTask): Line => [...sounds(task.parts, GAPS[2]), 160, wordClip(task.picture)]

/** After a wrong picture: what it is, and the word again. */
export const wrongPictureLine = (task: RobotTask, tapped: EmojiId): Line => [
  wordClip(tapped),
  350,
  phraseClip('listen'),
  250,
  ...sounds(task.parts, GAPS[1]),
]

/** Which sound of the word each recording of a line is, given where its first run of sounds begins. */
export function partAt(line: Line, at: number, from: number, count: number): number | null {
  // The whole word, or a phrase: no single letter is being said.
  if (at < from || !String(line[at]).startsWith('s-')) return null
  const before = line.slice(from, at).filter((part) => typeof part === 'string').length
  return before % count
}
