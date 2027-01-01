/** The Sun and everything that goes around it. A tap, and the rocket is on its way. */
import type { CSSProperties } from 'react'
import { Hand } from '../components/Hand'
import { PlanetArt, StarArt } from './SpaceArt'
import { WORLD_IDS, WORLDS, type WorldId } from './space'

type Spot = { upright: [x: number, y: number]; lying: [x: number, y: number]; wide: number }
/** In hundredths of the stage, held upright and lying down. So near each other they are only in this picture. */
const SPOTS: Record<WorldId, Spot> = {
  mercury: { upright: [47, 9], lying: [15, 70], wide: 9 },
  venus: { upright: [79, 13], lying: [22, 26], wide: 13 },
  earth: { upright: [31, 27], lying: [31, 66], wide: 14 },
  moon: { upright: [56, 24], lying: [38.5, 28], wide: 8.5 },
  mars: { upright: [82, 33], lying: [46, 72], wide: 11 },
  jupiter: { upright: [32, 49], lying: [56.5, 37], wide: 27 },
  saturn: { upright: [70, 62], lying: [73, 70], wide: 22 },
  uranus: { upright: [26, 77], lying: [83, 26], wide: 17 },
  neptune: { upright: [72, 87], lying: [92, 68], wide: 17 },
}

type Props = { been: readonly WorldId[]; guide: boolean; onFly: (id: WorldId) => void }

export function SpaceMap({ been, guide, onFly }: Props) {
  const all = been.length === WORLD_IDS.length
  return (
    <div className="space-stage is-map">
      <div className="space-stars" aria-hidden="true" />
      <div className="space-orbits" aria-hidden="true" />
      <div className="space-sun" aria-hidden="true" />
      {all && <i className="space-comet" aria-hidden="true" />}
      {WORLD_IDS.map((id) => {
        const { upright, lying, wide } = SPOTS[id]
        return (
          <button
            key={id}
            className="space-world-pick"
            style={
              {
                '--x': `${upright[0]}%`,
                '--y': `${upright[1]}%`,
                '--lx': `${lying[0]}%`,
                '--ly': `${lying[1]}%`,
                '--w': wide,
              } as CSSProperties
            }
            onClick={() => onFly(id)}
            aria-label={WORLDS[id].name}
          >
            <span>
              <PlanetArt id={id} />
              {been.includes(id) && (
                <i className="space-been">
                  <StarArt />
                </i>
              )}
            </span>
            <b>{WORLDS[id].name.replace('The ', '')}</b>
            {guide && id === 'moon' && <Hand className="space-hand" />}
          </button>
        )
      })}
    </div>
  )
}
