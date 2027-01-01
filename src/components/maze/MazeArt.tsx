/**
 * The maze itself: hedges, earth, pillows, snow, clouds or streets, with the
 * paths between them. It is drawn once and then stands still; everything that
 * moves lies on top of it. A cell is 100 wide in here.
 */
import { memo, useId, useMemo, type ReactNode } from 'react'
import type { WorldId } from '../../data/mazePlaces'
import { middleOf, type Maze } from '../../games/mazeGrid'

type Wall = { x1: number; y1: number; x2: number; y2: number }

const at = (maze: Maze, place: number) => {
  const { x, y } = middleOf(maze, place)
  return `${x * 100} ${y * 100}`
}

/** All the paths, as one line that is drawn very thick. */
function pathsOf(maze: Maze): string {
  return maze.open
    .flatMap((to, place) => to.filter((next) => next > place).map((next) => `M${at(maze, place)}L${at(maze, next)}`))
    .join('')
}

/** The walls between cells and around all of them, each one cell long. */
function wallsOf(maze: Maze): Wall[] {
  const { cols, rows, open } = maze
  const count = cols * rows
  const used = (x: number, y: number) => x >= 0 && y >= 0 && x < cols && y < rows && open[y * cols + x].length > 0
  const joined = (a: number, b: number) =>
    [a, a + count].some((one) => open[one].some((other) => other === b || other === b + count))
  const walls: Wall[] = []
  for (let y = 0; y <= rows; y++) {
    for (let x = 0; x <= cols; x++) {
      const here = y * cols + x
      // Above this cell, and on its left.
      if ((used(x, y) || used(x, y - 1)) && !(used(x, y) && used(x, y - 1) && joined(here, here - cols)))
        walls.push({ x1: x, y1: y, x2: x + 1, y2: y })
      if ((used(x, y) || used(x - 1, y)) && !(used(x, y) && used(x - 1, y) && joined(here, here - 1)))
        walls.push({ x1: x, y1: y, x2: x, y2: y + 1 })
    }
  }
  return walls
}

/** Beside a bridge a corner may be left without any wall: something stands there on its own. */
function postsOf({ cols, rows }: Maze, walls: readonly Wall[]): string {
  const held = new Set(walls.flatMap(({ x1, y1, x2, y2 }) => [`${x1} ${y1}`, `${x2} ${y2}`]))
  let posts = ''
  for (let y = 1; y < rows; y++) {
    for (let x = 1; x < cols; x++) if (!held.has(`${x} ${y}`)) posts += `M${x * 100} ${y * 100}h0.1`
  }
  return posts
}

const line = ({ x1, y1, x2, y2 }: Wall, short = 0) => {
  const [dx, dy] = [(x2 - x1) * short * 100, (y2 - y1) * short * 100]
  return `M${x1 * 100 + dx} ${y1 * 100 + dy}L${x2 * 100 - dx} ${y2 * 100 - dy}`
}

/** The same number for the same wall, every time: for its colour, and whether something grows on it. */
const chance = ({ x1, y1, x2 }: Wall, salt: number) => {
  const mixed = Math.sin(x1 * 127.1 + y1 * 311.7 + x2 * 74.7 + salt * 53.3) * 43758.5453
  return mixed - Math.floor(mixed)
}

/** Round things in a row: a hedge, a bank of snow, a cloud. */
type Bumpy = { walls: readonly Wall[]; posts: string; size: number; every: number }

function Bumps({ walls, posts, size, every }: Bumpy) {
  const d = walls.map((wall) => line(wall)).join('') + posts
  const solid = { d, strokeLinecap: 'round' as const, fill: 'none' }
  const dots = { ...solid, strokeDasharray: `0.1 ${every - 0.1}` }
  return (
    <>
      <path {...solid} className="maze-bump-low" strokeWidth={size * 0.82} transform="translate(0 9)" />
      <path {...solid} className="maze-bump" strokeWidth={size * 0.84} />
      <path {...dots} className="maze-bump" strokeWidth={size} />
      <path
        {...dots}
        className="maze-bump-top"
        strokeWidth={size * 0.38}
        transform={`translate(${-size * 0.1} ${-size * 0.16})`}
      />
    </>
  )
}

