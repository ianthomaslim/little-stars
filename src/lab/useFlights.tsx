/** Things on their way from the tray to the set: a hop in an arc, from where one was to where it is tried out. */
import { useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { useLater } from '../lib/hooks'
import { noises } from './noises'

export const FLIGHT_MS = 460

type Flight = { id: number; art: ReactNode; style: CSSProperties }

/** Things fly over the whole room, and each lands on the place that is marked `data-drop` with its number. */
export function useFlights(room: RefObject<HTMLDivElement | null>) {
  const [flights, setFlights] = useState<Flight[]>([])
  const count = useRef(0)
  const later = useLater()

  /** `pose` is how it lies when it gets there. */
  const send = (at: number | string, art: ReactNode, from: DOMRect | undefined, pose?: object) => {
    const place = room.current?.querySelector(`[data-drop="${at}"]`)?.getBoundingClientRect()
    if (!place || !from || !room.current) return
    const corner = room.current.getBoundingClientRect()
    const id = ++count.current
    const middle = (box: DOMRect) => [box.left + box.width / 2, box.top + box.height / 2]
    const [[x0, y0], [x1, y1]] = [middle(from), middle(place)]
    const style = {
      left: place.left - corner.left,
      top: place.top - corner.top,
      width: place.width,
      '--dx': `${x0 - x1}px`,
      '--dy': `${y0 - y1}px`,
      '--from': from.width / place.width,
      ...pose,
    } as CSSProperties
    noises.whoosh()
    setFlights((list) => [...list, { id, art, style }])
    later(() => setFlights((list) => list.filter((flight) => flight.id !== id)), FLIGHT_MS)
  }

  const flying = flights.map(({ id, art, style }) => (
    <span key={id} className="lab-flight" style={style}>
      <span>{art}</span>
    </span>
  ))
  return { send, flying }
}
