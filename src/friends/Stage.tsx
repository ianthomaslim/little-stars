/**
 * The stage of a little scene. Whoever has to get somewhere walks there, things fly and fall, and everybody and
 * everything has an answer when it is tapped.
 */
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Backdrop } from '../books/Backdrop'
import type { Pose } from '../books/people'
import { Hand } from '../components/Hand'
import type { Place } from '../data/friends'
import { calm } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { ActorArt } from './ActorArt'
import { CAST } from './cast'
import { isFriend } from './heads'
import { PlaceArt } from './PlaceArt'
import type { Act, Actor } from './script'
import { placeOf } from './shape'
import { isPlace } from './things'

/** As long as it takes to walk somewhere, like the transition in friends.css. */
const WALK_MS = 900
/** In these they stay on their way: down the slide, for one. In all others they walk. */
const ON_THE_WAY: readonly (Pose | undefined)[] = ['run', 'sit', 'hang', 'sleep']
/** Where somebody comes from who was not there before. */
const LEFT = -24
const RIGHT = 124

const up = (high: number, turn = 0) => ({ transform: `translateY(-${high}%) rotate(${turn}deg)` })
const turned = (...turns: number[]) => turns.map((turn) => ({ transform: `rotate(${turn}deg)` }))
const HOP = [up(0), up(20), up(0), up(9), up(0)]
const FRAMES: Record<Exclude<Act, 'swing' | 'slow'>, [Keyframe[], ms: number]> = {
  hop: [HOP, 640],
  shake: [turned(0, -7, 7, -6, 6, -3, 0), 560],
  spin: [turned(0, 720), 900],
  fly: [turned(0, -14, 12, -10, 8, 0), 1500],
  dance: [[up(0), up(7, -7), up(0), up(7, 7), up(0), up(7, -7), up(0), up(7, 7), up(0)], 2400],
  fall: [turned(-28, 12, -6, 0), 520],
}
/** A little start, when somebody's face changes. */
const START = ['none', 'scale(1.07, 0.93)', 'scale(0.97, 1.04)', 'none'].map((transform) => ({ transform }))

type OneProps = {
  actor: Actor
  /** Counts the changes on the stage: the same act can come twice running. */
  beat: number
  /** It is her turn to tap it. */
  waits: boolean
  /** The hand points at it. */
  pointed: boolean
  onTap: (name: string) => void
}

function One({ actor, beat, waits, pointed, onTap }: OneProps) {
  const { name, art, act, x, turn, gone } = actor
  const friend = isFriend(art)
  const walks = friend && actor.pose !== 'head'
  /** Where it last stood still: until it is there, it walks. */
  const [stood, setStood] = useState(walks && actor.fresh ? (x < 50 ? LEFT : RIGHT) : x)
  /** Who comes in has to be seen outside for a moment, or there would be no way to go. */
  const [off, setOff] = useState(true)
  const body = useRef<HTMLSpanElement>(null)
  const goes = walks && !gone && Math.abs(x - stood) > 3

  useEffect(() => {
    const frame = requestAnimationFrame(() => setOff(false))
    return () => cancelAnimationFrame(frame)
  }, [])
  useEffect(() => {
    if (stood === x) return
    const there = setTimeout(() => setStood(x), WALK_MS)
    return () => clearTimeout(there)
  }, [stood, x])
  useEffect(() => {
    if (!act || act === 'swing' || act === 'slow' || calm()) return
    const [frames, duration] = FRAMES[act]
    body.current?.animate(frames, { duration, easing: 'ease-in-out' })
  }, [act, beat])
  useEffect(() => {
    if (turn > 0 && !calm()) body.current?.animate(START, { duration: 320, easing: 'ease-out' })
  }, [turn])

  const tap = (e: PointerEvent) => {
    e.stopPropagation()
    unlockAudio()
    if (waits) {
      onTap(name)
      return
    }
    if (friend) sfx.squeak(CAST[art].voice)
    else sfx.pop()
    if (!calm()) body.current?.animate(HOP, { duration: 560, easing: 'ease-in-out' })
  }
  const pose = goes && !ON_THE_WAY.includes(actor.pose) ? 'walk' : actor.pose
  const style: CSSProperties = placeOf(actor, off ? stood : x, pose)
  return (
    <span
      className={`friends-actor ${act === 'slow' || act === 'fly' || act === 'fall' ? `friends-${act}` : ''} ${goes ? 'friends-goes' : ''} ${gone ? 'friends-gone' : ''} ${actor.fresh && !walks ? (friend ? 'friends-lands' : 'friends-pops') : ''} ${waits ? 'friends-waits' : ''}`}
      style={style}
      data-name={name}
      onPointerDown={tap}
    >
      <span ref={body}>
        <span className={(goes ? x < stood : actor.flip) ? 'friends-turned' : ''}>
          <ActorArt actor={actor} pose={pose} push={act === 'swing' ? beat : 0} />
        </span>
      </span>
      {pointed && <Hand className="friends-hand" />}
    </span>
  )
}

type Props = {
  place: Place
  actors: readonly Actor[]
  beat: number
  /** Whose turn it is to be tapped, and whether the hand points there. */
  waits?: { name: string; pointed: boolean } | null
  onTap?: (name: string) => void
}

export function Stage({ place, actors, beat, waits = null, onTap = () => {} }: Props) {
  return (
    <div className="friends-stage">
      <span className="friends-place">{isPlace(place) ? <PlaceArt place={place} /> : <Backdrop place={place} />}</span>
      {actors.map((actor) => (
        <One
          key={actor.name}
          actor={actor}
          beat={beat}
          waits={waits?.name === actor.name}
          pointed={waits?.name === actor.name && waits.pointed}
          onTap={onTap}
        />
      ))}
      <i className="friends-curtain" />
      <i className="friends-curtain" />
    </div>
  )
}
