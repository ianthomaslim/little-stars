/**
 * Good Friends: a round is a handful of little scenes at the school of the animals. Something happens, there is a
 * question with two or three cards to choose from, and whatever she chooses is played on the stage and shows what
 * follows from it.
 */
import {
  AT_SCHOOL,
  CALMING,
  FAIR,
  FEELS,
  HELPING,
  NEW_FRIENDS,
  PHRASES,
  REASONS,
  TOLD_BY,
  TOO_CLOSE,
  TURNS,
  WHYS,
  WORDS,
  type Asked,
  type DeedScene,
  type FeelScene,
  type PhraseId,
  type Place,
  type ReasonId,
  type WhyScene,
  type WordScene,
} from '../data/friends'
import { FRIENDS, isFriend, type Friend } from '../friends/heads'
import { change, play, stageOf, type Beat } from '../friends/script'
import { chooseRound, type Weigh } from '../lib/adapt'
import { pick, seededRng, shuffle, type Rng } from '../lib/random'

export type Choice = {
  /** The little picture on the card, written like a line for the stage. */
  card: string
  /** How it is offered. */
  says: string
  /** What follows when it is chosen. Before the last line of a choice that does not fit, everything goes back. */
  then: readonly Beat[]
}

export type Task = {
  /** What it practises. */
  key: string
  kind: 'feel' | 'why' | 'words' | 'do'
  id: string
  place: Place
  start: string
  story: readonly Beat[]
  say: string
  /** Said when it is done together. */
  hint: string
  choices: readonly Choice[]
  right: number
}

const SAD = 'Oh. That did not feel good.'
const USELESS = 'That did not help.'
const ANOTHER_WAY = "Let's try another way."
const ANOTHER_ONE = "Let's try another one."
export const HUG = 'Group hug!'
export const DONE = 'What good friends! And you are a good friend, too.'

const HINTS = {
  feel: 'Tap the face that fits.',
  why: 'Tap the picture that fits.',
  words: 'Tap the words that fit.',
  do: 'Try this one. It is a good way.',
} satisfies Record<Task['kind'], string>

const EASY: readonly Asked[] = ['happy', 'sad', 'angry']
const ASKED = Object.keys(TOLD_BY) as Asked[]
const asking = (face: Asked) => `${face[0].toUpperCase()}${face.slice(1)}?`
const an = (word: string) => `${/^[aeiou]/.test(word) ? 'an' : 'a'} ${word}`

/** Puts the choices in any order, and says where the right one has got to. It is the first of them. */
function dealt(rng: Rng, choices: readonly Choice[]): Pick<Task, 'choices' | 'right'> {
  const mixed = shuffle(rng, choices)
  return { choices: mixed, right: mixed.indexOf(choices[0]) }
}

/** The first of these lines also takes something away that has done its work. */
const without = (name: string, [[says, changes, tap], ...more]: readonly Beat[]): Beat[] => [
  [says, changes ? `-${name}, ${changes}` : `-${name}`, tap],
  ...more,
]

/** How does the cat feel? The face that she taps is held in front of the cat's own. */
export function feelTask(scene: FeelScene, rng: Rng, easy = EASY.includes(scene.feels)): Task {
  const { who, feels, place, start, story, after } = scene
  const stage = play(start, story)
  const { x, y, size } = stage[stage.length - 1].find(({ name }) => name === who)!
  const others = easy ? EASY : ASKED.filter((one) => !TOO_CLOSE[feels].includes(one))
  const faces = [
    feels,
    ...shuffle(
      rng,
      others.filter((one) => one !== feels),
    ).slice(0, 2),
  ]
  return {
    key: `feel:${feels}`,
    kind: 'feel',
    id: scene.id,
    place,
    start,
    story,
    say: `How does the ${who} feel?`,
    hint: HINTS.feel,
    ...dealt(
      rng,
      faces.map((one) => {
        // To be seen at a glance, happy is a big laugh.
        const look = one === 'happy' ? 'glad' : one
        const mask = `*mask=${who}:head/${look} ${x} ${y - size * 0.535} ${Math.round(size * 1.12)}`
        return {
          card: `${who}:head/${look} 50 95 204`,
          says: asking(one),
          then:
            one === feels
              ? [[`Yes! That is ${an(feels)} face.`, mask], ...without('mask', after)]
              : [['That face does not fit.', mask], [TOLD_BY[feels]]],
        }
      }),
    ),
  }
}

const REASON_CARDS: Partial<Record<ReasonId, string>> = { lightning: 'raincloud 50 62 62, *lightning 50 98 52' }

/** The dog is happy. Why? What she taps is tried out in a cloud of thoughts, and the dog makes the face that goes with it. */
export function whyTask({ id, place, who, feels, reasons, because, after }: WhyScene, rng: Rng): Task {
  const shown = feels === 'happy' ? 'glad' : feels
  return {
    key: 'friend:why',
    kind: 'why',
    id,
    place,
    start: `${who}/${shown} -24 92 60`,
    story: [['', `${who} 30`]],
    say: `The ${who} is ${feels}. Why?`,
    hint: HINTS.why,
    ...dealt(
      rng,
      reasons.map((one) => {
        const [what, makes] = REASONS[one]
        return {
          card: REASON_CARDS[one] ?? `${one} 50 90 76`,
          says: `${what}?`,
          then:
            one === reasons[0]
              ? [because, ...after]
              : [
                  [
                    `That would make us ${makes}.`,
                    `*why=thought@${one} 65 48 42, ${who}/${makes === 'happy' ? 'glad' : makes}`,
                  ],
                  [ANOTHER_ONE],
                ],
        }
      }),
    ),
  }
}

