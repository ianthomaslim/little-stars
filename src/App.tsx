import { useEffect, useState } from 'react'
import { goHome, resetToHome, useRoute } from './lib/router'
import { startSession } from './lib/session'
import { sfx, unlockAudio } from './lib/sfx'
import { speak } from './lib/speech'
import { getState, lockedBy, playerName } from './lib/store'
import { nowAt } from './lib/update'
import { Break } from './screens/Break'
import { Home } from './screens/Home'
import { Parents } from './screens/Parents'
import { Play } from './screens/Play'
import { Start } from './screens/Start'
import { Stickers } from './screens/Stickers'

export default function App() {
  const [started, setStarted] = useState(false)
  const [onBreak, setOnBreak] = useState(false)
  const route = useRoute()
  const playing = route.screen === 'play'

  // A new version waits until it does not interrupt anything.
  useEffect(() => nowAt(!started ? 'start' : playing && !onBreak ? 'playing' : 'between'), [started, playing, onBreak])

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
    case 'parents':
      return <Parents />
    default:
      return <Home />
  }
}
