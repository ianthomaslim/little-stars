/** The face of a die. */
const LOW = 27
const HIGH = 73
const PIPS: Record<number, readonly (readonly [number, number])[]> = {
  1: [[50, 50]],
  2: [
    [LOW, HIGH],
    [HIGH, LOW],
  ],
  3: [
    [LOW, HIGH],
    [50, 50],
    [HIGH, LOW],
  ],
  4: [
    [LOW, LOW],
    [HIGH, LOW],
    [LOW, HIGH],
    [HIGH, HIGH],
  ],
  5: [
    [LOW, LOW],
    [HIGH, LOW],
    [50, 50],
    [LOW, HIGH],
    [HIGH, HIGH],
  ],
  6: [
    [LOW, 25],
    [HIGH, 25],
    [LOW, 50],
    [HIGH, 50],
    [LOW, 75],
    [HIGH, 75],
  ],
}

export function Dice({ n }: { n: number }) {
  return (
    <svg className="dice" viewBox="0 0 100 100" aria-hidden="true">
      <rect x={4} y={8} width={92} height={90} rx={20} fill="#c9c2d6" />
      <rect x={4} y={3} width={92} height={90} rx={20} fill="#fff" />
      {PIPS[n].map(([x, y]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y - 2} r={9.5} fill={n === 1 ? '#e5484d' : '#3a3560'} />
      ))}
    </svg>
  )
}
