/**
 * Look and remember: one picture, a curtain in front of it, and then something has changed. She touches what it is,
 * and sees once more how it was before, and how it is now.
 */
import { useRef, useState } from 'react'
import { thingOf } from '../../data/twinScenes'
import { changedSay, looksIn, placeIn, TELLS, touchedAt, type SceneTask } from '../../games/twins'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps, type Say } from '../../lib/task'
import { useNap } from '../../lib/talk'
import { TopBar } from '../TopBar'
import { Lens, Picture, Pointer, Puff, Ring } from './Picture'
import { lensOver, underGlass, type At } from './places'
import { SceneArt } from './SceneArt'
import { Twinkle } from './Twinkle'
import { useSnap } from './useSnap'
import { useTouches } from './useTouches'

/** So long she looks at the picture, once she has been told to. */
const LEARN_MS = 4500
/** The curtain closes, or opens. */
const CURTAIN_MS = 850
const NAP_MS = 1500
const REST_MS = 2000
/** After so many rests she is shown the way: tapping has not helped. */
const RESTS = 3
/** How it was before is shown for so long. */
const BEFORE_MS = 1900

type Props = JobProps & { task: SceneTask }

export function BeforeJob({ task, ...props }: Props) {
  const { snapped, round } = useSnap(props)
  const { place, changes } = task
  const [change] = changes
  /** learn: she looks at it. shut: the curtain is closed. ask: something has changed. */
  const [scene, setScene] = useState<'learn' | 'shut' | 'ask'>('learn')
  const [view, setView] = useState<'here' | 'there'>('here')
  const [solved, setSolved] = useState(false)
  const [lens, setLens] = useState<At | null>(null)
  const [shown, setShown] = useState(false)
  const [resting, setResting] = useState(false)
  const nap = useNap()
  const touches = useTouches(place)
  const s = useRef({ over: false, show: 0, coming: false, rests: 0 })

  const job = useJob(
    { key: task.key, say: task.say, guide: task.guide, always: true, before: story, asked: () => nap.wake() },
    round,
    (say) => void together(say),
  )
  const pause = (ms: number) => new Promise<void>((resolve) => job.later(resolve, ms))

  async function story(say: Say) {
    await say(TELLS.remember, true)
    await pause(LEARN_MS)
    setScene('shut')
    sfx.swish()
    await pause(CURTAIN_MS)
    setView('there')
    sfx.tinkle(4)
    await say(TELLS.change, true)
    setScene('ask')
    sfx.swish()
    await pause(CURTAIN_MS)
  }

  /** How it was before, how it is now, and then the lens goes where something has changed. */
  async function together(say: Say) {
    const now = s.current
    // It is being shown already: who asks once more does not begin it afresh.
    if (now.coming) return
    now.coming = true
    const show = ++now.show
    const gone = () => now.over || show !== now.show
    nap.wake()
    setShown(false)
    setLens(null)
    setView('here')
    await Promise.all([say(TELLS.again, true), pause(BEFORE_MS)])
    if (gone()) return
    setView('there')
    sfx.pop()
    await pause(900)
    if (gone()) return
    setLens(lensOver(task, 0))
    sfx.swish()
    await pause(700)
    if (gone()) return
    now.coming = false
    setShown(true)
    void say(TELLS.lens, true)
  }

  const find = () => {
    const now = s.current
    now.over = true
    now.show++
    nap.sleep(Infinity)
    setLens(null)
    setShown(false)
    setSolved(true)
    setView('here')
    job.enjoy(changedSay(thingOf(place, change.thing), change), 3600)
    job.later(() => {
      setView('there')
      touches.does(change.thing, 'trick')
    }, BEFORE_MS)
  }

  const touch = (x: number, y: number, reach: number) => {
    unlockAudio()
    const now = s.current
    const touched = touchedAt(
      scene === 'learn' ? { ...task, looks: looksIn(task, 'here'), changes: [] } : task,
      x,
      y,
      reach,
    )
    const right = (lens && underGlass(lens, x, y)) || (!!touched && 'change' in touched)
    const thing = right ? change.thing : touched && 'thing' in touched ? touched.thing : null
    if (scene === 'shut') return sfx.tap()
    // While she learns it by heart she may play with it.
    if (scene === 'learn') return thing ? touches.does(thing, 'trick') : sfx.tap()
    if (now.over) return right ? touches.does(change.thing, 'trick') : sfx.tap()
    const asleep = nap.dozing()
    if (right && !asleep) return find()
    touches.puffs([x, y])
    if (thing) touches.does(thing, 'no')
    if (resting || job.now.current.coaching) return sfx.tap()
    if (touches.hasty()) {
      setResting(true)
      nap.sleep(REST_MS)
      job.later(() => setResting(false), REST_MS)
      sfx.whoosh()
      if (!asleep) job.wait()
      const rests = ++now.rests
      void job.say(TELLS.slowly, true).then(() => {
        if (rests === RESTS && !now.over && !job.now.current.coaching && job.alive()) job.bar.onShowMe()
      })
      return
    }
    if (asleep) return sfx.tap()
    nap.sleep(NAP_MS)
    void job.slip(TELLS.asBefore, sfx.puff)
  }

  const learning = scene !== 'ask'
  const looks = looksIn(task, view)
  return (
    <div className="screen twins">
      <TopBar
        {...job.bar}
        prompt={learning ? TELLS.remember : task.text}
        onReplay={() => (learning ? scene === 'learn' && void job.say(TELLS.remember) : job.bar.onReplay())}
        onShowMe={() => learning || job.bar.onShowMe()}
      />
      <main className={`twins-room ${nap.asleep ? 'asleep' : ''} ${solved ? 'solved' : ''}`}>
        <section className={`twins-two one ${resting ? 'resting' : ''}`}>
          <Picture
            label="The picture"
            className={`theatre ${snapped ? 'snapped' : ''}`}
            place={place}
            looks={looks}
            onTouch={touch}
          >
            {/* Both of them lie on top of each other, so that only what has changed is seen to change. */}
            <SceneArt place={place} looks={looksIn(task, 'here')} busy={touches.busy} />
            <span className={`twins-over ${view === 'there' ? 'on' : ''}`}>
              <SceneArt place={place} looks={looksIn(task, 'there')} busy={touches.busy} />
            </span>
            {solved && <Ring key={view} box={placeIn(task, 0, view)} />}
            {touches.puff && <Puff key={touches.puff.n} at={touches.puff.at} />}
            {lens && <Lens at={lens} place={place} looks={looks} />}
            {lens && shown && <Pointer at={lens} />}
          </Picture>
          <span className={`twins-curtain ${scene === 'shut' ? 'shut' : ''}`} aria-hidden="true">
            <i />
            <i />
            <b>?</b>
          </span>
          <Twinkle with="wand" mood={solved || scene === 'shut' ? 'cheer' : 'happy'} casts={scene === 'shut'} />
        </section>
      </main>
    </div>
  )
}
