/** The sticker book: the places to put stickers in, and all the stickers. Won ones are in colour; the rest wait as shadows. */
import { useEffect, useState } from 'react'
import { Icon } from '../components/Icon'
import { SmallScene } from '../components/SmallScene'
import { TopBar } from '../components/TopBar'
import { emojiName, emojiUrl, oneOf, type EmojiId } from '../data/emoji'
import { PLACES, PLACE_IDS, stickersToOpen, type PlaceId } from '../data/places'
import { STICKERS } from '../data/stickers'
import { go, goHome } from '../lib/router'
import { sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { useStore } from '../lib/store'

export function Stickers() {
  const won = useStore((s) => s.stickers)
  const golden = useStore((s) => s.golden)
  const scenes = useStore((s) => s.scenes)
  const allOpen = useStore((s) => s.settings.allOpen)
  const [bounce, setBounce] = useState<string | null>(null)
  const prompt =
    won.length === 0
      ? 'Play a game to win a sticker!'
      : golden.length > 0
        ? `${golden.length} golden ${golden.length === 1 ? 'sticker' : 'stickers'}`
        : `${won.length} of ${STICKERS.length} stickers`

  useEffect(() => {
    void speak(
      won.length === 0
        ? 'Play a game to win your first sticker!'
        : `You have ${won.length === 1 ? 'one sticker' : `${won.length} stickers`}! Tap a picture to play with them.`,
    )
    // Spoken once, when the book opens.
    // oxlint-disable-next-line react/exhaustive-deps
  }, [])

  const tap = (id: EmojiId) => {
    unlockAudio()
    if (!won.includes(id)) {
      sfx.wrong()
      return
    }
    sfx.pop()
    setBounce(id)
    void speak(oneOf(id), { slow: true })
    setTimeout(() => setBounce((b) => (b === id ? null : b)), 600)
  }

  const visit = (place: PlaceId) => {
    unlockAudio()
    const more = stickersToOpen(place, won.length, allOpen)
    if (more > 0) {
      sfx.wrong()
      setBounce(place)
      setTimeout(() => setBounce((b) => (b === place ? null : b)), 600)
      void speak(`Win ${more === 1 ? 'one more sticker' : `${more} more stickers`} to open the ${PLACES[place].name}!`)
      return
    }
    sfx.tap()
    go(`/scene/${place}`)
  }

  return (
    <div className="screen stickers">
      <TopBar onHome={goHome} prompt={prompt} onReplay={() => void speak(`You have ${won.length} stickers!`)} />
      <main className="sticker-grid">
        <div className="places" role="group" aria-label="Places for your stickers">
          {PLACE_IDS.map((place) => {
            const more = stickersToOpen(place, won.length, allOpen)
            return (
              <button
                key={place}
                className={`place ${more > 0 ? 'locked' : ''} ${bounce === place ? 'shake' : ''}`}
                onClick={() => visit(place)}
                aria-label={
                  more > 0
                    ? `${PLACES[place].name}: opens with ${more} more ${more === 1 ? 'sticker' : 'stickers'}`
                    : `Play ${PLACES[place].where}`
                }
              >
                <SmallScene place={place} placed={scenes[place] ?? []} />
                {more > 0 && (
                  <span className="place-lock">
                    <Icon name="lock" />
                    {more}
                  </span>
                )}
              </button>
            )
          })}
        </div>
        {STICKERS.map((id) => {
          const has = won.includes(id)
          return (
            <button
              key={id}
              className={`sticker ${has ? 'won' : 'missing'} ${golden.includes(id) ? 'golden' : ''} ${bounce === id ? 'bounce' : ''}`}
              onClick={() => tap(id)}
              aria-label={has ? (golden.includes(id) ? `Golden ${emojiName(id)}` : emojiName(id)) : 'Not won yet'}
            >
              <img src={emojiUrl(id)} alt="" draggable={false} />
            </button>
          )
        })}
      </main>
    </div>
  )
}
