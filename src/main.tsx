import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { watchFingers } from './lib/fingers'
import { timeOnlyInSight } from './lib/session'
import { initSpeech } from './lib/speech'
import { quietWhenAway } from './lib/sfx'
import { getState, keepInStep } from './lib/store'
import { keepUpToDate } from './lib/update'
import './styles/app.css'

initSpeech()
quietWhenAway()
keepInStep()
timeOnlyInSight()
watchFingers()

// Keep the app available offline, and pick up new versions quietly.
keepUpToDate()

// Once she has stickers, ask the browser not to clear them away when it is short of room.
if (getState().stickers.length > 0) void navigator.storage?.persist?.().catch(() => {})

// A long press on a picture should do nothing, and two fingers should not zoom the page.
document.addEventListener('contextmenu', (event) => event.preventDefault())
document.addEventListener('gesturestart', (event) => event.preventDefault())
document.addEventListener('dragstart', (event) => event.preventDefault())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
