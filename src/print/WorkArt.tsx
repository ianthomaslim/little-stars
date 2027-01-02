/** A page of maths: ten frames, number bonds and sums, with a box for every answer. */
import { SOFT, TEXT, TITLE } from './ink'
import type { Bond, Sheet, Sum } from './sheets'
import { TenFrame } from './WritingArt'

const Box = ({ x, y, size = 14 }: { x: number; y: number; size?: number }) => (
  <rect x={x} y={y} width={size} height={size} rx={2.4} fill="#fffdf3" stroke="#e7a91f" strokeWidth={0.8} />
)
const Heading = ({ n, y, children }: { n: number; y: number; children: string }) => (
  <>
    <circle cx={16} cy={y - 1.9} r={4} fill="#5199f6" />
    <text {...TITLE} x={16} y={y} textAnchor="middle" fontSize={5} fill="#fff">
      {n}
    </text>
    <text {...TEXT} x={23} y={y} fontSize={5.6}>
      {children}
    </text>
  </>
)
const Number = ({ x, y, children }: { x: number; y: number; children: number | string }) => (
  <text {...TEXT} x={x} y={y} fontSize={10.5} textAnchor="middle">
    {children}
  </text>
)

function BondArt({ bond: { whole, parts }, x, y }: { bond: Bond; x: number; y: number }) {
  const at = [
    [x, y, whole],
    [x - 14, y + 23, parts[0]],
    [x + 14, y + 23, parts[1]],
  ] as const
  return (
    <>
      <path d={`M${x - 14} ${y + 23}L${x} ${y}L${x + 14} ${y + 23}`} fill="none" stroke={SOFT} strokeWidth={0.9} />
      {at.map(([cx, cy, n], i) => (
        <g key={i}>
          <circle
            cx={cx}
            cy={cy}
            r={8.4}
            fill={n === null ? '#fffdf3' : '#e8f1ff'}
            stroke={n === null ? '#e7a91f' : '#5199f6'}
            strokeWidth={0.8}
          />
          {n !== null && (
            <Number x={cx} y={cy + 3.8}>
              {n}
            </Number>
          )}
        </g>
      ))}
    </>
  )
}

function SumArt({ sum: { a, sign, b, c }, x, y }: { sum: Sum; x: number; y: number }) {
  return (
    <>
      {[a, sign, b, '=', c].map((part, i) => {
        const at = x + i * 15.5
        return part === null ? (
          <Box key={i} x={at - 6.5} y={y - 10.4} size={13.5} />
        ) : (
          <Number key={i} x={at} y={y}>
            {part}
          </Number>
        )
      })}
    </>
  )
}

export function SumsArt({ frames, fill, bonds, sums }: Extract<Sheet, { kind: 'sums' }>) {
  const two = frames.some((dots) => dots > 10)
  const second = two ? 104 : 90
  const third = second + 37
  const fourth = third + 52
  return (
    <>
      <Heading n={1} y={42}>
        How many dots? Write the number.
      </Heading>
      {frames.map((dots, i) => {
        const x = 12 + i * 64
        return (
          <g key={i}>
            <TenFrame x={x} y={47} dots={Math.min(dots, 10)} cell={8} />
            {two && <TenFrame x={x} y={65} dots={dots - 10} cell={8} />}
            <Box x={x + 42.5} y={two ? 57 : 48} />
          </g>
        )
      })}
      <Heading n={2} y={second - 8}>
        Draw more dots to make ten. How many more?
      </Heading>
      {fill.map((dots, i) => {
        const x = 20 + i * 96
        return (
          <g key={i}>
            <TenFrame x={x} y={second - 3} dots={dots} cell={9} />
            <Box x={x + 51} y={second - 1} />
          </g>
        )
      })}
      <Heading n={3} y={third - 9}>
        Two parts make the whole. Which number is missing?
      </Heading>
      {bonds.map((bond, i) => (
        <BondArt key={i} bond={bond} x={42 + i * 63} y={third + 4} />
      ))}
      <Heading n={4} y={fourth - 3}>
        Add, or take away.
      </Heading>
      {sums.map((sum, i) => (
        <SumArt key={i} sum={sum} x={24 + (i % 2) * 98} y={fourth + 14 + Math.floor(i / 2) * (two ? 19 : 24)} />
      ))}
    </>
  )
}
