/** What the newer games share: saying things aloud, and noticing when nothing has happened for a while. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { clipsOn, playLine, stopClips, type Line } from './clips'
import { useAlive, useLater, whenIdle } from './hooks'
import { speak, voiceOn } from './speech'

/** With no voice, how long words that are shown stay up before the game goes on: about a reading. */
const readingMs = (text: string) => Math.min(5000, 1400 + text.length * 40)
const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/**
 * Says things aloud, one at a time. `talking` is true while the voice is
 * going, and `caption` holds the words when they should also be shown (hints
 * and explanations, for a grown-up to read along).
 *
 * The promise from `say` is true when it was said to the end and nothing else
 * has been said since, so what follows can be skipped once the game has moved on.
 */
export function useSay(): {
  say: (text: string, shown?: boolean) => Promise<boolean>
  talking: boolean
  caption: string | null
} {
  const [talking, setTalking] = useState(false)
  const [caption, setCaption] = useState<string | null>(null)
  const alive = useAlive()
  const turn = useRef(0)
  const say = useCallback(
    (text: string, shown = false) => {
      // The screen has gone: it has nothing more to say over the next one.
      if (!alive()) return Promise.resolve(false)
      const mine = ++turn.current
      setTalking(true)
      setCaption(shown ? text : null)
      // With the voice off `speak` is over at once: words meant to be read still get their moment.
      const spoken = voiceOn() || !shown ? speak(text) : pause(readingMs(text)).then(() => true)
      return spoken.then((through) => {
        const current = alive() && turn.current === mine
        if (current) setTalking(false)
        return current && through
      })
    },
    [alive],
  )
  return { say, talking, caption }
}

/**
 * The same with the recorded voice. `caption` is what the line says in
 * words, for a grown-up; it stands in for the voice when that is off.
 */
export function useClips(): {
  tell: (line: Line, caption?: string | null, onPart?: (at: number) => void) => Promise<boolean>
  hush: () => void
  talking: boolean
  caption: string | null
} {
  const [talking, setTalking] = useState(false)
  const [caption, setCaption] = useState<string | null>(null)
  const alive = useAlive()
  const turn = useRef(0)
  const tell = useCallback(
    (line: Line, words: string | null = null, onPart?: (at: number) => void) => {
      if (!alive()) return Promise.resolve(false)
      const mine = ++turn.current
      const current = () => alive() && turn.current === mine
      setTalking(true)
      setCaption(words)
      const heard = clipsOn()
      const told = heard
        ? playLine(line, onPart && ((at) => current() && onPart(at)))
        : words
          ? pause(readingMs(words))
          : Promise.resolve()
      return told.then(() => {
        if (current()) setTalking(false)
        return current()
      })
    },
    [alive],
  )
  const hush = useCallback(() => {
    turn.current++
    stopClips()
    setTalking(false)
    setCaption(null)
  }, [])
  // A recording does not go on talking after its game has closed.
  useEffect(() => hush, [hush])
  return { tell, hush, talking, caption }
}

/**
 * One timer for "she has stopped": `watch` starts it afresh, `rest` stops
 * it, and it is cleared when the screen goes away.
 */
export function useIdle(): { watch: (fn: () => void, ms: number) => void; rest: () => void } {
  const waiting = useRef<(() => void) | null>(null)
  const alive = useAlive()
  const rest = useCallback(() => {
    waiting.current?.()
    waiting.current = null
  }, [])
  const watch = useCallback(
    (fn: () => void, ms: number) => {
      rest()
      if (!alive()) return
      waiting.current = whenIdle(() => {
        waiting.current = null
        fn()
      }, ms)
    },
    [alive, rest],
  )
  useEffect(() => rest, [rest])
  return { watch, rest }
}

/**
 * The answers sleep while a question is asked and for a moment after a wrong
 * one, so that tapping without listening gets nowhere. A nap that is
 * replaced by a later one no longer wakes them.
 */
export function useNap(): { asleep: boolean; dozing: () => boolean; sleep: (ms: number) => void; wake: () => void } {
  const [asleep, setAsleep] = useState(true)
  const naps = useRef({ count: 0, asleep: true })
  const later = useLater()
  const wake = useCallback(() => {
    naps.current.count++
    naps.current.asleep = false
    setAsleep(false)
  }, [])
  const sleep = useCallback(
    (ms: number) => {
      const mine = ++naps.current.count
      naps.current.asleep = true
      setAsleep(true)
      if (Number.isFinite(ms))
        later(() => {
          if (naps.current.count === mine) wake()
        }, ms)
    },
    [later, wake],
  )
  const dozing = useCallback(() => naps.current.asleep, [])
  return { asleep, dozing, sleep, wake }
}
