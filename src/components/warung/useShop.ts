/**
 * What all jobs in the shop share. First somebody there says something in Bahasa, and then Twinkle asks in English:
 * `useJob` does the asking, the help and the stars, and this puts the voices of the shop in front of it.
 */
import { useRef, useState } from 'react'
import { clipOf, COUNTED, countSay, SAYS, type Spoken } from '../../data/warung'
import { HELPS, spokenIn, type WarungTask } from '../../games/warung'
import { clipsOn, hasClip, loadLines } from '../../lib/clips'
import { useAlive, useMount } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useClips } from '../../lib/talk'
import { useJob, type JobProps, type Say } from '../../lib/task'
import type { Mood } from './People'

const nameOf = ({ clip, text }: Spoken): string => clip ?? clipOf(text)
/** What belongs to no task in particular. */
const ALWAYS = [SAYS.hitung, SAYS.bel, SAYS.pas, SAYS.nahPas, SAYS.betul, SAYS.pintar]

/** Between two that speak one after the other. */
const BREATH_MS = 160
/** Where there is nothing to be heard, the words stay up for about a reading. */
const readingMs = (text: string) => 500 + text.length * 34
/** The sound for it has been heard already, before the explaining. */
const SILENT = () => () => {}
const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export type ShopJobProps = JobProps & { task: WarungTask; /** How far the day has gone. */ hour: number }

export function useShop(task: WarungTask, round: JobProps, coach: (say: Say) => void) {
  const clips = useClips()
  const alive = useAlive()
  /** What was said last in the shop, and whether it is still being said. */
  const [line, setLine] = useState<Spoken | null>(null)
  const [speaking, setSpeaking] = useState(false)
  const [face, setFace] = useState<Mood | null>(null)
  /** Nothing can be chosen until the first question has been heard in Bahasa. */
  const [awake, setAwake] = useState(false)
  /** It is right: what was explained before is over, and is no longer to be read either. */
  const [settled, setSettled] = useState(false)
  const now = useRef({
    turn: 0,
    /** Lets Twinkle ask, when the shop has spoken. Gone once she has. */
    begin: null as (() => void) | null,
    asks: task.asks,
    awake: false,
    /** The turn in which the question is asked in Bahasa. It is being asked for as long as nobody else has spoken since. */
    asking: -1,
    /** Something is being counted or explained. */
    busy: false,
    over: false,
  })

  // So that nobody in the shop has to think before they speak.
  useMount(() => loadLines([[...spokenIn(task), ...ALWAYS, ...COUNTED.map(countSay)].map(nameOf).filter(hasClip)]))

  const wake = () => {
    now.current.awake = true
    setAwake(true)
  }
  const hush = () => {
    now.current.turn++
    clips.hush()
    setSpeaking(false)
  }

  /** One after the other. True when all of it has been said, and nothing else came between. */
  async function tell(list: readonly Spoken[]): Promise<boolean> {
    const mine = ++now.current.turn
    const mineStill = () => alive() && mine === now.current.turn
    setSpeaking(true)
    for (const one of list) {
      setLine(one)
      const name = nameOf(one)
      const heard = clipsOn() && hasClip(name)
      await clips.tell(heard ? [name, BREATH_MS] : [])
      if (!heard && mineStill()) await pause(readingMs(one.text))
      if (!mineStill()) return false
    }
    setSpeaking(false)
    return true
  }

  const job = useJob(
    {
      key: task.key,
      say: task.say,
      guide: task.guide,
      before: () =>
        new Promise((resolve) => {
          now.current.begin = () => resolve(null)
          const hello = round.index > 0 ? [] : HELPS.includes(task.kind) ? [SAYS.halo, SAYS.bantu] : [SAYS.halo]
          void ask(hello)
        }),
    },
    round,
    (say) => {
      // She has asked for help, or needs it: whoever is speaking stops, and Twinkle shows the way.
      hush()
      const s = now.current
      s.begin = null
      s.busy = false
      setFace(null)
      wake()
      coach(say)
    },
  )

  /** The question, in Bahasa and then in English. */
  async function ask(hello: readonly Spoken[] = []) {
    const s = now.current
    s.asking = s.turn + 1
    const through = await tell([...hello, ...s.asks])
    // One that was cut short leaves the mark alone: it may belong to the next one already.
    if (through) s.asking = -1
    if (!through || s.over || s.busy || job.now.current.coaching) return
    if (!s.begin) {
      job.bar.onReplay()
      return
    }
    const begin = s.begin
    s.begin = null
    wake()
    begin()
  }

  /** Somebody is tapped to hear it again. Who is asking already, goes on, or it would never come to its end. */
  const again = () => {
    const s = now.current
    unlockAudio()
    if (s.asking === s.turn || s.over || s.busy) sfx.tap()
    else void ask()
  }

  /** In English, by Twinkle. */
  const twinkle = (words: string) => {
    hush()
    return job.say(words, true)
  }

  /** From here on nothing answers until it has been said what there is to say. */
  const hold = (mood: Mood | null = null) => {
    now.current.busy = true
    job.rest()
    setFace(mood)
  }

  /** It was not that: why, in Bahasa, and then by Twinkle. `first` is what is counted before that. */
  const wrong = async (says: readonly Spoken[], tells: string, first?: () => Promise<unknown>) => {
    const s = now.current
    hold('no')
    sfx.wrong()
    await first?.()
    // Somebody has asked for help in the meantime, and the rest is not said any more.
    if (alive() && !job.now.current.coaching) await tell(says)
    if (!alive() || s.over) return
    s.busy = false
    setFace(null)
    // She has asked to be shown in the meantime.
    if (job.now.current.coaching) round.onWrong()
    else await job.slip(tells, SILENT)
  }

  /** It is right: no more help, and everybody is happy. What is said about it follows, and then `cheer`. */
  const settle = () => {
    now.current.over = true
    setSettled(true)
    hush()
    job.settle()
    setFace('happy')
  }
  const cheer = (ms = 1500) => {
    hush()
    setSettled(false)
    job.enjoy(task.right, ms)
  }

  /** The second half of the same job. */
  const goOn = (asks: Spoken[], words: string) => {
    now.current.asks = asks
    now.current.busy = false
    setFace(null)
    // The first time all of it is done together.
    job.goOn(words, !job.now.current.firstTime)
  }

  return {
    job,
    line,
    talking: speaking,
    mood: face ?? job.mood,
    asleep: !awake,
    awake: () => now.current.awake,
    /** Nothing is being explained, and it is not over: money can be laid down and taken back. */
    free: () => !now.current.busy && !now.current.over,
    /** Something may be chosen now. */
    ready: () => now.current.awake && !now.current.busy && !now.current.over,
    alive,
    tell,
    twinkle,
    hold,
    wrong,
    settle,
    cheer,
    goOn,
    hear: again,
    bar: {
      ...job.bar,
      caption: settled ? null : job.bar.caption,
      talking: job.bar.talking || speaking,
      onReplay: again,
    },
  }
}
export type ShopTalk = ReturnType<typeof useShop>
