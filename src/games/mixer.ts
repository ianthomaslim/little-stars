/**
 * Word Mixer: a machine that makes words.
 *
 * Two words go in at the top and one comes out: sun and flower, and there is a sunflower. What is no word at all it
 * shakes, and spits out again. Later one cat goes in and three cats come out, and she finds the word for them; and at
 * the end it shows what somebody is doing now, and what they did yesterday.
 */
import {
  FIRST_WORDS,
  ODD,
  partPic,
  partsOf,
  READ_WORDS,
  makeWord,
  withArticle,
  WITH_ED,
  WITH_ES,
  WITH_S,
  WITHOUT_ED,
  WORD_IDS,
  wordPic,
  type Doing,
  type Many,
  type PartId,
  type Pic,
  type WordId,
} from '../data/mixer'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export const MIXES = 5
export const MIXER_LEVELS = 10

type Words = {
  /** What it practises. */
  key: string
  /** The first one with this mark is done together. */
  guide: string
  /** Short, for the bubble. */
  text: string
  say: string
  hint: string
  done: string
  show: string
  /** What came out of the machine, for the shelf at the end. */
  made: { pic: Pic; word: string }
}

/** She puts two parts into the machine. */
export type Make = Words & {
  kind: 'make'
  word: WordId
  tiles: PartId[]
  /** The cards have words on them, and no pictures. */
  written: boolean
  /** Said when the two are the right ones, but the other way round. */
  turned: string
  /** Said when they make no word. */
  why: string
}

/** Two are in, and what will come out? Or one is in, and which other one is missing? */
export type Guess = Words & {
  kind: 'guess'
  word: WordId
  /** What is in the machine already. */
  inside: [PartId | null, PartId | null]
  choices: { pic: Pic; name: string }[]
  right: number
  why: string[]
}

/** One goes in, many come out, and the word for them is missing. Or what somebody does now, and did yesterday. */
export type Label = Words & {
  kind: 'label'
  scene: 'many' | 'now' | 'before'
  pic: Pic
  /** What goes in: one of them, or the word for what somebody can do. */
  one: string
  /** What is written on the sign, before the gap. */
  sign: string
  /** And what has the gap in it already, when only the end of the word is missing. */
  stem: string
  labels: string[]
  right: number
  why: string[]
}
export type MixTask = Make | Guess | Label

// ---------------------------------------------------------------- what is said

export const ALL_MADE = 'Look at all the words you made!'
export const NO_WORD = 'That is not a word!'
const WHICH = 'Which word do we write?'
export const GENERAL = [ALL_MADE, NO_WORD]

export const big = (text: string) => text[0].toUpperCase() + text.slice(1)
const are = (part: string) => (part === 'glasses' ? 'are' : 'is')
const slowly = ([a, b]: readonly [string, string]) => `Say it slowly: ${a}, ${b}.`

/** Everything that one job can say. */
export function wordsOf(task: MixTask): string[] {
  const own = [task.say, task.hint, task.done, task.show]
  if (task.kind === 'make') return [...own, task.turned, task.why, ...task.tiles.map((part) => `${big(part)}.`)]
  if (task.kind === 'guess') return [...own, ...task.why]
  return [...own, ...task.why, ...(task.stem ? [] : task.labels.map((label) => `${big(label)}.`))]
}

type Maker = (rng: Rng, weigh: Weigh) => MixTask[]
const five = <T>(rng: Rng, pool: readonly T[], weigh: Weigh, key: (one: T) => string) =>
  chooseRound(rng, pool, (one) => weigh(key(one)), MIXES, { again: true })

// ---------------------------------------------------------------- two words make one

/** Parts that lead to no other word, whatever they are put together with. */
function others(rng: Rng, word: WordId, count: number, from: readonly PartId[]): PartId[] {
  const own = partsOf(word)
  const out: PartId[] = []
  for (const part of shuffle(rng, from)) {
    const shown = [...own, ...out]
    if (shown.includes(part)) continue
    // Tea is shown as a cup.
    if ((part === 'tea' && shown.includes('cup')) || (part === 'cup' && shown.includes('tea'))) continue
    if (shown.some((other) => makeWord(part, other))) continue
    out.push(part)
    if (out.length === count) break
  }
  return out
}
const partsIn = (words: readonly WordId[]) => [...new Set(words.flatMap(partsOf))]

