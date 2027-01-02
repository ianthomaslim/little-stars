/**
 * I Spy: pictures pop up from behind the bushes, and she finds the one that
 * starts (or ends) with a sound; later on the one that rhymes, that has the
 * sound in its middle or that starts with two sounds, and at last she counts
 * the sounds of a word. It is a listening game: no letters to read.
 * This file chooses the sounds and the pictures.
 */
import { emojiName, isOrAre, type EmojiId } from '../data/emoji'
import {
  GAPS,
  MIDDLES,
  PHRASES,
  RHYMES,
  RUN_TOGETHER,
  SOUND_COUNTS,
  SPY_PICTURES,
  TWO_STARTS,
  WORD_PARTS,
  firstSound,
  lastSound,
  middleSound,
  phraseClip,
  rhymeOf,
  soundAlike,
  soundClip,
  sounds as soundsOf,
  twoSounds,
  twoStart,
  wordClip,
} from '../data/sounds'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { sentence, type Line } from '../lib/clips'
import { pick, shuffle, type Rng } from '../lib/random'
import { twice } from './fishing'

/**
 * What she listens for: the first or the last sound, the end of a word that
 * rhymes, the sound in the middle, the two sounds at the start, or how many
 * sounds there are.
 */
export type SpyPlace = 'first' | 'last' | 'rhyme' | 'middle' | 'two' | 'count'

export type SpyTask = {
  key: string
  place: SpyPlace
  /** What the right pictures share: a sound, two sounds, the name of a rhyme, or a number of sounds. */
  sound: string
  /** The word that is asked about, shown in the glass: "what rhymes with cat?" */
  asked: EmojiId | null
  pictures: EmojiId[]
  /** To choose from in place of pictures: how many sounds there are. */
  counts: number[]
  /** How many of the pictures have it. */
  want: number
  /** True when each picture is named as it pops up. */
  named: boolean
  /** Shown on screen. */
  text: string
  /** Heard: "I spy something that starts with... m... m." */
  line: Line
}

/** Things to find in a round. */
export const SPY_TASKS = 5

type Level = {
  place: SpyPlace
  sounds: string[]
  /** Pictures shown, and how many of them are right. */
  show: number
  want: number
  /** Wrong pictures may have a sound that is easily mixed up with the one asked for. */
  close: boolean
}

const EASY = ['s', 'm', 'b', 'f', 'd', 'p', 'h', 'k', 'l']
const MOST = [...EASY, 't', 'g', 'n', 'r', 'w', 'j', 'v', 'sh', 'ch']
const ALL = [...MOST, 'a', 'e', 'o', 'u']
const LAST = ['t', 'n', 'k', 'p', 'g', 's', 'l', 'm', 'd', 'f', 'sh']

export function spyLevel(level: number): Level {
  switch (level) {
    case 1:
      return { place: 'first', sounds: EASY, show: 3, want: 1, close: false }
    case 2:
      return { place: 'first', sounds: MOST, show: 4, want: 1, close: false }
    case 3:
      return { place: 'first', sounds: MOST, show: 6, want: 2, close: false }
    case 4:
      return { place: 'first', sounds: ALL, show: 5, want: 1, close: true }
    case 5:
      return { place: 'last', sounds: LAST, show: 3, want: 1, close: false }
    case 6:
      return { place: 'last', sounds: LAST, show: 5, want: 1, close: true }
    case 7:
      return { place: 'rhyme', sounds: Object.keys(RHYMES), show: 4, want: 1, close: true }
    case 8:
      return { place: 'middle', sounds: Object.keys(MIDDLES), show: 4, want: 1, close: true }
    case 9:
      return { place: 'two', sounds: Object.keys(TWO_STARTS), show: 4, want: 1, close: true }
    default:
      return { place: 'count', sounds: Object.keys(SOUND_COUNTS), show: 0, want: 1, close: true }
  }
}

/**
 * Pictures a child might fairly call by the other's name. They are kept
 * apart in the sound games, where a boat called a ship is a wrong answer
 * that was not her mistake.
 */
