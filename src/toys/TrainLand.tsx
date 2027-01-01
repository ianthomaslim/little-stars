/** What is seen of the land: grass, water and roads, the rails on them, and everything that stands there. */
import { memo, useMemo } from 'react'
import { Figure } from '../books/Figure'
import { emojiName } from '../data/emoji'
import {
  beside,
  groundAt,
  HILL,
  inside,
  isPlace,
  opposite,
  railsAt,
  SIDES,
  sidesOf,
  spotAt,
  WATER,
  type Land,
  type Side,
  type Spot,
  type Thing,
} from './train'
import {
  BalloonArt,
  CargoArt,
  DriverArt,
  EngineArt,
  EyeArt,
  HillArt,
  PlaceIcon,
  PlanksArt,
  PlatformArt,
  RailArt,
  RoadArt,
  SignArt,
  ThingArt,
  WagonArt,
} from './TrainArt'
import type { Wagon } from './trainlands'
import { hillLayer, LIGHTS, platformSide, roadUp, thingLayer } from './trainlook'
import type { Rider } from './trainpeople'
import { PLACE_NAMES } from './trainwords'

/** Where a cell is, for the style sheet: `--l` and `--t` are where the first one begins, and `--c` is its size. */
const placed = ({ x, y }: Spot, wide = 1, high = 1) => ({
  left: `calc(var(--l) + var(--c) * ${x})`,
  top: `calc(var(--t) + var(--c) * ${y})`,
  width: `calc(var(--c) * ${wide})`,
  height: `calc(var(--c) * ${high})`,
})

// ------------------------------------------------------------------ grass, water and roads

/** The same number for the same cell each time, so that the grass does not change while she draws. */
const chance = (x: number, y: number, n: number) => {
  const mixed = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453
  return mixed - Math.floor(mixed)
}

/** All that can be seen, in hundredths of a cell. */
export type View = { left: number; top: number; right: number; bottom: number }

const PETALS = ['#fff', '#ffe066', '#ffc4dc'] as const

/** Blades of grass and little flowers, also beside the land. */
const Grass = memo(function Grass({ left, top, right, bottom }: View) {
  const marks = []
  for (let y = Math.floor(top / 100); y * 100 < bottom; y++)
    for (let x = Math.floor(left / 100); x * 100 < right; x++) {
      if ((x + y) % 2 === 0)
        marks.push(
          <rect key={`${x} ${y}`} x={x * 100} y={y * 100} width={100} height={100} fill="#fff" opacity={0.07} />,
        )
      for (let n = 0; n < 2; n++) {
        const [cx, cy] = [x * 100 + 12 + chance(x, y, n) * 76, y * 100 + 14 + chance(y, x, n + 5) * 72]
        const kind = chance(x, y, n + 9)
        const at = `translate(${cx.toFixed(0)} ${cy.toFixed(0)})`
        if (kind < 0.55)
          marks.push(
            <path
              key={`${x} ${y} ${n}`}
              transform={at}
              d="M-7 0Q-6 -8 -9 -11M0 0Q1 -9 0 -14M7 0Q7 -7 10 -10"
              stroke="#7cbf5a"
              strokeWidth={3}
              strokeLinecap="round"
              fill="none"
            />,
          )
        else if (kind > 0.8)
          marks.push(
            <g key={`${x} ${y} ${n}`} transform={at}>
              <circle r={4.6} fill={PETALS[Math.floor(chance(x, y, n + 3) * 3)]} />
              <circle r={1.8} fill="#f0a92e" />
            </g>,
          )
      }
    }
  return <g>{marks}</g>
})

