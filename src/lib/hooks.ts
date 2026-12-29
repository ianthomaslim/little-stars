import { useCallback, useEffect, useRef } from 'react'

/**
 * setTimeout that cleans up after itself: anything still waiting is cancelled
 * when the screen goes away, so a finished game never acts after it has closed.
 */
export function useLater(): (fn: () => void, ms: number) => void {
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>())
  useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach(clearTimeout)
      pending.clear()
    }
  }, [])
  return useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timers.current.delete(id)
      fn()
    }, ms)
    timers.current.add(id)
  }, [])
}

/** True until the component unmounts. For guarding work that finishes later (speech, promises). */
export function useAlive(): () => boolean {
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])
  return useCallback(() => alive.current, [])
}

/**
 * Runs once when a screen appears, and its returned function when the screen
 * goes away. For starting something that then looks after itself (asking a
 * question aloud and waiting for the answer), where re-running on every
 * change would start it twice.
 */
export function useMount(effect: () => void | (() => void)): void {
  const saved = useRef(effect)
  useEffect(() => saved.current(), [])
}

const BLINK_EVERY_MS = 4200
const BLINK_MS = 130

/**
 * A blink now and then. Not as a CSS animation: inside an SVG that keeps the page busy for every single frame, also
 * while the eyes are open, and everything else that moves on the screen stutters for it.
 */
export function useBlink(awake = true) {
  const eyes = useRef<SVGGElement>(null)
  useEffect(() => {
    if (!awake || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const el = eyes.current
    let open: ReturnType<typeof setTimeout> | undefined
    const blink = setInterval(() => {
      el?.classList.add('shut')
      open = setTimeout(() => el?.classList.remove('shut'), BLINK_MS)
    }, BLINK_EVERY_MS)
    return () => {
      clearInterval(blink)
      clearTimeout(open)
      el?.classList.remove('shut')
    }
  }, [awake])
  return eyes
}
