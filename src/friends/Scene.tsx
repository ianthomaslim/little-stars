/** One scene on the screen: the stage, and the cards that she chooses from. */
import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { Hand } from '../components/Hand'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import type { Task } from '../games/friends'
import { calm } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import type { JobProps } from '../lib/task'
import { Mini } from './Mini'
import { Stage } from './Stage'
import { useScene } from './useScene'

const WIGGLE = [0, -4, 4, -3, 3, 0].map((turn) => ({ transform: `rotate(${turn}deg)` }))

/** The room around the stage. A tap beside everything is answered with a ring where the finger was. */
export function Room({ look, children }: { look: string; children: ReactNode }) {
  const [touch, setTouch] = useState({ x: 0, y: 0, turn: 0 })
  const touched = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest('button')) return
    unlockAudio()
    sfx.tap()
    const { left, top } = e.currentTarget.getBoundingClientRect()
    setTouch(({ turn }) => ({ x: e.clientX - left, y: e.clientY - top, turn: turn + 1 }))
  }
  return (
    <main className="friends-body">
      <div className={`friends-room ${look}`} onPointerDown={touched}>
        {children}
        {touch.turn > 0 && <i key={touch.turn} className="friends-touch" style={{ left: touch.x, top: touch.y }} />}
      </div>
    </main>
  )
}

export function Scene({ task, ...jobs }: { task: Task } & JobProps) {
  const scene = useScene(task, jobs)
  const { dealt, named, chosen, tried, lit, solved, asleep } = scene
  const cards = useRef<HTMLDivElement>(null)
  const choose = (at: number) => {
    if (!scene.choose(at) && !calm()) cards.current?.children[at]?.animate(WIGGLE, 360)
  }
  const look = `${dealt > 0 ? 'friends-asks' : ''} ${asleep ? 'friends-dozes' : ''}`

  return (
    <div className="screen friends">
      <TopBar prompt={task.say} {...scene.bar} />
      <Room look={look}>
        <section className="friends-show">
          <Stage place={task.place} actors={scene.actors} beat={scene.beat} waits={scene.waits} onTap={scene.onTap} />
          {solved && (
            <span className="friends-hearts" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <img key={i} src={emojiUrl('heart')} alt="" draggable={false} />
              ))}
            </span>
          )}
        </section>
        <section ref={cards} className={`friends-cards friends-of-${task.choices.length}`}>
          {task.choices.map(({ card, says }, i) => (
            <button
              key={i}
              className={`friends-card friends-${task.kind === 'words' ? 'words-card' : task.kind} ${i < dealt ? 'friends-dealt' : ''} ${named === i ? 'friends-named' : ''} ${chosen === i ? 'friends-chosen' : ''} ${tried.includes(i) ? 'friends-tried' : ''} ${(chosen !== null && chosen !== i) || (solved && i !== task.right) ? 'friends-rests' : ''} ${solved && i === task.right ? 'friends-kind' : ''}`}
              aria-label={says}
              disabled={i >= dealt}
              onClick={() => choose(i)}
            >
              <Mini line={card} />
              {tried.includes(i) && <img className="friends-cloud" src={emojiUrl('raincloud')} alt="" />}
              {lit === i && <Hand className="friends-hand" />}
            </button>
          ))}
        </section>
      </Room>
    </div>
  )
}
