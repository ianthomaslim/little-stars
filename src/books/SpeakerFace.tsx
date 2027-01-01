/** A small face in front of what somebody in the book says. */
import { emojiUrl } from '../data/emoji'
import { isEmoji, type Someone } from './book'
import { Figure } from './Figure'
import { isWho } from './people'
import { PropArt } from './PropArt'
import { isProp } from './props'

export function SpeakerFace({ someone: { art, called } }: { someone: Someone }) {
  return (
    <span className="tale-who" role="img" aria-label={`${called}:`}>
      {isWho(art) ? (
        <Figure who={art} pose="head" />
      ) : isProp(art) ? (
        <PropArt id={art} />
      ) : (
        isEmoji(art) && <img src={emojiUrl(art)} alt="" draggable={false} />
      )}
    </span>
  )
}
