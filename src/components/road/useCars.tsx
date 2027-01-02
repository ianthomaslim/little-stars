/** The cars of `traffic.ts` on the screen: they drive by themselves, and the games stop them and send some of their own. */
import { useEffect, useRef, useState } from 'react'
import { emojiUrl } from '../../data/emoji'
import { TRAFFIC, type Vehicle } from '../../games/road'
import { pick } from '../../lib/random'
import { Traffic, type Car, type Lane } from './traffic'

/** Between one car and the next on the same lane, in milliseconds. */
const GAP: readonly [least: number, more: number] = [1300, 1900]

type Shown = Pick<Car, 'id' | 'kind' | 'lane'>
type Auto = Record<Lane, boolean>

export function useCars(
  auto: Auto,
  kinds: Partial<Record<Lane, readonly Vehicle[]>> = {},
  hurry: readonly Vehicle[] = [],
) {
  const scene = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState<Shown[]>([])
  const els = useRef(new Map<number, HTMLElement>())
  const [traffic] = useState(() => new Traffic(24, 15))
  const s = useRef({ auto: { ...auto }, due: { near: 200, far: 900 }, shown: '' })
  const set = useRef({ kinds, hurry })

  useEffect(() => {
    const el = scene.current!
    const fit = () => {
      const part = (name: string, or: number) =>
        ((el.querySelector<HTMLElement>(name)?.offsetWidth || or) / (el.clientWidth || 1)) * 100
      traffic.measure(part('.road-measure-car', 90), part('.road-stripes', 100) / 2)
    }
    fit()
    const watching = new ResizeObserver(fit)
    watching.observe(el)
    let frame = 0
    let last = performance.now()
    const tick = (at: number) => {
      const ms = Math.min(60, at - last)
      last = at
      const now = s.current
      for (const lane of ['near', 'far'] as const) {
        now.due[lane] -= ms
        if (!now.auto[lane] || now.due[lane] > 0 || !traffic.roomy(lane)) continue
        traffic.add(pick(Math.random, set.current.kinds[lane] ?? TRAFFIC), lane)
        now.due[lane] = GAP[0] + Math.random() * GAP[1]
      }
      traffic.step(ms / 1000, set.current.hurry)
      const ids = traffic.cars.map(({ id }) => id).join()
      if (ids !== now.shown) {
        now.shown = ids
        setShown(traffic.cars.map(({ id, kind, lane }) => ({ id, kind, lane })))
      }
      for (const { id, x } of traffic.cars) {
        const el = els.current.get(id)
        if (el) el.style.transform = `translateX(${x.toFixed(2)}cqw)`
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      watching.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [traffic])

  return {
    scene,
    traffic,
    /** New cars come by themselves, or not. */
    flow: (lanes: Partial<Auto>) => void Object.assign(s.current.auto, lanes),
    hold: (lanes: Partial<Record<Lane, boolean>>) => void Object.assign(traffic.held, lanes),
    send: (kind: Vehicle, lane: Lane) => void traffic.add(kind, lane),
    art: shown.map(({ id, kind, lane }) => (
      <div
        key={id}
        ref={(el) => {
          if (el) els.current.set(id, el)
          else els.current.delete(id)
        }}
        className={`road-car on-${lane}`}
        style={{ transform: 'translateX(-60cqw)' }}
      >
        <img src={emojiUrl(kind)} alt="" draggable={false} className={`is-${kind}`} />
      </div>
    )),
  }
}
export type Cars = ReturnType<typeof useCars>