function makeTask(rng: Rng, word: WordId, tiles: number, pool: readonly WordId[], how: 'make' | 'read'): Make {
  const [a, b] = partsOf(word)
  const it = withArticle(word)
  const ask = `Make ${it}!`
  const easy = tiles === 3
  const written = how === 'read'
  return {
    kind: 'make',
    key: `mix:${how}-${word}`,
    guide: `mix:${how}`,
    text: ask,
    say: easy
      ? `${ask} First the ${a}, and then the ${b}.`
      : written
        ? `${ask} Read the cards.`
        : `${ask} Which two words do you hear?`,
    hint: slowly([a, b]),
    done: `${big(a)} and ${b} make ${word}!`,
    show: `First ${a}, and then ${b}.`,
    word,
    tiles: shuffle(rng, [a, b, ...others(rng, word, tiles - 2, partsIn(pool))]),
    written,
    turned: 'The other way round!',
    why: `${NO_WORD} ${slowly([a, b])}`,
    made: { pic: wordPic(word), word },
  }
}
const first: Maker = (rng, weigh) =>
  five(rng, FIRST_WORDS, weigh, (word) => `mix:make-${word}`).map((word) => makeTask(rng, word, 3, FIRST_WORDS, 'make'))
const listening: Maker = (rng, weigh) =>
  five(rng, WORD_IDS, weigh, (word) => `mix:make-${word}`).map((word) => makeTask(rng, word, 4, WORD_IDS, 'make'))
const reading: Maker = (rng, weigh) =>
  five(rng, READ_WORDS, weigh, (word) => `mix:read-${word}`).map((word) => makeTask(rng, word, 4, READ_WORDS, 'read'))

/** Two are in the machine: what comes out of it? */
const comesOut: Maker = (rng, weigh) =>
  five(rng, WORD_IDS, weigh, (word) => `mix:out-${word}`).map((word) => {
    const [a, b] = partsOf(word)
    // One of the others shares a part with it, where there is one: to hear only half of it is not enough.
    const near = WORD_IDS.filter((other) => other !== word && partsOf(other).some((part) => part === a || part === b))
    const half = near.length > 0 ? [pick(rng, near)] : []
    const rest = sample(
      rng,
      WORD_IDS.filter((other) => other !== word && !half.includes(other) && !near.includes(other)),
      2 - half.length,
    )
    const choices = shuffle(rng, [word, ...half, ...rest])
    const ask = 'What comes out?'
    return {
      kind: 'guess',
      key: `mix:out-${word}`,
      guide: 'mix:out',
      text: ask,
      say: `${big(a)} and ${b} go in. ${ask}`,
      hint: `Say them together: ${a}, ${b}. ${ask}`,
      done: `${big(a)} and ${b} make ${word}!`,
      show: `${big(a)} and ${b} make ${word}!`,
      word,
      inside: [a, b],
      choices: choices.map((id) => ({ pic: wordPic(id), name: id })),
      right: choices.indexOf(word),
      why: choices.map((id) => `That is ${withArticle(id)}. Say them together: ${a}, ${b}.`),
      made: { pic: wordPic(word), word },
    }
  })

