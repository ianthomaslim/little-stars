/** Letters: from matching a capital, to hearing letter names, to first sounds in words. The rest is in moreletters.ts. */
import { emojiName, thisIs, type EmojiId } from '../data/emoji'
import { LETTER_PICTURES, LOWER, LOWER_LOOKALIKES, SAME_SOUND, UPPER, UPPER_LOOKALIKES } from '../data/letters'
import { pick, sample, shuffle, type Rng } from '../lib/random'
import { choose } from './choose'
import { lastLetter, middleVowel, nextLetter, rhyming } from './moreletters'
import { yes } from './phrases'
import { emoji, glyph, type Choice, type GenContext, type Generator, type Question } from './types'

/** "L:B" tracks the capital, "l:b" the small letter. */
const keyOf = (letter: string) => `${letter === letter.toUpperCase() ? 'L' : 'l'}:${letter}`
const soundKey = (letter: string) => `sound:${letter}`

/** Wrong answers: look-alikes when `tricky`, otherwise letters that look nothing like the target. */
function wrongLetters(rng: Rng, letter: string, count: number, tricky: boolean): string[] {
  const lower = letter === letter.toLowerCase()
  const all = lower ? LOWER : UPPER
  const alike = (lower ? LOWER_LOOKALIKES : UPPER_LOOKALIKES)[letter].split('')
  const others = all.filter((l) => l !== letter && !alike.includes(l))
  if (!tricky) return sample(rng, others, count)
  const picked = sample(rng, alike, Math.min(count, 2))
  return [...picked, ...sample(rng, others, count - picked.length)]
}

function letterChoices(rng: Rng, letter: string, wrong: string[]): { choices: Choice[]; answer: number } {
  const letters = shuffle(rng, [letter, ...wrong])
  return {
    choices: letters.map((l) => ({
      key: l,
      visual: glyph(l),
      wrongSay: `That is the letter ${l.toUpperCase()}.`,
    })),
    answer: letters.indexOf(letter),
  }
}

/** A picture for a letter, to jump out of it once it is found. Not every letter has one. */
const prizeFor = (rng: Rng, name: string): EmojiId | undefined =>
  LETTER_PICTURES[name].length > 0 ? pick(rng, LETTER_PICTURES[name]) : undefined
const isFor = (name: string, prize: EmojiId | undefined) => (prize ? ` ${name} is for ${emojiName(prize)}.` : '')

function findLetter(
  ctx: GenContext,
  opts: { lower: boolean; count: number; tricky: boolean; heard: boolean },
): Question {
  const letter = choose(ctx, opts.lower ? LOWER : UPPER, keyOf, keyOf)
  const name = letter.toUpperCase()
  const { choices, answer } = letterChoices(ctx.rng, letter, wrongLetters(ctx.rng, letter, opts.count - 1, opts.tricky))
  // Without a voice, a "listen and find" question would be impossible: show the letter instead.
  const show = !opts.heard || !ctx.voice
  const what = opts.lower ? 'small letter' : 'letter'
  const prize = prizeFor(ctx.rng, name)
  const word = isFor(name, prize)
  return {
    kind: !opts.heard ? 'match-letter' : opts.lower ? 'find-small-letter' : 'find-letter',
    text: show ? 'Tap the same letter' : `Listen! Tap the ${what}`,
    say: opts.heard ? `Tap the ${what} ${name}.` : `This is the letter ${name}. Tap the same letter.`,
    hint: opts.heard ? `Listen again. ${name}.${word}` : 'Look at its shape. Find one just the same.',
    coach: { reveal: `This is the ${what} ${name}.${word} Tap it.` },
    stimulus: show ? { kind: 'visual', visual: glyph(letter) } : { kind: 'none' },
    choices,
    answer,
    correctSay: `${yes(ctx.rng)} That is the ${what} ${name}.${word}`,
    prize,
    itemKey: keyOf(letter),
    topic: keyOf(letter),
  }
}

