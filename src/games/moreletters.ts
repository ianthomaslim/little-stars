/**
 * Letters at work: the order of the alphabet, the letters inside short words,
 * and words that rhyme. The sounds of a word are heard one by one from the
 * recordings when she needs help.
 */
import { emojiName, thisIs, type EmojiId } from '../data/emoji'
import { LOWER, LOWER_LOOKALIKES } from '../data/letters'
import { BY_LETTERS, WORD_PARTS, soundAlike, soundClip, wordClip } from '../data/sounds'
import type { Line } from '../lib/clips'
import { pick, sample, shuffle } from '../lib/random'
import { choose } from './choose'
import { range } from './numerals'
import { yes } from './phrases'
import { emoji, glyph, type Choice, type GenContext, type Question, type Visual } from './types'

// ------------------------------------------------------ the next letter

/** What comes after e, f, g? With help she sees more of the alphabet on both sides. */
export function nextLetter(ctx: GenContext): Question {
  const key = (i: number) => `after:${LOWER[i - 1]}`
  const at = choose(ctx, range(3, 25), key, key)
  const right = LOWER[at]
  const alike = LOWER_LOOKALIKES[right].split('').filter((l) => Math.abs(LOWER.indexOf(l) - at) > 3)
  const wrong = [LOWER[at - 1], ...(at < 25 ? [LOWER[at + 1]] : []), ...shuffle(ctx.rng, alike), 'a'].slice(0, 3)
  const all = shuffle(ctx.rng, [right, ...wrong])
  const row = (from: number, to: number) =>
    range(Math.max(0, from), Math.min(25, to)).map((i) => (i === at ? null : glyph(LOWER[i])))
  const names = LOWER.slice(Math.max(0, at - 5), at)
    .join(', ')
    .toUpperCase()
  return {
    kind: 'next-letter',
    text: 'Which letter comes next?',
    say: `${LOWER.slice(at - 3, at)
      .join(', ')
      .toUpperCase()}. Which letter comes next? Tap it.`,
    hint: `Say the letters in a row. ${names}.`,
    coach: {
      intro: `Say the letters in a row. ${names}.`,
      reveal: `${right.toUpperCase()} comes next. Tap the letter ${right.toUpperCase()}.`,
    },
    stimulus: { kind: 'sequence', items: row(at - 3, at) },
    aid: { kind: 'sequence', items: row(at - 5, at + 1) },
    choices: all.map((l) => ({ key: l, visual: glyph(l), wrongSay: `That is the letter ${l.toUpperCase()}.` })),
    answer: all.indexOf(right),
    correctSay: `${yes(ctx.rng)} ${right.toUpperCase()} comes after ${LOWER[at - 1].toUpperCase()}.`,
    itemKey: key(at),
    topic: key(at),
  }
}

// -------------------------------------------------- the letters in a word

/** The sounds of a word one by one, and then the word again as it is said. */
function slowly(id: EmojiId): Line {
  const parts = WORD_PARTS[id] ?? []
  return [200, ...parts.flatMap((part) => [soundClip(part.sound), 260]), wordClip(id)]
}

/** Short words by the letter they end with. Every one ends with the sound its last letter makes. */
const LAST_LETTER: Record<string, EmojiId[]> = {
  t: ['cat', 'bat', 'nut', 'hat', 'ant', 'nest', 'tent', 'goat', 'boot'],
  g: ['dog', 'pig', 'frog'],
  n: ['van', 'sun', 'moon', 'train', 'spoon'],
  p: ['cap', 'sheep'],
  d: ['bed', 'cloud'],
  m: ['drum', 'broom'],
  s: ['bus'],
  x: ['fox'],
  b: ['crab'],
  k: ['milk', 'book'],
  l: ['snail'],
}

/** The recording a single letter is heard as: c sounds like k. */
const heardAs = (letter: string) => BY_LETTERS[letter]?.sound ?? letter

function letterChoices(ctx: GenContext, right: string, wrong: string[], say: (letter: string) => string) {
  const all = shuffle(ctx.rng, [right, ...wrong])
  const choices: Choice[] = all.map((l) => ({ key: l, visual: glyph(l), wrongSay: say(l) }))
  return { choices, answer: all.indexOf(right) }
}

