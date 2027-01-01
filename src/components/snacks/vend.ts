/** What happens in every job of Snack Machine when it is right: something drops, and the one who wanted it eats it. */
import { useRef, useState } from 'react'
import { calm, useAlive, useLater } from '../../lib/hooks'
import { play, sfx } from '../../lib/sfx'

/** The spring turns, it falls, and it is taken out. */
const TURN_MS = 420
const TAKE_MS = 1150

const hum = () =>
  play([
    { freq: 96, to: 118, dur: 0.42, wave: 'sawtooth', gain: 0.028 },
    { freq: 192, to: 236, dur: 0.42, wave: 'triangle', gain: 0.03 },
  ])
const thud = () =>
  play([
    { freq: 170, to: 62, dur: 0.14, wave: 'triangle', gain: 0.2 },
    { freq: 320, to: 210, at: 0.1, dur: 0.07, wave: 'triangle', gain: 0.06 },
  ])

export function useVend() {
  const [stage, setStage] = useState<'in' | 'out' | 'eaten'>('in')
  const later = useLater()
  const alive = useAlive()
  return {
    stage,
    /** Lets it drop. `then` comes as soon as it lies in the flap. */
    vend: (then: () => void) => {
      hum()
      later(() => {
        setStage('out')
        thud()
        if (alive()) then()
      }, TURN_MS)
      later(() => {
        setStage('eaten')
        sfx.munch()
      }, TURN_MS + TAKE_MS)
    },
  }
}

/** A coin flies from where it was tapped into the slot. */
export function useFlight() {
  const slot = useRef<HTMLSpanElement>(null)
  const send = (from: Element, back = false) => {
    const to = slot.current
    const art = from.querySelector('svg')
    if (!to || !art || calm()) return
    const [a, b] = [art.getBoundingClientRect(), to.getBoundingClientRect()]
    const flying = art.cloneNode(true) as SVGSVGElement
    Object.assign(flying.style, {
      position: 'fixed',
      left: `${a.left}px`,
      top: `${a.top}px`,
      width: `${a.width}px`,
      height: `${a.height}px`,
      margin: '0',
      zIndex: '50',
      pointerEvents: 'none',
    })
    document.body.append(flying)
    const there = `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height / 2 - a.top - a.height / 2}px)`
    const steps = [
      { transform: 'none', opacity: 1 },
      { transform: `${there} scale(0.55)`, opacity: 1, offset: 0.85 },
      { transform: `${there} scale(0.1, 0.5)`, opacity: 0.4 },
    ]
    const flight = flying.animate(
      back ? steps.map(({ transform, opacity }) => ({ transform, opacity })).reverse() : steps,
      {
        duration: back ? 360 : 300,
        easing: 'ease-in-out',
      },
    )
    flight.onfinish = () => flying.remove()
    flight.oncancel = () => flying.remove()
  }
  return { slot, send }
}
