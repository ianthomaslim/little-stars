/** The cards under the wheel: alone or not, even or odd, a number, or a group of animals. */
import { Figure } from '../../books/Figure'
import type { Card } from '../../games/wheel'
import { unlockAudio } from '../../lib/sfx'
import { Hand } from '../Hand'
import { inPairs, mixedUp } from './places'

type Props = {
  cards: readonly Card[]
  /** They wait until the wheel is full. */
  asleep: boolean
  right: number | null
  wrong: number | null
  pointed: number | null
  /** The groups stand two by two. */
  paired: boolean
  onCard: (n: number) => void
}

const SAYS = { alone: 'One is alone', pairs: 'Everybody has a friend', even: 'even', odd: 'odd' } as const

/** A bench with two seats: both of them taken, or only one. */
const Seats = ({ alone }: { alone: boolean }) => (
  <span className="fair-seats">
    <span>
      <Figure who="rabbit" pose="stand" />
    </span>
    <span className={alone ? 'is-free' : ''}>{!alone && <Figure who="bear" pose="stand" />}</span>
  </span>
)

/** Up to nine of them: they stand in a heap, or two by two. */
function Group({ card, paired }: { card: Extract<Card, object>; paired: boolean }) {
  const { who, many } = card
  // In a card that is higher than it is wide there are three rows.
  const rows = Math.ceil(many / 2)
  const spots = paired
    ? inPairs(many).map((_, i) => ({
        x: i === many - 1 && many % 2 ? 0.5 : i % 2 ? 0.68 : 0.32,
        y: (Math.floor(i / 2) + 0.5) / rows,
      }))
    : mixedUp(many).map((_, i) => ({
        x: 0.2 + 0.3 * (i % 3) + (((i * 7) % 5) - 2) * 0.014,
        y: (Math.floor(i / 3) + 0.5) / Math.ceil(many / 3) + (((i * 5) % 3) - 1) * 0.05,
      }))
  return (
    <span className={`fair-group ${paired ? 'is-paired' : ''}`} style={{ ['--rows' as string]: Math.max(3, rows) }}>
      {spots.map(({ x, y }, i) => (
        <span
          key={i}
          className={paired && many % 2 && i === many - 1 ? 'is-alone' : ''}
          style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
        >
          <Figure who={who} pose="head" />
        </span>
      ))}
    </span>
  )
}

export function CardRow({ cards, asleep, right, wrong, pointed, paired, onCard }: Props) {
  return (
    <div className={`fair-cards of-${cards.length} ${typeof cards[0] === 'object' ? 'are-groups' : ''}`}>
      {cards.map((card, i) => (
        <button
          key={i}
          className={`fair-card ${card === 'even' || card === 'odd' ? 'has-word' : ''} ${asleep ? 'is-asleep' : ''} ${right === i ? 'is-right' : ''} ${wrong === i ? 'is-wrong' : ''}`}
          onClick={() => {
            unlockAudio()
            onCard(i)
          }}
          aria-disabled={asleep}
          aria-label={typeof card === 'object' ? `${card.many}` : typeof card === 'number' ? String(card) : SAYS[card]}
        >
          {typeof card === 'object' ? (
            <Group card={card} paired={paired} />
          ) : typeof card === 'number' ? (
            <b className="fair-digit">{card}</b>
          ) : card === 'alone' || card === 'pairs' ? (
            <Seats alone={card === 'alone'} />
          ) : (
            <>
              <Seats alone={card === 'odd'} />
              <b className="fair-word">{card}</b>
            </>
          )}
          {pointed === i && <Hand className="fair-points" />}
        </button>
      ))}
    </div>
  )
}