const SAME_TO_HER: EmojiId[][] = [
  ['hat', 'cap'],
  ['bird', 'chick', 'chicken', 'duck', 'parrot', 'penguin'],
  ['sailboat', 'ship'],
  ['boot', 'shoe'],
  ['fish', 'shark', 'whale', 'dolphin'],
  ['car', 'van', 'truck'],
  ['bear', 'panda'],
  ['worm', 'snake'],
  ['pie', 'pizza', 'cake'],
  ['clock', 'watch'],
  ['guitar', 'violin'],
  ['coat', 'shirt', 'dress'],
  ['goat', 'sheep'],
  ['mouse', 'hippo'],
  ['house', 'door'],
  ['watermelon', 'pear', 'peach', 'apple'],
  ['hand', 'clap'],
  ['king', 'crown', 'princess'],
  ['smile', 'clown'],
  ['squid', 'octopus'],
  ['swim', 'wave'],
  ['bee', 'fly', 'insect', 'ant'],
  ['sky', 'cloud', 'sun'],
  ['sunflower', 'rose', 'plant', 'leaf', 'tree'],
  ['swan', 'bird', 'duck', 'flamingo'],
]

/**
 * The first sounds of other names she might have for a picture: a cap is a
 * "hat", a coat a "jacket". When such a sound is asked for, that picture is
 * not among the wrong ones.
 */
const OTHER_NAMES: Partial<Record<EmojiId, string[]>> = {
  rose: ['f', 't'],
  cap: ['h'],
  hat: ['k'],
  coat: ['j', 's'],
  shirt: ['t'],
  boot: ['sh', 'w'],
  shoe: ['t'],
  mouse: ['r'],
  mushroom: ['t'],
  chick: ['b', 'd', 'k'],
  chicken: ['h', 'r', 'b', 'k'],
  duck: ['b'],
  parrot: ['b'],
  penguin: ['b'],
  bird: ['ch', 'r'],
  panda: ['b'],
  bear: ['t'],
  monkey: ['g'],
  cow: ['b', 'm'],
  goat: ['s', 'sh'],
  sheep: ['l', 'g'],
  pig: ['h'],
  tiger: ['k', 'l'],
  lion: ['t', 'k'],
  cat: ['p', 'm'],
  dog: ['p', 'w'],
  whale: ['f', 'b'],
  dolphin: ['f', 'sh', 'w'],
  shark: ['f', 'd'],
  octopus: ['s', 'j'],
  jellyfish: ['f', 'o'],
  seal: ['w'],
  turtle: ['t'],
  worm: ['s'],
  snake: ['w'],
  snail: ['sh'],
  hedgehog: ['p'],
  dinosaur: ['t', 'r'],
  rocket: ['s', 'sh'],
  sailboat: ['s', 'sh'],
  ship: ['b', 's'],
  van: ['b', 'k', 'm'],
  bus: ['v', 'k'],
  car: ['v'],
  sandwich: ['b', 't'],
  chocolate: ['b', 's'],
  lollipop: ['s', 'k'],
  watermelon: ['m'],
  pumpkin: ['h', 'j'],
  juice: ['b', 'd', 'o'],
  milk: ['g', 'd'],
  pie: ['k', 't'],
  cake: ['b', 'p'],
  candle: ['f', 'l'],
  fire: ['h', 'k'],
  volcano: ['m', 'f'],
  moon: ['s', 'n'],
  leaf: ['m', 't'],
  nut: ['ch', 'a'],
  nest: ['e', 'b'],
  bell: ['r'],
  watch: ['k', 't'],
  locked: ['k'],
  hammer: ['t'],
  ladder: ['s'],
  tooth: ['w'],
  shell: ['s'],
  house: ['h', 'b'],
  violin: ['g', 'f'],
  guitar: ['v'],
  ball: ['f', 's'],
  bat: ['b', 'm'],
  jar: ['h', 'p', 'b'],
  corn: ['m', 'p'],
  orange: ['t', 'f'],
  apple: ['f'],
  heart: ['l'],
  tent: ['k', 'h'],
  door: ['b'],
  bed: ['s'],
  book: ['r'],
  key: ['l'],
  pencil: ['k'],
  kite: ['d'],
}

export const mightStart = (id: EmojiId, sound: string): boolean => OTHER_NAMES[id]?.includes(sound) ?? false

export const mistakable = (a: EmojiId, b: EmojiId): boolean =>
  a !== b && SAME_TO_HER.some((group) => group.includes(a) && group.includes(b))

