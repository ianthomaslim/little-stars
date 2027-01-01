/**
 * One letter, number or word on the misted window. She writes with her finger and lifts it, and if it can be read the
 * mist goes and there is somebody outside. If it cannot, she hears what it looks like instead; after the second time
 * the hand writes it for her, and she writes over the pale letter it leaves.
 */
import { useRef, useState } from 'react'
import { Figure } from '../../books/Figure'
import { AND_THEN, HOW, NO_DOT, SLOWLY, WRITE_OVER, whySay, type FogTask, type View } from '../../games/fog'
import { soundClip } from '../../data/sounds'
import { playLine, stopClips } from '../../lib/clips'
import { calm, useAlive, useMount } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps, type Say } from '../../lib/task'
import { scribbled, strokeLeft } from '../../tracing/following'
import type { Pt } from '../../tracing/geometry'
import { GLYPHS } from '../../tracing/glyphs'
import { boxOf, readAs, type Verdict } from '../../tracing/reading'
import { Icon } from '../Icon'
import { TopBar } from '../TopBar'
import { CardArt } from './CardArt'
import { Outside } from './Outside'
import { Pane, type PaneControls } from './Pane'

/** She has lifted her finger: if it is the letter already, there is no need to wait for more. */
const SOON_MS = 260
/** If it is not, she may not have finished. A letter that has more lines than she has drawn is given longer. */
const FINISHED_MS = 1700
const MORE_TO_COME_MS = 2700
/** When the dot is missing she gets time to put it there. */
const DOT_MS = 6000
/** Writing over the pale letter: the hand shows the line that is missing. */
const SHOW_AGAIN_MS = 3200
/** Her writing stays this long while she hears what it looks like. */
const LOOK_MS = 1500
/** ...and if the hand is to come, until it is there, but never longer than this. */
const HAND_COMES_MS = 7000
/** Between two letters of a word. */
const NEXT_LETTER_MS = 650

type Props = JobProps & { task: FogTask; view: View }

