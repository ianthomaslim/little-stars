/**
 * What she has found out in this round: a photo of each experiment, pegged
 * on a line on the wall. They hang wherever the set leaves enough of the wall
 * free, and at the end they all hang there together.
 */
import { useContext, type CSSProperties, type ReactNode } from 'react'
import { emojiUrl } from '../data/emoji'
import type { Task } from '../games/lab'
import { Album } from './album'
import { Car } from './Car'
import { noises } from './noises'
import { Blot } from './Paint'
import { PlantPot } from './Plant'
import { Poke } from './Poke'
import { ThingArt } from './Things'

/** What is heard when a photo is tapped: the sound of the place where it was taken. */
const SOUNDS = {
  tank: noises.bob,
  sand: noises.thud,
  magnet: () => noises.clink(),
  ramp: () => noises.rolling(0.7),
  sun: noises.dripping,
  snow: noises.freezing,
  mouse: noises.murmur,
  mix: noises.whirl,
  dark: noises.click,
  plant: noises.growing,
  high: noises.tweet,
  low: noises.hum,
}

/** What is in the photo, and where it was taken, for what is behind it. */
function shot(task: Task): { place: keyof typeof SOUNDS; art: ReactNode } {
  switch (task.kind) {
    case 'try':
      return {
        place: task.set === 'tank' && !task.does[task.right] ? 'sand' : task.set,
        art: <ThingArt thing={task.things[task.right]} />,
      }
    case 'guess':
      return { place: task.floats ? 'tank' : 'sand', art: <ThingArt thing={task.thing} /> }
    case 'race':
      return { place: 'ramp', art: <Car coat={task.lanes[task.right].car} /> }
    case 'mix':
      return { place: 'mix', art: <Blot colour={task.choices[task.right]} /> }
    case 'make':
      return { place: 'mix', art: <Blot colour={task.wanted} /> }
    case 'shadow':
      return { place: 'dark', art: <img src={emojiUrl(task.animals[task.right])} alt="" draggable={false} /> }
    case 'torch':
    case 'fit':
      return { place: 'dark', art: <img src={emojiUrl(task.animal)} alt="" draggable={false} /> }
    case 'need':
    case 'pots':
      return { place: 'plant', art: <PlantPot health="strong" wet /> }
    case 'glasses':
      return {
        place: task.want === 'highest' ? 'high' : 'low',
        art: <img src={emojiUrl(task.want === 'highest' ? 'bird' : 'bear')} alt="" draggable={false} />,
      }
  }
}

const PEGS = ['#ff6b78', '#ffa23f', '#ffd23f', '#5ecb6b', '#4aa8f0', '#a678ea']

type Props = {
  marks: readonly (boolean | null)[]
  /** The one that is being tried now: its photo is new when it gets there. */
  current: number
}

export function Photos({ marks, current }: Props) {
  const tasks = useContext(Album)
  return (
    <div className="lab-wall">
      <div className="lab-line">
        {tasks.map((task, i) => {
          const { place, art } = shot(task)
          return (
            <span
              key={i}
              className="lab-hook"
              style={{ '--tilt': `${[-3, 2, -1.5, 3, -2, 1.5][i % 6]}deg` } as CSSProperties}
            >
              {(marks[i] ?? null) !== null && (
                <Poke label={`Photo ${i + 1}`} sound={SOUNDS[place]}>
                  <span className={`lab-photo ${i === current ? 'new' : ''}`}>
                    <span className={`lab-shot by-${place}`}>{art}</span>
                  </span>
                </Poke>
              )}
              <i style={{ background: PEGS[i % PEGS.length] }} />
            </span>
          )
        })}
      </div>
    </div>
  )
}