/** Takes pictures from the list one by one, leaving out any that could be mistaken for one already there. */
export function apartFrom(chosen: EmojiId[], from: readonly EmojiId[], count: number): EmojiId[] {
  const out: EmojiId[] = []
  for (const id of from) {
    if (out.length >= count) break
    if ([...chosen, ...out].some((other) => other === id || mistakable(other, id))) continue
    out.push(id)
  }
  return out
}

const KEYS: Record<SpyPlace, string> = {
  first: 'first',
  last: 'last',
  rhyme: 'rhyme',
  middle: 'middle',
  two: 'two',
  count: 'parts',
}
export const spyKey = (place: SpyPlace, sound: string): string => `${KEYS[place]}:${sound}`

/** How a sound is written, for the screen: the one sound with two letters is given both. */
export const written = (sound: string): string => (sound === 'k' ? 'c or k' : sound)

/** What a picture has at the place that is asked about. */
function has(place: SpyPlace, id: EmojiId): string {
  switch (place) {
    case 'first':
      return firstSound(id)
    case 'last':
      return lastSound(id)
    case 'rhyme':
      return rhymeOf(id)
    case 'middle':
      return middleSound(id)
    case 'two':
      return twoStart(id)
    case 'count':
      return String(WORD_PARTS[id]?.length ?? '')
  }
}

/** Two sounds, one running into the other, and once more. */
const twoTwice = (start: string): Line => {
  const [one, two] = twoSounds(start).map(soundClip)
  return [one, 30, two, 550, one, 30, two]
}

/** Pictures with a first sound that is heard: the one of two sounds is the first of them. */
const startOf = (id: EmojiId): string => firstSound(id) || (twoStart(id) && twoSounds(twoStart(id))[0])

/** The pictures of the three later levels, each in the group it has with others. */
const GROUPS = { rhyme: RHYMES, middle: MIDDLES, two: TWO_STARTS }

/**
 * One right picture among wrong ones that take real listening: one that
 * begins with the same sound as the right one, and for the rest whatever does
 * not belong. No two of the wrong ones have the same thing in common, or they
 * would look like the answer themselves.
 */
function makeGroupTask(
  place: 'rhyme' | 'middle' | 'two',
  sound: string,
  { show, want }: Level,
  rng: Rng,
  voice: boolean,
): SpyTask {
  const group = shuffle(rng, GROUPS[place][sound])
  const right = group[0]
  const asked = place === 'rhyme' ? group[1] : null
  const pool = shuffle(
    rng,
    place === 'two'
      ? [...new Set([...SPY_PICTURES, ...Object.values(TWO_STARTS).flat()])].filter((id) => startOf(id) !== '')
      : Object.values(GROUPS[place]).flat(),
  ).filter(
    (id) =>
      has(place, id) !== sound &&
      !(asked && mistakable(id, asked)) &&
      !(place === 'two' && (mightStart(id, sound) || (sound === 'cr' && ['king', 'princess'].includes(id)))),
  )
  const oneEach = (ids: EmojiId[], chosen: EmojiId[]) =>
    ids.filter(
      (id, i) =>
        !chosen.some((other) => has(place, other) === has(place, id) && has(place, id) !== '') &&
        (has(place, id) === '' || ids.findIndex((first) => has(place, first) === has(place, id)) === i),
    )
  // For a rhyme it begins like the word that rhymes: cat, and then car. For two sounds it begins with the first of them.
  const start = startOf(asked ?? right) || WORD_PARTS[asked ?? right]?.[0].sound
  const begins = pool.filter((id) => (startOf(id) || WORD_PARTS[id]?.[0].sound) === start)
  let chosen = apartFrom([right], begins, 1)
  chosen = [...chosen, ...apartFrom([right, ...chosen], oneEach(pool, chosen), show - want - chosen.length)]
  const line: Line =
    place === 'rhyme'
      ? sentence(`${PHRASES.rhyme} ${emojiName(asked!)}.`, [phraseClip('rhyme'), 60, wordClip(asked!)])
      : place === 'middle'
        ? [phraseClip('middle'), 200, ...twice(sound)]
        : [phraseClip('twostart'), 200, ...twoTwice(sound)]
  const plain = { rhyme: `What rhymes with ${asked && emojiName(asked)}?`, middle: '', two: '' }
  if (place === 'middle') plain.middle = voice ? 'Find the sound in the middle' : `Find what has ${sound} in the middle`
  if (place === 'two') plain.two = voice ? 'Find what starts with the two sounds' : `Find what starts with ${sound}`
  return {
    key: spyKey(place, sound),
    place,
    sound,
    asked,
    pictures: shuffle(rng, [right, ...chosen]),
    counts: [],
    want,
    named: true,
    text: plain[place],
    line,
  }
}

