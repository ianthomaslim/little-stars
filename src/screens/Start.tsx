/**
 * The title screen. Browsers stay silent until the first touch, so the big
 * play button is also what switches on the voice and sounds. On a special
 * day it is night there, with fireworks and the greeting of the day.
 */
import { useEffect, useRef, useState } from 'react'
import { Festoon } from '../components/Festoon'
import { FireworkSky, type SkyHandle } from '../components/FireworkSky'
import { Icon } from '../components/Icon'
import { Mascot } from '../components/Mascot'
import { calm } from '../lib/hooks'
import { festiveToday } from '../lib/store'
import { calmCue } from '../toys/sky'

/** Between one rocket and the next: calm, for it goes on as long as nobody taps. */
const EVERY_MS = 1500

function Fireworks() {
  const sky = useRef<SkyHandle>(null)
  useEffect(() => {
    if (calm()) return
    const send = () => {
      if (document.visibilityState === 'hidden') return
      const { x, y, shape, paint, size } = calmCue(Math.random)
      sky.current?.launch(x, y, shape, paint, size)
    }
    send()
    const timer = setInterval(send, EVERY_MS)
    return () => clearInterval(timer)
  }, [])
  return <FireworkSky ref={sky} className="start-fireworks" />
}

export function Start({ onStart }: { onStart: () => void }) {
  const [today] = useState(() => festiveToday())
  return (
    <div className={today ? 'screen start at-night' : 'screen start'}>
      <div className="start-sky" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <i key={i} />
        ))}
      </div>
      {today && (
        <>
          <Fireworks />
          <Festoon day={today.id} />
        </>
      )}
      <Mascot mood="cheer" className="start-mascot" />
      <div className="start-words">
        <h1 className="start-title">Little Stars</h1>
        {today && (
          <>
            <p className="start-greeting">{today.title}!</p>
            <p className={`start-own ${today.own.tongue}`} lang={today.own.tongue}>
              {today.own.text}
            </p>
          </>
        )}
      </div>
      <button className="start-play" onClick={onStart} aria-label="Play">
        <Icon name="play" filled />
      </button>
    </div>
  )
}
