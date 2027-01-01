/** The toy box: every toy on its shelf, all of them always there. She takes one out by its picture. */
import { TopBar } from '../components/TopBar'
import { ToyIcon } from '../components/ToyIcon'
import { TOY_IDS, TOYS, type ToyId } from '../data/toys'
import { useMount } from '../lib/hooks'
import { go, goHome } from '../lib/router'
import { sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { useStore } from '../lib/store'
import { TOYS_ASK } from '../toys/words'
import '../styles/toybox.css'

export function ToyBox() {
  // A band without a sound is nothing to play with.
  const sounds = useStore((s) => s.settings.sfx)
  const toys = TOY_IDS.filter((id) => sounds || id !== 'band')
  useMount(() => {
    void speak(TOYS_ASK)
  })
  const take = (id: ToyId) => {
    unlockAudio()
    sfx.tap()
    // The toy says what to do as it opens, so nothing is said here that it would cut short.
    go(`/toy/${id}`)
  }
  return (
    <div className="screen toybox">
      <TopBar onHome={goHome} prompt={TOYS_ASK} onReplay={() => void speak(TOYS_ASK)} />
      <main className={`toy-shelf of-${toys.length}`}>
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
    </div>
  )
}