const WORD_PICTURES: Record<PhraseId, string> = {
  please: 'sparkles',
  thanks: 'heart',
  sorry: 'raincloud',
  excuse: 'question',
  morning: 'sun',
  bye: 'hand',
}

/** What can the bear say? It is said, and somebody has an answer to it. */
export function wordTask({ id, place, who, other, start, story, words, after }: WordScene, rng: Rng): Task {
  const stage = play(start, story)
  const { x, y, size } = stage[stage.length - 1].find(({ name }) => name === who)!
  const bubble = `${Math.min(68, Math.max(26, x + 7))} ${y - size - 1} 24`
  return {
    key: 'friend:words',
    kind: 'words',
    id,
    place,
    start,
    story,
    say: `What can the ${who} say?`,
    hint: HINTS.words,
    ...dealt(
      rng,
      words.map((one) => {
        const [says, puzzled] = PHRASES[one]
        const spoken: Beat = [says, `*bubble@${one} ${bubble}`]
        return {
          card: `bubble@${one} 50 56 30, ${WORD_PICTURES[one]} 50 97 38`,
          says,
          then:
            one === words[0]
              ? [spoken, ...without('bubble', after)]
              : [spoken, [puzzled, `${other}/puzzled`], [ANOTHER_ONE]],
        }
      }),
    ),
  }
}

/** What can the bear do? It is done, and everybody sees how that feels. */
export function deedTask(key: string, { id, place, start, story, ask, ways }: DeedScene, rng: Rng): Task {
  const oh = key === 'friend:school' || key === 'friend:calm' ? USELESS : SAD
  return {
    key,
    kind: 'do',
    id,
    place,
    start,
    story,
    say: ask,
    hint: HINTS.do,
    ...dealt(
      rng,
      ways.map(({ card, says, then }, i) => ({ card, says, then: i === 0 ? then : [...then, [oh], [ANOTHER_WAY]] })),
    ),
  }
}

const deeds = (kind: string, scenes: readonly DeedScene[]) =>
  scenes.map((scene) => (rng: Rng) => deedTask(`friend:${kind}`, scene, rng))

/** Every scene that a level has, each ready to be dealt. */
const LEVELS: readonly ((rng: Rng) => Task)[][] = [
  FEELS.filter(({ feels }) => EASY.includes(feels)).map((scene) => (rng) => feelTask(scene, rng)),
  FEELS.filter(({ feels }) => !EASY.includes(feels)).map((scene) => (rng) => feelTask(scene, rng)),
  WHYS.map((scene) => (rng) => whyTask(scene, rng)),
  WORDS.map((scene) => (rng) => wordTask(scene, rng)),
  deeds('help', HELPING),
  deeds('turns', TURNS),
  deeds('school', AT_SCHOOL),
  deeds('calm', CALMING),
  deeds('new', NEW_FRIENDS.flat()),
  deeds('fair', FAIR),
]
/** The level on which a friendship grows, one step after the other. */
export const STORY_LEVEL = 9

export function makeFriendsRound(level: number, rng: Rng, weigh: Weigh): Task[] {
  if (level === STORY_LEVEL) return pick(rng, NEW_FRIENDS).map((scene) => deedTask('friend:new', scene, rng))
  const scenes = LEVELS[level - 1].map((deal) => deal(rng))
  return chooseRound(rng, scenes, ({ key }) => weigh(key), level <= 4 ? 6 : 5)
}

/** All that a level can show, whatever the round. */
export const everyScene = (level: number, rng: Rng): Task[] => LEVELS[level - 1].map((deal) => deal(rng))

/** What is said in a scene, whatever she chooses. */
export const saidIn = ({ story, say, hint, choices }: Task): string[] =>
  [
    ...story.map(([says]) => says),
    say,
    hint,
    ...choices.flatMap(({ says, then }) => [says, ...then.map(([one]) => one)]),
  ]
    // Somebody walks in without a word.
    .filter((text) => text !== '')

/** Everything that can be said on a level. */
export function saidOn(level: number): string[] {
  const faces = level === 1 ? EASY : level === 2 ? ASKED : []
  return [...new Set([...faces.map(asking), ...everyScene(level, seededRng(level)).flatMap(saidIn), HUG, DONE])]
}

/** Who was there in a round, for the big hug at the end: at least five of them, and the teacher is not one. */
export function guestsOf(round: readonly Task[]): Friend[] {
  const met = round.flatMap(({ start, story }) =>
    story.reduce((stage, [, changes]) => change(stage, changes), stageOf(start)).map(({ art }) => art),
  )
  return [...new Set([...met.filter(isFriend), ...FRIENDS])].filter((who) => who !== 'lion').slice(0, 7)
}
