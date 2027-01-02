/** The picture of a page: the place, and everybody and everything in it. */
import { emojiUrl } from '../data/emoji'
import { Backdrop } from './Backdrop'
import { isEmoji, type Item } from './book'
import { Figure } from './Figure'
import { boxOf, isWho } from './people'
import type { BackdropId } from './places'
import { PropArt } from './PropArt'
import { isProp, PROPS } from './props'

/** How wide something is for its height. Whoever has a body keeps their scale in every pose. */
function shapeOf({ art, pose, size }: Item): { height: number; aspectRatio: number } {
  if (pose) {
    const [width, height] = boxOf(pose)
    return { height: (size * height) / 150, aspectRatio: width / height }
  }
  if (!isProp(art)) return { height: size, aspectRatio: 1 }
  const [, , width, height] = PROPS[art].split(' ').map(Number)
  return { height: size, aspectRatio: width / height }
}

function Art({ item: { art, pose, wears } }: { item: Item }) {
  if (isWho(art)) return <Figure who={art} pose={pose ?? 'stand'} wears={wears} />
  if (isProp(art)) return <PropArt id={art} />
  return isEmoji(art) ? <img src={emojiUrl(art)} alt="" draggable={false} /> : null
}

/** One thing in a picture that is no page of a book. */
export function PageThing({ item, still }: { item: Item; still: boolean }) {
  const { height, aspectRatio } = shapeOf(item)
  return (
    <span className="tale-one" style={{ left: `${item.x}%`, top: `${item.y}%`, height: `${height}%`, aspectRatio }}>
      <span className={`tale-act ${still ? '' : (item.act ?? '')}`}>
        <span className="tale-self">
          <span>
            <Art item={item} />
          </span>
        </span>
      </span>
    </span>
  )
}

type PageArtProps = {
  place: BackdropId
  items: readonly Item[]
  /** Who is talking at the moment. */
  talking?: string | null
  /** The pictures do nothing: for a cover. */
  still?: boolean
  /** Something in the picture was tapped. */
  onTap?: (item: Item, index: number) => void
  /** Which of them has just been tapped, and how often: each time it jumps again. */
  tapped?: { index: number; count: number } | null
}

export function PageArt({ place, items, talking = null, still = false, onTap, tapped = null }: PageArtProps) {
  return (
    <span className={`tale-art ${still ? 'still' : ''}`}>
      <Backdrop place={place} />
      {items.map((item, i) => {
        const { height, aspectRatio } = shapeOf(item)
        const act = still ? '' : (item.act ?? '')
        return (
          <span
            key={i}
            className={`tale-one ${onTap ? 'to-tap' : ''}`}
            style={{ left: `${item.x}%`, top: `${item.y}%`, height: `${height}%`, aspectRatio }}
            onPointerDown={onTap && (() => onTap(item, i))}
          >
            <span className={`tale-act ${act}`}>
              <span
                key={tapped?.index === i ? tapped.count : 0}
                className={`tale-self ${tapped?.index === i ? 'tapped' : ''} ${talking && talking === item.name ? 'talks' : ''}`}
              >
                <span className={item.flip ? 'turned' : ''}>
                  <Art item={item} />
                </span>
              </span>
            </span>
          </span>
        )
      })}
    </span>
  )
}