/** Rivers and ponds: cells with water side by side run into each other, and a river leaves the land at its edge. */
function waterLines(land: Land): { lines: string; fills: string } {
  const isWater = (spot: Spot) => inside(land, spot) && groundAt(land, spot) === WATER
  const lines: string[] = []
  const fills: string[] = []
  land.ground.forEach((ground, cell) => {
    if (ground !== WATER) return
    const spot = spotAt(land, cell)
    const [x, y] = [spot.x * 100 + 50, spot.y * 100 + 50]
    const wet = SIDES.filter((side) => isWater(beside(spot, side)))
    lines.push(`M${x} ${y}h0.1`)
    for (const side of wet) if (side === 1 || side === 2) lines.push(`M${x} ${y}${side === 1 ? 'h' : 'v'}100`)
    if (wet.length === 1 && !inside(land, beside(spot, opposite(wet[0])))) {
      const out = opposite(wet[0])
      lines.push(`M${x} ${y}${out % 2 ? 'h' : 'v'}${out === 1 || out === 2 ? 900 : -900}`)
    }
    if (
      isWater({ x: spot.x + 1, y: spot.y }) &&
      isWater({ x: spot.x, y: spot.y + 1 }) &&
      isWater({ x: spot.x + 1, y: spot.y + 1 })
    )
      // prettier-ignore
      fills.push(`M${x} ${y}h100v100h-100z`)
  })
  return { lines: lines.join(''), fills: fills.join('') }
}

const Water = memo(function Water({ lines, fills, waves }: { lines: string; fills: string; waves: string }) {
  const round = { strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <g>
      <path d={lines} stroke="#8fc96a" strokeWidth={98} {...round} />
      <path d={lines} stroke="#f3dfa6" strokeWidth={90} {...round} />
      <path d={lines} stroke="#3fa9dc" strokeWidth={76} {...round} />
      <path d={fills} fill="#3fa9dc" />
      <path d={lines} stroke="#5cc1ec" strokeWidth={66} {...round} transform="translate(0 3)" />
      <path d={fills} fill="#5cc1ec" transform="translate(0 3)" />
      <path d={waves} stroke="#c4ecfb" strokeWidth={4} strokeLinecap="round" fill="none" />
    </g>
  )
})

/** Everything that lies flat on the ground. */
export const GroundArt = memo(function GroundArt({ land, all }: { land: Land; all: View }) {
  const { lines, fills } = useMemo(() => waterLines(land), [land])
  const waves = land.ground
    .flatMap((ground, cell) => {
      if (ground !== WATER) return []
      const { x, y } = spotAt(land, cell)
      const [dx, dy] = [26 + chance(x, y, 1) * 22, 34 + chance(x, y, 2) * 32]
      return [`M${(x * 100 + dx).toFixed(0)} ${(y * 100 + dy).toFixed(0)}q6 -7 12 0t12 0`]
    })
    .join('')
  return (
    <>
      <Grass {...all} />
      {lines && <Water lines={lines} fills={fills} waves={waves} />}
      {land.things.map(
        (thing) =>
          thing.kind === 'gate' && (
            <g key={thing.id} transform={`translate(${thing.x * 100} ${thing.y * 100})`}>
              <RoadArt up={roadUp(land, thing)} rails={railsAt(land, thing) > 0} />
            </g>
          ),
      )}
      {land.things.map((thing) => {
        const side = isPlace(thing.kind) ? platformSide(land, thing) : undefined
        return (
          side !== undefined && (
            <g key={thing.id} transform={`translate(${thing.x * 100} ${thing.y * 100}) rotate(${side * 90} 50 50)`}>
              <PlatformArt />
            </g>
          )
        )
      })}
      {land.rails.map((rails, cell) => {
        if (rails === 0) return null
        const spot = spotAt(land, cell)
        const road = land.things.some(({ kind, x, y }) => kind === 'gate' && x === spot.x && y === spot.y)
        return (
          <g key={cell} transform={`translate(${spot.x * 100} ${spot.y * 100})`}>
            {road && <PlanksArt up={roadUp(land, spot)} />}
            <g className="rail-piece">
              <RailArt rails={rails} ground={road ? HILL : land.ground[cell]} />
            </g>
          </g>
        )
      })}
    </>
  )
})

