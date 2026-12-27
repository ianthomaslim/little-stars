/**
 * The title screen. Browsers stay silent until the first touch, so the big
 * play button is also what switches on the voice and sounds.
 */
import { Icon } from '../components/Icon'
import { Mascot } from '../components/Mascot'

export function Start({ onStart }: { onStart: () => void }) {
  return (
    <div className="screen start">
      <div className="start-sky" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <i key={i} />
        ))}
      </div>
      <Mascot mood="cheer" className="start-mascot" />
      <h1 className="start-title">Little Stars</h1>
      <button className="start-play" onClick={onStart} aria-label="Play">
        <Icon name="play" filled />
      </button>
    </div>
  )
}
