/** Solid blocks that stand on each other. */
import type { CSSProperties } from 'react'
import type { SolidId } from '../../data/solids'
import type { Brick } from '../../games/castle'
import { SolidArt } from '../SolidArt'

/** In the picture of each solid: the middle of its bottom, and of its top, on which the next one stands. */
const STANDS: Record<SolidId, { bottom: [number, number]; top: [number, number] }> = {
  cube: { bottom: [50, 77], top: [50, 25] },
  cuboid: { bottom: [50, 73], top: [50, 37] },
  cylinder: { bottom: [50, 78], top: [50, 24] },
  cone: { bottom: [50, 79], top: [50, 8] },
  pyramid: { bottom: [50, 76], top: [48, 10] },
  sphere: { bottom: [50, 88], top: [50, 10] },
}
const highOf = ({ solid }: Brick) => STANDS[solid].bottom[1] - STANDS[solid].top[1]

type Props = {
  bricks: readonly Brick[]
  /** What it is going to be: there is room for all of it from the start. */
  plan: readonly Brick[]
  /** One that does not belong there: it falls down again. */
  wrong?: Brick | null
  className?: string
}

export function TowerArt({ bricks, plan, wrong, className = '' }: Props) {
  const high = plan.reduce((sum, brick) => sum + highOf(brick), 0)
  const top = -high - 34
  const placed = [...bricks, ...(wrong ? [wrong] : [])]
  let x = 60
  let y = 0
  const spots = placed.map((brick) => {
    const { bottom, top: lid } = STANDS[brick.solid]
    const spot = { brick, x: x - bottom[0], y: y - bottom[1] }
    x = spot.x + lid[0]
    y = spot.y + lid[1]
    return spot
  })
  return (
    <svg
      viewBox={`0 ${top} 120 ${-top + 22}`}
      className={`castle-tower ${className}`}
      style={{ '--ratio': (120 / (-top + 22)).toFixed(4) } as CSSProperties}
      aria-hidden="true"
    >
      <ellipse cx={62} cy={6} rx={52} ry={12} fill="#10102a" opacity={0.12} />
      {spots.map((spot, i) => (
        <g key={i} transform={`translate(${spot.x} ${spot.y})`}>
          <g className={i < bricks.length ? 'castle-block' : 'castle-block is-wrong'}>
            <SolidArt {...spot.brick} />
          </g>
        </g>
      ))}
    </svg>
  )
}

export const BrickArt = ({ brick }: { brick: Brick }) => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <SolidArt {...brick} />
  </svg>
)