// ------------------------------------------------------------------ what stands there

/** A hill has an opening where rails go in, but not towards the next hill: it is one long tunnel then. */
function openings(land: Land, spot: Spot): number {
  return sidesOf(railsAt(land, spot)).reduce<number>(
    (all, side) => (groundAt(land, beside(spot, side)) === HILL ? all : all | (1 << side)),
    0,
  )
}

/** A thing in its cell. Its picture reaches over the upper edge. */
const ThingView = memo(function ThingView({ id, kind, x, y }: Thing) {
  return (
    <span
      className={`rail-thing is-${kind}`}
      data-thing={id}
      style={{ ...placed({ x, y: y - 0.2 }, 1, 1.2), zIndex: thingLayer(y) }}
    >
      <span>{kind !== 'gate' && <ThingArt kind={kind} look={id} />}</span>
    </span>
  )
})

/** The two bars beside the rails, where a road crosses them. They go down when the train comes, one behind it. */
const GateView = memo(function GateView({ id, x, y, up }: Thing & { up: boolean }) {
  return (
    <span className={`rail-gate ${up ? 'up' : 'along'}`} data-gate={id} style={placed({ x, y })}>
      {[0, 1].map((side) => (
        <span key={side} style={{ zIndex: thingLayer(y) + (up && side === 0 ? 0 : 3) }}>
          <i className="rail-post" />
          <i className="rail-bar" />
        </span>
      ))}
    </span>
  )
})

const HillView = memo(function HillView({ x, y, rails, look }: Spot & { rails: number; look: number }) {
  return (
    <span className="rail-hill" style={{ ...placed({ x: x - 0.25, y: y - 0.5 }, 1.5, 1.56), zIndex: hillLayer(y) }}>
      <HillArt rails={rails} look={look} />
    </span>
  )
})

/** Everything that stands on the land, apart from what she has in her hand. */
export const Things = memo(function Things({ land, hidden }: { land: Land; hidden?: number }) {
  return (
    <>
      {land.ground.map((ground, cell) => {
        if (ground !== HILL) return null
        const spot = spotAt(land, cell)
        return <HillView key={`hill ${cell}`} {...spot} rails={openings(land, spot)} look={spot.x + spot.y * 2} />
      })}
      {land.things.map((thing) =>
        thing.id === hidden ? null : thing.kind === 'gate' ? (
          railsAt(land, thing) > 0 && <GateView key={thing.id} {...thing} up={roadUp(land, thing)} />
        ) : (
          <ThingView key={thing.id} {...thing} />
        ),
      )}
    </>
  )
})

/** At night there is light in the windows. */
export const Lights = memo(function Lights({ land }: { land: Land }) {
  return (
    <div className="rail-lights">
      {land.things.flatMap(({ id, kind, x, y }) =>
        (LIGHTS[kind] ?? []).map(([across, down]) => (
          <i key={`${id} ${across}`} style={placed({ x: x + across / 100, y: y - 0.2 + down / 100 }, 0, 0)} />
        )),
      )}
    </div>
  )
})

// ------------------------------------------------------------------ points

/** An arrow beside the points: it shows where the train will go. */
export const Sign = memo(function Sign({
  cell,
  x,
  y,
  from,
  to,
  onTurn,
}: Spot & {
  cell: number
  from: Side
  to: Side
  onTurn: (cell: number) => void
}) {
  return (
    <button
      className="rail-sign"
      data-cell={cell}
      style={placed({ x, y }, 0, 0)}
      // A finger or a mouse is dealt with by the whole land; this is for the keyboard.
      onClick={({ detail }) => detail === 0 && onTurn(cell)}
      aria-label="Turn the points"
    >
      <span key={`${from} ${to}`}>
        <SignArt from={from} to={to} />
      </span>
    </button>
  )
})

// ------------------------------------------------------------------ the train

