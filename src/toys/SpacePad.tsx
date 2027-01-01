/** The launch pad: she makes the rocket hers, counts down, and off it goes. */
import { useState } from 'react'
import { Hand } from '../components/Hand'
import { useLater } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { RocketArt } from './SpaceArt'
import { COUNT_FROM, NOSES, PAINTS, PILOTS, type Rocket } from './space'
import { count, liftOff } from './spacesounds'
import { SPACE_SAYS } from './words'

/** From the last number until it is gone. */
const LIFT_MS = 2500

type Props = {
  rocket: Rocket
  guide: boolean
  say: (text: string, shown?: boolean) => Promise<boolean>
  onRocket: (rocket: Rocket) => void
  onGone: () => void
}

export function SpacePad({ rocket, guide, say, onRocket, onGone }: Props) {
  const [left, setLeft] = useState(COUNT_FROM)
  const [painted, setPainted] = useState(false)
  const later = useLater()
  const gone = left === 0

  const change = (part: keyof Rocket, all: readonly unknown[]) => () => {
    if (gone) return
    unlockAudio()
    sfx.pop()
    setPainted(true)
    onRocket({ ...rocket, [part]: (rocket[part] + 1) % all.length })
  }
  const press = () => {
    if (gone) return
    unlockAudio()
    count(left)
    setLeft(left - 1)
    if (left > 1) return void say(String(left))
    void say(SPACE_SAYS.up, true)
    liftOff()
    later(onGone, LIFT_MS)
  }
  return (
    <div className="space-place">
      <div className={`space-stage is-pad ${gone ? 'is-gone' : ''}`}>
        <div className="space-dusk" aria-hidden="true" />
        <PadLand />
        <div className="space-ship">
          <RocketArt rocket={rocket} fire={gone} />
          <button className="space-part is-nose" onClick={change('nose', NOSES)} aria-label="Another nose" />
          <button className="space-part is-pilot" onClick={change('pilot', PILOTS)} aria-label="Another pilot" />
          <button className="space-part is-paint" onClick={change('paint', PAINTS)} aria-label="Another colour">
            {guide && !painted && left === COUNT_FROM && <Hand className="space-hand" />}
          </button>
        </div>
        <div className="space-smoke" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <i key={n} />
          ))}
        </div>
      </div>
      <div className="space-row">
        <button className="space-count" onClick={press} disabled={gone} aria-label="Count down">
          <b key={left}>{gone ? '★' : left}</b>
          {((guide && painted && left === COUNT_FROM) || (left < COUNT_FROM && left > 0 && guide)) && (
            <Hand className="space-hand" />
          )}
        </button>
      </div>
    </div>
  )
}

/** The evening sky over a field, and the tower the rocket leans on. */
const PadLand = () => (
  <div className="space-padland" aria-hidden="true">
    <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="space-field">
      <path d="M0 40Q90 14 190 32T400 20V100H0Z" fill="#5f7fbf" />
      <path d="M0 62Q110 40 220 56T400 46V100H0Z" fill="#48a06c" />
      <path d="M0 80Q140 66 400 76V100H0Z" fill="#3a8a5c" />
    </svg>
    <svg viewBox="0 0 90 260" className="space-tower">
      <path
        d="M18 256V14H52V256M18 46L52 14M18 84L52 50M18 122L52 88M18 160L52 126M18 198L52 164M18 236L52 202"
        stroke="#d2584b"
        strokeWidth={6}
        fill="none"
      />
      <path d="M52 70H88M52 168H88" stroke="#8b93a8" strokeWidth={9} strokeLinecap="round" />
      <circle cx={35} cy={9} r={8} fill="#ffd449" className="space-lamp" />
    </svg>
    <i className="space-block" />
  </div>
)