const PILLOWS = ['#ff9eb5', '#8fc7ff', '#ffd36e', '#a9dd8c', '#c7a8f5', '#ffb07c']
const ROOFS = ['#e2604f', '#3fa7a0', '#f0a93b', '#7c86d8', '#c9587f']
const FLOWERS = ['#ffffff', '#ffd94d', '#ff9ec4', '#ffffff', '#ff7f6e']

type Standing = {
  world: WorldId
  walls: readonly Wall[]
  posts: string
  thick: number
  /** Whether something lies beside this wall. */
  beside: (wall: Wall) => boolean
}

/** What stands between the paths. */
function Walls({ world, walls, posts, thick, beside }: Standing): ReactNode {
  const middle = ({ x1, y1, x2, y2 }: Wall) => ({ x: (x1 + x2) * 50, y: (y1 + y2) * 50 })
  const some = (share: number, salt: number) => walls.filter((wall) => chance(wall, salt) < share)
  switch (world) {
    case 'garden':
      return (
        <>
          <Bumps walls={walls} posts={posts} size={thick * 1.16} every={20} />
          {some(0.4, 1).map((wall, i) => {
            const { x, y } = middle(wall)
            return (
              <g key={i} transform={`translate(${x + chance(wall, 2) * 24 - 12} ${y - 3})`}>
                <circle r={5.4} fill={FLOWERS[Math.floor(chance(wall, 3) * FLOWERS.length)]} />
                <circle r={2.1} fill="#f2a93b" />
              </g>
            )
          })}
        </>
      )
    case 'burrow':
      return some(0.75, 1).map((wall, i) => {
        const { x, y } = middle(wall)
        const big = 3.5 + chance(wall, 2) * 5
        return (
          <g key={i} transform={`translate(${x + chance(wall, 3) * 40 - 20} ${y})`}>
            <ellipse cy={1.6} rx={big * 1.25} ry={big * 0.86} className="maze-stone-low" />
            <ellipse rx={big * 1.25} ry={big * 0.8} className="maze-stone" />
          </g>
        )
      })
    case 'pillows':
      return walls.map((wall, i) => (
        <g key={i} fill="none" strokeLinecap="round">
          <path d={line(wall, 0.16)} stroke="#00000026" strokeWidth={thick * 1.06} transform="translate(0 7)" />
          <path
            d={line(wall, 0.16)}
            stroke={PILLOWS[Math.floor(chance(wall, 1) * PILLOWS.length)]}
            strokeWidth={thick * 1.06}
          />
          <path d={line(wall, 0.22)} stroke="#ffffff80" strokeWidth={thick * 0.2} transform="translate(-2 -4)" />
        </g>
      ))
    case 'snow':
      return (
        <>
          <Bumps walls={walls} posts={posts} size={thick * 1.1} every={25} />
          {some(0.3, 1).map((wall, i) => {
            // A tree is so tall that it would stand in front of what she is looking for.
            if (beside(wall)) return null
            const { x, y } = middle(wall)
            return (
              <g key={i} transform={`translate(${x + chance(wall, 2) * 30 - 15} ${y + 4})`}>
                <path d="M0-30 11-9H6L15 8H-15L-6-9H-11z" fill="#3f8f6a" />
                <path d="M0-30 5.5-19.5Q0-15-5.5-19.5z" fill="#fff" />
              </g>
            )
          })}
        </>
      )
    case 'sky':
      return <Bumps walls={walls} posts={posts} size={thick * 1.22} every={33.333} />
    case 'town':
      return walls.map((wall, i) => (
        <g key={i} fill="none">
          <path d={line(wall, 0.14)} stroke="#5d687a" strokeWidth={thick * 0.72} transform="translate(0 7)" />
          <path
            d={line(wall, 0.14)}
            stroke={ROOFS[Math.floor(chance(wall, 1) * ROOFS.length)]}
            strokeWidth={thick * 0.72}
          />
          <path d={line(wall, 0.14)} stroke="#ffffff73" strokeWidth={thick * 0.14} />
        </g>
      ))
  }
}

