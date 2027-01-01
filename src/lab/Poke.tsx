/** Something in a set that is no answer, and that she will tap all the same: it gives a hop and makes its own little sound. */
import { useRef, useState, type ReactNode } from 'react'
import { unlockAudio } from '../lib/sfx'

/** One trick at a time. */
const AGAIN_MS = 300

export function Poke({ label, sound, children }: { label: string; sound: () => void; children: ReactNode }) {
  const [pokes, setPokes] = useState(0)
  const last = useRef(0)
  const poke = () => {
    unlockAudio()
    if (Date.now() - last.current < AGAIN_MS) return
    last.current = Date.now()
    setPokes((n) => n + 1)
    sound()
  }
  return (
    <button className="lab-poke" onClick={poke} aria-label={label}>
      <span className={pokes > 0 ? `poke-${pokes % 2}` : ''}>{children}</span>
    </button>
  )
}