/** One is in already: which other one does the word need? */
const isMissing: Maker = (rng, weigh) =>
  five(rng, WORD_IDS, weigh, (word) => `mix:part-${word}`).map((word) => {
    const parts = partsOf(word)
    // Mostly the second one: the first is harder, as she has to keep the whole word in mind.
    const gap = rng() < 0.6 ? 1 : 0
    const there = parts[1 - gap]
    const choices = shuffle(rng, [parts[gap], ...others(rng, word, 2, partsIn(WORD_IDS))])
    const ask = 'What is missing?'
    return {
      kind: 'guess',
      key: `mix:part-${word}`,
      guide: 'mix:part',
      text: `${big(withArticle(word))}. ${ask}`,
      say: `${big(withArticle(word))}! The ${there} ${are(there)} in. ${ask}`,
      hint: `${slowly(parts)} The ${there} ${are(there)} in. ${ask}`,
      done: `${big(parts[0])} and ${parts[1]} make ${word}!`,
      show: `The ${parts[gap]} ${are(parts[gap])} missing.`,
      word,
      inside: gap === 1 ? [there, null] : [null, there],
      choices: choices.map((part) => ({ pic: partPic(part), name: part })),
      right: choices.indexOf(parts[gap]),
      why: choices.map(() => `${NO_WORD} ${slowly(parts)}`),
      made: { pic: wordPic(word), word },
    }
  })

// ---------------------------------------------------------------- one and many

const comeOut = (one: string) => `One ${one} goes in. Three come out!`
function manyTask(rng: Rng, kind: 'many' | 'odd', it: Many, labels: string[], more: string): Label {
  const shown = shuffle(rng, labels)
  return {
    kind: 'label',
    scene: 'many',
    key: `mix:${kind}-${it.one}`,
    guide: `mix:${kind}`,
    text: `One ${it.one}. Three ...`,
    say: `${comeOut(it.one)} ${WHICH}`,
    hint: `One ${it.one}. Three ${it.many}. ${WHICH}`,
    done: `One ${it.one}, three ${it.many}.${more}`,
    show: `One ${it.one}. Three ${it.many}.`,
    pic: it.pic,
    one: it.one,
    sign: `One ${it.one}, three`,
    stem: '',
    labels: shown,
    right: shown.indexOf(it.many),
    why: shown.map((word) =>
      word === it.one ? `One ${it.one}. But now there are three!` : `That says ${word}. Three ${it.many}!`,
    ),
    made: { pic: it.pic, word: it.many },
  }
}

const withS: Maker = (rng, weigh) =>
  five(rng, WITH_S, weigh, ({ one }) => `mix:many-${one}`).map((it) => {
    const other = pick(
      rng,
      WITH_S.filter(({ one }) => one !== it.one),
    )
    return manyTask(rng, 'many', it, [it.one, it.many, other.many], '')
  })
const changed: Maker = (rng, weigh) =>
  five(rng, ODD, weigh, ({ one }) => `mix:odd-${one}`).map((it) => {
    // Sheep stay sheep: the third card is then a word of another one.
    const same = it.one === it.many
    const labels = same ? [it.many, it.trap] : [it.one, it.many, it.trap]
    return manyTask(rng, 'odd', it, labels, same ? ' The word stays the same!' : '')
  })

/** S or es: she hears whether the word gets one more beat. */
const sOrEs: Maker = (rng, weigh) => {
  const draw = () => five(rng, [...WITH_ES, ...WITH_S], weigh, ({ one }) => `mix:end-${one}`)
  let drawn = draw()
  // Both kinds in every round, or there is nothing to listen for.
  while (new Set(drawn.map((it) => WITH_ES.includes(it))).size < 2) drawn = draw()
  return drawn.map((it) => {
    const es = WITH_ES.includes(it)
    const why = es
      ? `Three ${it.many}. It has one more beat, so we write E, S.`
      : `Three ${it.many}. It has no more beats, so we write only S.`
    const ask = 'Is it S, or E, S?'
    return {
      kind: 'label',
      scene: 'many',
      key: `mix:end-${it.one}`,
      guide: 'mix:end',
      text: `One ${it.one}. Three ${it.many}.`,
      say: `One ${it.one}. Three ${it.many}. ${ask}`,
      hint: `Clap the beats: ${it.one}. ${big(it.many)}. ${ask}`,
      done: why,
      show: why,
      pic: it.pic,
      one: it.one,
      sign: 'Three',
      stem: it.one,
      labels: ['s', 'es'],
      right: es ? 1 : 0,
      why: [why, why],
      made: { pic: it.pic, word: it.many },
    }
  })
}

