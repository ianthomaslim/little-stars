/**
 * Dino Dig: something is hidden in the sand. She brushes it away with a finger, puts the bones together, and the
 * dinosaur comes alive, calls, eats and moves into her park. Nobody can lose, and nothing waits for her to come back.
 */
import { useEffect, useRef, useState } from 'react'
import { TopBar } from '../components/TopBar'
import { useAlive, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { markGuided, needsGuide } from '../lib/store'
import { useSay } from '../lib/talk'
import { DigSite } from './DigSite'
import { DinoBuild } from './DinoBuild'
import { DinoMeet } from './DinoMeet'
import { DinoPark } from './DinoPark'
import { DINO_IDS, DINOS, dinosOf, nextDino, type DinoId } from './dinos'
import { keepToy, loadToy } from './keep'
import type { ToyProps } from './types'
import { BONE_NAMES, DINO_SAYS } from './words'
import '../styles/dinos.css'

type Place = 'park' | 'dig' | 'build' | 'meet'

export function DinoToy({ onBack }: ToyProps) {
  const [found, setFound] = useState<DinoId[]>(() => dinosOf(loadToy('dinos')))
  const [who, setWho] = useState<DinoId>(() => nextDino(found, null, Math.random))
  // The first time there is no park yet: she starts in the sand.
  const [place, setPlace] = useState<Place>(found.length > 0 ? 'park' : 'dig')
  const [born, setBorn] = useState(false)
  const [guide] = useState(() => needsGuide('dinos'))
  const { say, talking, caption } = useSay()
  const alive = useAlive()
  const at = useRef(place)
  useEffect(() => {
    at.current = place
  }, [place])

  useMount(() => {
    if (found.length > 0) return void say(DINO_SAYS.park)
    void say(DINO_SAYS.first).then((through) => through && say(DINO_SAYS.dig))
  })

  const park = () => {
    unlockAudio()
    sfx.tap()
    setPlace('park')
    void say(DINO_SAYS.park)
  }
  const dig = () => {
    unlockAudio()
    sfx.whoosh()
    setWho(nextDino(found, who, Math.random))
    setPlace('dig')
    void say(DINO_SAYS.dig)
  }
  const meet = (id: DinoId) => {
    unlockAudio()
    sfx.tap()
    setBorn(false)
    setWho(id)
    setPlace('meet')
  }
  const out = (piece: keyof typeof BONE_NAMES, all: boolean) => {
    const named = say(BONE_NAMES[piece], true)
    if (!all) return
    // The last one is looked at for a moment, and then they all go to the bench.
    void named
      .then(() => alive() && say(DINO_SAYS.all, true))
      .then(() => {
        // She may have gone back to the park meanwhile.
        if (!alive() || at.current !== 'dig') return
        setPlace('build')
        void say(DINO_SAYS.build)
      })
  }
  const built = () => {
    markGuided('dinos')
    const all = found.includes(who) ? found : [...found, who]
    setFound(all)
    keepToy('dinos', { found: all })
    setBorn(true)
    setPlace('meet')
  }

  const back = () => {
    if (place === 'park' || found.length === 0) return onBack()
    park()
  }
  const prompt =
    place === 'dig'
      ? DINO_SAYS.dig
      : place === 'build'
        ? DINO_SAYS.build
        : place === 'meet'
          ? DINOS[who].name
          : found.length === DINO_IDS.length
            ? DINO_SAYS.full
            : DINO_SAYS.park
  const again = () => {
    unlockAudio()
    void say(place === 'meet' ? `${prompt}!` : prompt)
  }
  return (
    <div className="screen dinos">
      <TopBar back onHome={back} prompt={prompt} caption={caption} talking={talking} onReplay={again} />
      <main className="dino-main">
        {place === 'park' && <DinoPark found={found} onMeet={meet} onDig={dig} />}
        {place === 'dig' && <DigSite key={who} id={who} guide={guide} onFound={out} />}
        {place === 'build' && (
          <DinoBuild key={who} id={who} guide={guide} say={(text, shown) => void say(text, shown)} onBuilt={built} />
        )}
        {place === 'meet' && <DinoMeet key={`${who}-${born}`} id={who} born={born} say={say} onPark={park} />}
      </main>
    </div>
  )
}
