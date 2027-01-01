/**
 * How the little scenes of Good Friends are written down. Who and what is there is one line of text, as in the books:
 *
 *   'rabbit/proud 30 92 58, tower 58 92 40'
 *
 * A name, where the middle of its feet are and how high it is, all in hundredths of the stage. What happens next is a
 * line of the same kind that says only what changes: 'tower=fallen, rabbit/crying, <bear 84 92 58'.
 *
 *   /sad       how a friend feels. The pose goes with it, unless another one is given with `:wave`.
 *   =fallen    what it looks like from now on. So two things of the same kind can have names of their own, too.
 *   @rainbow   what is in a cloud of thoughts, who sits on the swing, or whose face a mask has.
 *   < and >    which way it looks. Who walks looks where they are going.
 *   *ball      in front of everybody: for what is held in a hand.
 *   -ball      is not there any more.
 *   ~          stays as it is: 'ball ~ 40' only goes up.
 *
 * The last word can be something it does: hop, shake, fly.
 */
import { isProp } from '../books/props'
import { isPose, type Pose } from '../books/people'
import { EMOJI_IDS, type EmojiId } from '../data/emoji'
import { POSE_OF } from './cast'
import { isFeeling, type Feeling } from './feelings'
import { isFriend, type Friend } from './heads'
import { isThing } from './things'

export const ACTS = ['hop', 'shake', 'spin', 'fly', 'dance', 'swing', 'fall', 'slow'] as const
export type Act = (typeof ACTS)[number]

export type Actor = {
  name: string
  /** A friend, a thing of the school, a picture of the app, or a thing of the books. */
  art: string
  inside?: string
  feels?: Feeling
  pose?: Pose
  x: number
  y: number
  size: number
  flip: boolean
  front: boolean
  act?: Act
  gone: boolean
  /** Came in when the scene had begun. */
  fresh: boolean
  /** How high it was when it got its looks. It is drawn in this size, and grows and shrinks from there. */
  base: number
  /** Counts what has changed in its looks, so that the change can be seen. */
  turn: number
}

/** One thing that happens: what is said of it, and what changes on the stage. With a name at the end it waits for a tap. */
export type Beat = readonly [says: string, changes?: string, tap?: string]

const PICTURES = new Set<string>(EMOJI_IDS)
export const isPicture = (id: string): id is EmojiId => PICTURES.has(id)
/** Made of HTML rather than drawn: see Stage.tsx. */
const BUILT = ['bubble', 'mask', 'heart']
const known = (art: string) => isFriend(art) || isThing(art) || isPicture(art) || isProp(art) || BUILT.includes(art)

const WORD = /^(-)?(\*)?([<>])?([a-z0-9]+)(?:=([a-z]+))?(?:@([a-z]+))?(?::([a-z]+))?(?:\/([a-z]+))?$/

/** What the stage looks like after one line more. */
export function change(stage: readonly Actor[], line = ''): Actor[] {
  const next = stage.map((actor) => ({ ...actor, act: undefined }) as Actor)
  for (const part of line.split(',')) {
    if (!part.trim()) continue
    const words = part.trim().split(/\s+/)
    const [, off, front, way, name, as, inside, pose, feels] = words[0].match(WORD) ?? []
    const wrong = () => Error(`not to be staged: ${part.trim()}`)
    if (!name) throw wrong()
    const act = ACTS.find((one) => one === words[words.length - 1])
    const numbers = words.slice(1, act ? -1 : undefined)
    const at = next.findIndex((actor) => actor.name === name)
    const was = next[at] as Actor | undefined
    if (off) {
      if (!was) throw wrong()
      next[at] = { ...was, gone: true }
      continue
    }
    const numberOr = (i: number, before?: number) => {
      const text = numbers[i]
      const value = text === undefined || text === '~' ? before : Number(text)
      if (value === undefined || Number.isNaN(value)) throw wrong()
      return value
    }
    const art = as ?? was?.art ?? name
    const size = numberOr(2, was?.size)
    if (!known(art) || (pose && !isPose(pose)) || (feels && !isFeeling(feels)) || numbers.length > 3) throw wrong()
    const friend: Friend | null = isFriend(art) ? art : null
    const feeling = (feels as Feeling | undefined) ?? was?.feels ?? (friend ? 'happy' : undefined)
    const actor: Actor = {
      name,
      art,
      inside: inside ?? was?.inside,
      feels: feeling,
      pose: (pose as Pose | undefined) ?? (friend && feeling && (feels || !was?.pose) ? POSE_OF[feeling] : was?.pose),
      x: numberOr(0, was?.x),
      y: numberOr(1, was?.y),
      size,
      flip: way ? way === '<' : (was?.flip ?? false),
      front: front ? true : (was?.front ?? false),
      act,
      gone: false,
      fresh: was?.fresh ?? stage.length > 0,
      base: was && was.art === art ? was.base : size,
      turn: was?.turn ?? 0,
    }
    if (was && (['art', 'inside', 'feels', 'pose', 'gone'] as const).some((key) => was[key] !== actor[key]))
      actor.turn++
    if (at >= 0) next[at] = actor
    else next.push(actor)
  }
  return next
}

export const stageOf = (line: string): Actor[] => change([], line)

/** Back to how everything was: what has come since then goes again. */
export function rewind(stage: readonly Actor[], to: readonly Actor[]): Actor[] {
  const here = new Map(stage.map((actor) => [actor.name, actor]))
  const back = to.map((actor) => ({ ...actor, act: undefined, turn: (here.get(actor.name)?.turn ?? 0) + 1 }))
  const since = stage.filter((actor) => !to.some(({ name }) => name === actor.name))
  return [...back, ...since.map((actor) => ({ ...actor, act: undefined, gone: true }))]
}

/** Everything that is on the stage at any time of a scene. */
export function play(start: string, beats: readonly Beat[]): Actor[][] {
  const seen = [stageOf(start)]
  for (const [, changes] of beats) seen.push(change(seen[seen.length - 1], changes))
  return seen
}
