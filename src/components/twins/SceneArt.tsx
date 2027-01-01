/** One picture of Spot the Difference, drawn from what is known about it: what is there, and how it looks. */
import type { Place } from '../../data/twinScenes'
import { SCENES } from '../../data/twinScenes'
import { boxOf, type Look, type Looks } from '../../games/twins'
import { BEACH } from './Beach'
import { BEDROOM } from './Bedroom'
import { FARM } from './Farm'
import { KITCHEN } from './Kitchen'
import { PARTY } from './Party'
import { PLAYGROUND } from './Playground'
import { SEA } from './Sea'
import type { PlaceArt } from './paints'
import { STREET } from './Street'
import type { Busy } from './tricks'

const ART: Record<Place, PlaceArt> = {
  kitchen: KITCHEN,
  beach: BEACH,
  playground: PLAYGROUND,
  bedroom: BEDROOM,
  farm: FARM,
  sea: SEA,
  party: PARTY,
  street: STREET,
}

type Props = {
  place: Place
  looks: Looks
  busy?: Busy
}

const STILL: Busy = {}

export function SceneArt({ place, looks, busy = STILL }: Props) {
  const { Back, Front, things } = ART[place]
  return (
    <svg className="twins-scene" viewBox="0 0 300 200" aria-hidden="true" focusable="false">
      <Back />
      {SCENES[place].things.map((thing) => {
        const look: Look | undefined = looks[thing.id]
        if (!look || look.gone) return null
        const [x, y, w, h] = boxOf(thing, look)
        const across = w / thing.box[2]
        // Everything is drawn looking to the left.
        const place = look.way
          ? `translate(${x + w} ${y}) scale(${-across} ${h / thing.box[3]})`
          : `translate(${x} ${y}) scale(${across} ${h / thing.box[3]})`
        const now = busy[thing.id]
        return (
          <g key={thing.id} data-thing={thing.id} transform={place}>
            <g
              key={now?.n ?? 0}
              className={now ? (now.does === 'no' ? 'twins-no' : `twins-${thing.trick}`) : undefined}
            >
              {things[thing.id]?.({
                tone: look.tone ?? 0,
                count: look.count ?? 0,
                state: look.state ?? 0,
                spot: look.spot ?? 0,
              })}
            </g>
          </g>
        )
      })}
      {Front && (
        <g data-thing="front">
          <Front />
        </g>
      )}
    </svg>
  )
}
