/**
 * What the games made of five little jobs share (Fair Shares, Tick Tock):
 * the stars along the top, asking, waiting, doing a new kind of job together,
 * and what follows when it is right or wrong.
 *
 * Each job is a component of its own, put on screen afresh with a new `key`,
 * so that nothing of the last one is left behind.
 */
import { useRef, useState } from 'react'
import { useAlive, useLater, useMount } from './hooks'
import { buzz, sfx, unlockAudio } from './sfx'
import { markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from './store'
import { useIdle, useSay } from './talk'

/** With nothing done: what to do again, then doing it together. */
const IDLE_MS = [13000, 15000]
/** This many wrong ones in a round, and it was guessing: no stars for that. */
const WILD = 6
/** Small fingers tap twice: the second tap on something wrong is no second mistake. */
export const TWICE_MS = 600
/** The first time, if the opening words were cut short: how soon the hand comes anyway. */
const FIRST_SHOW_MS = 5000

export type Say = ReturnType<typeof useSay>['say']

/** How a job tells the round what happened. */
export type JobProps = {
  index: number
  marks: (boolean | null)[]
  onHome: () => void
  /** Handed over wrong. */
  onWrong: () => void
  /** It is right: `alone` when she needed no help. */
  onRight: (alone: boolean) => void
  /** The cheering is over: the next one, or the end of the round. */
  onNext: () => void
}

/** The round: which job is on, and the stars so far. */
export function useJobs(count: number, onHome: () => void, onFinish: (result: RoundResult) => void): JobProps {
  const [index, setIndex] = useState(0)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => Array.from({ length: count }, () => null))
  const now = useRef({ marks, wrong: 0 })

  const finish = () => {
    const clean = now.current.marks.filter(Boolean).length
    const wild = now.current.wrong >= WILD
    onFinish({
      asked: count,
      firstTry: clean,
      stars: wild ? 0 : clean,
      wild,
      outcome: outcomeFor(count, clean),
      earned: !wild && clean * 5 >= count * 3,
    })
  }

  return {
    index,
    marks,
    onHome,
    onWrong: () => now.current.wrong++,
    onRight: (alone) => {
      now.current.marks = now.current.marks.map((m, i) => (i === index ? alone : m))
      setMarks(now.current.marks)
    },
    onNext: () => (index + 1 < count ? setIndex(index + 1) : finish()),
  }
}

type Job = {
  /** Tracks what it is about, so that it comes back while it is shaky. */
  key: string
  /** Said to begin with, and again when nothing happens. */
  say: string
  /** The first job with this mark is done together. */
  guide: string
  /** What comes before the question: a little story, for one. */
  before?: (say: Say) => Promise<unknown>
  /** What follows when it has been asked, unless it is done together: waking the answers, for one. */
  asked?: (say: Say) => void
  /** It follows every time the question is heard, and not only the first time. */
  always?: boolean
}

/** One job: `coach` sets it up to be done together. */
export function useJob(
  { key, say: opening, guide, before, asked, always }: Job,
  round: JobProps,
  coach: (say: Say) => void,
) {
  const [mood, setMood] = useState<'wait' | 'happy' | 'no'>('wait')
  /** Doing it together: a hand shows what to tap, and nothing else answers. */
  const [coaching, setCoaching] = useState(false)
  const talk = useSay()
  const { say } = talk
  const { watch, rest } = useIdle()
  const later = useLater()
  const alive = useAlive()
  const now = useRef({
    clean: true,
    firstTime: false,
    coaching: false,
    busy: false,
    /** `asked` has had its turn. */
    followed: false,
    tries: 0,
    wrongAt: -Infinity,
    ask: opening,
  })

  const wait = (stage = 0, ms = IDLE_MS[Math.min(stage, IDLE_MS.length - 1)]) => {
    watch(() => {
      const s = now.current
      if (s.busy || s.coaching) return
      if (stage >= 1) {
        together()
        return
      }
      void say(s.ask).then(heardIt)
      wait(stage + 1)
    }, ms)
  }

  function together() {
    const s = now.current
    if (s.busy) return
    rest()
    if (!s.firstTime) s.clean = false
    s.coaching = true
    setCoaching(true)
    setMood('wait')
    coach(say)
  }

  /** What follows once the question has been heard to its end, also when the speaker was tapped on the way there. */
  function heardIt(current: boolean) {
    const s = now.current
    if (!current || s.firstTime || s.coaching || s.busy || (s.followed && !always)) return
    s.followed = true
    asked?.(say)
  }

  const begin = () => {
    const s = now.current
    void say(opening).then((current) => {
      if (!alive() || s.coaching) return
      if (!s.firstTime) heardIt(current)
      else if (current) together()
      // The opening words were cut short (the speaker was tapped): it is still shown, a little later.
      else wait(1, FIRST_SHOW_MS)
    })
    if (!s.firstTime) wait()
  }

  useMount(() => {
    now.current.firstTime = needsGuide(guide)
    if (!before) {
      begin()
      return
    }
    let gone = false
    void before(say).then(() => gone || begin())
    return () => {
      gone = true
    }
  })

  /** It is right, and something is still to be seen before the cheer: no more help and no more asking from here on. */
  const settle = () => {
    now.current.busy = true
    rest()
  }

  /** It is right: a cheer, and the words for it. */
  const enjoy = (words: string, ms = 2600) => {
    const s = now.current
    s.busy = true
    rest()
    s.coaching = false
    setCoaching(false)
    setMood('happy')
    round.onRight(s.clean || s.firstTime)
    if (s.firstTime) markGuided(guide)
    else recordItem(key, !s.clean)
    sfx.correct()
    buzz()
    const pause = new Promise<void>((resolve) => later(resolve, ms))
    void Promise.all([say(words, true), pause]).then(() => later(round.onNext, 500))
  }

  /** It is wrong: she hears why, and after the second time they do it together. */
  const slip = (why: string, sound: () => unknown = sfx.wrong) => {
    const s = now.current
    const at = performance.now()
    if (at - s.wrongAt < TWICE_MS) return Promise.resolve(false)
    s.wrongAt = at
    if (!s.firstTime) s.clean = false
    s.tries++
    round.onWrong()
    setMood('no')
    sound()
    later(() => {
      if (!now.current.busy) setMood('wait')
    }, 1600)
    const stuck = s.tries >= 2
    if (!stuck) wait()
    return say(why, true).then((current) => {
      if (stuck && alive() && !now.current.busy) {
        if (current) together()
        else if (!now.current.coaching) wait(1)
      }
      return current
    })
  }

  /** She has asked for a hint, and goes on by herself. */
  const helped = () => {
    if (!now.current.firstTime) now.current.clean = false
  }

  /** That help was free: in a big picture with many things to find, one look at where to look is no less hers. */
  const forgive = () => {
    now.current.clean = true
  }

  /** The second half of the same job: another question, with its own two tries. `alone`: what was done together is over. */
  const goOn = (ask: string, alone = false) => {
    rest()
    if (alone) {
      now.current.coaching = false
      setCoaching(false)
    }
    now.current.tries = 0
    now.current.ask = ask
  }

  /** For the bar at the top. */
  const bar = {
    marks: round.marks,
    current: round.index,
    onHome: round.onHome,
    caption: talk.caption,
    talking: talk.talking,
    onReplay: () => {
      if (now.current.busy) return
      unlockAudio()
      void say(now.current.ask).then(heardIt)
    },
    onShowMe: () => {
      unlockAudio()
      together()
    },
  }
  return { now, mood, coaching, say, wait, rest, later, alive, settle, enjoy, slip, helped, forgive, goOn, bar }
}