/** The last letter of a short word. The first letter of the word is one of the wrong ones. */
export function lastLetter(ctx: GenContext): Question {
  const topic = (l: string) => `last:${l}`
  const right = choose(ctx, Object.keys(LAST_LETTER), topic, topic)
  const picture = pick(ctx.rng, LAST_LETTER[right])
  const name = emojiName(picture)
  const fair = LOWER.filter((l) => l !== 'q' && !soundAlike(heardAs(l), heardAs(right)))
  const first = fair.includes(name[0]) ? [name[0]] : []
  // Letters from inside the word would be fair too, but the first one is the slip children make.
  const others = fair.filter((l) => !name.includes(l))
  const wrong = [...first, ...sample(ctx.rng, others, 3)].slice(0, 3)
  return {
    kind: 'last-letter',
    text: 'Which letter does it end with?',
    say: `${thisIs(picture)}. Which letter does ${name} end with? Tap the letter.`,
    hint: `Say it slowly. ${name}. Listen to how it ends.`,
    sounds: slowly(picture),
    coach: {
      intro: `Say it slowly. ${name}.`,
      reveal: `${name} ends with ${right.toUpperCase()}. Tap the letter ${right.toUpperCase()}.`,
    },
    stimulus: { kind: 'visual', visual: emoji(picture) },
    aid: { kind: 'spelled', picture, letters: [...name], gap: name.length - 1 },
    ...letterChoices(ctx, right, wrong, (l) => `That is the letter ${l.toUpperCase()}.`),
    correctSay: `${yes(ctx.rng)} ${name} ends with ${right.toUpperCase()}.`,
    itemKey: topic(right),
    topic: topic(right),
  }
}

/** Short words by the vowel in the middle, and the picture each vowel is remembered by. */
const VOWELS: Record<string, { picture: EmojiId; words: EmojiId[] }> = {
  a: { picture: 'apple', words: ['cat', 'hat', 'bat', 'van', 'cap'] },
  e: { picture: 'egg', words: ['bed', 'nest', 'tent', 'bell'] },
  i: { picture: 'insect', words: ['pig', 'fish', 'ring', 'milk'] },
  o: { picture: 'octopus', words: ['dog', 'fox', 'frog'] },
  u: { picture: 'umbrella', words: ['sun', 'bus', 'nut', 'duck', 'drum'] },
}

/** A letter with the picture it is remembered by: a for apple. */
const letterWithPicture = (letter: string, picture: EmojiId): Visual => ({
  kind: 'drawing',
  name: letter,
  width: 100,
  height: 100,
  parts: [
    { shape: 'text', x: 0, y: 14, w: 52, h: 62, fill: '#2b2350', text: letter },
    { shape: 'picture', x: 48, y: 28, w: 48, h: 48, fill: '#ffffff', picture },
  ],
})

/** c_t: which letter is in the middle? */
export function middleVowel(ctx: GenContext): Question {
  const words = Object.entries(VOWELS).flatMap(([vowel, v]) => v.words.map((picture) => ({ vowel, picture })))
  // One word for each vowel, so that a vowel with more words does not come up more often.
  const options = Object.keys(VOWELS).map((vowel) => {
    const own = words.filter((w) => w.vowel === vowel)
    const fresh = own.filter((w) => !ctx.used.has(`vowel:${w.picture}`))
    return pick(ctx.rng, fresh.length > 0 ? fresh : own)
  })
  const { vowel, picture } = choose(
    ctx,
    options,
    (w) => `vowel:${w.picture}`,
    (w) => `vowel:${w.vowel}`,
  )
  const name = emojiName(picture)
  const wrong = sample(
    ctx.rng,
    Object.keys(VOWELS).filter((v) => v !== vowel),
    3,
  )
  const isFor = (v: string) => `${v.toUpperCase()} is for ${emojiName(VOWELS[v].picture)}.`
  const { choices, answer } = letterChoices(ctx, vowel, wrong, isFor)
  return {
    kind: 'middle-vowel',
    text: 'Which letter is missing?',
    say: `${thisIs(picture)}. Which letter is missing? Tap the letter.`,
    hint: `Say it slowly. ${name}. Listen to the middle.`,
    sounds: slowly(picture),
    coach: {
      intro: `Say it slowly. ${name}.`,
      reveal: `${name} has ${vowel.toUpperCase()} in the middle. Tap the letter ${vowel.toUpperCase()}.`,
    },
    stimulus: { kind: 'spelled', picture, letters: [...name], gap: name.indexOf(vowel) },
    choices: choices.map((c) => ({ ...c, aid: letterWithPicture(c.key, VOWELS[c.key].picture) })),
    answer,
    correctSay: `${yes(ctx.rng)} ${name} has ${vowel.toUpperCase()} in the middle.`,
    itemKey: `vowel:${vowel}`,
    topic: `vowel:${picture}`,
  }
}

