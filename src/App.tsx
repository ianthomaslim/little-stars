import { useEffect, useState } from 'react'
import { goHome, resetToHome, useRoute } from './lib/router'
import { startSession } from './lib/session'
import { sfx, unlockAudio } from './lib/sfx'
import { speak } from './lib/speech'
import { getState, lockedBy, placeOpen, playerName } from './lib/store'
import { nowAt } from './lib/update'
import { Break } from './screens/Break'
import { Home } from './screens/Home'
import { Parents } from './screens/Parents'
import { Play } from './screens/Play'
import { Start } from './screens/Start'
import { StickerScene } from './screens/StickerScene'
import { Stickers } from './screens/Stickers'

export default function App() {
  const [started, setStarted] = useState(false)
  const [onBreak, setOnBreak] = useState(false)
  const route = useRoute()
  const playing = route.screen === 'play' || route.screen === 'scene'

  // A new version waits until it does not interrupt anything. In the grown-ups' area the app can be out of
  // sight because a file is being chosen, so that counts as being busy too.
  const busy = (playing && !onBreak) || route.screen === 'parents'
  useEffect(() => nowAt(!started ? 'start' : busy ? 'playing' : 'between'), [started, busy])

  if (!started) {
    const start = () => {
      // This tap is what allows sound: speak from inside it so phones let the voice through.
      unlockAudio()
      sfx.tap()
      void speak(`Hello ${playerName(getState())}! What shall we play?`)
      startSession()
      resetToHome()
      setStarted(true)
    }
    return <Start onStart={start} />
  }

  if (onBreak) {
    const resume = () => {
      startSession()
      setOnBreak(false)
      goHome()
    }
    return <Break onResume={resume} />
  }

  switch (route.screen) {
    case 'play':
      // A game that has not opened yet cannot be reached by its address either.
      if (lockedBy(getState(), route.game)) return <Home />
      return <Play key={route.game} game={route.game} onBreak={() => setOnBreak(true)} />
    case 'stickers':
      return <Stickers />
    case 'scene':
      if (!placeOpen(getState(), route.place)) return <Stickers />
      return <StickerScene key={route.place} place={route.place} onBreak={() => setOnBreak(true)} />
    case 'parents':
      return <Parents />
    default:
      return <Home />
  }
}
