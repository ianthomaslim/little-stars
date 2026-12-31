/** The night sky the fireworks open in: a canvas that only works while something is in the air. */
import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import { useLater } from '../lib/hooks'
import { Sky, type SkyPaint, type SkyShape } from '../toys/sky'

export type SkyHandle = {
  /** Sends a rocket to a place given in parts of the sky (0 to 1). Returns how long it climbs, in seconds. */
  launch: (x: number, y: number, shape: SkyShape, paint: SkyPaint, size?: number) => number
  glitter: (x: number, y: number, paint: SkyPaint) => void
  write: (text: string) => void
  clear: () => void
}

type Props = {
  ref: Ref<SkyHandle>
  className?: string
  /** Where the water begins, as a part of the height: what is in the sky shows on it again. */
  water?: number
  /** Called when one opens, at a place in parts of the sky. */
  onOpen?: (x: number, y: number, colour: string) => void
}

/** Sharper than this costs a tablet more than anybody sees on moving sparks. */
const SHARPEST = 1.75
const seconds = () => performance.now() / 1000

export function FireworkSky({ ref, className, water, onOpen }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const later = useLater()
  const told = useRef(onOpen)
  useEffect(() => {
    told.current = onOpen
  })
  const now = useRef({ sky: null as Sky | null, w: 1, h: 1, frame: 0 })

  const sky = () => (now.current.sky ??= new Sky())

  /** Draws until the last spark is out. */
  const run = () => {
    const s = now.current
    if (s.frame) return
    const draw = () => {
      const ctx = canvas.current?.getContext('2d')
      s.frame = 0
      if (!ctx) return
      sky().draw(ctx, seconds(), s.w, s.h, water ? { top: s.h * water, height: s.h * (1 - water) } : undefined)
      if (sky().busy) s.frame = requestAnimationFrame(draw)
      else ctx.clearRect(0, 0, s.w, s.h)
    }
    s.frame = requestAnimationFrame(draw)
  }

  useEffect(() => {
    const el = canvas.current
    const s = now.current
    if (!el) return
    const fit = () => {
      const box = el.getBoundingClientRect()
      const scale = Math.min(window.devicePixelRatio || 1, SHARPEST)
      s.w = Math.max(1, box.width)
      s.h = Math.max(1, box.height)
      el.width = Math.round(s.w * scale)
      el.height = Math.round(s.h * scale)
      el.getContext('2d')?.setTransform(scale, 0, 0, scale, 0, 0)
    }
    fit()
    const watcher = new ResizeObserver(fit)
    watcher.observe(el)
    return () => {
      watcher.disconnect()
      cancelAnimationFrame(s.frame)
      s.frame = 0
    }
  }, [])

  useImperativeHandle(ref, () => {
    const s = now.current
    const size = () => Math.min(s.w * 0.27, s.h * 0.27, 190)
    sky().onOpen = (x, y, colour) => told.current?.(x / s.w, y / s.h, colour)
    return {
      launch: (x, y, shape, paint, scale = 1) => {
        const from = s.h * (water ?? 1)
        const climb = sky().launch(seconds(), { x: x * s.w, y: y * s.h }, from, shape, paint, size() * scale)
        run()
        return climb
      },
      glitter: (x, y, paint) => {
        sky().glitter(seconds(), x * s.w, y * s.h, paint)
        run()
      },
      write: (text) => {
        // A rocket's worth of silence first, so that she looks up.
        later(() => {
          sky().write(seconds(), s.w / 2, s.h * 0.34, text, Math.min(s.w * 0.4, s.h * 0.62, 420))
          run()
        }, 300)
      },
      clear: () => sky().clear(),
    }
    // The handle stays the same as long as the sky does.
    // oxlint-disable-next-line react/exhaustive-deps
  }, [water])

  return <canvas ref={canvas} className={className} aria-hidden="true" />
}
