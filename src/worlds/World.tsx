/** The place a game is played in: painted behind it, never in the way, and glad with her when an answer is right. */
import { useEffect, useState } from 'react'
import type { GameId } from '../data/games'
import { onCorrect } from '../lib/sfx'
import '../styles/worlds.css'
import { PLACES } from './places'

/** How long it is glad. */
const GLAD_MS = 1500

export function World({ game }: { game: GameId }) {
  const [glad, setGlad] = useState(0)
  const place = PLACES[game]

  useEffect(() => (place ? onCorrect(() => setGlad((n) => n + 1)) : undefined), [place])
  useEffect(() => {
    if (!glad) return
    const over = setTimeout(() => setGlad(0), GLAD_MS)
    return () => clearTimeout(over)
  }, [glad])

  if (!place) return null
  return (
    <div className={`world ${glad ? 'is-glad' : ''}`} style={{ background: place.sky }} aria-hidden="true">
      <svg className="world-ground" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice">
        {place.ground}
      </svg>
      {place.top && (
        <svg className="world-top" viewBox="0 0 1200 260" preserveAspectRatio="xMidYMin slice">
          {place.top}
        </svg>
      )}
    </div>
  )
}
