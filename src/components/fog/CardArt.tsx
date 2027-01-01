/** What is on the card that the mouse holds up beside the window. */
import { emojiUrl } from '../../data/emoji'
import type { Card } from '../../games/fog'
import { Icon } from '../Icon'

/** `done`: so many of the letters of a word have been written. */
export function CardArt({ card, done }: { card: Card; done: number }) {
  if (card.is === 'letter') return <b className="fog-letter">{card.letter}</b>
  if (card.is === 'sound')
    return (
      <span className="fog-sound">
        <Icon name="speaker" />
      </span>
    )
  if (card.is === 'picture')
    return <img className="fog-picture" src={emojiUrl(card.picture)} alt="" draggable={false} />
  if (card.is === 'things')
    return (
      <span className={`fog-things ${card.count > 6 ? 'many' : ''}`}>
        {Array.from({ length: card.count }, (_, i) => (
          <img key={i} src={emojiUrl(card.picture)} alt="" draggable={false} />
        ))}
      </span>
    )
  return (
    <span className="fog-word">
      <img src={emojiUrl(card.picture)} alt="" draggable={false} />
      <span>
        {[...card.word].map((letter, i) => {
          const open = i >= card.from + done && i < card.to
          return (
            <b
              key={i}
              className={open ? (i === card.from + done ? 'next' : 'open') : i >= card.from && i < card.to ? 'new' : ''}
            >
              {open ? '\u200b' : letter}
            </b>
          )
        })}
      </span>
    </span>
  )
}
