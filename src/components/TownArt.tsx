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

/** The country her town is in: hills, a sun, two clouds, and a road along the front of it. */
export function TownLand() {
  return (
    <div className="town-land" aria-hidden="true">
      <svg className="town-sun" viewBox="0 0 60 60">
        <path
          d="M30 2l4 10h-8zM30 58l4-10h-8zM2 30l10 4v-8zM58 30l-10 4v-8zM10 10l10 5-5 5zM50 50l-10-5 5-5zM50 10l-5 10-5-5zM10 50l5-10 5 5z"
          fill="#FFD65C"
        />
        <circle cx={30} cy={30} r={15} fill="#FFCF4A" />
      </svg>
      <svg className="town-cloud one" viewBox="0 0 120 50">
        <path d="M20 46a14 14 0 0 1 2-28 23 23 0 0 1 42-7 18 18 0 0 1 33 9 13 13 0 0 1 3 26z" fill="#fff" />
      </svg>
      <svg className="town-cloud two" viewBox="0 0 120 50">
        <path d="M20 46a14 14 0 0 1 2-28 23 23 0 0 1 42-7 18 18 0 0 1 33 9 13 13 0 0 1 3 26z" fill="#fff" />
      </svg>
      <svg className="town-hills" viewBox="0 0 400 200" preserveAspectRatio="none">
        <path d="M0 62Q70 6 150 40T300 26 400 44V200H0z" fill="#BFE6A6" />
        <path d="M0 78Q90 48 190 70T400 60V200H0z" fill="#9BD672" />
      </svg>
      <div className="town-road" />
    </div>
  )
}
