/** All the sheets are done: folded into planes, and she lets them fly. */
import { useRef, useState } from 'react'
import { SHEET_TASKS, THANKS } from '../../games/sheet'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useSay } from '../../lib/talk'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { Owl, PlaneArt } from './Owl'

/** Without a tap they go by themselves, one after the other. */
const WAIT_MS = 7000
const NEXT_MS = 700
/** How long the last one is seen flying. */
const FLY_MS = 2600

type Props = { marks: (boolean | null)[]; onHome: () => void; onDone: () => void }

export function Planes({ marks, onHome, onDone }: Props) {
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const [flown, setFlown] = useState<number[]>([])
  const s = useRef({ flown: [] as number[], turn: 0, told: Promise.resolve() as Promise<unknown> })

  const wait = (ms = WAIT_MS) => {
    const mine = ++s.current.turn
    later(() => {
      if (mine !== s.current.turn) return
      const next = Array.from({ length: SHEET_TASKS }, (_, n) => n).find((n) => !s.current.flown.includes(n))
      if (next !== undefined) fly(next, NEXT_MS)
    }, ms)
  }
  const fly = (n: number, then = WAIT_MS) => {
    const at = s.current
    if (at.flown.includes(n)) return
    at.flown = [...at.flown, n]
    setFlown(at.flown)
    sfx.whoosh()
    if (at.flown.length < SHEET_TASKS) return wait(then)
    later(() => void at.told.then(() => alive() && onDone()), FLY_MS)
    later(sfx.win, 500)
  }
  useMount(() => {
    s.current.told = say(THANKS, true)
    wait()
  })

  return (
    <div className="screen sheet is-flying">
      <TopBar
        prompt={THANKS}
        marks={marks}
        onHome={onHome}
        talking={talking}
        caption={caption}
        onReplay={() => void say(THANKS, true)}
      />
      <main className="sheet-sky">
        <svg viewBox="0 0 400 300" preserveAspectRatio="none" className="sheet-hills" aria-hidden="true">
          <path d="M0 226Q90 180 190 214T400 190V300H0Z" fill="#b7e3a4" />
          <path d="M0 258Q120 222 230 250T400 240V300H0Z" fill="#98d183" />
        </svg>
        <i className="sheet-cloud" />
        <i className="sheet-cloud is-two" />
        <Owl mood={flown.length ? 'happy' : 'wait'} className="is-outside" />
        {Array.from({ length: SHEET_TASKS }, (_, n) => (
          <button
            key={n}
            className={`sheet-launch is-${n} ${flown.includes(n) ? 'is-flown' : ''}`}
            aria-label={`Plane ${n + 1}`}
            onClick={() => {
              unlockAudio()
              fly(n)
            }}
          >
            <PlaneArt n={n} />
            {!flown.length && n === 2 && <Hand className="sheet-points" />}
          </button>
        ))}
      </main>
    </div>
  )
}
