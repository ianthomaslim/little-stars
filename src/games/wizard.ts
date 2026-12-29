/**
 * Word Wizard: words of three sounds that turn into each other. A cat sits
 * on the magic table with c, a, t in front of it; she changes the c into an
 * h, and the cat turns into a hat. First the first letter changes, then the
 * last, then the vowel in the middle; then she has to hear which one it is.
 * After that she makes whole words, reads them, and at last reads and
 * writes the names of little monsters, which can only be read and never be
 * guessed. This file chooses the words and the letters.
 */
import {
  CVC_WORDS,
  FIRSTS,
  LASTS,
  MONSTERS,
  MONSTER_NAMES,
  VOWELS,
  changed,
  cvcClip,
  cvcSounds,
  soundOfLetter,
} from '../data/cvc'
import { GAPS, PHRASES, phraseClip, soundAlike, isSound } from '../data/sounds'
import { chooseRound, evenly, isShaky, type Weigh } from '../lib/adapt'
import { sentence, type Line } from '../lib/clips'
import { pick, pickWeighted, randInt, shuffle, type Rng } from '../lib/random'
import { soundKey } from './fishing'
import { wordKey } from './words'

/**
 * change: she is shown which letter changes. find: she has to hear which.
 * build: all three letters. read: from the word to its picture. monster:
 * from a name she hears to the monster that wears it. name: she writes it.
 */
export type WizardKind = 'change' | 'find' | 'build' | 'read' | 'monster' | 'name'

export type WizardTask = {
  kind: WizardKind
  key: string
  /** What the word on the table is before the magic. */
  from: string | null
  word: string
  /** The place of the letter that changes. */
  slot: number | null
  /** The letters to choose from. */
  tray: string[]
  /** The words to choose from, when she reads. */
  choices: string[]
  text: string
  /** Heard at the start of the turn. */
  line: Line
  /** The part of the line that comes once she knows what to do: the letters wake up with it. */
  wakeAt: number
}

/** Words in a round. */
export const WIZARD_WORDS = 5

type Level = {
  kind: WizardKind
  /** Which letters may change. */
  places: number[]
  /** How many letters there are to choose from. */
  tray: number
  /** Among them may be letters that sound alike. */
  close: boolean
}

export function wizardLevel(level: number): Level {
  switch (level) {
    case 1:
      return { kind: 'change', places: [0], tray: 3, close: false }
    case 2:
      return { kind: 'change', places: [0], tray: 4, close: true }
    case 3:
      return { kind: 'change', places: [2], tray: 4, close: false }
    case 4:
      return { kind: 'change', places: [1], tray: 3, close: true }
    case 5:
      return { kind: 'find', places: [0, 1, 2], tray: 4, close: true }
    case 6:
      return { kind: 'build', places: [], tray: 5, close: false }
    case 7:
      return { kind: 'read', places: [], tray: 0, close: true }
    case 8:
      return { kind: 'monster', places: [], tray: 0, close: true }
    default:
      return { kind: 'name', places: [], tray: 6, close: true }
  }
}

/** Pictures that a child could take for each other: never both to choose from. */
const TWINS = [
  ['pup', 'dog'],
  ['cup', 'mug'],
  ['cap', 'hat'],
  ['web', 'net'],
  ['pot', 'pan'],
  ['hot', 'sad'],
]
const twins = (a: string, b: string) => TWINS.some((pair) => pair.includes(a) && pair.includes(b))

/** The words that this one turns into when a letter in one of these places changes. */
export function turnsInto(word: string, places: readonly number[]): string[] {
  return CVC_WORDS.filter((other) => {
    const place = changed(word, other)
    return place !== null && places.includes(place)
  })
}

const readKey = (word: string): string => `read:${word}`

type Link = { from: string; word: string }

/** Straight back again: log into dog, and then dog into log. */
export const goesBack = (links: readonly Link[]): number =>
  links.filter(({ from }, i) => links[i + 1]?.word === from).length

/** Of a few chains the first that never goes straight back, or else the one that does it least. */
function bestChain(rng: Rng, places: readonly number[], weigh: (word: string) => number, count: number): Link[] {
  let best = chain(rng, places, weigh, count)
  for (let i = 0; i < 60 && goesBack(best) > 0; i++) {
    const other = chain(rng, places, weigh, count)
    if (goesBack(other) < goesBack(best)) best = other
  }
  return best
}

/**
 * A chain of words, each made from the one before: cat, hat, hot, pot. Where
 * it comes to an end a new one begins. A shaky word is worked into the
 * middle, with what leads up to it on one side and what follows on the
 * other; the first word is one she can do.
 */
