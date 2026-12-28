/**
 * I Spy: pictures pop up from behind the bushes, and she finds the one that
 * starts (or ends) with a sound. It is a listening game: no letters to read.
 * This file chooses the sounds and the pictures.
 */
import { emojiName, type EmojiId } from '../data/emoji'
import {
  RUN_TOGETHER,
  SPY_PICTURES,
  firstSound,
  lastSound,
  phraseClip,
  soundAlike,
  soundClip,
  wordClip,
} from '../data/sounds'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import type { Line } from '../lib/clips'
import { shuffle, type Rng } from '../lib/random'
import { twice } from './fishing'

export type SpyTask = {
  key: string
  /** The sound to listen for, and where in the word it is. */
  sound: string
  place: 'first' | 'last'
  pictures: EmojiId[]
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
  place: 'first' | 'last'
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
    default:
      return { place: 'last', sounds: LAST, show: 5, want: 1, close: true }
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

export const spyKey = (place: 'first' | 'last', sound: string): string => `${place}:${sound}`

/** How a sound is written, for the screen: the one sound with two letters is given both. */
export const written = (sound: string): string => (sound === 'k' ? 'c or k' : sound)

function makeTask(sound: string, level: number, rng: Rng, voice: boolean): SpyTask {
  const { place, show, want, close } = spyLevel(level)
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
    usable.filter((id) => at(id) !== sound && !(place === 'first' && mightStart(id, sound))),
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
    pictures: shuffle(rng, [...rights, ...chosen]),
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

export const hasSound = (task: SpyTask, id: EmojiId): boolean =>
  (task.place === 'first' ? firstSound(id) : lastSound(id)) === task.sound

/** The things to find in one round at this level. */
export function makeSpyRound(
  level: number,
  rng: Rng,
  voice = true,
  weigh: Weigh = evenly,
  count = SPY_TASKS,
): SpyTask[] {
  const { place, sounds } = spyLevel(level)
  return chooseRound(rng, sounds, (sound) => weigh(spyKey(place, sound)), count, { again: true }).map((sound) =>
    makeTask(sound, level, rng, voice),
  )
}

/** What a picture's own sound is: "dog... starts with... d". A word whose ending has no letters is only named. */
export function ownSound(task: SpyTask, id: EmojiId): { line: Line; caption: string } {
  const sound = task.place === 'first' ? firstSound(id) : lastSound(id)
  const name = emojiName(id)
  if (!sound || sound === 'z' || sound === 'x') return { line: [wordClip(id)], caption: name }
  const phrase = task.place === 'first' ? 'starts' : 'ends'
  return {
    line: [wordClip(id), 80, phraseClip(phrase), 100, soundClip(sound)],
    caption: `${name} ${phrase} with ${written(sound)}`,
  }
}

/** Every picture named, one after another. */
export const namesLine = (pictures: readonly EmojiId[]): Line => pictures.flatMap((id) => [wordClip(id), 140])

/** For the screen: something to look at while the round is loading its recordings. */
export const spyLines = (tasks: readonly SpyTask[]): Line[] =>
  tasks.flatMap((task) => [task.line, ...task.pictures.map((id) => ownSound(task, id).line)])
