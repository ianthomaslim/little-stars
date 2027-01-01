/** What is drawn for The Gingerbread Man: himself in all his ways, and the fox in the water. */
import type { ReactNode } from 'react'

type Point = readonly [x: number, y: number]
type Limb = readonly Point[]

const DOUGH = '#cd8644'
const CRUST = '#a8642d'

const lineOf = (points: Limb): string => `M${points.map((point) => point.join(' ')).join('L')}`

/** A zigzag of icing across an arm or a leg, shortly before its end. */
function cuff(limb: Limb): string {
  const [[x1, y1], [x2, y2]] = limb.slice(-2)
  const long = Math.hypot(x2 - x1, y2 - y1)
  const [u, v] = [(x2 - x1) / long, (y2 - y1) / long]
  const at = (back: number, side: number): Point => [
    Math.round((x2 - u * back - v * side) * 10) / 10,
    Math.round((y2 - v * back + u * side) * 10) / 10,
  ]
  return lineOf([at(5, -9), at(0, -4.5), at(5, 0), at(0, 4.5), at(5, 9)])
}

type Way = {
  arms: readonly [Limb, Limb]
  legs: readonly [Limb, Limb]
  face: ReactNode
  lean?: number
  /** Something more on top, or other buttons. */
  more?: ReactNode
  buttons?: readonly [string, string, string]
}

/** A biscuit with a thick edge, icing at hands and feet, three buttons and a curl of icing for hair. */
const biscuit = ({ arms, legs, face, lean = 0, more, buttons = ['#f0555b', '#43b86a', '#4b8dff'] }: Way) => (
  <g transform={`rotate(${lean} 60 146)`}>
    {[CRUST, DOUGH].map((tone) => (
      <g key={tone} transform={tone === CRUST ? 'translate(0 4)' : undefined}>
        {[...arms, ...legs].map((limb) => (
          <path
            key={lineOf(limb)}
            d={lineOf(limb)}
            stroke={tone}
            strokeWidth={22}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ))}
        <path d="M60 50C84 50 88 70 86 92 84 112 36 112 34 92 32 70 36 50 60 50z" fill={tone} />
        <circle cx={60} cy={34} r={30} fill={tone} />
      </g>
    ))}
    <g stroke="#fff" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none">
      {[...arms, ...legs].map((limb) => (
        <path key={lineOf(limb)} d={cuff(limb)} />
      ))}
      <path d="M39 17q5 6 10.500 0t10.500 0 10.500 0 10.500 0" />
    </g>
    {buttons.map((tone, i) => (
      <circle key={tone} cx={60} cy={72 + i * 12} r={4.4} fill={tone} />
    ))}
    {face}
    {more}
  </g>
)

const CHEEKS = (
  <g fill="#f08a6a" opacity={0.8}>
    <ellipse cx={41} cy={43} rx={5} ry={3.6} />
    <ellipse cx={79} cy={43} rx={5} ry={3.6} />
  </g>
)
const EYES = (
  <g>
    <circle cx={49} cy={33} r={5} fill="#4a2a18" />
    <circle cx={71} cy={33} r={5} fill="#4a2a18" />
    <circle cx={50.8} cy={31.2} r={1.7} fill="#fff" />
    <circle cx={72.8} cy={31.2} r={1.7} fill="#fff" />
  </g>
)
const SMILE = (
  <>
    {CHEEKS}
    {EYES}
    <path d="M48 44q12 12 24 0" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" />
  </>
)
const LAUGH = (
  <>
    {CHEEKS}
    {EYES}
    <path d="M47 42h26q-2 15 -13 15t-13 -15z" fill="#7a2f22" stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
  </>
)
const OH = (
  <>
    {CHEEKS}
    <circle cx={49} cy={32} r={7.4} fill="#fff" />
    <circle cx={71} cy={32} r={7.4} fill="#fff" />
    <circle cx={49.5} cy={33} r={4} fill="#4a2a18" />
    <circle cx={71.5} cy={33} r={4} fill="#4a2a18" />
    <ellipse cx={60} cy={49} rx={5} ry={6} fill="#7a2f22" stroke="#fff" strokeWidth={3} />
  </>
)