function makeCountTask(sound: string, rng: Rng, before: Set<EmojiId>): SpyTask {
  const words = SOUND_COUNTS[Number(sound)]
  const fresh = words.filter((id) => !before.has(id))
  const asked = pick(rng, fresh.length > 0 ? fresh : words)
  before.add(asked)
  return {
    key: spyKey('count', sound),
    place: 'count',
    sound,
    asked,
    pictures: [],
    counts: Object.keys(SOUND_COUNTS).map(Number),
    want: 1,
    named: false,
    text: `How many sounds are in ${emojiName(asked)}?`,
    line: sentence(`${PHRASES.count} ${emojiName(asked)}?`, [phraseClip('count'), 60, wordClip(asked)]),
  }
}

/** Nose ends with the s that is a z, and ring with the g that is not heard: too near to be called wrong. */
const mightEnd = (id: EmojiId, sound: string): boolean =>
  (sound === 's' && lastSound(id) === 'z') || (sound === 'g' && lastSound(id) === 'ng')

function makeTask(sound: string, level: number, rng: Rng, voice: boolean, before: Set<EmojiId>): SpyTask {
  const { place, show, want, close } = spyLevel(level)
  if (place === 'count') return makeCountTask(sound, rng, before)
  if (place !== 'first' && place !== 'last') return makeGroupTask(place, sound, spyLevel(level), rng, voice)
  const at = place === 'first' ? firstSound : lastSound
  const other = place === 'first' ? lastSound : firstSound
  // At first only words with one clear consonant at the start.
  // For last sounds, juice stays out: it ends with an s that is written c.
  const usable = SPY_PICTURES.filter((id) => at(id) !== '' || place === 'last').filter((id) =>
    place === 'last' ? id !== 'juice' : close || !RUN_TOGETHER.has(id),
  )
  const rights = apartFrom(
    [],
    shuffle(
      rng,
      usable.filter((id) => at(id) === sound),
    ),
    want,
  )
  const wrong = shuffle(
    rng,
    usable.filter((id) => at(id) !== sound && !(place === 'first' ? mightStart(id, sound) : mightEnd(id, sound))),
  )
  let chosen: EmojiId[]
  if (close) {
    // Two that are nearly right, and for last sounds one that starts with it instead.
    const nearly = wrong.filter((id) => at(id) !== '' && soundAlike(at(id), sound))
    const swapped = place === 'last' ? wrong.filter((id) => other(id) === sound) : []
    chosen = apartFrom(rights, swapped, 1)
    chosen = [...chosen, ...apartFrom([...rights, ...chosen], nearly, 2)]
    chosen = [...chosen, ...apartFrom([...rights, ...chosen], wrong, show - want - chosen.length)]
  } else {
    // Nothing that sounds close, nothing with the sound at its other end, and no two alike.
    const clear = wrong.filter((id) => !soundAlike(at(id), sound) && other(id) !== sound)
    const oneEach = clear.filter((id, i) => clear.findIndex((first) => at(first) === at(id)) === i)
    chosen = apartFrom(rights, oneEach, show - want)
    chosen = [...chosen, ...apartFrom([...rights, ...chosen], clear, show - want - chosen.length)]
  }
  const does = place === 'first' ? 'starts' : 'ends'
  return {
    key: spyKey(place, sound),
    sound,
    place,
    asked: null,
    pictures: shuffle(rng, [...rights, ...chosen]),
    counts: [],
    want,
    // The end of a word is only heard when the word is.
    named: show <= 4 || place === 'last',
    text: voice
      ? want > 1
        ? 'Find two things that start with the sound'
        : `Find what ${does} with the sound`
      : want > 1
        ? `Find two things that start with ${written(sound)}`
        : `Find what ${does} with ${written(sound)}`,
    line: [phraseClip(place === 'last' ? 'spyend' : want > 1 ? 'spytwo' : 'spy'), 160, ...twice(sound)],
  }
}

export const hasSound = (task: SpyTask, id: EmojiId): boolean => has(task.place, id) === task.sound