// ---------------------------------------------------------------- now and yesterday

type When = 'can' | 'now' | 'before'
function doingTask(rng: Rng, when: When, it: Doing): Label {
  const labels = shuffle(rng, [it.verb, it.now, it.past])
  const who = it.who.toLowerCase()
  const answer = { can: it.verb, now: it.now, before: it.past }[when]
  const done = {
    can: `${it.who} can ${it.verb}.`,
    now: `${it.who} is ${it.now}.`,
    before: `Yesterday ${who} ${it.past}.`,
  }[when]
  const ask = {
    can: `What can ${who} do?`,
    now: `What is ${who} doing now?`,
    before: `What did ${who} do yesterday?`,
  }[when]
  return {
    kind: 'label',
    scene: when === 'before' ? 'before' : 'now',
    key: `mix:${when}-${it.verb}`,
    guide: `mix:${when}`,
    text: ask,
    say: when === 'now' ? `${it.who} can ${it.verb}. ${ask}` : `Now ${who} is ${it.now}. ${ask}`,
    hint: `${done} ${WHICH}`,
    done,
    show: done,
    pic: it.pic,
    one: it.verb,
    sign: { can: `${it.who} can`, now: `${it.who} is`, before: `Yesterday ${who}` }[when],
    stem: '',
    labels,
    right: labels.indexOf(answer),
    why: labels.map((word) =>
      when === 'before' && word === it.now
        ? `${it.who} is ${it.now} now. But yesterday?`
        : `${done} Which word is that?`,
    ),
    made: { pic: it.pic, word: answer },
  }
}
const DOINGS = [...WITH_ED, ...WITHOUT_ED]
/** Three of what is new, and among them two of what she knows: if all five were alike, the first would tell the rest. */
const withOthers =
  (what: When, other: When): Maker =>
  (rng, weigh) => {
    const own = chooseRound(rng, DOINGS, ({ verb }) => weigh(`mix:${what}-${verb}`), 3)
    const rest = DOINGS.filter((it) => !own.includes(it))
    const more = chooseRound(rng, rest, ({ verb }) => weigh(`mix:${other}-${verb}`), MIXES - 3)
    const [first, ...later] = own.map((it) => doingTask(rng, what, it))
    return [first, ...shuffle(rng, [...later, ...more.map((it) => doingTask(rng, other, it))])]
  }

// ---------------------------------------------------------------- a round

const LEVELS: readonly Maker[] = [
  ...[first, listening, comesOut, isMissing, reading],
  ...[withS, sOrEs, changed, withOthers('now', 'can'), withOthers('before', 'now')],
]

export function makeMixerRound(level: number, rng: Rng, weigh: Weigh = evenly): MixTask[] {
  const make = LEVELS[Math.min(Math.max(level, 1), LEVELS.length) - 1]
  return make(rng, weigh)
}

/** For the grown-up's list. */
export function mixLabel(value: string): string | null {
  const [kind, word] = value.split('-')
  const it = [...WITH_S, ...WITH_ES, ...ODD].find(({ one }) => one === word)
  const does = [...WITH_ED, ...WITHOUT_ED].find(({ verb }) => verb === word)
  switch (kind) {
    case 'make':
    case 'out':
    case 'part':
      return WORD_IDS.includes(word as WordId) ? `${word}: ${partsOf(word as WordId).join(' + ')}` : null
    case 'read':
      return WORD_IDS.includes(word as WordId) ? `Reading ${partsOf(word as WordId).join(' + ')}` : null
    case 'many':
    case 'odd':
      return it ? `One ${it.one}, three ${it.many}` : null
    case 'end':
      return it ? `-s or -es: ${it.many}` : null
    case 'can':
      return does ? `What somebody can do: ${does.verb}` : null
    case 'now':
      return does ? `What somebody is doing: ${does.now}` : null
    case 'before':
      return does ? `What somebody did yesterday: ${does.past}` : null
    default:
      return null
  }
}
