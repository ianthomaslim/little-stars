/**
 * Harder ways for one thing not to belong: by what things are for, by where
 * they are, by the number they show, and by the sound they start with. The
 * question always says what to think of, so that only one answer is right.
 */
import { CATEGORY_BY_ID, emojiName, isOrAre, thisIs, type EmojiId } from '../data/emoji'
import { RUN_TOGETHER, SPY_PICTURES, firstSound, soundAlike, soundClip, wordClip } from '../data/sounds'
import { pick, sample, shuffle } from '../lib/random'
import { choose } from './choose'
import { named, numberAs, type Way } from './drawings'
import { idea, type Idea } from './ideas'
import { apartFrom, mightStart, spyKey } from './ispy'
import { range } from './numerals'
import { yes } from './phrases'
import { emoji, glyph, type Choice, type GenContext, type Question } from './types'

// ------------------------------------------ what things are for, where they are

export type Belonging = {
  /** Fits "Three of them are ___." */
  noun: string
  /** What to think of. */
  ask: string
  items: EmojiId[]
  /** Things that nobody could count among the others. */
  odd: EmojiId[]
}

const FOR = 'What are they for?'
const LIVE = 'Where do they live?'
const GO = 'Where do they go?'

/** What things are for. Left out on purpose: scissors and a book beside the pencils, a bell or a spoon beside the drum. */
export const USES = {
  draw: {
    noun: 'things to draw and paint with',
    ask: FOR,
    items: ['pencil', 'crayon', 'palette'],
    odd: ['key', 'spoon', 'hammer', 'umbrella', 'clock', 'bell'],
  },
  light: {
    noun: 'things that give light',
    ask: FOR,
    items: ['candle', 'bulb', 'lantern'],
    odd: ['bell', 'spoon', 'key', 'umbrella', 'hammer', 'broom'],
  },
  music: {
    noun: 'things to make music with',
    ask: FOR,
    items: ['drum', 'guitar', 'violin', 'trumpet', 'saxophone', 'piano'],
    odd: ['pencil', 'umbrella', 'hammer', 'scissors', 'candle', 'ladder'],
  },
  feet: {
    noun: 'things to wear on your feet',
    ask: FOR,
    items: ['shoe', 'boot', 'sock'],
    odd: ['hat', 'cap', 'glove', 'scarf', 'sunglasses'],
  },
  play: {
    noun: 'things to play with',
    ask: FOR,
    items: ['ball', 'yoyo', 'kite', 'puzzle', 'teddy'],
    odd: ['hammer', 'broom', 'key', 'clock', 'scissors', 'ladder'],
  },
  eat: {
    noun: 'things to eat',
    ask: FOR,
    items: ['bread', 'cheese', 'rice', 'pizza', 'sandwich', 'burger'],
    odd: ['candle', 'crayon', 'ball', 'key', 'sock', 'drum'],
  },
  warm: {
    noun: 'things to keep you warm',
    ask: FOR,
    items: ['coat', 'scarf', 'glove'],
    odd: ['sunglasses', 'shorts', 'key', 'ball'],
  },
} satisfies Partial<Record<Idea, Belonging>>

/** Where animals live, and where other things go or are seen. */
export const PLACES = {
  farm: {
    noun: 'animals that live on a farm',
    ask: LIVE,
    items: ['cow', 'pig', 'sheep', 'horse', 'goat'],
    odd: ['lion', 'elephant', 'giraffe', 'monkey', 'tiger', 'whale'],
  },
  wild: {
    noun: 'animals that live in the wild',
    ask: LIVE,
    items: ['lion', 'tiger', 'elephant', 'giraffe', 'zebra', 'hippo', 'rhino'],
    odd: ['cow', 'sheep', 'dog'],
  },
  sea: {
    noun: 'animals that live in the sea',
    ask: LIVE,
    items: ['octopus', 'whale', 'dolphin', 'shark', 'jellyfish'],
    odd: ['monkey', 'giraffe', 'rabbit', 'butterfly', 'cow', 'camel'],
  },
  cold: {
    noun: 'animals that live in ice and snow',
    ask: LIVE,
    items: ['penguin', 'polarbear', 'seal'],
    odd: ['camel', 'lion', 'giraffe', 'monkey', 'zebra'],
  },
  air: {
    noun: 'things that fly',
    ask: GO,
    items: ['airplane', 'helicopter', 'rocket'],
    odd: ['car', 'bus', 'train', 'ship', 'bicycle', 'tractor'],
  },
  water: {
    noun: 'things that go on the water',
    ask: GO,
    items: ['sailboat', 'ship', 'canoe'],
    odd: ['car', 'bus', 'train', 'bicycle', 'truck', 'motorbike'],
  },
  road: {
    noun: 'things that go on the road',
    ask: GO,
    items: ['car', 'bus', 'taxi', 'truck', 'van', 'ambulance', 'motorbike'],
    odd: ['helicopter', 'ship', 'sailboat', 'rocket', 'canoe'],
  },
  sky: {
    noun: CATEGORY_BY_ID.sky.noun,
    ask: 'Where do you see them?',
    items: ['moon', 'star', 'planet', 'sun'],
    odd: ['house', 'tree', 'castle', 'ladder', 'door'],
  },
} satisfies Partial<Record<Idea, Belonging>>

/** Four pictures as choices. With help each has its name under it. */
function pictures(ctx: GenContext, same: EmojiId[], odd: EmojiId, mark?: (id: EmojiId) => [number, number]) {
  const all = shuffle(ctx.rng, [...same, odd])
  const choices = all.map((id): Choice => ({
    key: id,
    visual: emoji(id),
    aid: named(id, mark?.(id)),
    wrongSay: `${thisIs(id)}.`,
  }))
  return { choices, answer: all.indexOf(odd), names: all.map(emojiName) }
}

