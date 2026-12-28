/**
 * Sound Fishing: Twinkle sits in a boat, a sound is heard, and she catches
 * the fish that carry its letter. This file decides which sounds are asked
 * for and what the other fish carry; the screen makes them swim.
 */
import { LOWER_LOOKALIKES } from '../data/letters'
import {
  BY_LETTERS,
  LETTER_SOUNDS,
  SOUND_SETS,
  phraseClip,
  soundAlike,
  soundClip,
  wordClip,
  type LetterSound,
} from '../data/sounds'
import { chooseRound, evenly, isNew, type Weigh } from '../lib/adapt'
import type { Line } from '../lib/clips'
import { pick, shuffle, type Rng } from '../lib/random'

export type FishTarget = {
  /** What it is about, so that it comes up more often while it is shaky. */
  key: string
  /** The letters on the fish to catch: "s", "sh". */
  letters: string
  /** The letters on the other fish. */
  others: string[]
  /** She has not met this sound yet: it is shown to her with a picture before the fish come. */
  meet: boolean
  /** Shown on screen. Does not give the answer away while it can be heard. */
  text: string
  /** Heard: "Catch the fish that says... s... s." */
  line: Line
}

/** Fish to catch for each sound, and sounds in a round. */
export const CATCHES_EACH = 2
export const FISH_TARGETS = 5

const singles = SOUND_SETS.slice(0, 4).flat()
const pairs = SOUND_SETS.slice(4).flat()

/** The sounds a level asks for, and whether the other fish may carry ones that look or sound alike. */
export function fishLevel(level: number): { asked: LetterSound[]; alike: boolean } {
  switch (level) {
    case 1:
      return { asked: SOUND_SETS[0], alike: false }
    case 2:
      return { asked: SOUND_SETS.slice(0, 2).flat(), alike: false }
    case 3:
      return { asked: SOUND_SETS.slice(0, 3).flat(), alike: false }
    case 4:
      return { asked: singles, alike: false }
    case 5:
      return { asked: singles, alike: true }
    case 6:
      return { asked: SOUND_SETS[4], alike: false }
    default:
      return { asked: pairs, alike: true }
  }
}

export const soundKey = (letters: string): string => `says:${letters}`

/** The sound twice over, with a breath in between. */
export const twice = (sound: string): Line => [soundClip(sound), 380, soundClip(sound)]

/** "Catch the fish that says... s... s." */
export const askLine = (letters: string): Line => [phraseClip('catch'), 160, ...twice(BY_LETTERS[letters].sound)]

/** Meeting a sound: "Here is a new sound. s... s... sun." */
export function meetLine(letters: string): Line {
  const { sound, picture } = BY_LETTERS[letters]
  return [phraseClip('new'), 250, ...twice(sound), 420, wordClip(picture)]
}

/** The wrong fish: "This one says... d. Now find... s." */
export const wrongLine = (caught: string, wanted: string): Line => [
  phraseClip('this'),
  120,
  soundClip(BY_LETTERS[caught].sound),
  350,
  phraseClip('find'),
  120,
  soundClip(BY_LETTERS[wanted].sound),
]

function othersFor(target: LetterSound, asked: LetterSound[], alike: boolean, rng: Rng): string[] {
  // Two spellings of one sound (c and k) are never put against each other: both would be right.
  const different = asked.filter((other) => other.sound !== target.sound)
  if (!alike) {
    const clear = different.filter((other) => !soundAlike(other.sound, target.sound))
    return shuffle(rng, clear.length >= 3 ? clear : different)
      .slice(0, 4)
      .map((other) => other.letters)
  }
  const looks = LOWER_LOOKALIKES[target.letters] ?? ''
  const close = different.filter((other) => soundAlike(other.sound, target.sound) || looks.includes(other.letters))
  const rest = different.filter((other) => !close.includes(other))
  return [...shuffle(rng, close).slice(0, 3), ...shuffle(rng, rest)].slice(0, 4).map((other) => other.letters)
}

/** The sounds asked for in one round at this level. `voice` is false when nothing can be heard. */
export function makeFishRound(
  level: number,
  rng: Rng,
  voice = true,
  weigh: Weigh = evenly,
  count = FISH_TARGETS,
): FishTarget[] {
  const { asked, alike } = fishLevel(level)
  const weight = (sound: LetterSound) => weigh(soundKey(sound.letters))
  const met = new Set<string>()
  return chooseRound(rng, asked, weight, count, { again: true }).map((target) => {
    const first = !met.has(target.letters)
    met.add(target.letters)
    return {
      key: soundKey(target.letters),
      letters: target.letters,
      others: othersFor(target, asked, alike, rng),
      meet: first && isNew(weight(target)),
      text: voice ? 'Catch the fish that makes the sound' : `Catch the fish with ${target.letters}`,
      line: askLine(target.letters),
    }
  })
}

/**
 * What the next fish carries: the one to catch about two times in five, and
 * never more than two others in a row, whatever has been caught so far.
 */
export function nextFish(target: FishTarget, othersInARow: number, rng: Rng): string {
  return othersInARow >= 2 || rng() < 0.42 ? target.letters : pick(rng, target.others)
}

/** Every spelling the game can put on a fish. */
export const FISH_LETTERS = LETTER_SOUNDS.map((sound) => sound.letters)
