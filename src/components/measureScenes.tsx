/** A piece of the number line, and a thing that is measured in blocks. */
import type { ReactNode } from 'react'
import { COLORS } from '../data/shapes'
import type { Stimulus } from '../games/types'
import type { Scene, Thing } from './scenes'

const WIDTH = 440

/** A flag with a number in it, its point on the line. The answer hangs under the line, where the others cannot hide it. */
function flag(n: number, x: number, y: number, found: boolean): ReactNode {
  const w = String(n).length * 14 + 14
  const box = found ? y + 14 : y - 46
  return (
    <g key={`flag-${n}`} className={`line-mark ${found ? 'found' : ''}`}>
      <rect x={x - w / 2} y={box} width={w} height={32} rx={8} />
      <path d={`M${x - 7} ${found ? y + 15 : y - 15}h14L${x} ${found ? y + 3 : y - 3}Z`} />
      <text x={x} y={box + 16} fontSize={24} textAnchor="middle" dominantBaseline="central">
        {n}
      </text>
    </g>
  )
}

/** Every number has its mark on the line, the tens have their name. The side to look on is coloured in. */
export function lineScene(s: Extract<Stimulus, { kind: 'line' }>, solved: boolean): Scene {
  const y = 58
  const at = (n: number) => 22 + ((n - s.from) / (s.to - s.from)) * (WIDTH - 44)
  const [low, high] = [Math.min(...s.marks), Math.max(...s.marks)]
  const side =
    s.side === 'more' ? [at(high), WIDTH - 6] : s.side === 'less' ? [6, at(low)] : s.side ? [at(low), at(high)] : null
  const numbers = Array.from({ length: s.to - s.from + 1 }, (_, i) => s.from + i)
  return {
    width: WIDTH,
    height: 106,
    things: [],
    back: (
      <g className="board-numbers">
        {side && <rect className="line-side" x={side[0]} y={y - 11} width={side[1] - side[0]} height={22} rx={6} />}
        <line className="line-road" x1={6} x2={WIDTH - 6} y1={y} y2={y} />
        {numbers.map((n) => {
          const half = n % 10 === 0 ? 12 : n % 5 === 0 ? 9 : 5
          return <line key={n} className="line-tick" x1={at(n)} x2={at(n)} y1={y - half} y2={y + half} />
        })}
        {numbers
          .filter((n) => n % 10 === 0)
          .map((n) => (
            <text key={n} x={at(n)} y={y + 30} fontSize={24} textAnchor="middle" dominantBaseline="central">
              {n}
            </text>
          ))}
        {s.marks.map((n) => flag(n, at(n), y, false))}
        {solved && flag(s.answer, at(s.answer), y, true)}
      </g>
    ),
  }
}

/** A row of blocks. What is to be added is shown as empty places, what is to come off is crossed out. */
export function barScene({ n, change }: Extract<Stimulus, { kind: 'bar' }>): Scene {
  const size = 40
  const things = Array.from({ length: n + Math.max(0, change) }, (_, i): Thing => ({
    x: 10 + i * size,
    y: 12,
    size,
    block: COLORS.blue,
    empty: i >= n,
    gone: change < 0 && i >= n + change,
  }))
  return { width: 420, height: size + 24, things }
}