function chain(rng: Rng, places: readonly number[], weigh: (word: string) => number, count: number): Link[] {
  const pool = CVC_WORDS.filter((word) => turnsInto(word, places).length > 0)
  const steady = pool.filter((word) => !isShaky(weigh(word)))
  const shaky = pool.filter((word) => isShaky(weigh(word)))
  const heart = pickWeighted(rng, shaky.length > 0 ? shaky : pool, weigh)
  const at = randInt(rng, 1, count - 1)
  const words: string[] = []
  words[at] = heart
  const step = (from: string, first: boolean): string => {
    // Half of a round at most is about what is shaky, and it does not begin with it.
    const enough = first || words.filter((word) => word && isShaky(weigh(word))).length >= Math.floor(count / 2)
    const free = (list: readonly string[]) =>
      list.filter((word) => !words.includes(word) && !(enough && isShaky(weigh(word))))
    const near = free(turnsInto(from, places))
    const any = near.length > 0 ? near : free(enough && steady.length > 0 ? steady : pool)
    return pickWeighted(rng, any.length > 0 ? any : pool, weigh)
  }
  for (let i = at - 1; i >= 0; i--) words[i] = step(words[i + 1], i === 0)
  for (let i = at + 1; i < count; i++) words[i] = step(words[i - 1], false)
  const links: Link[] = []
  words.forEach((word, i) => {
    const before = i > 0 ? words[i - 1] : ''
    const near = turnsInto(word, places)
    // Where a new chain begins, from a word that does not come up in this round, if there is one.
    const other = near.filter((w) => !words.includes(w))
    links.push({ from: near.includes(before) ? before : pick(rng, other.length > 0 ? other : near), word })
  })
  return links
}

/** Letters that do not belong: for that place in the word, and none that is heard as one of the right ones. */
function strays(rng: Rng, right: readonly string[], from: readonly string[], count: number, close: boolean): string[] {
  const heard = right.map(soundOfLetter)
  const out: string[] = []
  const fits = (letter: string) => {
    const sound = soundOfLetter(letter)
    return (
      ![...heard, ...out.map(soundOfLetter)].includes(sound) && (close || !heard.some((one) => soundAlike(one, sound)))
    )
  }
  // One that sounds like the right one comes first, so that it takes some listening.
  const mixed = shuffle(rng, from)
  const alike = close ? mixed.filter((letter) => heard.some((one) => soundAlike(one, soundOfLetter(letter)))) : []
  for (const letter of [...alike.slice(0, 1), ...mixed]) if (out.length < count && fits(letter)) out.push(letter)
  return out
}

/** The four things that are asked, each recorded as one sentence for every word. */
export const askSay = (phrase: 'change' | 'which' | 'build' | 'monster' | 'called', word: string): string =>
  `${PHRASES[phrase]} ${word}${phrase === 'which' ? '?' : '.'}`

/** What is asked; then the sounds of the word one by one, or only the word once more. */
function asking(
  phrase: 'change' | 'which' | 'build' | 'monster' | 'called',
  word: string,
  slowly: boolean,
  from: string | null = null,
): Pick<WizardTask, 'line' | 'wakeAt'> {
  const before: Line = from === null ? [] : [cvcClip(from), 450]
  const start: Line = [...before, ...sentence(askSay(phrase, word), [phraseClip(phrase), 120, cvcClip(word)]), 500]
  return { line: [...start, ...(slowly ? cvcSounds(word, GAPS[1]) : [cvcClip(word)])], wakeAt: start.length }
}
const SILENT: Pick<WizardTask, 'line' | 'wakeAt'> = { line: [], wakeAt: 0 }

/** With the voice on the word is heard and never shown, or its letters could be copied. */
const textOf = (asked: string, word: string, voice: boolean): string => (voice ? `${asked}...` : `${asked}: ${word}`)

function changeTask({ from, word }: Link, level: Level, rng: Rng, voice: boolean, slowly: boolean): WizardTask {
  const slot = changed(from, word)!
  const right = word[slot]
  const letters = (slot === 1 ? [...VOWELS] : slot === 0 ? FIRSTS : LASTS).filter((letter) => letter !== from[slot])
  const phrase = level.kind === 'find' ? 'which' : 'change'
  return {
    kind: level.kind,
    key: wordKey(word),
    from,
    word,
    slot,
    tray: shuffle(rng, [right, ...strays(rng, [right], letters, level.tray - 1, level.close)]),
    choices: [],
    text: textOf(PHRASES[phrase], word, voice),
    ...(voice ? asking(phrase, word, slowly, from) : SILENT),
  }
}

function buildTask(word: string, level: Level, rng: Rng, voice: boolean, slowly: boolean): WizardTask {
  const name = level.kind === 'name'
  const letters = [...word]
  // One other vowel, so that the middle has to be heard, and for the rest consonants.
  const vowel = strays(rng, [word[1]], VOWELS, 1, level.close)
  const others = strays(rng, letters, [...FIRSTS], level.tray - 3 - vowel.length, level.close)
  return {
    kind: level.kind,
    key: name ? soundKey(word[1]) : wordKey(word),
    from: null,
    word,
    slot: null,
    tray: shuffle(rng, [...letters, ...vowel, ...others]),
    choices: [],
    text: textOf(name ? 'Write the name of the little monster' : PHRASES.build, word, voice),
    ...(voice ? asking(name ? 'called' : 'build', word, slowly) : SILENT),
  }
}

