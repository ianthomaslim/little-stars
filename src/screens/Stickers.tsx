/** The sticker book. Won stickers are in colour; the rest wait as shadows. */
import { useEffect, useState } from 'react'
import { TopBar } from '../components/TopBar'
import { emojiName, emojiUrl, withArticle, type EmojiId } from '../data/emoji'
import { STICKERS } from '../data/stickers'
import { goHome } from '../lib/router'
import { sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { useStore } from '../lib/store'

export function Stickers() {
  const won = useStore((s) => s.stickers)
  const [bounce, setBounce] = useState<string | null>(null)
  const prompt = won.length === 0 ? 'Play a game to win a sticker!' : `${won.length} of ${STICKERS.length} stickers`

  useEffect(() => {
    void speak(won.length === 0 ? 'Play a game to win your first sticker!' : `You have ${won.length} stickers!`)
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
    void speak(withArticle(emojiName(id)), { slow: true })
    setTimeout(() => setBounce((b) => (b === id ? null : b)), 600)
  }

  return (
    <div className="screen stickers">
      <TopBar onHome={goHome} prompt={prompt} onReplay={() => void speak(`You have ${won.length} stickers!`)} />
      <main className="sticker-grid">
        {STICKERS.map((id) => {
          const has = won.includes(id)
          return (
            <button
              key={id}
              className={`sticker ${has ? 'won' : 'missing'} ${bounce === id ? 'bounce' : ''}`}
              onClick={() => tap(id)}
              aria-label={has ? emojiName(id) : 'Not won yet'}
            >
              <img src={emojiUrl(id)} alt="" draggable={false} />
            </button>
          )
        })}
      </main>
    </div>
  )
}
