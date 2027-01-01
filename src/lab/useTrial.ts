/**
 * Trying something out: she chooses, it is sent on its way, and the world
 * gives the answer. This is what all the sets of the lab share: what may be
 * tapped and when, and what is said of it afterwards. What it looks like is
 * up to each set.
 */
import { useRef, useState } from 'react'
import { NEWS, SEE_NOW } from '../games/lab'
import { yes } from '../games/phrases'
import { sfx, unlockAudio } from '../lib/sfx'
import { useIdle, useNap } from '../lib/talk'
import { useJob, type JobProps, type Say } from '../lib/task'

/** After a guess that did not come true, the others sleep this long. */
const SLEEP = 1500
/** With the hand showing and nothing done: when the hint is said again, and how many times. */
const HINT_AGAIN = 14000
const HINTS = 2

export type Trial = { at: number; /** On its way, or being tried out. */ phase: 'way' | 'test' }

type Plan = {
  task: { key: string; say: string; hint: string }
  /** The first one in this set is done together. */
  guide: string
  right: number
  /** What is said of each one when it has been tried. */
  fact: (at: number) => string
  /** How long it is on its way, and how long the trying takes. */
  way?: number
  takes: (at: number) => number
  onWay?: (at: number) => void
  onTest?: (at: number) => void
  /** Whichever she chooses, the experiment shows it all. Then she only has to tap what she sees. */
  shows?: boolean
  /** What happens once it has come true, and how long there is to enjoy it. */
  onRight?: () => void
  joy?: number
  /** What follows when the question has been heard, before the answers wake up. */
  asked?: (say: Say) => Promise<unknown>
}

export function useTrial(plan: Plan, round: JobProps) {
  const { task, right, way = 0, shows = false } = plan
  const nap = useNap()
  const nudge = useIdle()
  const [trial, setTrial] = useState<Trial | null>(null)
  /** Those that have been tried, and it was not so. */
  const [tried, setTried] = useState<readonly number[]>([])
  const [shown, setShown] = useState(false)
  const [solved, setSolved] = useState(false)
  const now = useRef({ running: false, shown: false, tried: [] as readonly number[] })

  const hint = (say: Say, more = HINTS) => {
    void say(task.hint, true)
    if (more > 0) nudge.watch(() => hint(say, more - 1), HINT_AGAIN)
  }
  const job = useJob(
    {
      key: task.key,
      say: task.say,
      guide: plan.guide,
      asked: (say) => {
        if (plan.asked) void plan.asked(say).then(() => now.current.running || nap.wake())
        else nap.wake()
      },
    },
    round,
    (say) => {
      nap.wake()
      hint(say)
    },
  )

  const verdict = (at: number) => {
    now.current.running = false
    now.current.shown = shows
    setShown(shows)
    setTrial(null)
    if (at === right) {
      setSolved(true)
      nap.sleep(Infinity)
      plan.onRight?.()
      job.enjoy(`${yes(Math.random)} ${plan.fact(at)}`, plan.joy)
      return
    }
    now.current.tried = [...now.current.tried, at]
    setTried(now.current.tried)
    // After the second one they sleep until she has heard why, and then the way is shown.
    nap.sleep(job.now.current.tries === 0 ? SLEEP : Infinity)
    void job.slip(`${NEWS} ${plan.fact(at)}${shows ? ` ${SEE_NOW}` : ''}`).then(() => {
      if (!now.current.running && !job.now.current.busy) nap.wake()
    })
  }

  /** May it be tapped at this moment? While it is done together, only the right one may. */
  const can = (at: number): boolean => {
    const { busy, coaching } = job.now.current
    if (busy || now.current.running || nap.dozing()) return false
    return !now.current.tried.includes(at) && (!coaching || at === right)
  }

  /** She has chosen. False when it cannot be tried now: then it only wiggles. */
  const pick = (at: number): boolean => {
    unlockAudio()
    if (!can(at)) {
      sfx.tap()
      return false
    }
    nudge.rest()
    if (now.current.shown) {
      sfx.tap()
      verdict(at)
      return true
    }
    now.current.running = true
    nap.sleep(Infinity)
    job.rest()
    setTrial({ at, phase: 'way' })
    plan.onWay?.(at)
    job.later(() => {
      setTrial({ at, phase: 'test' })
      plan.onTest?.(at)
    }, way)
    job.later(() => verdict(at), way + plan.takes(at))
    return true
  }

  return {
    ...job,
    trial,
    tried,
    shown,
    solved,
    can,
    pick,
    asleep: nap.asleep && !trial && !solved,
    /** The one the hand points at. */
    lit: job.coaching && !trial ? right : null,
    bar: {
      ...job.bar,
      onShowMe: () => {
        // In the middle of an experiment there is something better to look at.
        if (now.current.running) sfx.tap()
        else job.bar.onShowMe()
      },
    },
  }
}

export type Trying = ReturnType<typeof useTrial>
