/**
 * Her finished paintings, pegged to washing lines. A tap makes one big; from
 * there a grown-up can keep it for good.
 */
import { useEffect, useState } from 'react'
import { Icon } from '../components/Icon'
import { ParentGate } from '../components/ParentGate'
import { TopBar } from '../components/TopBar'
import { useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { sharePicture } from './ink'
import { WALL_SAY, type Hung } from './wall'
import '../styles/wall.css'

type Props = {
  pictures: readonly Hung[]
  /** Back to choosing what to paint. */
  onBack: () => void
}

const dayOf = (at: number) => new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })

export function PictureWall({ pictures, onBack }: Props) {
  /** Which one is big. */
  const [big, setBig] = useState<number | null>(null)
  const [gate, setGate] = useState(false)

  useMount(() => {
    void speak(WALL_SAY.open)
  })

  const show = (at: number) => {
    unlockAudio()
    sfx.pop()
    setBig(at)
    void speak(WALL_SAY.big)
  }
  const turn = (by: number) => {
    unlockAudio()
    sfx.flip()
    setBig((at) => (at === null ? null : (at + by + pictures.length) % pictures.length))
  }
  const close = () => {
    sfx.tap()
    setBig(null)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBig(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const one = big === null ? null : pictures[big]
  return (
    <div className="screen paint wall">
      <TopBar onHome={onBack} back prompt="My wall of pictures" onReplay={() => void speak(WALL_SAY.open)} />
      <main className="wall-lines">
        {pictures.map((picture, i) => (
          <button
            key={picture.at}
            className="hung"
            onClick={() => show(i)}
            aria-label={`Your painting from ${dayOf(picture.at)}`}
          >
            <img src={picture.src} alt="" draggable={false} />
          </button>
        ))}
      </main>
      {one && (
        <div className="wall-big" role="dialog" aria-label="Your painting" onClick={close}>
          <img key={one.at} src={one.src} alt={`Your painting from ${dayOf(one.at)}`} draggable={false} />
          <div className="wall-tools" onClick={(e) => e.stopPropagation()}>
            {pictures.length > 1 && (
              <button className="round-btn" onClick={() => turn(-1)} aria-label="The picture before">
                <Icon name="back" />
              </button>
            )}
            <button className="round-btn" onClick={close} aria-label="Back to all your pictures">
              <Icon name="close" />
            </button>
            {pictures.length > 1 && (
              <button className="round-btn" onClick={() => turn(1)} aria-label="The next picture">
                <Icon name="next" />
              </button>
            )}
          </div>
          <button
            className="result-keep"
            onClick={(e) => {
              e.stopPropagation()
              setGate(true)
            }}
          >
            <Icon name="save" />
            <span>Keep this picture (grown-ups)</span>
          </button>
        </div>
      )}
      {one && gate && (
        <ParentGate
          title="Keep this picture"
          onPass={() => {
            setGate(false)
            void sharePicture(one.src)
          }}
          onCancel={() => setGate(false)}
        />
      )}
    </div>
  )
}