/** The engine and the wagons. Their places are set from the script, by their numbers: the engine is 0. */
export const Cars = memo(function Cars({ wagons }: { wagons: readonly Wagon[] }) {
  return (
    <>
      <div className="rail-car engine" data-car={0}>
        <div className="rail-hop">
          <EngineArt />
          <span className="rail-driver">
            <DriverArt />
          </span>
          <span className="rail-eye">
            <EyeArt />
          </span>
          <span className="rail-eye">
            <EyeArt />
          </span>
        </div>
      </div>
      {wagons.map((wagon, n) => (
        // The same kind at the same place is the same wagon.
        <div key={`${n} ${wagon}`} className={`rail-car ${wagon}`} data-car={n + 1}>
          <div className="rail-hop">
            <WagonArt wagon={wagon} />
            {(wagon === 'apples' || wagon === 'piano') && (
              <span className="rail-cargo">
                <CargoArt wagon={wagon} />
              </span>
            )}
            {wagon === 'balloon' && (
              <span className="rail-balloon">
                <BalloonArt />
              </span>
            )}
          </div>
        </div>
      ))}
    </>
  )
})

/** An animal that waits, rides or has arrived. While it waits it thinks of where it wants to go. */
export const RiderView = memo(function RiderView({ rider, speaks }: { rider: Rider; speaks: boolean }) {
  const { id, who, to, station, done } = rider
  const waits = station !== undefined && !done
  return (
    <div
      className={`rail-rider ${waits ? 'waits' : done ? 'done' : 'rides'} ${speaks ? 'speaks' : ''}`}
      data-rider={id}
      role="img"
      aria-label={waits ? `The ${emojiName(who)} waits: ${PLACE_NAMES[to].en}` : `The ${emojiName(who)}`}
    >
      <div>
        <span className="rail-body">
          <Figure who={who} pose={done ? 'wave' : 'stand'} />
        </span>
        {waits && (
          <span className="rail-thought">
            <PlaceIcon place={to} />
          </span>
        )}
      </div>
    </div>
  )
})

// ------------------------------------------------------------------ small, to choose from

/** A whole land on a button: only its lines and what it is made of. */
export const SmallLand = memo(function SmallLand({ land }: { land: Land }) {
  const { lines, fills } = waterLines(land)
  const rails = land.rails
    .flatMap((mask, cell) => {
      const { x, y } = spotAt(land, cell)
      return sidesOf(mask).map((side) => {
        const [dx, dy] = [[0, -50], [50, 0], [0, 50], [-50, 0]][side] // prettier-ignore
        return `M${x * 100 + 50 + dx} ${y * 100 + 50 + dy}L${x * 100 + 50} ${y * 100 + 50}`
      })
    })
    .join('')
  const round = { strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' }
  return (
    <svg className="rail-small" viewBox={`-30 -30 ${land.cols * 100 + 60} ${land.rows * 100 + 60}`} aria-hidden="true">
      <path d={lines} stroke="#5cc1ec" strokeWidth={84} {...round} />
      <path d={fills} fill="#5cc1ec" />
      <path d={rails} stroke="#cdb888" strokeWidth={62} {...round} />
      <path d={rails} stroke="#8d5b33" strokeWidth={34} {...round} />
      {land.ground.map((ground, cell) => {
        const { x, y } = spotAt(land, cell)
        return ground === HILL && <circle key={cell} cx={x * 100 + 50} cy={y * 100 + 40} r={62} fill="#57a84e" />
      })}
      {[...land.things]
        .sort((a, b) => a.y - b.y)
        .map(
          ({ id, kind, x, y }) =>
            kind !== 'gate' && (
              <svg key={id} x={x * 100 - 10} y={y * 100 - 40} width={120} height={144} viewBox="0 0 100 120">
                <ThingArt kind={kind} look={id} />
              </svg>
            ),
        )}
    </svg>
  )
})
