/** One of the friends from head to foot, with the face that goes with how they feel. */
import { Figure } from '../books/Figure'
import type { Pose } from '../books/people'
import { CAST } from './cast'
import { Face } from './Face'
import type { Feeling } from './feelings'
import type { Friend } from './heads'

/** The teacher has glasses. */
const GLASSES = (
  <g fill="none" stroke="#3f4a7a" strokeWidth={0.9}>
    <circle cx={12} cy={12.9} r={3.5} />
    <circle cx={20} cy={12.9} r={3.5} />
    <path d="M15.5 12.3q.5 -.5 1 0M8.5 12L6 11M23.5 12L26 11" strokeLinecap="round" />
  </g>
)

export function FriendArt({ who, feels, pose }: { who: Friend; feels: Feeling; pose: Pose }) {
  return (
    <Figure
      who={who}
      pose={pose}
      wears={CAST[who].wears}
      face={
        <g transform="scale(2.0625)">
          <Face who={who} feels={feels} />
          {who === 'lion' && GLASSES}
        </g>
      }
    />
  )
}
