/**
 * Plays a rhythm: the sound is handed over as a whole, so that it is in time whatever else the device is doing, and
 * the footprints light up along with it. One rhythm at a time; `stop` ends it.
 */
import { useRef, useState } from 'react'
import { hitsOf, placesOf, type Rhythm } from '../../games/drums'
import { useMount } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import type { Now } from './Steps'

export type Drummer = {
  /** Where it is, and on which board: the elephant's own (-1) or that of a card. */
  now: Now
  board: number
  playing: boolean
  hits: number
  /** True when it was heard to its end. */
  play: (rhythm: Rhythm, beatMs: number, board?: number, onHit?: () => void) => Promise<boolean>
  stop: () => void
}

/** Between the last words and the first beat. */
const LEAD_MS = 250

export function useDrummer(): Drummer {
  const [now, setNow] = useState<Now>(null)
  const [board, setBoard] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [hits, setHits] = useState(0)
  const s = useRef({
    timers: [] as ReturnType<typeof setTimeout>[],
    quiet: () => {},
    over: null as null | ((heard: boolean) => void),
  })

  const clear = () => {
    const at = s.current
    at.timers.forEach(clearTimeout)
    at.timers = []
    at.quiet()
    at.quiet = () => {}
    const { over } = at
    at.over = null
    over?.(false)
  }
  const stop = () => {
    clear()
    setNow(null)
    setPlaying(false)
  }
  useMount(() => clear)

  const play: Drummer['play'] = (rhythm, beatMs, on = -1, onHit) => {
    clear()
    const at = s.current
    const places = placesOf(rhythm)
    const times = hitsOf(rhythm).map((hit) => LEAD_MS + hit * beatMs)
    at.quiet = sfx.drumming(times.map((ms, i) => ({ ms, deep: rhythm[places[i].beat] === 'big' ? 1 : 0.35 })))
    setBoard(on)
    setPlaying(true)
    setNow(null)
    times.forEach((ms, i) =>
      at.timers.push(
        setTimeout(() => {
          setNow(places[i])
          setHits((n) => n + 1)
          onHit?.()
        }, ms),
      ),
    )
    // The owl is looked at as well, for one beat.
    rhythm.forEach((beat, i) => {
      if (beat === 'hush') at.timers.push(setTimeout(() => setNow({ beat: i, half: 0 }), LEAD_MS + i * beatMs))
    })
    return new Promise((resolve) => {
      at.over = resolve
      at.timers.push(
        setTimeout(
          () => {
            at.over = null
            at.timers = []
            setNow(null)
            setPlaying(false)
            resolve(true)
          },
          LEAD_MS + rhythm.length * beatMs,
        ),
      )
    })
  }
  return { now, board, playing, hits, play, stop }
}
