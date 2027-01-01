/** Whether a place on the screen is so tall that the map is folded there. It looks again whenever the place changes. */
import { useLayoutEffect, useState, type RefObject } from 'react'

const FOLD_BELOW = 1.3

export function useTall(place: RefObject<HTMLElement | null>): boolean {
  const [tall, setTall] = useState(() => window.innerHeight > window.innerWidth)
  useLayoutEffect(() => {
    const el = place.current
    if (!el) return
    const look = () => {
      const { width, height } = el.getBoundingClientRect()
      if (width > 0 && height > 0) setTall(width / height < FOLD_BELOW)
    }
    look()
    if (typeof ResizeObserver === 'undefined') return
    const watcher = new ResizeObserver(look)
    watcher.observe(el)
    return () => watcher.disconnect()
  }, [place])
  return tall
}
