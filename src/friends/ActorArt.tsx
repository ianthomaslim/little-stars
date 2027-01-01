/** Draws whoever and whatever is on the stage, in the box that it has there. */
import { useEffect, useRef } from 'react'
import { PropArt } from '../books/PropArt'
import { isProp } from '../books/props'
import type { Pose } from '../books/people'
import { emojiUrl } from '../data/emoji'
import { PHRASES, type PhraseId } from '../data/friends'
import { calm } from '../lib/hooks'
import type { Feeling } from './feelings'
import { FriendArt } from './FriendArt'
import { isFriend } from './heads'
import { isPicture, type Actor } from './script'
import { isThing } from './things'
import { ThingArt } from './ThingArt'

/** Up it goes, and to and fro until it stands still again. */
const SWINGS = [0, 24, -22, 16, -14, 8, -5, 0].map((turn) => ({ transform: `rotate(${turn}deg)` }))

type SwingProps = { who?: string; feels?: Feeling; push: number }

/** The swing, 170 by 160, and who sits on it. */
function Swing({ who, feels = 'happy', push }: SwingProps) {
  const seat = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (push > 0 && !calm()) seat.current?.animate(SWINGS, { duration: 2600, easing: 'ease-in-out' })
  }, [push])
  return (
    <span className="friends-swing">
      <svg viewBox="0 0 170 160" aria-hidden="true" focusable="false">
        <path d="M20 158L45 10M70 158L47 10M100 158L123 10M150 158L125 10" stroke="#c9454f" strokeWidth={7} />
        <path d="M36 8h98" stroke="#e25a62" strokeWidth={9} strokeLinecap="round" />
      </svg>
      <span ref={seat} className="friends-seat">
        <svg viewBox="0 0 170 160" aria-hidden="true" focusable="false">
          <path d="M66.6 8V118M103.4 8V118" stroke="#8a6a4a" strokeWidth={3} />
          <rect x={58} y={115} width={54} height={8} rx={4} fill="#ffb02e" />
        </svg>
        {who && isFriend(who) && (
          <span className="friends-rider">
            <FriendArt who={who} feels={feels} pose="ride" />
          </span>
        )}
      </span>
    </span>
  )
}

type Props = {
  actor: Actor
  /** Another way to stand for the moment: on the way to somewhere. */
  pose?: Pose
  /** Counts how often the swing has been pushed. */
  push?: number
}

export function ActorArt({ actor: { art, inside, feels, pose: own }, pose = own, push = 0 }: Props) {
  if (isFriend(art)) return <FriendArt who={art} feels={feels ?? 'happy'} pose={pose ?? 'stand'} />
  if (art === 'swing') return <Swing who={inside} feels={feels} push={push} />
  if (art === 'bubble') return <span className="friends-words">{PHRASES[inside as PhraseId][0]}</span>
  if (isThing(art))
    return (
      <>
        <ThingArt id={art} />
        {inside && (
          <span className="friends-inside">
            {isThing(inside) ? <ThingArt id={inside} /> : isPicture(inside) && <img src={emojiUrl(inside)} alt="" />}
          </span>
        )}
      </>
    )
  if (isProp(art)) return <PropArt id={art} />
  return isPicture(art) ? <img src={emojiUrl(art)} alt="" draggable={false} /> : null
}
