/** What is drawn for The Wobbly Tooth: a smile seen from close by, and a roof with tiles, by day and at night. */
import type { ReactNode } from 'react'

const TOOTH = '#fffdf6'
const EDGE = '#d9cdb8'

/** A tooth of the bottom row, its middle at 0, 0. */
const tooth = (x: number, y: number, turn = 0, wide = 20, high = 21) => (
  <path
    key={x}
    transform={`translate(${x} ${y}) rotate(${turn})`}
    d={`M${-wide / 2} ${high / 2}V${-high / 2 + 6}Q${-wide / 2} ${-high / 2} 0 ${-high / 2}T${wide / 2} ${-high / 2 + 6}V${high / 2}z`}
    fill={TOOTH}
    stroke={EDGE}
    strokeWidth={1.6}
  />
)

/** A round picture of a big smile. The bottom row has places at 50, 70, 90 and 110. */
const smile = (bottom: ReactNode, extra?: ReactNode) => (
  <>
    <circle cx={80} cy={70} r={66} fill="#ffc83d" stroke="#fff" strokeWidth={8} />
    <ellipse cx={34} cy={62} rx={13} ry={9} fill="#ff9d5c" opacity={0.6} />
    <ellipse cx={126} cy={62} rx={13} ry={9} fill="#ff9d5c" opacity={0.6} />
    <path d="M30 48Q80 40 130 48 130 112 80 114 30 112 30 48z" fill="#8c2f3c" />
    <path d="M52 104Q80 84 108 104 96 113 80 114 64 113 52 104z" fill="#ff8a94" />
    {[42, 61, 80, 99, 118].map((x) => (
      <path
        key={x}
        d={`M${x - 9.5} 47H${x + 9.5}V60Q${x + 9.5} 66 ${x} 66T${x - 9.5} 60z`}
        fill={TOOTH}
        stroke={EDGE}
        strokeWidth={1.6}
      />
    ))}
    {bottom}
    <path
      d="M30 48Q80 40 130 48 130 112 80 114 30 112 30 48z"
      fill="none"
      stroke="#d8544f"
      strokeWidth={8}
      strokeLinejoin="round"
    />
    {extra}
  </>
)
/** The gum where a tooth has been. */
const gap = (x: number) => <ellipse key={`gap-${x}`} cx={x} cy={103} rx={9} ry={5.5} fill="#f0737d" />

const tiles = (dark: boolean) => {
  const [plain, deep, ridge, wall, door, ground, path] = dark
    ? ['#8f4a45', '#713a3b', '#5b2e33', '#6a6494', '#4d476f', '#33506a', '#4b5c80']
    : ['#dd6c4b', '#c2553a', '#9c3d2d', '#fbe7c0', '#8a5a36', '#8fd47f', '#f1dcae']
  const rows = [0, 1, 2, 3]
  return (
    <>
      <path d="M0 252Q200 240 400 252V300H0z" fill={ground} />
      <path d="M232 250h46l34 50H206z" fill={path} />
      <path d="M150 174H400V256H150z" fill={wall} />
      <path d="M232 256v-58h46v58z" fill={door} />
      <path d="M172 194h40v32h-40zM300 194h48v32h-48z" fill={dark ? '#ffe28a' : '#bfe8f7'} />
      <path
        d="M172 210h40M192 194v32M300 210h48M324 194v32"
        stroke={dark ? '#4d476f' : '#fff'}
        strokeWidth={4}
        fill="none"
      />
      <path d="M112 182L176 100H400V182z" fill={plain} />
      {rows.map((row) => {
        const y = 100 + row * 20.5
        const from = 176 - row * 16
        return (
          <path
            key={row}
            d={`M${from - 14} ${y + 19}${Array.from({ length: Math.ceil((420 - from) / 18) }, () => 'q9 9 18 0').join('')}`}
            stroke={deep}
            strokeWidth={4}
            fill="none"
          />
        )
      })}
      <path d="M170 100H400" stroke={ridge} strokeWidth={12} strokeLinecap="round" />
      <path d="M108 183H400" stroke={ridge} strokeWidth={7} strokeLinecap="round" />
    </>
  )
}
export const ROOFTOP = tiles(false)
export const ROOFTOP_NIGHT = tiles(true)

export const TOOTH_ART = {
  smilewobbly: smile(
    [tooth(46, 99), tooth(67, 101, 17), tooth(91, 101), tooth(112, 99)],
    <g stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none">
      <path d="M50 79Q54 73 60 73M74 74Q80 76 82 81" />
    </g>,
  ),
  smilegap: smile([tooth(46, 99), gap(68), tooth(91, 101), tooth(112, 99)]),
  smiletwogaps: smile([tooth(46, 99), gap(68), gap(91), tooth(112, 99)]),
  smilenew: smile([
    tooth(46, 99),
    gap(68),
    <path
      key="new"
      d="M59 104V96q0 -4 3 -4 2 0 3 2 1.500 -2 3.500 -2t3.500 2q1 -2 3 -2 3 0 3 4v8z"
      fill="#fff"
      stroke={EDGE}
      strokeWidth={1.6}
    />,
    tooth(91, 101),
    tooth(112, 99),
  ]),
} satisfies Record<string, ReactNode>
