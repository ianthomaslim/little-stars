/** What is to be seen through the window: a place from the books, and whoever has come. */
import type { CSSProperties } from 'react'
import { Backdrop } from '../../books/Backdrop'
import { emojiUrl, type EmojiId } from '../../data/emoji'
import type { View } from '../../games/fog'

/** In how many rows so many stand, so that each is as big as can be. */
const rowsFor = (many: number) => (many <= 3 ? 1 : many <= 6 ? 2 : 3)

type Props = {
  view: View
  friend: EmojiId
  many: number
  /** It has been written: they are glad. */
  glad: boolean
}

export function Outside({ view, friend, many, glad }: Props) {
  const rows = rowsFor(many)
  const across = Math.ceil(many / rows)
  return (
    <div className="fog-outside" aria-hidden="true">
      <div className="fog-place">
        <Backdrop place={view} />
      </div>
      {many > 0 && (
        <div
          className={`fog-friends ${glad ? 'glad' : ''} ${many === 1 ? 'alone' : ''}`}
          style={{ '--across': across, '--rows': rows } as CSSProperties}
        >
          {Array.from({ length: many }, (_, i) => (
            <img key={i} src={emojiUrl(friend)} alt="" draggable={false} style={{ '--i': i } as CSSProperties} />
          ))}
        </div>
      )}
    </div>
  )
}
