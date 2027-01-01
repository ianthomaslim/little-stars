/** Seen from close by: somebody who has got post, and what was in it. */
import type { Gift, Who } from '../../data/post'
import { nameOf } from '../../data/post'
import type { Door } from '../../games/post'
import { PAINT } from './paint'
import { Neighbour } from './People'

type Props = { who: Who; gift: Gift | null; door?: Door; words?: string }

export function CloseUp({ who, gift, door = 'blue', words }: Props) {
  const [paint, edge] = PAINT[door]
  return (
    <div className="post-close" aria-hidden="true">
      <span className="post-ring" style={{ background: paint, borderColor: edge }}>
        <span className="post-hall">
          <Neighbour who={who} gift={gift} />
          {gift && (
            <>
              <i className="post-flap left" />
              <i className="post-flap right" />
            </>
          )}
        </span>
      </span>
      <b className="post-tag">{words ?? nameOf(who)}</b>
    </div>
  )
}