const STANDING = [
  [
    [50, 100],
    [44, 134],
  ],
  [
    [70, 100],
    [76, 134],
  ],
] as const
const standing = (face: ReactNode) =>
  biscuit({
    arms: [
      [
        [44, 66],
        [14, 74],
      ],
      [
        [76, 66],
        [106, 48],
      ],
    ],
    legs: STANDING,
    face,
  })
const running = (face: ReactNode, more?: ReactNode, buttons?: Way['buttons']) =>
  biscuit({
    arms: [
      [
        [44, 68],
        [20, 80],
        [10, 62],
      ],
      [
        [76, 66],
        [98, 78],
        [112, 60],
      ],
    ],
    legs: [
      [
        [48, 98],
        [32, 116],
        [6, 112],
      ],
      [
        [70, 100],
        [92, 112],
        [98, 134],
      ],
    ],
    lean: 7,
    face,
    more,
    buttons,
  })

/** The fox as far as he looks out of the water: a tail, a back and a neck. His head comes last. */
const foxBody = (
  <>
    <path d="M40 86C10 78 -4 46 14 18 20 30 36 30 46 48 52 62 54 74 60 82z" fill="#ef6a17" />
    <path d="M14 18C2 34 2 46 6 56 16 50 28 52 36 38 28 32 20 30 14 18z" fill="#ffdea7" />
    <path d="M40 92C48 66 84 62 120 66 140 60 150 50 166 46L196 74 180 96z" fill="#ff822d" />
    <path d="M150 92C156 76 170 68 186 70L190 94z" fill="#ffdea7" />
  </>
)
const foxWater = (
  <>
    <path d="M0 88q13 -7 26 0t26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 16 0Q226 110 125 110T0 88z" fill="#53b9e2" />
    <path d="M34 97h36M104 102h34M176 96h40" stroke="#a6e2f7" strokeWidth={3} strokeLinecap="round" />
  </>
)
const foxEars = (
  <>
    <path d="M-20 -14L-24 -50 2 -24z" fill="#ef6a17" />
    <path d="M-24 -50L-13 -39 -22.500 -31z" fill="#3a2a2a" />
    <path d="M-6 -18L0 -54 20 -20z" fill="#ff822d" />
    <path d="M0 -54L10.500 -38 -3 -36z" fill="#3a2a2a" />
  </>
)
/** His head from the side, looking to the right, with its middle at 0, 0. */
const foxHead = (eye: ReactNode, mouth: ReactNode) => (
  <>
    {foxEars}
    <path
      d="M-26 2C-28 -22 -8 -30 10 -24 26 -18 34 -6 56 -2 62 0 62 8 56 11 40 18 24 28 2 26 -16 24 -26 16 -26 2z"
      fill="#ff822d"
    />
    <path d="M56 11C40 18 24 28 2 26 -12 24.500 -22 19 -25 10 -8 14 8 10 22 4 34 0 46 2 58 9z" fill="#ffdea7" />
    <ellipse cx={57} cy={1} rx={7} ry={6} fill="#2b2222" />
    {eye}
    {mouth}
  </>
)