function capitalToSmall(ctx: GenContext): Question {
  const lower = choose(ctx, LOWER, keyOf, keyOf)
  const upper = lower.toUpperCase()
  const prize = prizeFor(ctx.rng, upper)
  const { choices, answer } = letterChoices(ctx.rng, lower, wrongLetters(ctx.rng, lower, 3, true))
  return {
    kind: 'capital-to-small',
    text: 'Tap the small letter that matches',
    say: `This is capital ${upper}. Tap the small ${upper}.`,
    hint: `Every capital letter has a small letter that goes with it. Look for small ${upper}.`,
    coach: { reveal: `Capital ${upper}, and small ${upper}. They go together. Tap the small ${upper}.` },
    stimulus: { kind: 'visual', visual: glyph(upper) },
    choices,
    answer,
    correctSay: `${yes(ctx.rng)} Capital ${upper} and small ${upper}.${isFor(upper, prize)}`,
    prize,
    itemKey: keyOf(lower),
    topic: keyOf(lower),
  }
}

const PICTURE_LETTERS = UPPER.filter((l) => LETTER_PICTURES[l].length > 0)

function startsWith(ctx: GenContext): Question {
  const letter = choose(ctx, PICTURE_LETTERS, soundKey, soundKey)
  const right = pick(ctx.rng, LETTER_PICTURES[letter])
  const unfair = new Set([letter, ...(SAME_SOUND[letter] ?? [])])
  const otherLetters = sample(
    ctx.rng,
    PICTURE_LETTERS.filter((l) => !unfair.has(l)),
    2,
  )
  const pictures: { id: EmojiId; letter: string }[] = shuffle(ctx.rng, [
    { id: right, letter },
    ...otherLetters.map((l) => ({ id: pick(ctx.rng, LETTER_PICTURES[l]), letter: l })),
  ])
  return {
    kind: 'starts-with',
    text: `Which one starts with ${letter}?`,
    say: `Which one starts with the letter ${letter}? Tap the picture.`,
    hint: `Say the name of each picture. Listen to how it starts. ${pictures.map((p) => emojiName(p.id)).join(', ')}.`,
    coach: { reveal: `${letter} is for ${emojiName(right)}. Tap the ${emojiName(right)}.` },
    stimulus: { kind: 'visual', visual: glyph(`${letter}${letter.toLowerCase()}`) },
    choices: pictures.map((p) => ({
      key: p.id,
      visual: emoji(p.id),
      wrongSay: `${emojiName(p.id)} starts with ${p.letter}.`,
    })),
    answer: pictures.findIndex((p) => p.id === right),
    correctSay: `${yes(ctx.rng)} ${letter} is for ${emojiName(right)}.`,
    itemKey: soundKey(letter),
    topic: soundKey(letter),
  }
}

/** The other way round: see a picture, say its name, and find the letter it starts with. */
function firstLetter(ctx: GenContext): Question {
  const letter = choose(ctx, PICTURE_LETTERS, soundKey, soundKey)
  const picture = pick(ctx.rng, LETTER_PICTURES[letter])
  const name = emojiName(picture)
  const unfair = new Set([letter, ...(SAME_SOUND[letter] ?? [])])
  const wrong = sample(
    ctx.rng,
    UPPER.filter((l) => !unfair.has(l)),
    3,
  )
  const { choices, answer } = letterChoices(ctx.rng, letter, wrong)
  return {
    kind: 'first-letter',
    text: 'Which letter does it start with?',
    say: `${thisIs(picture)}. Which letter does ${name} start with? Tap the letter.`,
    hint: `Say it slowly. ${name}. Listen to how it starts.`,
    coach: { reveal: `${name} starts with ${letter}. Tap the letter ${letter}.` },
    stimulus: { kind: 'visual', visual: emoji(picture) },
    choices,
    answer,
    correctSay: `${yes(ctx.rng)} ${letter} is for ${name}.`,
    itemKey: soundKey(letter),
    topic: soundKey(letter),
  }
}

export const letters: Generator = (level, ctx) => {
  switch (level) {
    case 1:
      return findLetter(ctx, { lower: false, count: 3, tricky: false, heard: false })
    case 2:
      return findLetter(ctx, { lower: false, count: 3, tricky: false, heard: true })
    case 3:
      return findLetter(ctx, { lower: false, count: 4, tricky: true, heard: true })
    case 4:
      return findLetter(ctx, { lower: true, count: 3, tricky: false, heard: true })
    case 5:
      return findLetter(ctx, { lower: true, count: 4, tricky: true, heard: true })
    case 6:
      return capitalToSmall(ctx)
    case 7:
      return startsWith(ctx)
    case 8:
      return firstLetter(ctx)
    case 9:
      return nextLetter(ctx)
    case 10:
      return lastLetter(ctx)
    case 11:
      return middleVowel(ctx)
    default:
      return rhyming(ctx)
  }
}
