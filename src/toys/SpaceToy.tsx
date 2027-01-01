/**
 * Space Trip: she paints a rocket, counts down, steers it between the stars and lands wherever she likes. Each place
 * has one thing that does something, a few true words about it, and jumps that are as high as they would be there.
 */
import { useRef, useState } from 'react'
import { TopBar } from '../components/TopBar'
import { calm, useAlive, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { markGuided, needsGuide } from '../lib/store'
import { useSay } from '../lib/talk'
import { keepToy, loadToy } from './keep'
import { SpaceFlight } from './SpaceFlight'
import { SpaceMap } from './SpaceMap'
import { SpacePad } from './SpacePad'
import { SpaceWorld } from './SpaceWorld'
import { tripOf, WORLD_IDS, WORLDS, type Rocket, type WorldId } from './space'
import type { ToyProps } from './types'
import { SPACE_CAUGHT, SPACE_SAYS } from './words'
import '../styles/space.css'

type Place = 'pad' | 'map' | 'way' | 'there'

export function SpaceToy({ onBack }: ToyProps) {
  const [{ been, rocket }, setTrip] = useState(() => tripOf(loadToy('space')))
  const [place, show] = useState<Place>('pad')
  const where = useRef<Place>('pad')
  const alive = useAlive()
  const [to, setTo] = useState<WorldId>('moon')
  const [guide, setGuide] = useState(() => needsGuide('space'))
  const { say, talking, caption } = useSay()

  const setPlace = (next: Place) => {
    where.current = next
    show(next)
  }
  const keep = (trip: { been: WorldId[]; rocket: Rocket }) => {
    setTrip(trip)
    keepToy('space', trip)
  }
  useMount(() => void say(SPACE_SAYS.pad))

  const map = () => {
    setPlace('map')
    void say(been.length === WORLD_IDS.length ? SPACE_SAYS.full : SPACE_SAYS.map)
  }
  const fly = (id: WorldId) => {
    unlockAudio()
    sfx.whoosh()
    setTo(id)
    // Without things that move there is nothing to steer: she is there at once.
    if (calm()) return land(id)
    setPlace('way')
    void say(SPACE_SAYS.way)
  }
  const land = (id: WorldId) => {
    if (!been.includes(id)) keep({ been: [...been, id], rocket })
    setPlace('there')
  }
  const there = (caught: number) => {
    if (caught === 0) return land(to)
    // Also when something else was said in between, unless she has turned back.
    void say(SPACE_CAUGHT[caught - 1], true).then(() => alive() && where.current === 'way' && land(to))
  }
  const back = () => {
    if (place !== 'way' && place !== 'there') return onBack()
    unlockAudio()
    sfx.tap()
    map()
  }
  const prompt =
    place === 'there'
      ? WORLDS[to].name
      : place === 'map'
        ? been.length === WORLD_IDS.length
          ? SPACE_SAYS.full
          : SPACE_SAYS.map
        : SPACE_SAYS[place]
  const again = () => {
    unlockAudio()
    void say(place === 'there' ? `${prompt}!` : prompt)
  }
  return (
    <div className="screen space">
      <TopBar back onHome={back} prompt={prompt} caption={caption} talking={talking} onReplay={again} />
      <main className="space-main">
        {place === 'pad' && (
          <SpacePad
            rocket={rocket}
            guide={guide}
            say={say}
            onRocket={(next) => keep({ been, rocket: next })}
            onGone={map}
          />
        )}
        {place === 'map' && <SpaceMap been={been} guide={guide} onFly={fly} />}
        {place === 'way' && <SpaceFlight key={to} to={to} rocket={rocket} guide={guide} onThere={there} />}
        {place === 'there' && (
          <SpaceWorld
            key={to}
            id={to}
            rocket={rocket}
            guide={guide}
            say={say}
            onFly={() => {
              unlockAudio()
              sfx.whoosh()
              markGuided('space')
              setGuide(false)
              map()
            }}
          />
        )}
      </main>
    </div>
  )
}
