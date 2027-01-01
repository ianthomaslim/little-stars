/** All those she has found, walking about. A tap, and one of them comes to her. */
import type { CSSProperties } from 'react'
import { Hand } from '../components/Hand'
import { LivingArt } from './DinoArt'
import { DinoLand, MoundArt } from './DinoLand'
import { DINO_IDS, DINOS, type DinoId } from './dinos'

type Props = {
  found: readonly DinoId[]
  onMeet: (id: DinoId) => void
  onDig: () => void
}

export function DinoPark({ found, onMeet, onDig }: Props) {
  return (
    <div className="dino-meet">
      <div className="dino-stage is-park">
        <DinoLand lake />
        {DINO_IDS.filter((id) => found.includes(id)).map((id) => (
          <button
            key={id}
            className={`dino-walker at-${id}`}
            style={{ '--n': DINO_IDS.indexOf(id) } as CSSProperties}
            onClick={() => onMeet(id)}
            aria-label={DINOS[id].name}
          >
            <span>
              <LivingArt id={id} className="is-walking" />
            </span>
          </button>
        ))}
      </div>
      <div className="dino-row">
        <span className="dino-count" aria-label={`${found.length} of ${DINO_IDS.length}`}>
          {DINO_IDS.map((id) => (
            <i key={id} className={found.includes(id) ? 'is-found' : ''} />
          ))}
        </span>
        <button className="dino-dig" onClick={onDig} aria-label="Dig in the sand">
          <MoundArt />
          {found.length < 2 && (
            <span className="dino-point">
              <Hand />
            </span>
          )}
        </button>
      </div>
    </div>
  )
}