function readTask(word: string, rng: Rng): WizardTask {
  const same = (other: string) => [0, 1, 2].filter((i) => other[i] === word[i]).length
  const near = shuffle(rng, CVC_WORDS)
    .filter((other) => other !== word && !twins(other, word))
    .sort((a, b) => same(b) - same(a))
  const others: string[] = []
  for (const other of near) if (others.length < 3 && !others.some((one) => twins(one, other))) others.push(other)
  return {
    kind: 'read',
    key: readKey(word),
    from: null,
    word,
    slot: null,
    tray: [],
    choices: shuffle(rng, [word, ...others]),
    text: 'Read the magic word',
    line: [phraseClip('spell')],
    wakeAt: 0,
  }
}

/** The names that a monster's own could be mixed up with. */
const row = (name: string): readonly string[] => MONSTERS.find((names) => names.includes(name))!
/** The letter that tells the names of a row apart. */
const telling = (name: string): string => {
  const [a, b] = row(name)
  return name[changed(a, b)!]
}

function monsterTask(name: string, rng: Rng, voice: boolean): WizardTask {
  return {
    kind: 'monster',
    key: soundKey(telling(name)),
    from: null,
    word: name,
    slot: null,
    tray: [],
    choices: shuffle(rng, row(name)),
    text: textOf(PHRASES.monster, name, voice),
    ...(voice ? asking('monster', name, false) : SILENT),
  }
}

/** The words of one round at this level, all different. */
export function makeWizardRound(
  level: number,
  rng: Rng,
  voice = true,
  weigh: Weigh = evenly,
  count = WIZARD_WORDS,
): WizardTask[] {
  const rules = wizardLevel(level)
  // The sounds are given with every word at first, and later with the first one only. She can always ask for them.
  const slow = (i: number) => level <= 2 || i === 0
  switch (rules.kind) {
    case 'change':
    case 'find':
      return bestChain(rng, rules.places, (word) => weigh(wordKey(word)), count).map((link, i) =>
        changeTask(link, rules, rng, voice, slow(i)),
      )
    case 'build':
      return chooseRound(rng, CVC_WORDS, (word) => weigh(wordKey(word)), count).map((word, i) =>
        buildTask(word, rules, rng, voice, slow(i)),
      )
    case 'read':
      return chooseRound(rng, CVC_WORDS, (word) => weigh(readKey(word)), count).map((word) => readTask(word, rng))
    case 'monster': {
      // One from each row, since two of the same would give each other away. Where some of a row are shaky and some are
      // not, only so many rows give a shaky one as a round has room for.
      const weight = (name: string) => weigh(soundKey(telling(name)))
      const rows = shuffle(rng, MONSTERS)
        // A name in two rows is asked for with the first: the same three would come twice.
        .map((names) => names.filter((name) => row(name) === names))
        .map((names) => ({
          shaky: names.filter((name) => isShaky(weight(name))),
          steady: names.filter((name) => !isShaky(weight(name))),
        }))
      const mixed = rows.filter(({ shaky, steady }) => shaky.length > 0 && steady.length > 0)
      const hard = rows.filter(({ steady }) => steady.length === 0).length
      const giving = new Set(mixed.slice(0, Math.max(0, Math.floor(count / 2) - hard)))
      const names = rows.map((names) =>
        pick(rng, names.steady.length === 0 || giving.has(names) ? names.shaky : names.steady),
      )
      return chooseRound(rng, names, weight, count).map((name) => monsterTask(name, rng, voice))
    }
    case 'name':
      return chooseRound(rng, MONSTER_NAMES, (name) => weigh(soundKey(name[1])), count).map((name, i) =>
        buildTask(name, rules, rng, voice, slow(i)),
      )
  }
}

/** The word again, and its sounds a little closer together each time. */
export const againLine = (task: WizardTask, gap: number): Line =>
  task.kind === 'read'
    ? cvcSounds(task.word, gap)
    : [cvcClip(task.word), 400, ...cvcSounds(task.word, gap), 350, cvcClip(task.word)]

/** The magic: "h-a-t... hat!" */
export const solvedLine = (task: WizardTask): Line => [...cvcSounds(task.word, GAPS[1]), 160, cvcClip(task.word)]

/** What a wrong letter has made. */
export const madeSay = (word: string): string => `${PHRASES.makes} ${word}.`

/** The word that a wrong letter would make, when there is a picture of it: the wizard shows what went wrong. */
export function madeInstead(task: WizardTask, letter: string): string | null {
  if (task.from === null || task.slot === null) return null
  const made = task.from.slice(0, task.slot) + letter + task.from.slice(task.slot + 1)
  return CVC_WORDS.includes(made) ? made : null
}

/** Which letter of the word each recording of a line is, or null for a whole word or a phrase. */
export function letterAt(line: Line, at: number): number | null {
  if (!isSound(line[at])) return null
  return line.slice(0, at).filter(isSound).length % 3
}
