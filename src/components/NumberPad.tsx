/** All the numbers to choose from, five in a row, so that the right one has to be known and not guessed. */
import { Hand } from './Hand'

type Props = {
  /** The pad goes from 1 to this. */
  to: number
  onPick: (n: number) => void
  asleep: boolean
  /** The number that lights up as help. */
  lit?: number | null
  /** With a hand pointing at it. */
  pointed?: boolean
  /** The last wrong one; `k` changes with every wrong tap, so that the same number can shake twice. */
  shaken?: { n: number; k: number } | null
  /** The right one, once it is found. */
  right?: number | null
}

export function NumberPad({ to, onPick, asleep, lit = null, pointed = false, shaken = null, right = null }: Props) {
  return (
    <div className="numpad-box">
      <div
        className={`numpad ${asleep ? 'asleep' : ''} ${right !== null ? 'solved' : ''}`}
        style={{ ['--rows' as string]: Math.ceil(to / 5) }}
      >
        {Array.from({ length: to }, (_, i) => i + 1).map((n) => (
          <button
            key={shaken?.n === n ? `${n}-${shaken.k}` : n}
            className={`numkey ${shaken?.n === n ? 'shake' : ''} ${lit === n ? 'lit' : ''} ${right === n ? 'right' : ''}`}
            onClick={() => onPick(n)}
          >
            {n}
            {pointed && lit === n && <Hand className="words-hand" />}
          </button>
        ))}
      </div>
    </div>
  )
}
