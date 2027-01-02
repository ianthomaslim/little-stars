/**
 * What is drawn for 大象有多重: a boat that lies high in the water when it is empty and low when something heavy is in it.
 * In all four pictures the water is at the same height, and so is the red line on the side of the boat.
 */
const HULL = '#b67c4a'
const DEEP = '#8f5d35'
/** The water is at 100; how far the boat has come down, and whether it has its line. */
const boat = (down: number, line: boolean) => (
  <>
    <g transform={`translate(0 ${down})`}>
      <path
        d={`M8 34Q30 46 60 46H200Q230 46 252 34L240 78Q234 ${126 - down} 210 ${126 - down}H50Q26 ${126 - down} 20 78z`}
        fill={HULL}
      />
      <path d="M8 34Q30 46 60 46H200Q230 46 252 34L249 45Q228 57 200 57H60Q32 57 11 45z" fill="#d39a63" />
      <path
        d="M15 62Q34 70 60 70H200Q226 70 245 62M20 82Q38 88 60 88H200Q222 88 240 82"
        stroke={DEEP}
        strokeWidth={3}
        fill="none"
      />
      {line && (
        <path
          d="M14 58Q34 66 60 66H200Q226 66 246 58"

          stroke="#f0464d"
          strokeWidth={7}
          fill="none"
          strokeLinecap="round"
        />
      )}
    </g>
    <path d="M-10 100q11 -7 22 0t22 0 22 0 22 0 22 0 22 0 22 0 22 0 22 0 22 0 22 0 22 0 6 0V134H-10z" fill="#53b9e2" />
    <path
      d="M-10 100q11 -7 22 0t22 0 22 0 22 0 22 0 22 0 22 0 22 0 22 0 22 0 22 0 22 0 6 0"
      stroke="#a6e2f7"
      strokeWidth={4}
      fill="none"
    />
  </>
)
const stone = (x: number, y: number, r: number, tone = '#9aa0b8') => (
  <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${r / 20})`}>
    <path d="M-20 14Q-24 -4 -8 -14 8 -20 18 -6 24 8 18 14z" fill={tone} />
    <path d="M-12 -2Q-6 -10 4 -11" stroke="#d3d8e8" strokeWidth={4} strokeLinecap="round" fill="none" />
  </g>
)
export const DAXIANG_ART = {
  boathigh: boat(4, false),
  boathighline: boat(4, true),
  boatdeep: boat(30, false),
  boatdeepline: boat(30, true),
  cargo: [
    stone(66, 20, 18, '#b4b9cd'),
    stone(96, 22, 19),
    stone(44, 46, 20),
    stone(80, 46, 21, '#8a90aa'),
    stone(118, 48, 20, '#b4b9cd'),
    stone(22, 72, 20, '#b4b9cd'),
    stone(58, 73, 21),
    stone(98, 74, 21, '#a7adc4'),
    stone(138, 73, 20, '#8a90aa'),
  ],
}
