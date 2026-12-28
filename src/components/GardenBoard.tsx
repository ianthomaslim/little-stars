/** The garden seen from above: squares of grass, stones, leaves, the flower and the ladybird. */
import { emojiUrl } from '../data/emoji'
import { SIDE, TURN, next, type Cell, type Garden, type Move, type Way } from '../games/ladybird'

const SQUARE = 100
const middle = ({ x, y }: Cell) => ({ x: x * SQUARE + SQUARE / 2, y: y * SQUARE + SQUARE / 2 })

const COLOUR: Record<Way, string> = { left: '#3b82d6', up: '#8e6bd8', down: '#e08a1e', right: '#d9486a' }

/** An arrow in the colour of its way; a word instead for who reads already, and a number for more than one step. */
export function MoveCard({ move, asWord, numbered }: { move: Move; asWord?: boolean; numbered?: boolean }) {
  if (asWord)
    return (
      <b className="move-word" style={{ color: '#3a3560' }}>
        {move.way}
      </b>
    )
  return (
    <>
      <svg className="move-arrow" viewBox="0 0 60 60" aria-hidden="true">
        <path
          transform={`rotate(${TURN[move.way]} 30 30)`}
          d="M30 7L51 29H39V52H21V29H9z"
          fill={COLOUR[move.way]}
          stroke={COLOUR[move.way]}
          strokeWidth={5}
          strokeLinejoin="round"
        />
      </svg>
      {numbered && <b className="move-steps">{move.steps}</b>}
    </>
  )
}

type Props = {
  garden: Garden
  at: Cell
  /** Which way the ladybird looks, in degrees that only ever go the short way round. */
  turn: number
  /** The leaves it has already. */
  got: readonly number[]
  mood: 'waiting' | 'walking' | 'bumped' | 'there'
  /** Dots along this way, for who needs to see it. */
  shown: readonly Move[]
  /** Another flower for each garden. */
  nth: number
}

const FLOWERS = ['tulip', 'sunflower', 'rose', 'blossom', 'tulip'] as const

export function GardenBoard({ garden, at, turn, got, mood, shown, nth }: Props) {
  const bird = middle(at)
  const flower = middle(garden.flower)
  const dots: Cell[] = []
  let cell = garden.start
  for (const move of shown) for (let i = 0; i < move.steps; i++) dots.push((cell = next(cell, move.way)))
  return (
    <svg
      className={`garden-board ${mood}`}
      viewBox={`-6 -6 ${SIDE * SQUARE + 12} ${SIDE * SQUARE + 12}`}
      aria-hidden="true"
    >
      <rect x={-6} y={-6} width={SIDE * SQUARE + 12} height={SIDE * SQUARE + 12} rx={34} fill="#6fbf5e" />
      {Array.from({ length: SIDE * SIDE }, (_, i) => {
        const x = i % SIDE
        const y = Math.floor(i / SIDE)
        return (
          <rect
            key={i}
            x={x * SQUARE + 3}
            y={y * SQUARE + 3}
            width={SQUARE - 6}
            height={SQUARE - 6}
            rx={18}
            fill={(x + y) % 2 ? '#a5df8f' : '#b8e9a4'}
          />
        )
      })}
      {garden.stones.map(({ x, y }) => (
        <g key={`${x}-${y}`} transform={`translate(${x * SQUARE} ${y * SQUARE})`}>
          <path d="M16 72q-6 -34 24 -44q32 -10 44 18q8 34 -14 36H30q-12 0 -14 -10z" fill="#a9a7bd" />
          <path d="M28 52q4 -16 22 -18" fill="none" stroke="#d4d2e2" strokeWidth={7} strokeLinecap="round" />
        </g>
      ))}
      {dots.map((cell, i) => {
        const { x, y } = middle(cell)
        return <circle key={i} className="way-dot" cx={x} cy={y} r={11} style={{ ['--nth' as string]: i }} />
      })}
      {garden.leaves.map((leaf, i) => {
        const { x, y } = middle(leaf)
        return (
          <image
            key={i}
            className={`garden-leaf ${got.includes(i) ? 'got' : ''}`}
            href={emojiUrl('leaf')}
            x={x - 34}
            y={y - 34}
            width={68}
            height={68}
          />
        )
      })}
      <image
        className="garden-flower"
        href={emojiUrl(FLOWERS[nth % FLOWERS.length])}
        x={flower.x - 42}
        y={flower.y - 42}
        width={84}
        height={84}
      />
      <g className="ladybird" style={{ transform: `translate(${bird.x}px, ${bird.y}px) rotate(${turn}deg)` }}>
        <g className="ladybird-body">
          <path
            d="M-12 -32q-6 -12 -14 -12M12 -32q6 -12 14 -12"
            fill="none"
            stroke="#2b2a4c"
            strokeWidth={5}
            strokeLinecap="round"
          />
          <circle cy={-22} r={17} fill="#2b2a4c" />
          <circle cx={-7} cy={-29} r={5} fill="#fff" />
          <circle cx={7} cy={-29} r={5} fill="#fff" />
          <circle cx={-7} cy={-30} r={2.4} fill="#2b2a4c" />
          <circle cx={7} cy={-30} r={2.4} fill="#2b2a4c" />
          <ellipse cy={7} rx={30} ry={30} fill="#e8384a" stroke="#b81f31" strokeWidth={3} />
          <path d="M0 -22V37" stroke="#2b2a4c" strokeWidth={4} />
          {[
            [-15, -4],
            [15, -4],
            [-13, 17],
            [13, 17],
          ].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r={5.6} fill="#2b2a4c" />
          ))}
        </g>
      </g>
    </svg>
  )
}
