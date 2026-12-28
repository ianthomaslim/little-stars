/**
 * Sound Fishing: Twinkle sits in a boat, a sound is heard, and she catches
 * the fish that carry its letter. This file decides which sounds are asked
 * for and what the other fish carry; the screen makes them swim.
 */
import { LOWER_LOOKALIKES, UPPER_LOOKALIKES } from '../data/letters'
import {
  BY_LETTERS,
  CAPITALS,
  LETTER_SOUNDS,
  SOUND_SETS,
  TWO_WAYS,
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
  /** All that are right: the letters, and at the last level the other ways to write the same sound. */
  rights: string[]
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
const pairs = SOUND_SETS.slice(4, 6).flat()
const [otherWays, magic] = SOUND_SETS.slice(6)

/** The level that asks for both fish that make the same sound. */
export const WAYS_LEVEL = 12

const BY_FISH: Record<string, LetterSound> = {
  ...BY_LETTERS,
  ...Object.fromEntries(CAPITALS.flat().map((one) => [one.letters, one])),
}
/** What a fish stands for: "s", "S" and "ay" alike. */
export const onFish = (letters: string): LetterSound => BY_FISH[letters]

export const isCapital = (letters: string): boolean => /^[A-Z]$/.test(letters)

/** As it is written in a sentence: the magic e of cake is a-e. */
export const spelling = (letters: string): string => letters.replace('_', '-')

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
    case 7:
      return { asked: pairs, alike: true }
    case 8:
      return { asked: CAPITALS.slice(0, 2).flat(), alike: false }
    case 9:
      return { asked: CAPITALS.flat(), alike: true }
    case 10:
      return { asked: otherWays, alike: false }
    case 11:
      return { asked: [...magic, ...otherWays], alike: false }
    default:
      return { asked: TWO_WAYS.map(([first]) => onFish(first)), alike: false }
  }
}

export const soundKey = (letters: string): string => `says:${letters}`

/** The sound twice over, with a breath in between. */
export const twice = (sound: string): Line => [soundClip(sound), 380, soundClip(sound)]

/** "Catch the fish that says... s... s." */
export const askLine = (letters: string): Line => [phraseClip('catch'), 160, ...twice(onFish(letters).sound)]

/** Meeting a sound: "Here is a new sound. s... s... sun." A capital says what its small letter says: that is not new. */
export function meetLine(letters: string): Line {
  const { sound, picture } = onFish(letters)
  return [phraseClip(isCapital(letters) ? 'this' : 'new'), 250, ...twice(sound), 420, wordClip(picture)]
}

/** The wrong fish: "This one says... d. Now find... s." */
export const wrongLine = (caught: string, wanted: string): Line => [
  phraseClip('this'),
  120,
  soundClip(onFish(caught).sound),
  350,
  phraseClip('find'),
  120,
  soundClip(onFish(wanted).sound),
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
  const looks = LOWER_LOOKALIKES[target.letters] ?? UPPER_LOOKALIKES[target.letters] ?? ''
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
  if (level >= WAYS_LEVEL) return makeWaysRound(rng, voice, weigh, count)
  const { asked, alike } = fishLevel(level)
  const weight = (sound: LetterSound) => weigh(soundKey(sound.letters))
  const met = new Set<string>()
  return chooseRound(rng, asked, weight, count, { again: true }).map((target) => {
    const first = !met.has(target.letters)
    met.add(target.letters)
    return {
      key: soundKey(target.letters),
      letters: target.letters,
      rights: [target.letters],
      others: othersFor(target, asked, alike, rng),
      meet: first && isNew(weight(target)),
      text: voice ? 'Catch the fish that makes the sound' : writtenAsk(target.letters),
      line: askLine(target.letters),
    }
  })
}

/** What to do when nothing can be heard. A capital is asked for by its small letter, or it would only be copying. */
const writtenAsk = (letters: string): string =>
  isCapital(letters)
    ? `Catch the capital letter for ${letters.toLowerCase()}`
    : `Catch the fish with ${spelling(letters)}`

const waysKey = (ways: string[]): string => `ways:${ways[0]}`

/** One sound, two fish to catch: ai and ay. The others make other sounds. */
function makeWaysRound(rng: Rng, voice: boolean, weigh: Weigh, count: number): FishTarget[] {
  return chooseRound(rng, TWO_WAYS, (ways) => weigh(waysKey(ways)), count).map((ways) => {
    const rights = shuffle(rng, ways).slice(0, CATCHES_EACH)
    const rest = TWO_WAYS.filter((other) => other !== ways)
    const clear = rest.filter((other) => !soundAlike(onFish(other[0]).sound, onFish(ways[0]).sound))
    return {
      key: waysKey(ways),
      letters: rights[0],
      rights,
      others: shuffle(rng, clear)
        .slice(0, 4)
        .map((other) => pick(rng, other)),
      meet: false,
      text: voice ? 'Catch two fish that make the sound' : `Catch ${rights.map(spelling).join(' and ')}`,
      line: askLine(rights[0]),
    }
  })
}

/**
 * What the next fish carries: one to catch about two times in five, and
 * never more than two others in a row, whatever has been caught so far. Of
 * two ways to write a sound it is the one she has not caught yet.
 */
export function nextFish(target: FishTarget, othersInARow: number, rng: Rng, caught: readonly string[] = []): string {
  if (othersInARow < 2 && rng() >= 0.42) return pick(rng, target.others)
  const left = target.rights.filter((letters) => !caught.includes(letters))
  return pick(rng, left.length > 0 ? left : target.rights)
}

/** Every spelling the game can put on a fish. */
export const FISH_LETTERS = LETTER_SOUNDS.map((sound) => sound.letters)
