/**
 * Two pictures, almost the same. She touches what is different, in either of them: a ring goes round it in both, and
 * Twinkle says what it is like here, and what it is like there.
 */
import { useRef, useState } from 'react'
import { SCENES, thingOf } from '../../data/twinScenes'
import {
  differSay,
  lookSay,
  looksIn,
  moreSay,
  placeIn,
  sameSay,
  TELLS,
  touchedAt,
  type SceneTask,
} from '../../games/twins'
import { calm } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps, type Say } from '../../lib/task'
import { useNap } from '../../lib/talk'
import { TopBar } from '../TopBar'
import { Lens, Picture, Pointer, Puff, Ring, Spotlight } from './Picture'
import { partOf, underGlass, wander, type At } from './places'
import { SceneArt } from './SceneArt'
import { useSnap } from './useSnap'
import { useTouches } from './useTouches'

/** Nothing answers for a moment after one that is the same, and for longer after tapping everywhere. */
const NAP_MS = 1500
const REST_MS = 2000
/** After so many rests she is shown the way: tapping has not helped. */
const RESTS = 3
/** The lens stays so long at each place on its way. */
const WANDER_MS = 1050
/** After two that are the same she first looks there by herself, and then the lens comes. */
const LOOK_MS = 4200

const SIDES = ['here', 'there'] as const

type Props = JobProps & { task: SceneTask }

