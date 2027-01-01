/** The map of the islands, and the boat that sails on it. A tap anywhere is meant for the nearest island. */
import { useLayoutEffect, useRef, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { harbourAt, type Harbour } from '../../data/laut'
import {
  EAST_NORTH,
  FOLD,
  MAP,
  pathOf,
  PULAU,
  PULAU_IDS,
  pulauAt,
  type Muatan,
  type Point,
  type PulauId,
} from '../../data/nusantara'
import { calm } from '../../lib/hooks'
import { Hand } from '../Hand'
import { alongOf, EAST_MOVED, onSheet, sheetOf, spotOn, stepsOf, underFinger } from './sheet'
import { Ship } from './Ship'
import { MuatanArt } from './MuatanArt'
import { useTall } from './useTall'

/** A voyage that is being sailed: along which way, and for how long. */
export type Trip = { way: readonly Point[]; ms: number; n: number }

const GREENS: Record<PulauId, [land: string, edge: string]> = {
  sumatra: ['#f2a65a', '#cf7b2b'],
  jawa: ['#ef7f72', '#c9503f'],
  bali: ['#f291bf', '#cb5a92'],
  kalimantan: ['#7cc56b', '#4c9a3f'],
  sulawesi: ['#b796e6', '#8761c2'],
  nusa: ['#f5c84b', '#cf9a17'],
  maluku: ['#55c4b4', '#22917f'],
  papua: ['#9fc14e', '#72941f'],
}

type Props = {
  open: readonly PulauId[]
  /** The names stand on the islands. */
  signs: boolean
  /** Names that stand there in any case: of the islands she has been to. */
  known: ReadonlySet<PulauId>
  found: Partial<Record<PulauId, Muatan>>
  here: Harbour
  trip: Trip | null
  /** The one that is pointed at. */
  shown: PulauId | null
  asleep: boolean
  onTap: (id: PulauId | null) => void
  children?: ReactNode
  /** Somebody on an island says something. */
  visit: { id: PulauId; what: ReactNode } | null
}

/** Farther along the map than this there is no room for the hand on the right. */
const EDGE = 80

export function SeaMap({ open, signs, known, found, here, trip, shown, asleep, onTap, visit, children }: Props) {
  const sea = useRef<HTMLDivElement>(null)
  const map = useRef<HTMLDivElement>(null)
  const tall = useTall(sea)
  const { width, height } = sheetOf(tall)

  const tap = (e: MouseEvent) => {
    const box = map.current?.getBoundingClientRect()
    if (!box) return
    const [across, down] = [(e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height]
    onTap(pulauAt(...underFinger(across, down, tall)))
  }

  const islands = PULAU_IDS.map((id) => (
    <g key={id} className={`pulau-island ${open.includes(id) ? '' : 'closed'} ${shown === id ? 'shown' : ''}`}>
      {(PULAU[id].pale ?? []).map((ring, i) => (
        <path key={i} d={pathOf(ring)} fill="#d5e6c4" stroke="#c0d6ab" strokeWidth={0.12} />
      ))}
      <g stroke={GREENS[id][1]} fill={GREENS[id][0]}>
        {PULAU[id].land.map((ring, i) => (
          <path key={i} d={pathOf(ring)} strokeWidth={0.28} strokeLinejoin="round" />
        ))}
      </g>
    </g>
  ))
  const land = (ids: 'west' | 'east') => (
    <>
      {islands.filter((_, i) => PULAU[PULAU_IDS[i]].sign[0] < FOLD === (ids === 'west'))}
      {trip && <path className="pulau-wake" d={`M${trip.way.map(([e, n]) => `${e} ${-n}`).join('L')}`} />}
    </>
  )
  const half = (ids: 'west' | 'east') => {
    const [from, to] = ids === 'west' ? [MAP.west - 1, FOLD] : [FOLD, MAP.east + 3]
    return (
      <>
        <clipPath id={`pulau-${ids}`}>
          <rect x={from} y={-MAP.north - 2} width={to - from} height={MAP.north - MAP.south + 4} />
        </clipPath>
        <g clipPath={`url(#pulau-${ids})`}>{land(ids)}</g>
      </>
    )
  }

  return (
    <div ref={sea} className={`pulau-sea ${tall ? 'tall' : 'wide'} ${asleep ? 'asleep' : ''}`}>
      <div
        ref={map}
        className="pulau-map"
        style={{ '--ratio': width / height, '--wide': width } as CSSProperties}
        onClick={tap}
      >
        <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="pulau-land">
          <Waves tall={tall} />
          <g transform={`translate(${-MAP.west} ${MAP.north})`}>
            {tall ? (
              <>
                {half('west')}
                <g transform={`translate(${EAST_MOVED.x} ${EAST_MOVED.y})`}>{half('east')}</g>
              </>
            ) : (
              <>
                {land('west')}
                {islands.filter((_, i) => PULAU[PULAU_IDS[i]].sign[0] >= FOLD)}
              </>
            )}
          </g>
        </svg>
        {PULAU_IDS.map((id) => {
          const what = found[id]
          return (
            <span
              key={id}
              className={`pulau-place at-${id} ${open.includes(id) ? '' : 'closed'} ${shown === id ? 'shown' : ''} ${alongOf(PULAU[id].sign, tall) > EDGE ? 'at-edge' : ''}`}
              style={spotOn(PULAU[id].sign, tall)}
            >
              {/* For whoever does not see the map: each island can be tapped by its name, too. */}
              <button
                type="button"
                className="pulau-tap"
                data-pulau={id}
                disabled={!open.includes(id)}
                aria-label={PULAU[id].name}
                onClick={(e) => {
                  e.stopPropagation()
                  onTap(id)
                }}
              />
              {what && (
                <span key={what} className="pulau-found">
                  <MuatanArt what={what} />
                </span>
              )}
              {(signs || known.has(id)) && <span className="pulau-sign">{PULAU[id].name}</span>}
              {shown === id && <Hand className="pulau-hand" />}
            </span>
          )
        })}
        <SailingShip here={here} trip={trip} tall={tall} />
        {visit && (
          <span
            key={visit.id}
            className="pulau-visit"
            style={
              { ...spotOn(PULAU[visit.id].sign, tall), '--x': alongOf(PULAU[visit.id].sign, tall) } as CSSProperties
            }
          >
            {visit.what}
          </span>
        )}
      </div>
      {children}
    </div>
  )
}

/** The boat lies in its harbour, and while it sails it comes from where it was. */
function SailingShip({ here, trip, tall }: { here: Harbour; trip: Trip | null; tall: boolean }) {
  const ship = useRef<HTMLSpanElement>(null)
  const sailed = useRef(0)
  useLayoutEffect(() => {
    const el = ship.current
    if (!el || !trip || trip.n === sailed.current || calm()) return
    sailed.current = trip.n
    const sheet = el.parentElement!.getBoundingClientRect()
    const steps = stepsOf(trip.way, tall)
    const end = steps[steps.length - 1]
    el.animate?.(
      steps.map(({ x, y, offset }) => ({
        offset,
        transform: `translate(${((x - end.x) * sheet.width).toFixed(1)}px, ${((y - end.y) * sheet.height).toFixed(1)}px)`,
      })),
      { duration: trip.ms, easing: 'cubic-bezier(0.45, 0.1, 0.45, 0.95)' },
    )
  }, [trip, tall])

  const way = trip?.way
  const left = way !== undefined && way[way.length - 1][0] < way[0][0]
  return (
    <span ref={ship} className="pulau-boat" style={spotOn(harbourAt(here), tall)} aria-hidden="true">
      <span className={`pulau-rocks ${left ? 'left' : ''}`}>
        <Ship />
      </span>
    </span>
  )
}

/** Small waves here and there, where there is no land. */
const WAVES: readonly Point[] = [
  [96.5, -3.5],
  [99, -6.5],
  [105.5, 5.2],
  [106.2, -9.6],
  [112.8, -10],
  [110.2, 4.6],
  [122.5, 4.6],
  [126.5, 2.4],
  [134.5, 2.6],
  [140.5, 1.2],
  [128.6, -6.2],
  [134, -9.8],
  [120.8, -10.2],
  [101.5, 6.3],
]
function Waves({ tall }: { tall: boolean }) {
  return (
    <g fill="none" stroke="#c9eef7" strokeWidth={0.28} strokeLinecap="round">
      {WAVES.filter(([east, north]) => !tall || east < FOLD || north < EAST_NORTH - 0.8).map((at) => {
        const { x, y } = onSheet(at, tall)
        return <path key={at.join()} d={`M${x} ${y}q0.6-0.7 1.2 0t1.2 0`} />
      })}
    </g>
  )
}
