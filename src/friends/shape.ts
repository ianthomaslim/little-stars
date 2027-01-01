/** How big things are on the stage, which is 100 wide and 100 high for them, whatever its real size. */
import type { CSSProperties } from 'react'
import { boxOf } from '../books/people'
import { isProp, PROPS } from '../books/props'
import { isFriend } from './heads'
import type { Actor } from './script'
import { isThing, THINGS } from './things'

/** How high its box is when it is 1 high itself, and how wide the box is for that. A friend keeps one scale in every pose. */
function shapeOf({ art, pose }: Actor): [high: number, ratio: number] {
  if (isFriend(art)) {
    const [width, height] = boxOf(pose ?? 'stand')
    return [height / 150, width / height]
  }
  if (isThing(art)) return [1, THINGS[art][0] / THINGS[art][1]]
  if (isProp(art)) {
    const [, , width, height] = PROPS[art].split(' ').map(Number)
    return [1, width / height]
  }
  return [1, 1]
}

/** Where it stands: with the middle of its feet at x and y. Everything that changes on the way is a `transform`. */
export function placeOf(actor: Actor, x = actor.x, pose = actor.pose): CSSProperties {
  const [high, ratio] = shapeOf({ ...actor, pose })
  const words = actor.art === 'bubble'
  return {
    ...(words ? null : { height: `${actor.base * high}cqh`, aspectRatio: ratio }),
    transform: `translate(${x}cqw, ${actor.y}cqh) translate(-50%, -100%) scale(${actor.size / actor.base})`,
    zIndex: Math.round(actor.y) + (actor.front ? 200 : 0),
  }
}
