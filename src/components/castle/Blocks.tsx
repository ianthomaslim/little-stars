/** A building of blocks on a board of squares. It can be turned, taken apart floor by floor, counted, and built on. */
import type { CSSProperties, ReactNode } from 'react'
import { COLORS } from '../../data/shapes'
import { at, FLOORS, inFloors, type Plan } from '../../games/castle'
import { Hand } from '../Hand'
import { CORNER, project, roomOf, useView, type Point, type View } from './view'

const UNIT = 60
const line = (points: readonly Point[]) =>
  `M${points.map(([x, y]) => `${(x * UNIT).toFixed(1)} ${(y * UNIT).toFixed(1)}`).join('L')}Z`

type Corner = readonly [x: number, y: number, z: number]
const face = (view: View, floor: number, ...corners: Corner[]) =>
  line(corners.map(([x, y, z]) => project(view, x, y, z, floor)))

/** One block: its front, its right side and its top. */
function Block({ view, x, y, z, number }: { view: View; x: number; y: number; z: number; number?: number }) {
  const fill = COLORS[FLOORS[z]]
  const [X, Y, Z] = [x + 1, y + 1, z + 1]
  const [cx, cy] = project(view, x + 0.5, y + 0.5, Z, z)
  return (
    <>
      <path d={face(view, z, [x, y, z], [X, y, z], [X, y, Z], [x, y, Z])} fill={fill} />
      <path d={face(view, z, [X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z])} fill={fill} />
      <path
        d={face(view, z, [X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z])}
        fill="#10102a"
        opacity={0.28 * Math.min(1, view.ux)}
      />
      <path d={face(view, z, [x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z])} fill={fill} />
      <path
        d={face(view, z, [x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z])}
        fill="#fff"
        opacity={0.44 * Math.min(1, view.vz)}
      />
      {number !== undefined && (
        <g className="castle-number">
          <circle cx={cx * UNIT} cy={cy * UNIT} r={13} />
          <text x={cx * UNIT} y={cy * UNIT + 6}>
            {number}
          </text>
        </g>
      )}
    </>
  )
}

type Props = {
  plan: Plan
  look?: View
  /** How high it may get: the picture has room for that from the start. */
  high: number
  /** So many of them are counted already. */
  counted?: number
  /** A block that does not belong there: it comes down, shakes and is gone. */
  wrong?: { x: number; y: number } | null
  /** The hand points at this square. */
  pointed?: { x: number; y: number } | null
  /** The mirror stands after so many squares. */
  mirror?: number
  className?: string
  onTap?: (x: number, y: number) => void
  /** A tap above the blocks, where the next one would be. */
  onAir?: (x: number) => void
  children?: ReactNode
}

