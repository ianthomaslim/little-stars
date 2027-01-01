/** A little picture on a card: a stage on which nothing moves. */
import { useMemo } from 'react'
import { ActorArt } from './ActorArt'
import { stageOf } from './script'
import { placeOf } from './shape'

export function Mini({ line }: { line: string }) {
  const actors = useMemo(() => stageOf(line), [line])
  return (
    <span className="friends-mini">
      {actors.map((actor) => (
        <span key={actor.name} className="friends-actor" style={placeOf(actor)}>
          <span>
            <span className={actor.flip ? 'friends-turned' : ''}>
              <ActorArt actor={actor} />
            </span>
          </span>
        </span>
      ))}
    </span>
  )
}
