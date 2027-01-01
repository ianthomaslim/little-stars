/** The playground of Spot the Difference: a slide, a bench, and a tree with apples. */
import { Pic, Shade, Sheet, StrawHat } from './art'
import { PAINT, type PlaceArt } from './paints'

const PETALS = ['#ff8fb4', '#ffcb3d', '#b58cf0']

export const PLAYGROUND: PlaceArt = {
  Back: () => (
    <>
      <Sheet fill="#c4ebfd" />
      <Sheet y={40} h={60} fill="#dcf4fd" />
      <circle cx={28} cy={14} r={13} fill="#ffdf6e" />
      <circle cx={28} cy={14} r={20} fill="#ffdf6e" opacity={0.3} />
      <path d="M-70 92Q-10 62 50 84Q110 58 176 82Q240 62 370 88V280H-70Z" fill="#b5e29a" />
      <path d="M-70 108Q20 92 110 104Q210 92 370 106V280H-70Z" fill="#93d27c" />
      <path d="M-70 150Q60 140 180 150Q280 142 370 150V280H-70Z" fill="#7fc76a" />
      <g stroke="#63ad52" strokeWidth={2} strokeLinecap="round" fill="none">
        <path d="M70 172l-2-6M73 172l1-7M76 172l4-5M150 190l-2-6M153 190l1-7M156 190l4-5M228 176l-2-6M231 176l1-7M20 148l-2-6M23 148l1-7" />
      </g>
      {/* The crown of the tree. Its trunk is in front, so that somebody can stand behind it. */}
      <Shade x={262} y={141} r={34} />
      <path
        d="M214 62a24 24 0 0 1-2-44a30 30 0 0 1 40-26a32 32 0 0 1 44 20a24 24 0 0 1 4 46a26 26 0 0 1-32 24a30 30 0 0 1-54-20z"
        fill="#4fae55"
      />
      <path
        d="M222 24a22 22 0 0 1 28-24M256 2a24 24 0 0 1 32 14M218 52a16 16 0 0 0 14 10M286 62a18 18 0 0 1-16 12"
        fill="none"
        stroke="#6dc56c"
        strokeWidth={6}
        strokeLinecap="round"
      />
      {/* The bench: its back, and its back legs. */}
      <Shade x={153} y={160} r={38} />
      <path d="M122 118H127V152H122ZM179 118H184V152H179Z" fill="#a5683a" />
      <path d="M124 82H129V118H124ZM177 82H182V118H177Z" fill="#b97a45" />
      <rect x={118} y={84} width={70} height={8} rx={3} fill="#d9995a" />
      <rect x={118} y={97} width={70} height={8} rx={3} fill="#d9995a" />
    </>
  ),
  Front: () => (
    <>
      <rect x={114} y={112} width={78} height={8} rx={3.5} fill="#e8ad6c" />
      <path d="M117 118.500H189" stroke="#b97a45" strokeWidth={1.6} strokeLinecap="round" />
      <path d="M118 120H125V160Q121.500 162 118 160ZM181 120H188V160Q184.500 162 181 160Z" fill="#c78650" />
      <path d="M251 76L253 138Q246 141 243 143H281Q274 141 271 137L272 76Z" fill="#a8703f" />
      <path
        d="M259 84Q258 106 260 128M266 92Q265 112 266 122"
        stroke="#8a5830"
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />
    </>
  ),
  things: {
    butterfly: ({ tone }) => {
      const { main, dark, light } = PAINT[tone === 0 ? 'orange' : 'blue']
      return (
        <>
          <path d="M22 20Q8 -2 2 6Q-2 20 20 24Q4 26 7 36Q13 44 23 26Z" fill={main} />
          <path d="M24 20Q38 -2 44 6Q48 20 26 24Q42 26 39 36Q33 44 23 26Z" fill={main} />
          <circle cx={9.5} cy={12} r={4.6} fill={light} />
          <circle cx={36.5} cy={12} r={4.6} fill={light} />
          <circle cx={13} cy={32.5} r={3.2} fill={light} />
          <circle cx={33} cy={32.5} r={3.2} fill={light} />
          <path
            d="M22 20Q8 -2 2 6Q-2 20 20 24Q4 26 7 36Q13 44 23 26M24 20Q38 -2 44 6Q48 20 26 24Q42 26 39 36Q33 44 23 26"
            fill="none"
            stroke={dark}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <path
            d="M22 13Q20 5 15 2.500M24 13Q26 5 31 2.500"
            stroke="#3a2d63"
            strokeWidth={1.6}
            fill="none"
            strokeLinecap="round"
          />
          <rect x={20.5} y={12} width={5} height={24} rx={2.5} fill="#3a2d63" />
        </>
      )
    },
    balloon: ({ tone }) => {
      const { main, dark, light } = PAINT[tone === 0 ? 'red' : 'blue']
      return (
        <>
          <path d="M22 44Q14 52 23 56T20 66" fill="none" stroke="#6b6a85" strokeWidth={1.7} strokeLinecap="round" />
          <path d="M22 0C36 0 43 10 42 21C41 33 31 42 22 42C13 42 3 33 2 21C1 10 8 0 22 0Z" fill={main} />
          <path d="M22 41L26.500 46.500H17.500Z" fill={dark} />
          <path d="M9 20Q9 10 17 7" fill="none" stroke={light} strokeWidth={4} strokeLinecap="round" />
        </>
      )
    },
    slide: ({ tone }) => {
      const { main, dark, light } = PAINT[tone === 0 ? 'yellow' : 'purple']
      return (
        <>
          <Shade x={34} y={74} r={32} />
          <path d="M9 8H15V73H9ZM55 8H61V73H55Z" fill="#b9c2d6" />
          <path d="M0 8H3.500V73H0ZM0 20H10V24H0ZM0 36H10V40H0ZM0 52H10V56H0Z" fill="#8f9ab5" />
          <rect x={4} y={3} width={60} height={8} rx={3} fill={dark} />
          <path
            d="M58 3H66Q74 3 78 12L98 52Q102 60 112 60Q115 60 115 64V68Q115 72 111 72H106Q94 72 88 60L68 18Q66 12 58 11Z"
            fill={main}
          />
          <path
            d="M62 5Q71 5 75 13L95 54Q100 63 112 63"
            fill="none"
            stroke={light}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <path d="M104 72V75" stroke="#8f9ab5" strokeWidth={4} />
        </>
      )
    },
    bear: ({ state }) => (
      <>
        <Pic id="teddy" x={1} y={4} s={40} />
        {state === 0 && <StrawHat x={21} y={8.5} s={0.98} />}
      </>
    ),
    ball: () => <Pic id="ball" x={1} y={1} s={41} />,
    treeapples: ({ count }) =>
      [
        [2, 20],
        [44, 2],
        [20, 32],
        [54, 36],
      ]
        .slice(0, count === 0 ? 3 : 4)
        .map(([x, y]) => <Pic key={x} id="apple" x={x} y={y} s={21} />),
    squirrel: () => (
      <>
        <Shade x={22} y={45} r={17} />
        <Pic id="squirrel" s={46} />
      </>
    ),
    flowers: ({ count }) =>
      [0, 1, 2].slice(0, count === 0 ? 2 : 3).map((i) => (
        <g key={i} transform={`translate(${11 + i * 21} ${i === 1 ? 9 : 13})`}>
          <path
            d="M0 4Q1 16 0 27M0 20Q-8 18 -9 11Q-1 11 0 20M0 23Q8 21 9 14Q1 14 0 23"
            fill="#3f9a4a"
            stroke="#3f9a4a"
            strokeWidth={2}
            strokeLinecap="round"
          />
          {[0, 72, 144, 216, 288].map((turn) => (
            <circle key={turn} cx={0} cy={-6} r={5} fill={PETALS[i]} transform={`rotate(${turn})`} />
          ))}
          <circle r={4} fill="#fff3c4" />
          <circle r={2.4} fill="#f2a93b" />
        </g>
      )),
    mushroom: () => <Pic id="mushroom" s={42} />,
    snail: () => <Pic id="snail" x={3} y={-3} s={46} />,
    scooter: () => <Pic id="scooter" s={46} />,
  },
}