export function Blocks({
  plan,
  look = CORNER,
  high,
  counted = 0,
  wrong,
  pointed,
  mirror,
  className = '',
  onTap,
  onAir,
  children,
}: Props) {
  const view = useView(look)
  const wide = plan[0].length
  const deep = plan.length
  const room = roomOf(wide, deep, high, { ...CORNER, gap: view.gap })
  // However it is turned, its middle stays where it is.
  const [homeX, homeY] = project(CORNER, wide / 2, deep / 2, high / 2)
  const [midX, midY] = project(view, wide / 2, deep / 2, high / 2)
  const shift = [homeX - midX, homeY - midY]
  const order = counted > 0 ? inFloors(plan) : []
  const numberOf = (x: number, y: number, z: number) => {
    const i = order.findIndex((one) => one.x === x && one.y === y && one.z === z)
    return i >= 0 && i < counted ? i + 1 : undefined
  }
  const E = 0.14
  const spot = pointed && project(view, pointed.x + 0.5, pointed.y + 0.5, at(plan, pointed.x, pointed.y))
  const rows = Array.from({ length: deep }, (_, i) => deep - 1 - i)
  const columns = Array.from({ length: wide }, (_, x) => x)
  return (
    <div
      className={`castle-blocks ${className}`}
      style={{ '--ratio': (room.w / room.h).toFixed(4), aspectRatio: `${room.w} / ${room.h}` } as CSSProperties}
    >
      <svg
        viewBox={[room.x, room.y, room.w, room.h].map((n) => (n * UNIT).toFixed(1)).join(' ')}
        role={onTap ? 'group' : 'img'}
        aria-label="Blocks"
      >
        <g transform={`translate(${(shift[0] * UNIT).toFixed(1)} ${(shift[1] * UNIT).toFixed(1)})`}>
          <path
            className="castle-plate"
            d={face(view, 0, [-E, -E, 0], [wide + E, -E, 0], [wide + E, deep + E, 0], [-E, deep + E, 0])}
          />
          <path
            className="castle-plate is-edge"
            d={face(view, 0, [-E, -E, 0], [wide + E, -E, 0], [wide + E, -E, -0.16], [-E, -E, -0.16])}
          />
          <path
            className="castle-plate is-edge"
            d={face(
              view,
              0,
              [wide + E, -E, 0],
              [wide + E, deep + E, 0],
              [wide + E, deep + E, -0.16],
              [wide + E, -E, -0.16],
            )}
          />
          {rows.map((y) =>
            columns.map((x) => (
              <path
                key={`${x}-${y}`}
                className={`castle-square ${pointed?.x === x && pointed.y === y ? 'is-pointed' : ''}`}
                d={face(view, 0, [x, y, 0], [x + 1, y, 0], [x + 1, y + 1, 0], [x, y + 1, 0])}
              />
            )),
          )}
          {/* Above the front row: where the next block would be. */}
          {onTap &&
            columns.map((x) => (
              <path
                key={x}
                className="castle-air"
                d={line([
                  project(view, x, 0, 0),
                  project(view, x + 1, 0, 0),
                  project(view, x + 1, deep - 1, high),
                  project(view, x, deep - 1, high),
                ])}
                onClick={() => onAir?.(x)}
              />
            ))}
          {rows.map((y) =>
            columns.map((x) => {
              const h = at(plan, x, y)
              const bad = wrong?.x === x && wrong.y === y
              return (
                <g
                  key={`${x}-${y}`}
                  className={`castle-column ${onTap ? 'is-open' : ''}`}
                  role={onTap ? 'button' : undefined}
                  aria-label={onTap ? `Square ${x + 1}, row ${y + 1}` : undefined}
                  onClick={onTap && (() => onTap(x, y))}
                >
                  {onTap && (
                    <path
                      className="castle-hit"
                      d={face(view, 0, [x, y, 0], [x + 1, y, 0], [x + 1, y + 1, 0], [x, y + 1, 0])}
                    />
                  )}
                  {Array.from({ length: h }, (_, z) => (
                    <g key={z} className="castle-block">
                      <Block view={view} x={x} y={y} z={z} number={numberOf(x, y, z)} />
                    </g>
                  ))}
                  {bad && (
                    <g className="castle-block is-wrong">
                      <Block view={view} x={x} y={y} z={Math.min(h, FLOORS.length - 1)} />
                    </g>
                  )}
                </g>
              )
            }),
          )}
          {mirror !== undefined && (
            <path
              className="castle-mirror"
              d={face(
                view,
                0,
                [mirror, -0.25, 0],
                [mirror, deep + 0.25, 0],
                [mirror, deep + 0.25, high],
                [mirror, -0.25, high],
              )}
            />
          )}
        </g>
      </svg>
      {spot && (
        <span
          className="castle-points"
          style={{
            left: `${((spot[0] - room.x) / room.w) * 100}%`,
            top: `${((spot[1] - room.y) / room.h) * 100}%`,
          }}
        >
          <Hand />
        </span>
      )}
      {children}
    </div>
  )
}

/** What somebody sees who looks straight at it, on a card. */
export function SightArt({
  sight,
  from,
}: {
  sight: readonly (readonly (number | null)[])[]
  from: 'top' | 'front' | 'side'
}) {
  const wide = sight[0].length
  const side = 3
  const deep = from === 'top' ? sight.length : side
  // Everything on the cards has the same size, whatever is on them.
  const [left, above] = [(side - wide) / 2, from === 'top' ? 0 : side - sight.length]
  return (
    <svg viewBox={`-6 -6 ${side * UNIT + 12} ${deep * UNIT + 12}`} className="castle-sight" aria-hidden="true">
      {from !== 'top' && <path className="castle-ground" d={`M-4 ${side * UNIT + 2}H${side * UNIT + 4}`} />}
      {sight.map((row, y) =>
        row.map(
          (floor, x) =>
            (floor !== null || from === 'top') && (
              <rect
                key={`${x}-${y}`}
                x={(x + left) * UNIT + 1.5}
                y={(y + above) * UNIT + 1.5}
                width={UNIT - 3}
                height={UNIT - 3}
                rx={4}
                fill={floor === null ? '#e5d3b0' : COLORS[FLOORS[floor]]}
                stroke={floor === null ? '#b98b55' : 'rgba(20, 20, 50, 0.3)'}
                strokeWidth={2.5}
              />
            ),
        ),
      )}
    </svg>
  )
}

/** The map of a building: how many blocks stand on each square. */
export const MapArt = ({ plan }: { plan: Plan }) => (
  <svg
    viewBox={`-5 -5 ${plan[0].length * UNIT + 10} ${plan.length * UNIT + 10}`}
    className="castle-map"
    role="img"
    aria-label={`The map: ${plan
      .toReversed()
      .map((row) => row.join(' '))
      .join(', ')}`}
  >
    {plan.toReversed().map((row, y) =>
      row.map((h, x) => (
        <g key={`${x}-${y}`}>
          <rect
            x={x * UNIT}
            y={y * UNIT}
            width={UNIT}
            height={UNIT}
            fill={h > 0 ? '#fff' : '#e5d3b0'}
            stroke="#8a6a3c"
            strokeWidth={3}
          />
          {h > 0 && (
            <text x={(x + 0.5) * UNIT} y={(y + 0.5) * UNIT + 13}>
              {h}
            </text>
          )}
        </g>
      )),
    )}
  </svg>
)
