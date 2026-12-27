/** Letters: from matching a capital, to hearing letter names, to first sounds in words. */
import { emojiName, type EmojiId } from '../data/emoji'
import { LETTER_PICTURES, LOWER, LOWER_LOOKALIKES, SAME_SOUND, UPPER, UPPER_LOOKALIKES } from '../data/letters'
import { pick, pickWeighted, sample, shuffle, type Rng } from '../lib/random'
import { freshPool, yes } from './phrases'
import { emoji, glyph, type Choice, type GenContext, type Generator, type Question } from './types'

const topicOf = (letter: string) => `letter:${letter.toUpperCase()}`

function target(letters: readonly string[], ctx: GenContext): string {
  const pool = freshPool(letters, topicOf, ctx.used, ctx.last)
  // "L:B" tracks the capital, "l:b" the small letter.
  return pickWeighted(ctx.rng, pool, (l) => ctx.weight(`${l === l.toUpperCase() ? 'L' : 'l'}:${l}`))
}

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

function findLetter(
  ctx: GenContext,
  opts: { lower: boolean; count: number; tricky: boolean; heard: boolean },
): Question {
  const letter = target(opts.lower ? LOWER : UPPER, ctx)
  const name = letter.toUpperCase()
  const { choices, answer } = letterChoices(ctx.rng, letter, wrongLetters(ctx.rng, letter, opts.count - 1, opts.tricky))
  // Without a voice, a "listen and find" question would be impossible: show the letter instead.
  const show = !opts.heard || !ctx.voice
  const what = opts.lower ? 'small letter' : 'letter'
  return {
    text: show ? 'Find the same letter' : `Listen! Find the ${what}`,
    say: opts.heard ? `Find the ${what} ${name}.` : `This is the letter ${name}. Can you find the letter ${name}?`,
    stimulus: show ? { kind: 'visual', visual: glyph(letter) } : { kind: 'none' },
    choices,
    answer,
    correctSay: `${yes(ctx.rng)} That is the ${what} ${name}.`,
    itemKey: `${opts.lower ? 'l' : 'L'}:${letter}`,
    topic: topicOf(letter),
  }
}

function capitalToSmall(ctx: GenContext): Question {
  const upper = target(UPPER, ctx)
  const lower = upper.toLowerCase()
  const { choices, answer } = letterChoices(ctx.rng, lower, wrongLetters(ctx.rng, lower, 3, true))
  return {
    text: 'Find the small letter that matches',
    say: `This is capital ${upper}. Can you find small ${upper}?`,
    stimulus: { kind: 'visual', visual: glyph(upper) },
    choices,
    answer,
    correctSay: `${yes(ctx.rng)} Capital ${upper} and small ${upper}.`,
    itemKey: `l:${lower}`,
    topic: topicOf(upper),
  }
}

const PICTURE_LETTERS = UPPER.filter((l) => LETTER_PICTURES[l].length > 0)

function startsWith(ctx: GenContext): Question {
  const letter = pickWeighted(ctx.rng, freshPool(PICTURE_LETTERS, topicOf, ctx.used, ctx.last), (l) =>
    ctx.weight(`sound:${l}`),
  )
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
    text: `Which one starts with ${letter}?`,
    say: `Which one starts with the letter ${letter}?`,
    stimulus: { kind: 'visual', visual: glyph(`${letter}${letter.toLowerCase()}`) },
    choices: pictures.map((p) => ({
      key: p.id,
      visual: emoji(p.id),
      wrongSay: `${emojiName(p.id)} starts with ${p.letter}.`,
    })),
    answer: pictures.findIndex((p) => p.id === right),
    correctSay: `${yes(ctx.rng)} ${letter} is for ${emojiName(right)}.`,
    itemKey: `sound:${letter}`,
    topic: topicOf(letter),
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
    default:
      return startsWith(ctx)
  }
}
