/** Who speaks on the Little Railway, one after the other: the animals in the language she has chosen, and the star in English. */
import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { useAlive } from '../lib/hooks'
import { useClips, useSay } from '../lib/talk'
import { lineOf, pinyinFor, type Said, type Tongue } from './tongues'

/** What an animal says, and who it is. */
export type Spoken = { what: Said; rider?: number }

/** Words that have had to wait for so long are not said any more: the train has gone on by then. */
const STALE_MS = 5000
/** With the voice off, or for a very short word, they are still there to be read for so long. */
const LEAST_MS = 1700
const MOST_WAITING = 3

export function useTrainTalk(tongue: Tongue) {
  const [spoken, setSpoken] = useState<Spoken | null>(null)
  const { say, talking, caption } = useSay()
  const clips = useClips()
  const alive = useAlive()
  const { tell, hush } = clips
  const s = useRef({
    tongue,
    run: 0,
    busy: false,
    waiting: [] as (Spoken & { since: number })[],
    told: new Set<string>(),
  })
  useLayoutEffect(() => {
    s.current.tongue = tongue
  }, [tongue])

  const speak = useCallback(
    async (one: Spoken): Promise<void> => {
      const as = s.current.tongue
      setSpoken(one)
      const least = new Promise<void>((resolve) => setTimeout(resolve, LEAST_MS))
      await (as === 'en' ? say(one.what.en) : tell(lineOf(one.what, as), null))
      await least
    },
    [say, tell],
  )

  /** One after the other, and each to its end. */
  const go = useCallback(async () => {
    const now = s.current
    const run = ++now.run
    now.busy = true
    for (let one = now.waiting.shift(); one; one = now.waiting.shift()) {
      if (performance.now() - one.since > STALE_MS) continue
      await speak(one)
      if (!alive() || run !== now.run) return
    }
    now.busy = false
    setSpoken(null)
  }, [alive, speak])

  /** Somebody says something, when it is their turn. */
  const line = useCallback(
    (one: Spoken) => {
      const { waiting } = s.current
      if (waiting.length < MOST_WAITING) waiting.push({ ...one, since: performance.now() })
      if (!s.current.busy) void go()
    },
    [go],
  )
  /** She has asked for it, by tapping somebody: at once, and instead of what was being said. */
  const now = useCallback(
    (one: Spoken, as?: Tongue) => {
      if (as) s.current.tongue = as
      s.current.waiting = [{ ...one, since: performance.now() }]
      hush()
      void go()
    },
    [go, hush],
  )
  /** The star speaks. Whoever wants to say something meanwhile waits until it is done. */
  const utter = useCallback(
    async (words: string) => {
      const now = s.current
      const run = ++now.run
      now.busy = true
      setSpoken(null)
      await say(words)
      if (alive() && run === now.run) void go()
    },
    [alive, go, say],
  )
  /** At once, and instead of what was being said. */
  const star = useCallback(
    (words: string) => {
      s.current.waiting = []
      hush()
      void utter(words)
    },
    [hush, utter],
  )
  /** A word by the way: once in a visit, and only if nobody is speaking. */
  const remark = useCallback(
    (words: string) => {
      const { told, busy } = s.current
      if (busy || told.has(words)) return
      told.add(words)
      void utter(words)
    },
    [utter],
  )

  const words = spoken && `${spoken.what[tongue]}${tongue === 'zh' ? ` ${pinyinFor(spoken.what)}` : ''}`
  return { line, now, star, remark, spoken, talking: talking || clips.talking, caption: words ?? caption }
}
