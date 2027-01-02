import { useEffect, useState } from 'react'
import { GAMES } from './data/games'
import { playLine } from './lib/clips'
import { settle } from './lib/fingers'
import { nextUp } from './lib/journey'
import { goHome, resetToHome, useRoute } from './lib/router'
import { breakDue, openSession, startSession } from './lib/session'
import { sfx, unlockAudio } from './lib/sfx'
import { speak } from './lib/speech'
import { festiveToday, getState, placeOpen, playerName } from './lib/store'
import { nowAt } from './lib/update'
import { Break } from './screens/Break'
import { Home } from './screens/Home'
import { Parents } from './screens/Parents'
import { Play } from './screens/Play'
import { Start } from './screens/Start'
import { StickerScene } from './screens/StickerScene'
import { Stickers } from './screens/Stickers'
import { Toy } from './screens/Toy'
import { ToyBox } from './screens/ToyBox'

export default function App() {
  const [started, setStarted] = useState(false)
  const [onBreak, setOnBreak] = useState(false)
  const route = useRoute()
  const playing = route.screen === 'play' || route.screen === 'scene' || route.screen === 'toy'

  // A new version waits until it does not interrupt anything. In the grown-ups' area the app can be out of
  // sight because a file is being chosen, so that counts as being busy too.
  const busy = (playing && !onBreak) || route.screen === 'parents'
  useEffect(() => nowAt(!started ? 'start' : busy ? 'playing' : 'between'), [started, busy])

  if (!started) {
    const start = () => {
      // This tap is what allows sound: speak from inside it so phones let the voice through.
      unlockAudio()
      settle()
      sfx.tap()
      openSession()
      // Closed in the middle of a break, and opened again.
      if (breakDue()) {
        resetToHome()
        setOnBreak(true)
        setStarted(true)
        return
      }
      const name = playerName(getState())
      const today = festiveToday()
      void speak(
        today
          ? `${today.title}, ${name}! ${today.invite}`
          : `Hello ${name}! Let's play ${GAMES[nextUp(getState())].say}!`,
      ).then((heard) => {
        // And once more as people here say it, unless she has gone on already.
        if (heard && today) void playLine([today.own.clip])
      })
      resetToHome()
      setStarted(true)
    }
    return <Start onStart={start} />
  }

  if (onBreak) {
    const resume = () => {
      startSession()
      settle()
      setOnBreak(false)
      goHome()
    }
    return <Break onResume={resume} />
  }

  switch (route.screen) {
    case 'play':
      return <Play key={route.game} game={route.game} onBreak={() => setOnBreak(true)} />
    case 'stickers':
      return <Stickers />
    case 'scene':
      if (!placeOpen(getState(), route.place)) return <Stickers />
      return <StickerScene key={route.place} place={route.place} onBreak={() => setOnBreak(true)} />
    case 'toys':
      return <ToyBox />
    case 'toy':
      return <Toy key={route.toy} toy={route.toy} onBreak={() => setOnBreak(true)} />
    case 'parents':
      return <Parents />
    default:
      return <Home />
  }
}