export const GINGER_ART = {
  ginger: standing(SMILE),
  gingerlaugh: standing(LAUGH),
  gingerrun: running(LAUGH),
  /** Stopped short, both hands up. */
  gingeroh: biscuit({
    arms: [
      [
        [44, 66],
        [16, 48],
      ],
      [
        [76, 66],
        [104, 48],
      ],
    ],
    legs: STANDING,
    face: OH,
  }),
  /** High in the air, arms and legs wide. */
  gingerleap: biscuit({
    arms: [
      [
        [44, 68],
        [12, 46],
      ],
      [
        [76, 68],
        [108, 46],
      ],
    ],
    legs: [
      [
        [50, 98],
        [18, 120],
      ],
      [
        [70, 98],
        [102, 120],
      ],
    ],
    face: LAUGH,
  }),
  /** Somebody new, with a bow of icing. */
  gingergirl: running(
    LAUGH,
    <>
      <path d="M62 8C50 -10 36 -6 38 6 39 15 52 14 62 8z" fill="#ff86c0" />
      <path d="M62 8C74 -10 88 -6 86 6 85 15 72 14 62 8z" fill="#ff86c0" />
      <circle cx={62} cy={7} r={5.5} fill="#e55d9d" />
      <path
        d="M35 96q6 8 12.500 0t12.500 0 12.500 0 12.500 0"
        stroke="#ffb3d8"
        strokeWidth={4.5}
        strokeLinecap="round"
        fill="none"
      />
    </>,
    ['#ffcf3f', '#ff86c0', '#a77bf0'],
  ),
  /** Lying on his tray, before he is baked. */
  gingertray: (
    <>
      <path d="M16 20H204L218 104Q218 112 210 112H10Q2 112 2 104z" fill="#8c96b4" />
      <path d="M16 14H204L218 98Q218 106 210 106H10Q2 106 2 98z" fill="#aab4cf" />
      <path d="M24 20H196L208 96Q208 99 204 99H16Q12 99 12 96z" fill="#c9d0e4" />
      <g transform="translate(198 18) scale(1.26 0.68) rotate(90)">
        {biscuit({
          arms: [
            [
              [44, 68],
              [16, 60],
            ],
            [
              [76, 68],
              [104, 60],
            ],
          ],
          legs: STANDING,
          face: SMILE,
        })}
      </g>
    </>
  ),
  /** The oven with its door open, warm and empty. */
  ovenopen: (
    <>
      <path d="M6 30h98v88H6z" fill="#6f7898" />
      <path d="M2 20h106v14H2z" fill="#575f7d" />
      <path d="M22 42h20M52 42h8M70 42h8" stroke="#dfe3f0" strokeWidth={5} strokeLinecap="round" />
      <rect x={18} y={50} width={74} height={46} rx={7} fill="#2a3040" />
      <rect x={24} y={55} width={62} height={38} rx={4} fill="#ff9d3c" />
      <path d="M32 92q8 -18 14 -7 6 -17 12 0 8 -12 14 7z" fill="#ffe066" />
      <path d="M26 66h58" stroke="#8a93b3" strokeWidth={3} />
      <path d="M18 94H92L104 114H6z" fill="#8a93b3" />
      <path d="M26 98H84L91 109H19z" fill="#ffc98a" />
      <path d="M6 114h98v5H6z" fill="#575f7d" />
    </>
  ),
  /** In the biscuit jar, with its lid for a hat. */
  gingerjar: (
    <>
      <g transform="translate(10 16)">
        {biscuit({
          arms: [
            [
              [44, 70],
              [20, 64],
            ],
            [
              [76, 70],
              [100, 64],
            ],
          ],
          legs: STANDING,
          face: SMILE,
        })}
      </g>
      <path d="M24 84Q12 90 12 104V154Q12 170 28 170H112Q128 170 128 154V104Q128 90 116 84z" fill="#dff1fb" />
      {[
        [32, 154],
        [58, 156],
        [84, 156],
        [109, 154],
        [44, 134],
        [71, 135],
        [97, 134],
        [31, 114],
        [58, 114],
        [84, 114],
        [109, 114],
      ].map(([x, y]) => (
        <g key={`${x} ${y}`}>
          <circle cx={x} cy={y} r={13} fill="#e8a94a" />
          <circle cx={x} cy={y} r={4} fill="#8f2f3c" />
        </g>
      ))}
      <path
        d="M24 84Q12 90 12 104V154Q12 170 28 170H112Q128 170 128 154V104Q128 90 116 84z"
        fill="none"
        stroke="#b9dcee"
        strokeWidth={5}
      />
      <path d="M25 108v36" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.85} />
      <rect x={18} y={78} width={104} height={13} rx={6.5} fill="#f6fcff" />
      {/* his hands, over the rim */}
      <g fill={DOUGH}>
        <ellipse cx={34} cy={80} rx={11} ry={10} />
        <ellipse cx={106} cy={80} rx={11} ry={10} />
      </g>
      <path
        d="M26 84l4 -4 4 4 4 -4 4 4M98 84l4 -4 4 4 4 -4 4 4"
        stroke="#fff"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <g transform="rotate(-10 70 20)">
        <rect x={28} y={10} width={84} height={19} rx={8} fill="#e2574c" />
        <rect x={60} y={0} width={20} height={12} rx={5} fill="#c94f4a" />
        <path d="M38 17h40" stroke="#ff8b80" strokeWidth={4} strokeLinecap="round" />
      </g>
    </>
  ),
  /** All that the fox gets. */
  crumb: (
    <>
      <path d="M6 20Q2 8 14 6 24 0 32 8 42 10 36 21 28 30 17 27 8 28 6 20z" fill={CRUST} />
      <path d="M7 17Q4 7 15 5 24 0 32 8 40 11 35 18 27 25 17 23 9 24 7 17z" fill={DOUGH} />
      <path d="M12 12l5 4 5 -5 5 4" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" fill="none" />
    </>
  ),
  foxswim: (
    <>
      {foxBody}
      <g transform="translate(176 46)">
        {foxHead(
          <>
            <ellipse cx={14} cy={-7} rx={7.5} ry={7} fill="#fff" />
            <circle cx={9.5} cy={-5.5} r={4} fill="#2b2222" />
            <path d="M5.500 -7Q5 -16 15 -15.500 23 -14 22.500 -7z" fill="#ef6a17" />
            <path d="M5 -7h18" stroke="#2b2222" strokeWidth={2.4} strokeLinecap="round" />
          </>,
          <path d="M52 12Q36 20 24 11" stroke="#8a4a28" strokeWidth={3} strokeLinecap="round" fill="none" />,
        )}
      </g>
      {foxWater}
    </>
  ),
  /** Snap! But there is nothing between his teeth. */
  foxsnap: (
    <>
      {foxBody}
      <g transform="translate(176 46) rotate(-28)">
        {foxEars}
        <path
          d="M-26 2C-28 -18 -10 -28 8 -26 20 -38 40 -44 56 -44 62 -43 63 -36 58 -32 42 -22 26 -12 20 0z"
          fill="#ff822d"
        />
        <path
          d="M-25 8C-8 14 10 8 20 2 32 8 46 16 54 26 56 33 50 37 44 35 30 30 14 30 2 26 -14 23 -23 17 -25 8z"
          fill="#ffdea7"
        />
        <path d="M18 -2C26 -14 42 -22 57 -32 46 -12 46 8 52 25 40 14 28 6 18 2z" fill="#8f2f3c" />
        <path d="M28 4q10 2 20 14 -12 0 -20 -14z" fill="#ff7f9b" />
        <path d="M40 -21l5 8 4 -13zM30 -14l4 7 4 -11zM48 20l-5 -7 -3 5z" fill="#fff" />
        <ellipse cx={57} cy={-40} rx={7} ry={6} fill="#2b2222" />
        <circle cx={10} cy={-15} r={7.5} fill="#fff" />
        <circle cx={12.5} cy={-16} r={4} fill="#2b2222" />
      </g>
      {foxWater}
    </>
  ),
  /** One crumb on his tongue, and very pleased with it. */
  foxcrumb: (
    <>
      {foxBody}
      <g transform="translate(176 46)">
        {foxHead(
          <path d="M6 -7q8 -8 16 0" stroke="#2b2222" strokeWidth={3.6} strokeLinecap="round" fill="none" />,
          <>
            <path d="M50 12Q38 22 22 10" stroke="#8a4a28" strokeWidth={3} strokeLinecap="round" fill="none" />
            <path d="M34 15q10 -1 14 -2 6 12 -2 17 -10 2 -12 -15z" fill="#ff7f9b" />
            <ellipse cx={43} cy={22} rx={4.5} ry={3.6} fill={CRUST} />
          </>,
        )}
      </g>
      {foxWater}
    </>
  ),
}
