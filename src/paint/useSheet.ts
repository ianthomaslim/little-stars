/** The sheet of paper on the screen: a canvas as sharp as the screen, whatever size the page ends up. */
import { useEffect, useRef, type RefObject } from 'react'
import { loadSticker, redraw, type Op } from './ink'

/** Its size in page units: the short side is 100. */
export type Box = { w: number; h: number }

const round1 = (n: number) => Math.round(n * 10) / 10

export function useSheet(box: Box | null, ops: RefObject<Op[]>) {
  const sheet = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = sheet.current
    const cv = canvas.current
    if (!el || !cv || !box) return
    const fit = () => {
      const area = el.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.max(1, Math.round(area.width * dpr))
      const h = Math.max(1, Math.round(area.height * dpr))
      if (cv.width === w && cv.height === h) return
      cv.width = w
      cv.height = h
      const ctx = cv.getContext('2d')
      if (!ctx) return
      const missing = redraw(ctx, ops.current, w / box.w)
      if (missing.length > 0) {
        void Promise.all(missing.map(loadSticker)).then(() => redraw(ctx, ops.current, cv.width / box.w))
      }
    }
    fit()
    const watcher = new ResizeObserver(fit)
    watcher.observe(el)
    return () => watcher.disconnect()
  }, [box, ops])

  return {
    sheet,
    canvas,
    ink: () => canvas.current?.getContext('2d') ?? null,
    scale: () => (canvas.current && box ? canvas.current.width / box.w : 1),
    /** Where on the page a finger is. */
    at: (clientX: number, clientY: number): [number, number] => {
      const area = sheet.current?.getBoundingClientRect()
      if (!area || !box) return [0, 0]
      return [
        round1(((clientX - area.left) / area.width) * box.w),
        round1(((clientY - area.top) / area.height) * box.h),
      ]
    },
  }
}
