/** A thing of the lab, from the picture library or drawn for the lab. */
import { emojiUrl } from '../data/emoji'
import { about } from '../data/lab'
import type { Thing } from '../games/lab'
import { COATS, DRAWN } from './drawings'

export function ThingArt({ thing, className = '' }: { thing: Thing; className?: string }) {
  const { picture } = about(thing.id)
  if (picture) return <img className={className} src={emojiUrl(picture)} alt="" draggable={false} />
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      {DRAWN[thing.id]?.(thing.coat && COATS[thing.coat])}
    </svg>
  )
}