export function SpotJob({ task, ...props }: Props) {
  const { snapped, round } = useSnap(props)
  const { place, changes } = task
  const [found, setFound] = useState<number[]>([])
  /** The one that is being talked about. */
  const [told, setTold] = useState<number | null>(null)
  const [lens, setLens] = useState<At | null>(null)
  const [shown, setShown] = useState(false)
  const [part, setPart] = useState<string | null>(null)
  const [resting, setResting] = useState(false)
  const nap = useNap()
  const touches = useTouches(place)
  const s = useRef({
    found: [] as number[],
    over: false,
    telling: false,
    show: 0,
    /** In a picture with many differences a few wrong ones are free, and so is one look through the lens with five. */
    free: Math.floor(changes.length / 2),
    lens: changes.length >= 5 ? 1 : 0,
    slipped: false,
    lead: false,
    /** The lens is on its way: who asks for it once more does not send it back. */
    coming: false,
    rests: 0,
  })

  const job = useJob(
    { key: task.key, say: task.say, guide: task.guide, always: true, asked: () => s.current.telling || nap.wake() },
    round,
    (say) => void together(say),
  )
  const left = () => changes.map((_, i) => i).filter((i) => !s.current.found.includes(i))

  const pause = (ms: number) => new Promise<void>((resolve) => job.later(resolve, ms))

  /** The lens wanders over both pictures at the same time, and stays over something that is different. */
  async function together(say: Say) {
    const now = s.current
    if (now.coming) return
    const show = ++now.show
    const gone = () => now.over || show !== now.show
    const aim = left()[0]
    setShown(false)
    nap.wake()
    if (now.lead) {
      now.lead = false
      await pause(LOOK_MS)
      if (gone()) return
    }
    setPart(null)
    now.coming = true
    const way = wander(task, aim)
    if (calm()) setLens(way[way.length - 1])
    else
      for (const at of way) {
        setLens(at)
        sfx.swish()
        await pause(WANDER_MS)
        if (gone()) return
      }
    now.coming = false
    setShown(true)
    void say(TELLS.lens, true)
  }

  /** What is said and shown about the last one goes away. */
  const clear = () => {
    s.current.show++
    s.current.lead = false
    s.current.coming = false
    setLens(null)
    setShown(false)
    setPart(null)
  }

  const find = (at: number) => {
    const now = s.current
    const { thing } = changes[at]
    clear()
    touches.fine()
    now.rests = 0
    now.found = [...now.found, at]
    now.telling = true
    setFound(now.found)
    setTold(at)
    nap.sleep(Infinity)
    touches.does(thing, 'trick')
    const words = differSay(thingOf(place, thing), changes[at])
    const helped = job.now.current.coaching
    // The first look through the lens in a big picture costs nothing.
    if (helped && now.lens > 0) {
      now.lens--
      if (!now.slipped) job.forgive()
    }
    if (left().length === 0) {
      now.over = true
      return job.enjoy(words, 3000)
    }
    sfx.chime(now.found.length)
    job.goOn(moreSay(left().length), true)
    void job.say(words, true).then(() => {
      if (!job.alive()) return
      now.telling = false
      setTold(null)
      // Who has just been shown one does not have to wait so long for the next.
      job.wait(helped ? 1 : 0)
      nap.wake()
      void job.say(moreSay(left().length))
    })
  }

  /** They are the same, here and there. */
  const same = (id: string | null) => {
    const now = s.current
    const why = id ? sameSay(thingOf(place, id)) : TELLS.nothing
    nap.sleep(NAP_MS)
    if (now.free > 0) {
      now.free--
      sfx.puff()
      job.wait()
      void job.say(why, true)
      return
    }
    now.slipped = true
    if (job.now.current.tries === 0) {
      void job.slip(why, sfx.puff)
      return
    }
    // The second time her eye is led to where there is something.
    const where = partOf(task, left()[0])
    now.lead = true
    setPart(where)
    void job.slip(lookSay(place, where), sfx.puff)
  }

  /** Tapping everywhere: everything rests for a moment. */
  const rest = (asleep: boolean) => {
    const now = s.current
    setResting(true)
    nap.sleep(REST_MS)
    job.later(() => setResting(false), REST_MS)
    sfx.whoosh()
    if (!asleep) job.wait()
    const rests = ++now.rests
    void job.say(TELLS.slowly, true).then(() => {
      if (rests === RESTS && !now.over && !now.telling && !job.now.current.coaching && job.alive()) job.bar.onShowMe()
    })
  }

  const touch = (x: number, y: number, reach: number) => {
    unlockAudio()
    const now = s.current
    const touched = touchedAt(task, x, y, reach)
    const under = lens && shown && underGlass(lens, x, y)
    const change = under ? left()[0] : touched && 'change' in touched ? touched.change : -1
    const thing = change >= 0 ? changes[change].thing : touched && 'thing' in touched ? touched.thing : null
    // What has a ring already does its trick again.
    if (thing && now.found.includes(change)) return touches.does(thing, 'trick')
    const asleep = nap.dozing()
    if (change >= 0 && !asleep) return find(change)
    touches.puffs([x, y])
    if (thing) touches.does(thing, 'no')
    if (now.over || now.telling || resting) return sfx.tap()
    // The lens is there, and shows the way.
    if (job.now.current.coaching) return sfx.tap()
    if (touches.hasty()) return rest(asleep)
    if (asleep) return sfx.tap()
    same(thing)
  }

  /** While it is said what is different, nothing else is asked or shown. */
  const quiet = told !== null
  return (
    <div className="screen twins">
      <TopBar
        {...job.bar}
        prompt={task.text}
        onReplay={() => quiet || job.bar.onReplay()}
        onShowMe={() => quiet || job.bar.onShowMe()}
      />
      <main className={`twins-room ${nap.asleep ? 'asleep' : ''} ${found.length === changes.length ? 'solved' : ''}`}>
        <section className={`twins-two ${changes.length > 1 ? 'with-pips' : ''} ${resting ? 'resting' : ''}`}>
          {SIDES.map((side) => (
            <Picture
              key={side}
              label={side === 'here' ? 'The first picture' : 'The second picture'}
              className={`${side} ${quiet ? 'told' : ''} ${snapped ? 'snapped' : ''}`}
              place={place}
              looks={looksIn(task, side)}
              onTouch={touch}
            >
              <SceneArt place={place} looks={looksIn(task, side)} busy={touches.busy} />
              {part && <Spotlight key={part} box={SCENES[place].parts[part].box} />}
              {found.map((at) => (
                <Ring key={at} box={placeIn(task, at, side)} quiet={quiet && told !== at} />
              ))}
              {touches.puff && <Puff key={touches.puff.n} at={touches.puff.at} />}
              {lens && <Lens at={lens} place={place} looks={looksIn(task, side)} />}
              {lens && shown && side === 'here' && <Pointer at={lens} />}
            </Picture>
          ))}
          {changes.length > 1 && (
            <span className="twins-pips" role="img" aria-label={`${found.length} of ${changes.length}`}>
              {changes.map((change, i) => (
                <i key={change.thing} className={i < found.length ? 'on' : ''} />
              ))}
            </span>
          )}
        </section>
      </main>
    </div>
  )
}