/** What pops up from behind the bushes: pictures, or cards with two, three or four dots. */
export type Spot = EmojiId | number
export const spotsOf = (task: SpyTask): Spot[] => (task.counts.length > 0 ? task.counts : task.pictures)
export const isRight = (task: SpyTask, spot: Spot): boolean =>
  typeof spot === 'number' ? String(spot) === task.sound : hasSound(task, spot)

/** What the game does with her once, before she does one of the kind by herself. */
export const spyGuide = ({ place }: SpyTask): string =>
  place === 'first' || place === 'last' ? 'ispy' : `ispy-${place}`

/** The things to find in one round at this level. */
export function makeSpyRound(
  level: number,
  rng: Rng,
  voice = true,
  weigh: Weigh = evenly,
  count = SPY_TASKS,
): SpyTask[] {
  const { place, sounds } = spyLevel(level)
  /** The words that were counted already. */
  const before = new Set<EmojiId>()
  return chooseRound(rng, sounds, (sound) => weigh(spyKey(place, sound)), count, { again: true }).map((sound) =>
    makeTask(sound, level, rng, voice, before),
  )
}

/** A word in its sounds, "c - a - t", and then the word itself. */
export function soundedOut(id: EmojiId, gap: number = GAPS[1]): { line: Line; caption: string } {
  const parts = WORD_PARTS[id]!
  return {
    line: [...soundsOf(parts, gap), 200, wordClip(id)],
    caption: `${parts.map((part) => (part.letters.includes('_') ? part.sound : part.letters)).join(' - ')}: ${emojiName(id)}`,
  }
}

/** What is said about a spot she taps: its own sound, or the word that is being counted, slowly. */
export const aboutSpot = (task: SpyTask, spot: Spot): { line: Line; caption: string } =>
  typeof spot === 'number' ? soundedOut(task.asked!, 280) : ownSound(task, spot)

/** "Dog starts" and "Socks start". */
const does = (id: EmojiId, verb: 'starts' | 'ends' | 'rhymes'): string => {
  const name = emojiName(id)
  return `${name[0].toUpperCase()}${name.slice(1)} ${isOrAre(id) === 'are' ? verb.slice(0, -1) : verb}`
}

/** What a picture's own sound is: "dog... starts with... d". A word whose ending has no letters is only named. */
export function ownSound(task: SpyTask, id: EmojiId): { line: Line; caption: string } {
  const name = emojiName(id)
  if (task.place === 'middle' || task.place === 'count') return soundedOut(id)
  if (task.place === 'rhyme') {
    const asked = emojiName(task.asked!)
    // Said one after the other, two words that do not rhyme can be heard not to.
    return hasSound(task, id)
      ? {
          line: sentence(`${does(id, 'rhymes')} with ${asked}.`, [
            wordClip(id),
            60,
            phraseClip('rhymes'),
            60,
            wordClip(task.asked!),
          ]),
          caption: `${name} rhymes with ${asked}`,
        }
      : { line: [wordClip(id), 260, wordClip(task.asked!)], caption: `${name}, ${asked}` }
  }
  if (task.place === 'two' && twoStart(id)) {
    const [one, two] = twoSounds(twoStart(id)).map(soundClip)
    return {
      line: [...sentence(`${does(id, 'starts')} with:`, [wordClip(id), 80, phraseClip('starts')]), 160, one, 30, two],
      caption: `${name} starts with ${twoStart(id)}`,
    }
  }
  const sound = task.place === 'last' ? lastSound(id) : firstSound(id)
  if (!sound || sound === 'z' || sound === 'x') return { line: [wordClip(id)], caption: name }
  const phrase = task.place === 'last' ? 'ends' : 'starts'
  return {
    line: [...sentence(`${does(id, phrase)} with:`, [wordClip(id), 80, phraseClip(phrase)]), 160, soundClip(sound)],
    caption: `${name} ${phrase} with ${written(sound)}`,
  }
}

/** Every picture named, one after another. */
export const namesLine = (pictures: readonly EmojiId[]): Line => pictures.flatMap((id) => [wordClip(id), 140])

/** For the screen: something to look at while the round is loading its recordings. */
export const spyLines = (tasks: readonly SpyTask[]): Line[] =>
  tasks.flatMap((task) => [
    task.line,
    ...task.pictures.map((id) => ownSound(task, id).line),
    ...(task.counts.length > 0 ? [soundedOut(task.asked!).line] : []),
  ])
