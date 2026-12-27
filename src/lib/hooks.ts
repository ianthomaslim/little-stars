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
