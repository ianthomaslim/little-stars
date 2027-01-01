/** The toy box: five drawers, and in each a few toys with big pictures, all of them always there. */
import { useState } from 'react'
import { TopBar } from '../components/TopBar'
import { ToyIcon } from '../components/ToyIcon'
import { emojiUrl } from '../data/emoji'
import { DRAWERS, NEEDS_SOUND, TOYS, type DrawerId, type ToyId } from '../data/toys'
import { useMount } from '../lib/hooks'
import { go, goHome } from '../lib/router'
import { sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { useStore } from '../lib/store'
import { TOYS_ASK } from '../toys/words'
import '../styles/toybox.css'

/** The drawer she left open is open when she comes back from a toy. */
let left: DrawerId = 'stories'

export function ToyBox() {
  // A band without a sound is nothing to play with.
  const sounds = useStore((s) => s.settings.sfx)
  const [open, setOpen] = useState(left)
  const toys = DRAWERS.find(({ id }) => id === open)!.toys.filter((id) => sounds || !NEEDS_SOUND.includes(id))
  useMount(() => {
    void speak(TOYS_ASK)
  })
  const pull = (id: DrawerId, say: string) => {
    unlockAudio()
    sfx.flip()
    left = id
    setOpen(id)
    void speak(say)
  }
  const take = (id: ToyId) => {
    unlockAudio()
    sfx.tap()
    // The toy says what to do as it opens, so nothing is said here that it would cut short.
    go(`/toy/${id}`)
  }
  return (
    <div className="screen toybox">
      <TopBar onHome={goHome} prompt={TOYS_ASK} onReplay={() => void speak(TOYS_ASK)} />
      <div className="toy-place">
        <main key={open} className={`toy-shelf of-${toys.length}`}>
          {toys.map((id) => (
            <button
              key={id}
              className="toy"
              style={{ ['--game' as string]: TOYS[id].color, ['--game-shade' as string]: TOYS[id].shade }}
              onClick={() => take(id)}
            >
              <ToyIcon toy={id} />
              <span className="toy-name">{TOYS[id].title}</span>
            </button>
          ))}
        </main>
        <nav className="toy-drawers">
          {DRAWERS.map(({ id, say, picture, color }) => (
            <button
              key={id}
              className={id === open ? 'open' : ''}
              style={{ ['--drawer' as string]: color }}
              aria-pressed={id === open}
              onClick={() => pull(id, say)}
            >
              <img src={emojiUrl(picture)} alt="" draggable={false} />
              <span>{say}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  )
}
