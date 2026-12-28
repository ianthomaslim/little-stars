/** Her stickers in a scene, to look at. */
import { emojiUrl } from '../data/emoji'
import type { PlaceId } from '../data/places'
import { stuckAt, type Placed } from '../lib/scene'
import { Scenery } from './Scenery'

export function SmallScene({ place, placed }: { place: PlaceId; placed: readonly Placed[] }) {
  return (
    <span className="scenery-box">
      <Scenery place={place} />
      {placed.map((s) => (
        <span key={s.id} className="stuck" style={stuckAt(s)}>
          <img className={s.flip ? 'flipped' : ''} src={emojiUrl(s.id)} alt="" draggable={false} />
        </span>
      ))}
    </span>
  )
}
