/**
 * One little scene from its beginning to its end: what happens is told, there is a question, and the cards are dealt
 * one by one. What she chooses is played on the stage. If it was not a good idea, everybody sees how that feels, and
 * then everything goes back to where it was, to be tried another way.
 */
import { useRef, useState } from 'react'
import type { Task } from '../games/friends'
import { useAlive, useLater } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { useIdle, useNap } from '../lib/talk'
import { useJob, type JobProps, type Say } from '../lib/task'
import { change, rewind, stageOf, type Beat } from './script'
import { soundsOf } from './sounds'

/** How long there is at least to look at what has changed, and for what takes its time. */
const BEAT_MS = 1500
const SLOW_MS = 2700
/** What answers a tap is over sooner. */
const TAPPED_MS = 800
/** Between two sentences. */
const BREATH_MS = 260
/** With something to tap on the stage and nothing done: when the hand comes, and when it does it itself. */
const HAND_MS = 3200
const ITSELF_MS = 6000
/** After a choice that did not help, the others sleep this long. */
const SLEEP_MS = 1500

export function useScene(task: Task, round: JobProps) {
  const nap = useNap()
  const nudge = useIdle()
  const later = useLater()
  const alive = useAlive()
  const [stage, setStage] = useState(() => ({ actors: stageOf(task.start), beat: 0 }))
  /** How many of the cards have been dealt, and which one is being named. */
  const [dealt, setDealt] = useState(0)
  const [named, setNamed] = useState<number | null>(null)
  const [chosen, setChosen] = useState<number | null>(null)
  const [tried, setTried] = useState<readonly number[]>([])
  const [waits, setWaits] = useState<{ name: string; pointed: boolean } | null>(null)
  const [solved, setSolved] = useState(false)
  const now = useRef({
    actors: stage.actors,
    /** Something is being played, and nothing can be chosen. */
    plays: true,
    /** Each telling and each dealing has a number: one that is not the last any more stops. */
    telling: 0,
    dealing: 0,
    dealt: 0,
    tried: [] as readonly number[],
    tapped: null as (() => void) | null,
  })

  const sleep = (ms: number) => new Promise<void>((resolve) => later(resolve, ms))

  const show = (actors: typeof stage.actors) => {
    soundsOf(now.current.actors, actors)
    now.current.actors = actors
    setStage(({ beat }) => ({ actors, beat: beat + 1 }))
  }

  /** Waits until she has tapped it. The hand comes to help, and in the end it happens by itself. */
  const tapOn = (name: string) =>
    new Promise<void>((resolve) => {
      const done = () => {
        nudge.rest()
        now.current.tapped = null
        setWaits(null)
        resolve()
      }
      now.current.tapped = done
      setWaits({ name, pointed: false })
      nudge.watch(() => {
        setWaits({ name, pointed: true })
        nudge.watch(done, ITSELF_MS)
      }, HAND_MS)
    })

  /** Plays one thing after the other. False when it has been overtaken by something else. */
  const tell = async (say: Say, beats: readonly Beat[]): Promise<boolean> => {
    const mine = ++now.current.telling
    const over = () => !alive() || now.current.telling !== mine
    for (const [says, changes, tap] of beats) {
      if (tap) await tapOn(tap)
      if (over()) return false
      const actors = change(now.current.actors, changes)
      show(actors)
      const slow = actors.some(({ act }) => act === 'slow')
      await Promise.all([says && say(says, true), sleep(slow ? SLOW_MS : tap ? TAPPED_MS : BEAT_MS)])
      if (over()) return false
      await sleep(BREATH_MS)
      if (over()) return false
    }
    return true
  }

  /** The cards come one by one, and each is named. */
  const deal = async (say: Say): Promise<boolean> => {
    const mine = ++now.current.dealing
    const over = () => !alive() || now.current.dealing !== mine || now.current.plays
    for (const [i, { says }] of task.choices.entries()) {
      if (i >= now.current.dealt) {
        now.current.dealt = i + 1
        setDealt(i + 1)
        sfx.flip()
      }
      setNamed(i)
      await Promise.all([say(says), sleep(650)])
      if (over()) return false
    }
    setNamed(null)
    return true
  }

  const job = useJob(
    {
      key: task.key,
      say: task.say,
      guide: `friends:${task.kind}`,
      before: async (say) => {
        now.current.plays = true
        now.current.actors = stageOf(task.start)
        // A moment to see who is there.
        await sleep(500)
        if (await tell(say, task.story)) now.current.plays = false
      },
      asked: (say) => {
        void deal(say).then((through) => {
          if (!through) return
          nap.wake()
          job.wait()
        })
      },
    },
    round,
    (say) => {
      const show = async () => {
        if (now.current.dealt < task.choices.length && !(await deal(say))) return
        now.current.dealing++
        setNamed(null)
        nap.wake()
        remind(say)
      }
      void show()
    },
  )

  /** Done together: the hand points at it, and every now and then she hears it again. */
  function remind(say: Say, more = 2) {
    void say(task.hint, true)
    if (more > 0) nudge.watch(() => remind(say, more - 1), 14000)
  }

  /** May this card be chosen at the moment? While it is done together, only the right one may. */
  const can = (at: number): boolean => {
    const { busy, coaching } = job.now.current
    if (busy || now.current.plays || nap.dozing() || now.current.tried.includes(at)) return false
    return !coaching || at === task.right
  }

  const play = async (at: number) => {
    const { then } = task.choices[at]
    const before = now.current.actors
    const [last, changes] = then[then.length - 1]
    const through = await tell(job.say, then.slice(0, -1))
    if (!through) return
    setChosen(null)
    if (at === task.right) {
      setSolved(true)
      show(change(now.current.actors, changes))
      job.enjoy(last)
      return
    }
    show(rewind(now.current.actors, before))
    now.current.tried = [...now.current.tried, at]
    setTried(now.current.tried)
    now.current.plays = false
    // After the second one they sleep until the way is shown.
    nap.sleep(job.now.current.tries === 0 ? SLEEP_MS : Infinity)
    await job.slip(last, sfx.whoosh)
    if (!now.current.plays && !job.now.current.busy) nap.wake()
  }

  /** She has tapped a card. False when it cannot be chosen now: then it only wiggles. */
  const choose = (at: number): boolean => {
    unlockAudio()
    if (!can(at)) {
      sfx.tap()
      return false
    }
    now.current.plays = true
    nap.sleep(Infinity)
    nudge.rest()
    job.rest()
    setNamed(null)
    setChosen(at)
    sfx.pop()
    void play(at)
    return true
  }

  return {
    ...stage,
    dealt,
    named,
    chosen,
    tried,
    waits,
    solved,
    choose,
    onTap: () => now.current.tapped?.(),
    /** The card the hand points at. */
    lit: job.coaching && dealt === task.choices.length && named === null && chosen === null ? task.right : null,
    asleep: nap.asleep && chosen === null && !solved,
    bar: {
      ...job.bar,
      onReplay: () => {
        // A story is heard to its end.
        if (now.current.plays) sfx.tap()
        else job.bar.onReplay()
      },
      onShowMe: () => {
        unlockAudio()
        if (now.current.tapped) setWaits((one) => one && { ...one, pointed: true })
        if (now.current.plays) sfx.tap()
        else job.bar.onShowMe()
      },
    },
  }
}
