/** The rain cloud of the garden: she pushes it about in the sky, and while she does, it rains. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { sfx, unlockAudio } from '../lib/sfx'
import { CloudArt } from './GardenArt'
import type { Ground } from './gardenground'
import { holdOn } from '../lib/hold'

/** A tap lets it rain for so long, and after she has let go it rains a little longer: in milliseconds. */
const RAIN_MS = 1700
const AFTER_MS = 500
const FALL_EVERY = 140
const HEARD_EVERY = 560
/** The sky it can move in, as a share of all that is above the bed. */
const SKY = 0.62

type Props = {
  ground: Ground
  /** Water falls here: the middle, and how far it reaches to each side, in pixels of the picture. */
  onRain: (x: number, half: number) => void
}

export function RainCloud({ ground, onRain }: Props) {
  const [raining, setRaining] = useState(false)
  const element = useRef<HTMLButtonElement>(null)
  /** Where it is, as shares of the sky, so that it hangs there on every screen. */
  const at = useRef({ x: 0.3, y: 0.3 })
  const held = useRef<{ finger: number; offX: number; offY: number } | null>(null)
  const until = useRef(0)
  const heard = useRef(0)

  const hang = useCallback(() => {
    const cloud = element.current!
    const x = at.current.x * (ground.w - cloud.offsetWidth)
    const y = at.current.y * Math.max(0, ground.back * SKY - cloud.offsetHeight)
    cloud.style.transform = `translate(${x}px, ${y}px)`
  }, [ground])
  useLayoutEffect(hang)

  useEffect(() => {
    if (!raining) return
    const fall = () => {
      const now = performance.now()
      if (now > until.current && !held.current) return setRaining(false)
      if (now - heard.current > HEARD_EVERY) {
        heard.current = now
        sfx.rain()
      }
      const wide = element.current!.offsetWidth
      onRain(at.current.x * (ground.w - wide) + wide / 2, wide * 0.46)
    }
    const timer = setInterval(fall, FALL_EVERY)
    return () => clearInterval(timer)
  }, [raining, ground, onRain])

  const start = () => {
    unlockAudio()
    until.current = performance.now() + RAIN_MS
    setRaining(true)
  }
  const down = (event: PointerEvent<HTMLElement>) => {
    if (held.current || (event.pointerType === 'mouse' && event.button !== 0)) return
    holdOn(event.currentTarget, event.pointerId)
    const { left, top } = event.currentTarget.getBoundingClientRect()
    held.current = { finger: event.pointerId, offX: event.clientX - left, offY: event.clientY - top }
    start()
  }
  const move = (event: PointerEvent<HTMLElement>) => {
    const { currentTarget: cloud, clientX, clientY } = event
    if (held.current?.finger !== event.pointerId) return
    const { left, top } = cloud.parentElement!.getBoundingClientRect()
    const share = (n: number, room: number) => (room > 0 ? Math.min(1, Math.max(0, n / room)) : 0)
    at.current = {
      x: share(clientX - held.current.offX - left, ground.w - cloud.offsetWidth),
      y: share(clientY - held.current.offY - top, ground.back * SKY - cloud.offsetHeight),
    }
    hang()
  }
  const up = (event: PointerEvent<HTMLElement>) => {
    if (held.current?.finger !== event.pointerId) return
    held.current = null
    until.current = Math.max(until.current, performance.now() + AFTER_MS)
  }

  return (
    <button
      ref={element}
      className={`gar-cloud gar-own ${raining ? 'rains' : ''}`}
      aria-label="The rain cloud"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      // For the keyboard: it rains, and the arrows push it along.
      onClick={({ detail }) => detail === 0 && start()}
      onKeyDown={({ key }) => {
        if (key !== 'ArrowLeft' && key !== 'ArrowRight') return
        at.current.x = Math.min(1, Math.max(0, at.current.x + (key === 'ArrowLeft' ? -0.08 : 0.08)))
        hang()
      }}
    >
      <span className="gar-rain" style={{ height: `${ground.front - ground.back * 0.3}px` }}>
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} />
        ))}
      </span>
      <CloudArt />
    </button>
  )
}
