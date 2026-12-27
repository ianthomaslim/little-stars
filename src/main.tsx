import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App'
import { initSpeech } from './lib/speech'
import './styles/app.css'

initSpeech()

// Keep the app available offline, and pick up new versions quietly.
registerSW({ immediate: true })

// A long press on a picture should do nothing, and two fingers should not zoom the page.
document.addEventListener('contextmenu', (event) => event.preventDefault())
document.addEventListener('gesturestart', (event) => event.preventDefault())
document.addEventListener('dragstart', (event) => event.preventDefault())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
