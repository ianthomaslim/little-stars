/**
 * The end of the round: a page of the photo album. Everything she has compared is stuck in there, and in the big
 * picture she can change things herself. Twinkle says what has changed. A small photo becomes the big one.
 */
import { useRef, useState } from 'react'
import { PLACES, SCENES, type Place } from '../../data/twinScenes'
import {
  boxOf,
  nowSay,
  looksIn,
  TELLS,
  touchedAt,
  toysOf,
  type Looks,
  type Seen,
  type TwinsTask,
} from '../../games/twins'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useSay } from '../../lib/talk'
import { TopBar } from '../TopBar'
import { Card } from './PairJob'
import { Picture } from './Picture'
import { spotAt } from './places'
import { SceneArt } from './SceneArt'
import { useTouches } from './useTouches'

/** So many things are changed, and then it is enough. */
const TURNS = 9
/** If she would rather not. */
const QUIET_MS = 8000

type Props = { tasks: readonly TwinsTask[]; marks: (boolean | null)[]; onHome: () => void; onDone: () => void }

/** Everything that belongs there, as it usually is. */
const whole = (place: Place): Looks => Object.fromEntries(SCENES[place].things.map(({ id }) => [id, {}]))

/** What is on a small photo: the place, the twins, or the two letters. */
function Photo({ task }: { task: TwinsTask }) {
  if (task.form === 'pair') return <Card task={task} at={task.answers[0]} />
  if (task.form === 'sign')
    return (
      <b className="twins-two-signs">
        {task.here[task.at]} {task.there[task.at]}
      </b>
    )
  return <SceneArt place={task.place} looks={looksIn(task, 'there')} />
}

export function Album({ tasks, marks, onHome, onDone }: Props) {
  // The last one she has looked at, or any, when there were only monsters, kites or letters.
  const [place, setPlace] = useState<Place>(() => {
    const last = tasks[tasks.length - 1]
    return 'place' in last ? last.place : PLACES[Math.floor(Math.random() * PLACES.length)]
  })
  const [looks, setLooks] = useState<Looks>(() => whole(place))
  /** Which of them she has found already: the others twinkle. */
  const [tried, setTried] = useState<readonly string[]>([])
  const touches = useTouches(place)
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const now = useRef({ n: 0, quiet: 0, over: false, turns: {} as Record<string, number> })
  const toys = toysOf(place)

  const end = () => {
    if (now.current.over || !alive()) return
    now.current.over = true
    onDone()
  }
  /** Nobody has touched anything for a while. */
  const quiet = (ms: number) => {
    const mine = ++now.current.quiet
    later(() => mine === now.current.quiet && end(), ms)
  }
  const tell = (words: string, ms = QUIET_MS) => {
    now.current.quiet++
    void say(words, true).then((current) => current && quiet(ms))
  }

  const touch = (x: number, y: number, reach: number) => {
    unlockAudio()
    const s = now.current
    const seen: Seen = {
      place,
      looks,
      changes: toys.map(({ thing, kind }) => ({ thing: thing.id, kind, here: 0, there: 1 })),
    }
    const touched = touchedAt(seen, x, y, reach)
    if (s.over || s.n >= TURNS) {
      // The book is closing. Things still play.
      if (touched) touches.does('thing' in touched ? touched.thing : toys[touched.change].thing.id, 'trick')
      return
    }
    if (!touched) {
      touches.puffs([x, y])
      sfx.tap()
      return quiet(QUIET_MS)
    }
    if ('thing' in touched) {
      touches.does(touched.thing, 'trick')
      return quiet(QUIET_MS)
    }
    // A thing with two things to change takes them in turn: its hat, and then its place.
    const { thing } = toys[touched.change]
    const its = toys.filter((toy) => toy.thing === thing)
    const turn = (s.turns[thing.id] = (s.turns[thing.id] ?? -1) + 1)
    const { kind } = its[turn % its.length]
    const value = looks[thing.id][kind] ? 0 : 1
    const n = ++s.n
    setLooks({ ...looks, [thing.id]: { ...looks[thing.id], [kind]: value } })
    setTried((old) => [...old, thing.id])
    touches.does(thing.id, 'trick')
    tell(nowSay(thing, kind, value), n >= TURNS ? 900 : QUIET_MS)
  }

  /** Another photo is the big one now. */
  const take = (task: TwinsTask) => {
    unlockAudio()
    const s = now.current
    if (s.over || s.n >= TURNS) return
    sfx.shutter()
    if ('place' in task && task.place !== place) {
      s.turns = {}
      setPlace(task.place)
      setLooks(whole(task.place))
      setTried([])
    }
    quiet(QUIET_MS)
  }

  useMount(() => {
    sfx.win()
    tell(TELLS.album)
  })

  return (
    <div className="screen twins">
      <TopBar
        marks={marks}
        onHome={onHome}
        talking={talking}
        caption={caption}
        prompt={TELLS.album}
        onReplay={() => {
          unlockAudio()
          tell(TELLS.album)
        }}
      />
      <main className="twins-room is-album">
        <section className="twins-page">
          <div className={`twins-spread ${'place' in tasks[0] ? `of-${tasks.length}` : 'of-cards'}`}>
            <Picture key={place} label="The big picture" place={place} looks={looks} onTouch={touch}>
              <SceneArt place={place} looks={looks} busy={touches.busy} />
              {toys
                .filter(
                  ({ thing }, i) => !tried.includes(thing.id) && toys.findIndex((toy) => toy.thing === thing) === i,
                )
                .map(({ thing }) => (
                  <span key={thing.id} className="twins-sparkle" style={spotAt(boxOf(thing, looks[thing.id]))}>
                    <i />
                  </span>
                ))}
            </Picture>
            <div className="twins-photos">
              {tasks.map((task) => (
                <button
                  key={task.key}
                  className={`twins-photo ${'place' in task && task.place === place ? 'now' : ''}`}
                  onClick={() => take(task)}
                  aria-label={'place' in task ? `The photo ${SCENES[task.place].says}` : 'A photo'}
                >
                  <Photo task={task} />
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