type Props = {
  maze: Maze
  world: WorldId
  /** How wide a path is, out of 100. */
  wide: number
  /** The places where something lies. */
  taken: ReadonlySet<number>
}

export const MazeArt = memo(function MazeArt({ maze, world, wide, taken }: Props) {
  const paths = useMemo(() => pathsOf(maze), [maze])
  const walls = useMemo(() => wallsOf(maze), [maze])
  // A maze that is one path only has whole cells left out: what stands there is not for hedges.
  const posts = useMemo(
    () => (maze.open.slice(0, maze.cols * maze.rows).every((to) => to.length > 0) ? postsOf(maze, walls) : ''),
    [maze, walls],
  )
  const beside = ({ x1, y1, x2, y2 }: Wall) => {
    const has = (x: number, y: number) =>
      x >= 0 && y >= 0 && x < maze.cols && y < maze.rows && taken.has(y * maze.cols + x)
    return has(x1, y1) || (x1 === x2 ? has(x1 - 1, y1) : y1 === y2 && has(x1, y1 - 1))
  }
  const mask = useId()
  const [width, height] = [maze.cols * 100, maze.rows * 100]
  const thick = { d: paths, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  return (
    <svg
      className="maze-art"
      viewBox={`-30 -30 ${width + 60} ${height + 60}`}
      style={{ left: `calc(var(--cell) * -0.3)`, width: `calc(var(--cell) * ${maze.cols + 0.6})` }}
      aria-hidden="true"
    >
      <mask id={mask} maskUnits="userSpaceOnUse" x={-30} y={-30} width={width + 60} height={height + 60}>
        <path {...thick} stroke="#fff" strokeWidth={wide} />
      </mask>
      <path {...thick} className="maze-mass-low" strokeWidth={150} transform="translate(0 8)" />
      <path {...thick} className="maze-mass" strokeWidth={150} />
      <g mask={`url(#${mask})`}>
        <rect x={-30} y={-30} width={width + 60} height={height + 60} className="maze-face" />
        <path {...thick} className="maze-floor" strokeWidth={wide} transform="translate(0 9)" />
        {world === 'town' && <path {...thick} className="maze-lines" strokeLinecap="butt" strokeWidth={3.4} />}
      </g>
      <Walls world={world} walls={walls} posts={posts} thick={102 - wide} beside={beside} />
    </svg>
  )
})

/** The bridges, each on its own: whoever goes below has to go below it. */
export function Bridge({ maze, place, wide }: { maze: Maze; place: number; wide: number }) {
  const { x } = middleOf(maze, place)
  const over = place % (maze.cols * maze.rows)
  // Which way the path on the bridge goes.
  const upright = maze.open[over].some((next) => middleOf(maze, next).x === x)
  const half = wide / 2
  return (
    <svg viewBox="-60 -60 120 120" aria-hidden="true">
      <g transform={upright ? 'rotate(90)' : undefined}>
        <rect x={-52} y={-half + 4} width={104} height={wide + 4} rx={7} fill="#00000038" />
        <rect x={-52} y={-half} width={104} height={wide} rx={6} className="maze-planks" />
        <path
          d={[-39, -26, -13, 0, 13, 26, 39].map((at) => `M${at} ${-half}V${half}`).join('')}
          className="maze-gaps"
          strokeWidth={2.2}
        />
        <path d={`M-52 ${-half}H52M-52 ${half}H52`} className="maze-rail" strokeWidth={8} strokeLinecap="round" />
        <path
          d={`M-52 ${-half - 1.5}H52M-52 ${half - 1.5}H52`}
          className="maze-rail-top"
          strokeWidth={2.4}
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}
