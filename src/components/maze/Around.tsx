/** What stands around the maze, where there is room for it. Everything there answers a tap: the maze listens for it. */
import { memo, useMemo } from 'react'
import { emojiUrl, type EmojiId } from '../../data/emoji'
import type { Free } from './things'

type Props = { things: readonly EmojiId[]; places: readonly Free[] }

export const Around = memo(function Around({ things, places }: Props) {
  const shown = useMemo(() => places.map((place, i) => ({ ...place, id: things[i % things.length] })), [places, things])
  return shown.map(({ id, x, y, size }, i) => (
    <div
      key={i}
      className="maze-around"
      data-what={id}
      style={{ left: x - size / 2, top: y - size / 2, width: size, height: size }}
      aria-hidden="true"
    >
      <img src={emojiUrl(id)} alt="" draggable={false} />
    </div>
  ))
})
