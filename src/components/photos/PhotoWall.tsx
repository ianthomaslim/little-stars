/** All the photos of the round hang on a string. A tap on one, and its note is read. */
import { useRef, useState } from 'react'
import { asWritten, PHOTO_THANKS, type PhotoTask } from '../../games/photos'
import { useLater, useMount } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useSay } from '../../lib/talk'
import { Confetti } from '../Confetti'
import { TopBar } from '../TopBar'
import { Shot } from './Shot'

/** So long they hang there when nothing is tapped, and after one that was. */
const SHOW_MS = 7500
const MORE_MS = 3500

type Props = { round: readonly PhotoTask[]; marks: (boolean | null)[]; onHome: () => void; onDone: () => void }

export function PhotoWall({ round, marks, onHome, onDone }: Props) {
  const { say, talking, caption } = useSay()
  const later = useLater()
  const [near, setNear] = useState<number | null>(null)
  const turn = useRef(0)
  const until = (ms: number) => {
    const mine = ++turn.current
    later(() => {
      if (turn.current === mine) onDone()
    }, ms)
  }
  useMount(() => {
    sfx.win()
    void say(PHOTO_THANKS, true)
    until(SHOW_MS)
  })
  const hear = (i: number) => {
    unlockAudio()
    sfx.pop()
    setNear(i)
    turn.current++
    void say(round[i].note.text, true).then((current) => {
      if (!current) return
      setNear(null)
      until(MORE_MS)
    })
  }
  return (
    <div className="screen photos is-wall">
      <TopBar
        prompt={PHOTO_THANKS}
        marks={marks}
        onHome={onHome}
        talking={talking}
        caption={caption}
        onReplay={() => {
          setNear(null)
          void say(PHOTO_THANKS, true)
          until(SHOW_MS)
        }}
      />
      <main className="photos-wall">
        {round.map(({ note }, i) => (
          <button
            key={i}
            className={`photos-card ${near === i ? 'is-near' : ''}`}
            aria-label={note.text}
            onClick={() => hear(i)}
          >
            <span className="photos-frame">
              <Shot made={asWritten(note)} paper={i} mood="glad" cheers={near === i} />
            </span>
            <i className="photos-peg" aria-hidden="true" />
          </button>
        ))}
        <Confetti />
      </main>
    </div>
  )
}