export function FogJob({ task, view, ...round }: Props) {
  const [done, setDone] = useState(0)
  /** The pale letter is there to write over. */
  const [over, setOver] = useState(task.kind === 'over')
  const [next, setNext] = useState(0)
  const [hidden, setHidden] = useState(false)
  const [inked, setInked] = useState(false)
  const [solved, setSolved] = useState(false)
  const pane = useRef<PaneControls>(null)
  const alive = useAlive()
  const s = useRef({
    ink: [] as Pt[][],
    /** Her finger is on the glass. */
    writing: false,
    /** Nothing can be written just now. */
    closed: false,
    over: task.kind === 'over',
    done: 0,
    dots: 0,
    timer: undefined as ReturnType<typeof setTimeout> | undefined,
  })
  const strokesOf = (at: number) => GLYPHS[task.write[at]].strokes
  // After the last letter there is none to write over.
  const strokes = done < task.write.length ? strokesOf(done) : null

  /** One thing is waited for at a time. */
  const soon = (fn: () => void, ms: number) => {
    clearTimeout(s.current.timer)
    s.current.timer = setTimeout(fn, ms)
  }
  useMount(() => {
    const now = s.current
    return () => {
      clearTimeout(now.timer)
      stopClips()
    }
  })

  const wipedOut = () => {
    s.current.ink = []
    s.current.dots = 0
    setInked(false)
    setNext(0)
    pane.current?.mist()
  }
  const writeOver = (on: boolean) => {
    s.current.over = on
    setOver(on)
  }

  /** The hand goes along what is missing, again and again, as long as nothing is written. */
  function pointLater() {
    soon(() => {
      const now = s.current
      if (!now.over || now.writing || now.closed) return
      const left = strokeLeft(strokesOf(now.done), now.ink)
      if (left < 0) return
      void pane.current?.show([strokesOf(now.done)[left]], false).then((through) => through && pointLater())
    }, SHOW_AGAIN_MS)
  }

  /** The hand writes it once, the mist comes back, and the letter stays there, pale. */
  async function showHow(say: Say) {
    const now = s.current
    clearTimeout(now.timer)
    const at = now.done
    now.closed = false
    wipedOut()
    writeOver(true)
    const told = say(HOW[task.write[at]], true)
    const through = await pane.current?.show(strokesOf(at), true)
    await told
    if (!through || !alive() || now.writing || now.closed) return
    pane.current?.mist()
    void say(WRITE_OVER, true)
    pointLater()
  }

  const playSound = () => {
    if (task.card.is === 'sound') void playLine([soundClip(task.card.letter), 600, soundClip(task.card.letter)])
  }

  const job = useJob(
    {
      key: task.key,
      say: task.say,
      guide: task.guide,
      asked: (say) => {
        const now = s.current
        if (task.kind === 'hear') playSound()
        if (task.kind === 'fade') setHidden(true)
        if (task.kind === 'over') pointLater()
        if (task.kind === 'meet' && now.ink.length === 0) void showHow(say)
      },
    },
    round,
    (say) => void showHow(say),
  )

  const written = () => {
    const now = s.current
    clearTimeout(now.timer)
    now.closed = true
    const { x, y, w, h } = boxOf(now.ink)
    const middle = { x: x + w / 2, y: y + h / 2 }
    if (now.done + 1 < task.write.length) {
      now.done++
      sfx.star()
      setDone(now.done)
      // What was shown was the letter before this one.
      job.goOn(AND_THEN, true)
      job.later(() => {
        now.closed = false
        writeOver(false)
        wipedOut()
        void job.say(AND_THEN)
        job.wait()
      }, NEXT_LETTER_MS)
      return
    }
    setDone(now.done + 1)
    setSolved(true)
    setInked(false)
    setHidden(false)
    pane.current?.clear(middle)
    stopClips()
    job.enjoy(task.right, 3200)
  }

  /** It cannot be read: her writing stays for a moment, then the glass mists over. */
  const notThat = (verdict: Verdict) => {
    const now = s.current
    now.closed = true
    setHidden(false)
    stopClips()
    // After the second time the hand comes, as soon as she has heard why.
    const stuck = job.now.current.tries + 1 >= 2
    void job.slip(whySay(task, task.write[now.done], verdict))
    job.later(
      () => {
        if (!now.closed || job.now.current.busy) return
        now.closed = false
        wipedOut()
      },
      stuck ? HAND_COMES_MS : LOOK_MS,
    )
  }

  const judge = (last: boolean) => {
    const now = s.current
    if (now.writing || now.closed || job.now.current.busy) return
    const wanted = task.write[now.done]
    const lines = strokesOf(now.done)
    if (now.over) {
      const left = strokeLeft(lines, now.ink)
      const wild = scribbled(lines, now.ink)
      if (left < 0 && !wild) return written()
      if (wild) {
        if (job.now.current.coaching || task.kind === 'meet') {
          void job.say(SLOWLY, true)
          wipedOut()
        } else notThat({ is: 'unclear' })
      }
      setNext(Math.max(0, wild ? 0 : left))
      pointLater()
      return
    }
    const verdict = readAs(wanted, now.ink)
    if (verdict.is === 'right') return written()
    if (!last) return
    if (verdict.is === 'nodot' && now.dots === 0) {
      now.dots++
      void job.say(NO_DOT, true)
      soon(() => judge(true), DOT_MS)
      return
    }
    notThat(verdict)
  }

  const onStart = () => {
    const now = s.current
    if (now.closed || job.now.current.busy) return false
    unlockAudio()
    clearTimeout(now.timer)
    job.rest()
    // The hand was still writing: its lines go, and hers begin.
    if (now.ink.length === 0) pane.current?.mist()
    pane.current?.away()
    now.writing = true
    now.ink.push([])
    setInked(true)
    if (task.kind === 'fade') setHidden(true)
    return true
  }
  const onPoint = (p: Pt) => s.current.ink[s.current.ink.length - 1].push(p)
  const onEnd = () => {
    const now = s.current
    now.writing = false
    const stroke = now.ink[now.ink.length - 1]
    if (Math.random() < 0.3 && !calm()) pane.current?.drip(stroke[stroke.length - 1])
    if (!job.now.current.coaching) job.wait()
    soon(() => {
      judge(false)
      if (now.over || now.closed || job.now.current.busy || now.dots > 0) return
      const more = now.ink.length < strokesOf(now.done).length
      soon(() => judge(true), more ? MORE_TO_COME_MS : FINISHED_MS)
    }, SOON_MS)
  }

  const sponge = () => {
    const now = s.current
    if (now.closed || now.writing || job.now.current.busy) return
    unlockAudio()
    clearTimeout(now.timer)
    sfx.whoosh()
    wipedOut()
    if (now.over) pointLater()
  }

  /** The card can be looked at again. Once is free: looking twice is how she learns it. */
  const peeks = useRef(0)
  const peek = () => {
    if (job.now.current.busy) return
    unlockAudio()
    if (task.card.is === 'sound') return playSound()
    if (!hidden) return job.bar.onReplay()
    sfx.flip()
    if (peeks.current++ > 0) job.helped()
    setHidden(false)
    job.later(() => {
      if (!job.now.current.busy) setHidden(true)
    }, 1800)
  }

  const replay = () => {
    if (task.kind !== 'hear') return job.bar.onReplay()
    if (job.now.current.busy) return
    unlockAudio()
    void job.say(job.now.current.ask).then((heard) => heard && playSound())
  }

  return (
    <div className="screen fog">
      <TopBar {...job.bar} onReplay={replay} prompt={task.text} />
      <main className={`fog-room ${solved ? 'sunny' : ''}`}>
        <div className="fog-side">
          <span className={`fog-mouse ${job.mood}`}>
            <Figure who="mouse" pose={solved ? 'cheer' : 'point'} wears="overalls-blue" />
          </span>
          <button
            className={`fog-card is-${task.card.is} ${hidden ? 'hidden' : ''}`}
            onClick={peek}
            aria-label={hidden ? 'Look at the card' : task.text}
          >
            <span className="fog-front">
              <CardArt card={task.card} done={done} />
            </span>
            <span className="fog-back">
              <Icon name="eye" />
            </span>
          </button>
          <i className="fog-shelf" />
        </div>
        <Pane
          ref={pane}
          pale={over && !solved ? strokes : null}
          next={next}
          label={solved ? task.right : 'The misted window'}
          onStart={onStart}
          onPoint={onPoint}
          onEnd={onEnd}
        >
          <Outside view={view} friend={task.friend} many={task.many} glad={solved} />
        </Pane>
        <button className={`fog-sponge ${inked && !solved ? 'on' : ''}`} onClick={sponge} aria-label="Wipe it off">
          <svg viewBox="0 0 60 44" aria-hidden="true">
            <rect x={4} y={10} width={52} height={30} rx={9} fill="#ffcf4a" />
            <path d="M4 28h52v3a9 9 0 0 1-9 9H13a9 9 0 0 1-9-9z" fill="#4fb3a5" />
            <g fill="#e5ac22">
              <circle cx={16} cy={18} r={2.6} />
              <circle cx={28} cy={22} r={2} />
              <circle cx={40} cy={17} r={2.8} />
              <circle cx={48} cy={23} r={1.8} />
            </g>
          </svg>
        </button>
      </main>
    </div>
  )
}
