/** The words of a page are as large as there is room for: where they would not all be seen, they get a little smaller. */
import { useLayoutEffect, useRef } from 'react'

const STEP = 0.94
/** Smaller than this is hard to read: then the page is scrolled. */
const LEAST = 0.64

export function useFits<T extends HTMLElement>(page: unknown) {
  const box = useRef<T>(null)
  useLayoutEffect(() => {
    let there = true
    const fit = () => {
      const element = box.current
      if (!there || !element) return
      element.style.fontSize = ''
      const size = parseFloat(getComputedStyle(element).fontSize)
      for (let k = STEP; k > LEAST && element.scrollHeight > element.clientHeight + 1; k *= STEP)
        element.style.fontSize = `${size * k}px`
    }
    fit()
    void document.fonts?.ready.then(fit)
    window.addEventListener('resize', fit)
    return () => {
      there = false
      window.removeEventListener('resize', fit)
    }
  }, [page])
  return box
}
