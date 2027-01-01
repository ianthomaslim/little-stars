/** The deck of her boat: who or what sails along, and what is being said. */
import { ARAH, ARAH_IDS, boxOf, isWarga, pathOf, PULAU, type Arah, type PulauId } from '../../data/nusantara'
import type { Voyage } from '../../games/pulau'
import { Icon } from '../Icon'
import { Mascot } from '../Mascot'
import { MuatanArt } from './MuatanArt'
import type { Talk } from './useVoyage'

/** An island by its outline alone, as in a picture that an animal has of its home. */
export function Outline({ id }: { id: PulauId }) {
  return (
    <svg className="pulau-outline" viewBox={boxOf(id)} aria-hidden="true">
      {PULAU[id].land.map((ring, i) => (
        <path key={i} d={pathOf(ring)} fill="#6aa84f" stroke="#3f7d2c" strokeWidth={0.2} />
      ))}
    </svg>
  )
}

const TURN: Record<Arah, number> = { utara: 0, timur: 90, selatan: 180, barat: 270 }
/** The points of the compass, with their first letters. The one that is asked for only shines when it is shown to her. */
function Compass({ shown }: { shown: Arah | null }) {
  return (
    <svg className="pulau-compass" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx={50} cy={50} r={47} fill="#fff6dd" stroke="#b98238" strokeWidth={4} />
      {ARAH_IDS.map((arah) => (
        <g key={arah} className={shown === arah ? 'shown' : ''}>
          <path
            d="M50 24l9 26H41Z"
            transform={`rotate(${TURN[arah]} 50 50)`}
            fill={shown === arah ? '#ffb92e' : arah === 'utara' ? '#e2533f' : '#4a8fd0'}
          />
          <text
            x={50 + ARAH[arah].dx * 36}
            y={50 - ARAH[arah].dy * 36 + 5.4}
            textAnchor="middle"
            className="pulau-letter"
          >
            {arah[0].toUpperCase()}
          </text>
        </g>
      ))}
      <circle cx={50} cy={50} r={5} fill="#fff" stroke="#b98238" strokeWidth={2} />
    </svg>
  )
}

type Props = {
  voyage: Voyage
  leg: number
  line: Talk | null
  talking: boolean
  helping: boolean
  happy: boolean
  onHear: () => void
}

export function Deck({ voyage, leg, line, talking, helping, happy, onHear }: Props) {
  const { kind, cargo, aboard, asks, letter, arah, to } = voyage
  const guest = aboard ? cargo[0] : null
  // What is said on an island is written there.
  const said = line?.where === 'deck' ? line : null
  const last = asks[asks.length - 1]
  return (
    <section className={`pulau-deck for-${kind}`}>
      <span
        className={`pulau-mate ${talking && said ? 'talks' : ''} ${happy ? 'glad' : ''} ${guest && !isWarga(guest) ? 'as-thing' : ''}`}
      >
        {guest ? <MuatanArt what={guest} /> : <Mascot mood={happy ? 'cheer' : 'happy'} />}
      </span>
      {letter ? (
        <button className="pulau-post" onClick={onHear} aria-label={`A letter: ${letter.text} Tap to hear it.`}>
          <span>{letter.text}</span>
          <i>
            <Icon name="speaker" />
          </i>
        </button>
      ) : (
        <button className="pulau-bubble" onClick={onHear} aria-label="Hear it again">
          <span key={(said ?? last).text}>{(said ?? last).text}</span>
        </button>
      )}
      {kind === 'bentuk' && (
        <span className="pulau-photo">
          <Outline id={to[0]} />
        </span>
      )}
      {kind === 'arah' && <Compass shown={helping && arah ? arah : null} />}
      {kind === 'dua' && (
        <span className="pulau-stops" aria-hidden="true">
          {to.map((id, i) => (
            <b key={i} className={i < leg || happy ? 'done' : i === leg ? 'now' : ''}>
              {i < leg || happy ? <Outline id={id} /> : i + 1}
            </b>
          ))}
        </span>
      )}
    </section>
  )
}