function byBelonging(ctx: GenContext, groups: Record<string, Belonging>, kind: 'for' | 'lives'): Question {
  const key = (id: string) => `${kind}:${id}`
  const id = choose(ctx, Object.keys(groups), key, key)
  const { noun, ask, items, odd: others } = groups[id]
  const odd = pick(ctx.rng, others)
  const { choices, answer, names } = pictures(ctx, sample(ctx.rng, items, 3), odd)
  return {
    kind: `odd-${kind}`,
    text: `${ask} Which one does not belong?`,
    say: `${ask} Tap the one that does not belong.`,
    hint: `Three of them are ${noun}.`,
    coach: {
      intro: `Look at each one. ${names.join(', ')}.`,
      reveal: `Three of them are ${noun}. The ${emojiName(odd)} ${isOrAre(odd)} not. Tap the ${emojiName(odd)}.`,
    },
    stimulus: { kind: 'listen' },
    aid: { kind: 'visual', visual: idea(id as Idea) },
    lay: 'large',
    choices,
    answer,
    correctSay: `${yes(ctx.rng)} The others are all ${noun}.`,
    itemKey: key(id),
    topic: key(id),
  }
}

/** Which one is for something else? */
export const byUse = (ctx: GenContext): Question => byBelonging(ctx, USES, 'for')

/** Which one lives, or goes, somewhere else? */
export const byPlace = (ctx: GenContext): Question => byBelonging(ctx, PLACES, 'lives')

// ------------------------------------------------------------- a number

/** The numbers that are shown in different ways. */
const SHOWN = range(4, 10)

/** Three ways to show a number, and one that shows the number before or after it. */
export function byAmount(ctx: GenContext): Question {
  const key = (n: number) => `shows:${n}`
  const n = choose(ctx, SHOWN, key, key)
  const wrong = pick(
    ctx.rng,
    [n - 1, n + 1].filter((m) => m <= 10),
  )
  const ways: Way[] = shuffle(ctx.rng, ['frame', 'dice', 'blocks', 'sum'])
  // A hand shows 5, whether that is the number asked for or the odd one.
  if (n === 5) ways[1] = 'hand'
  if (wrong === 5) ways[0] = 'hand'
  const all = shuffle(
    ctx.rng,
    ways.map((way, i) => ({ way, odd: i === 0, makes: i === 0 ? wrong : n })),
  )
  const choices = all.map(({ way, makes }): Choice => {
    // Two parts of a number, neither of them more than six.
    const a = pick(ctx.rng, range(Math.max(1, makes - 6), Math.min(6, makes - 1)))
    return {
      key: way,
      visual: numberAs(way, makes, a),
      aid: numberAs(way, makes, a, true),
      wrongSay: `This one makes ${makes}.`,
    }
  })
  return {
    kind: 'odd-amount',
    text: `Which one does not make ${n}?`,
    say: `Tap the one that does not make ${n}.`,
    hint: `Count each one. Three of them make ${n}.`,
    coach: {
      intro: 'Count each one.',
      reveal: `Three of them make ${n}. This one makes ${wrong}. Tap it.`,
    },
    stimulus: { kind: 'visual', visual: glyph(String(n)) },
    lay: 'large',
    choices,
    answer: all.findIndex((c) => c.odd),
    correctSay: `${yes(ctx.rng)} This one makes ${wrong}. The others all make ${n}.`,
    itemKey: key(n),
    topic: key(n),
  }
}

// ------------------------------------------------------------ the first sound

/** Pictures by the sound they start with, for sounds with enough of them. Key and kite start with a k but are written unlike cat. */
const STARTS: Record<string, EmojiId[]> = {}
for (const id of SPY_PICTURES) {
  const sound = firstSound(id)
  if (sound === '' || RUN_TOGETHER.has(id) || id === 'key' || id === 'kite') continue
  ;(STARTS[sound] ??= []).push(id)
}
const SOUNDS = Object.keys(STARTS).filter((sound) => apartFrom([], STARTS[sound], 3).length === 3)

/** Three start with the same sound. All the names are said, and with help each first sound is heard by itself. */
export function byFirstSound(ctx: GenContext): Question {
  const key = (sound: string) => spyKey('first', sound)
  const sound = choose(ctx, SOUNDS, key, key)
  const same = apartFrom([], shuffle(ctx.rng, STARTS[sound]), 3)
  const letter = emojiName(same[0])[0]
  const others = SPY_PICTURES.filter((id) => {
    const own = firstSound(id)
    if (own === '' || RUN_TOGETHER.has(id) || soundAlike(own, sound) || mightStart(id, sound)) return false
    return emojiName(id)[0] !== letter
  })
  const [odd] = apartFrom(same, shuffle(ctx.rng, others), 1)
  const { choices, answer, names } = pictures(ctx, same, odd, (id) => [0, firstSound(id).length])
  return {
    kind: 'odd-sound',
    text: 'Which one starts with a different sound?',
    say: `Which one starts with a different sound? ${names.slice(0, 3).join(', ')}, or ${names[3]}? Tap it.`,
    hint: 'Listen to how each one starts.',
    sounds: choices.flatMap((c) => {
      const id = c.key as EmojiId
      return [soundClip(firstSound(id)), 160, wordClip(id), 320]
    }),
    coach: {
      intro: 'Listen to how each one starts.',
      reveal: `The ${emojiName(odd)} ${isOrAre(odd) === 'are' ? 'start' : 'starts'} with a different sound. Tap the ${emojiName(odd)}.`,
    },
    stimulus: { kind: 'none' },
    choices,
    answer,
    correctSay: `${yes(ctx.rng)} The others all start with the same sound.`,
    itemKey: key(sound),
    topic: key(sound),
  }
}
