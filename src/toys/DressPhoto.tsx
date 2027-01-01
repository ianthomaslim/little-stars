/** Dressing Up: a photo of somebody, the place and the weather, as one picture that can be kept. */
import type { Ref } from 'react'
import { Dressed } from './DressArt'
import { frameOf, type Mood } from './dressfit'
import { Falling, PlaceArt } from './DressPlaces'
import { isOutside, type Friend, type Look, type Place, type Weather } from './dressup'

const WIDTH = 480
const HEIGHT = 600

type Props = { who: Friend; look: Look; mood: Mood; place: Place; weather: Weather; ref?: Ref<SVGSVGElement> }

export function DressPhoto({ who, look, mood, place, weather, ref }: Props) {
  const { x, y, width, height } = frameOf(who, look.worn)
  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      className="dressup-photo-art"
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      aria-hidden="true"
    >
      <svg width={WIDTH} height={HEIGHT} viewBox="0 0 600 600" preserveAspectRatio="xMidYMax slice">
        <PlaceArt place={place} weather={weather} />
        {isOutside(place) && <Falling weather={weather} />}
      </svg>
      <svg
        x={12}
        y={16}
        width={WIDTH - 24}
        height={HEIGHT - 32}
        viewBox={`${x} ${y} ${width} ${height}`}
        preserveAspectRatio="xMidYMax meet"
      >
        <Dressed who={who} {...look} mood={mood} />
      </svg>
    </svg>
  )
}