// ----------------------------------------------------------- rhyming words

type Family = { end: string; words: EmojiId[] }

/** Words that rhyme and are spelled alike at the end, so that the letters show what the ear hears. */
export const RHYMES: Family[] = [
  { end: 'at', words: ['cat', 'hat', 'bat'] },
  { end: 'og', words: ['dog', 'frog'] },
  { end: 'oon', words: ['moon', 'spoon', 'balloon'] },
  { end: 'ee', words: ['bee', 'tree'] },
  { end: 'ar', words: ['car', 'star', 'jar'] },
  { end: 'oat', words: ['goat', 'coat', 'sailboat'] },
  { end: 'ouse', words: ['mouse', 'house'] },
  { end: 'ake', words: ['cake', 'snake'] },
  { end: 'ear', words: ['bear', 'pear'] },
  { end: 'ock', words: ['clock', 'locked'] },
  { end: 'uck', words: ['duck', 'truck'] },
  { end: 'ell', words: ['bell', 'shell'] },
]

/** Ends that are close enough for a child to call it a rhyme: never offered as wrong for each other. */
const NEARLY = [
  ['ake', 'ock', 'uck'],
  ['og', 'ock'],
  ['at', 'oat'],
]
export const nearlyRhyme = (a: string, b: string): boolean => NEARLY.some((g) => g.includes(a) && g.includes(b))

/** A picture with its name, the end of the name lit up. */
function withName(picture: EmojiId, end: string): Visual {
  const name = emojiName(picture)
  return {
    kind: 'drawing',
    name,
    width: 100,
    height: 100,
    parts: [
      { shape: 'picture', x: 19, y: 0, w: 62, h: 62, fill: '#ffffff', picture },
      {
        shape: 'text',
        x: 0,
        y: 66,
        w: 100,
        h: name.length > 6 ? 25 : 30,
        fill: '#2b2350',
        text: name,
        mark: [name.length - end.length, name.length],
      },
    ],
  }
}

/** Which one rhymes with cat? All the names are said, so nothing hangs on what a picture is called. */
export function rhyming(ctx: GenContext): Question {
  const options = RHYMES.flatMap((family) => family.words.map((target) => ({ family, target })))
  const topic = (o: (typeof options)[number]) => `rhyme:${o.target}`
  const chosen = choose(ctx, options, topic, (o) => `rhyme:${o.family.end}`)
  const { family, target } = chosen
  const right = pick(
    ctx.rng,
    family.words.filter((w) => w !== target),
  )
  const others = sample(
    ctx.rng,
    RHYMES.filter((f) => f !== family && !nearlyRhyme(f.end, family.end)),
    2,
  ).map((f) => ({ id: pick(ctx.rng, f.words), end: f.end }))
  const all = shuffle(ctx.rng, [{ id: right, end: family.end }, ...others])
  const name = emojiName(target)
  const names = all.map((w) => emojiName(w.id))
  return {
    kind: 'rhyme',
    text: `Which one rhymes with ${name}?`,
    say: `Which one rhymes with ${name}? ${names[0]}, ${names[1]}, or ${names[2]}? Tap it.`,
    hint: `Words that rhyme sound the same at the end. ${name}.`,
    coach: {
      intro: `Listen to the end. ${names.map((n) => `${name}, ${n}`).join('. ')}.`,
      reveal: `${emojiName(right)} rhymes with ${name}. Tap the ${emojiName(right)}.`,
    },
    stimulus: { kind: 'visual', visual: emoji(target) },
    aid: { kind: 'visual', visual: withName(target, family.end) },
    choices: all.map((w) => ({
      key: w.id,
      visual: emoji(w.id),
      aid: withName(w.id, w.end),
      wrongSay: `${name}, ${emojiName(w.id)}. They do not rhyme.`,
    })),
    answer: all.findIndex((w) => w.id === right),
    correctSay: `${yes(ctx.rng)} ${name}, ${emojiName(right)}. They rhyme.`,
    itemKey: `rhyme:${family.end}`,
    topic: topic(chosen),
  }
}
