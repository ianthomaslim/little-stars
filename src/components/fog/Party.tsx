/** The end of the round: the window is clear, there is a rainbow, and everybody who came looks in. */
import { useState, type CSSProperties } from 'react'
import { Backdrop } from '../../books/Backdrop'
import { emojiName, emojiUrl, type EmojiId } from '../../data/emoji'
import type { View } from '../../games/fog'

type Props = { view: View; friends: readonly EmojiId[]; onGreet: (name: string, at: number) => void }

export function Party({ view, friends, onGreet }: Props) {
  /** How often each was tapped, so that it hops every time. */
  const [hops, setHops] = useState(() => friends.map(() => 0))
  return (
    <div className="fog-window">
      <div className="fog-pane">
        <div className="fog-outside">
          <div className="fog-place" aria-hidden="true">
            <Backdrop place={view} />
          </div>
          <svg className="fog-rainbow" viewBox="0 0 200 100" aria-hidden="true">
            {['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa'].map((colour, i) => (
              <path
                key={colour}
                d={`M${12 + i * 5} 100a${88 - i * 5} ${88 - i * 5} 0 0 1 ${176 - i * 10} 0`}
                stroke={colour}
              />
            ))}
          </svg>
          <div className="fog-party" style={{ '--across': friends.length } as CSSProperties}>
            {friends.map((friend, i) => (
              <button
                key={friend}
                aria-label={emojiName(friend)}
                style={{ '--i': i } as CSSProperties}
                onClick={() => {
                  setHops((was) => was.map((n, at) => (at === i ? n + 1 : n)))
                  onGreet(emojiName(friend), i)
                }}
              >
                <img
                  key={hops[i]}
                  className={hops[i] > 0 ? 'hop' : ''}
                  src={emojiUrl(friend)}
                  alt=""
                  draggable={false}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
      <i className="fog-sill" />
    </div>
  )
}
