/** The flat shapes of Shape Town, and a finished picture made of them. */
import { BLOCK_PATHS, transformOf, type Block, type TownPicture } from '../data/town'
import { COLORS } from '../data/shapes'

type ShapeProps = {
  block: Pick<Block, 'kind' | 'size'>
  x: number
  y: number
  turn: number
  className?: string
  fill?: string
}

/** One shape where it lies on the grid. */
export function BlockShape({ block, x, y, turn, className, fill }: ShapeProps) {
  return (
    <path
      className={className}
      d={BLOCK_PATHS[block.kind]}
      transform={transformOf({ ...block, turn }, x, y)}
      style={fill ? { fill } : undefined}
      vectorEffect="non-scaling-stroke"
    />
  )
}

/** The squares it is built on, where they help to see what goes where. */
export function Squares({ picture }: { picture: TownPicture }) {
  return Array.from({ length: picture.w * picture.h }, (_, i) => (
    <rect
      key={i}
      className="town-square"
      x={i % picture.w}
      y={Math.floor(i / picture.w)}
      width={1}
      height={1}
      vectorEffect="non-scaling-stroke"
    />
  ))
}

/** Eyes, windows and buttons. */
export function TownDots({ picture }: { picture: TownPicture }) {
  return (
    <g className="town-dots">
      {picture.dots?.map(([x, y, r]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r={r} vectorEffect="non-scaling-stroke" />
      ))}
    </g>
  )
}

/** The whole picture as it was thought up. */
export function TownArt({ picture, grid = false }: { picture: TownPicture; grid?: boolean }) {
  return (
    <svg viewBox={`-0.15 -0.15 ${picture.w + 0.3} ${picture.h + 0.3}`} aria-hidden="true" focusable="false">
      {grid && <Squares picture={picture} />}
      {picture.blocks.map((block, i) => (
        <BlockShape key={i} block={block} {...block} className="town-block" fill={COLORS[block.color]} />
      ))}
      <TownDots picture={picture} />
    </svg>
  )
}
