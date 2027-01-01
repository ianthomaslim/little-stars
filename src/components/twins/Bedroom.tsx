/** The bedroom of Spot the Difference, in the evening: a bed, a toy box, and the moon outside. */
import { Pic, Shade, Sheet } from './art'
import { INK, PAINT, type PlaceArt } from './paints'

const PAPER = ['#ffcb3d', '#ff9ab8', '#7cc7f5', '#ffcb3d', '#a5dd8a']
/** Where the paper stars hang: on a string with a little belly. */
const STARS: readonly (readonly [number, number])[] = [
  [10, 20],
  [44, 29],
  [78, 20],
  [27, 26],
  [61, 26],
]

export const BEDROOM: PlaceArt = {
  Back: () => (
    <>
      <Sheet fill="#d5d8fb" />
      <g fill="#ccd0f9">
        {Array.from({ length: 40 }, (_, i) => (
          <circle
            key={i}
            cx={-60 + (i % 10) * 42 + (Math.floor(i / 10) % 2) * 21}
            cy={-50 + Math.floor(i / 10) * 46}
            r={3.4}
          />
        ))}
      </g>
      <Sheet y={128} h={8} fill="#f4f1ff" />
      <Sheet y={136} h={140} fill="#e2b98b" />
      <path d="M-70 154H370M-70 174H370M-70 196H370M-70 218H370" stroke="#d2a573" strokeWidth={1.4} />
      <ellipse cx={82} cy={186} rx={84} ry={26} fill="#8fc9ee" />
      <ellipse cx={82} cy={186} rx={74} ry={21} fill="none" stroke="#fff" strokeWidth={2.4} strokeDasharray="7 6" />
      {/* The window, and the night outside. */}
      <rect x={16} y={12} width={60} height={56} rx={4} fill="#fff" />
      <rect x={20} y={16} width={52} height={48} rx={2} fill="#35418f" />
      <path d="M57 24a10 10 0 1 0 8 15a8.500 8.500 0 0 1-8-15z" fill="#ffe28a" />
      <g fill="#fff">
        <circle cx={28} cy={25} r={1.5} />
        <circle cx={37} cy={34} r={1.2} />
        <circle cx={27} cy={45} r={1.2} />
        <circle cx={39} cy={51} r={1.5} />
        <circle cx={64} cy={55} r={1.3} />
      </g>
      <path d="M46 14V66" stroke="#fff" strokeWidth={3} />
      <rect x={12} y={66} width={68} height={5.5} rx={2.5} fill="#ece6fb" />
      {/* The little table with the lamp. */}
      <Shade x={123} y={160} r={26} />
      <path d="M105 120H111V158H105ZM135 120H141V158H135Z" fill="#a8703f" />
      <rect x={107} y={122} width={32} height={15} fill="#c98a55" />
      <circle cx={123} cy={129.5} r={2.2} fill="#8a5830" />
      <rect x={99} y={115} width={48} height={7.5} rx={3} fill="#d9995a" />
      {/* The bed. */}
      <Shade x={222} y={187} r={74} />
      <rect x={160} y={136} width={124} height={34} fill="#5d4a80" opacity={0.28} />
      <path d="M282 72Q282 64 290 64Q298 64 298 72V187H282Z" fill="#c98a55" />
      <rect x={152} y={110} width={134} height={20} rx={5} fill="#fff" />
      <rect x={240} y={92} width={42} height={22} rx={9} fill="#fff" />
      <path d="M246 109Q262 114 278 108" fill="none" stroke="#dcd6ee" strokeWidth={2} strokeLinecap="round" />
      <rect x={150} y={128} width={136} height={11} fill="#d9995a" />
      <path d="M146 102Q146 96 151 96Q156 96 156 102V187H146Z" fill="#c98a55" />
      <path d="M150 104V180M289 74V180" stroke="#e0aa76" strokeWidth={2.2} strokeLinecap="round" />
    </>
  ),
  things: {
    nightcurtains: ({ state }) => (
      <>
        {state === 0 ? (
          <>
            <path d="M2 3H22Q21 38 9 50L10 66Q5 69 1 65Z" fill="#5cb8a8" />
            <path d="M74 3H54Q55 38 67 50L66 66Q71 69 75 65Z" fill="#5cb8a8" />
            <path
              d="M8 6Q9 36 4 54M15 6Q15 32 9 44M68 6Q67 36 72 54M61 6Q61 32 67 44"
              stroke="#3f9587"
              strokeWidth={1.5}
              fill="none"
              strokeLinecap="round"
              opacity={0.7}
            />
            <path
              d="M1 49Q6 53 11 49M75 49Q70 53 65 49"
              stroke="#ffe08a"
              strokeWidth={3.4}
              fill="none"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <path
              d="M1 3H75V64Q71 69 66 65Q61 69 56.500 65Q52 69 47 65Q42.500 69 38 65Q33.500 69 29 65Q24 69 19.500 65Q15 69 10 65Q5 69 1 64Z"
              fill="#5cb8a8"
            />
            <path
              d="M10 8V62M19.500 8V62M29 8V62M47 8V62M56.500 8V62M66 8V62"
              stroke="#3f9587"
              strokeWidth={1.6}
              strokeLinecap="round"
              opacity={0.65}
            />
            <path d="M38 6V65" stroke="#3f9587" strokeWidth={2.2} />
            <g fill="#ffe08a">
              <circle cx={14.5} cy={24} r={2.6} />
              <circle cx={24} cy={44} r={2.6} />
              <circle cx={52} cy={24} r={2.6} />
              <circle cx={61} cy={44} r={2.6} />
            </g>
          </>
        )}
        <rect x={-3} y={-1} width={82} height={5} rx={2.5} fill="#a8703f" />
        <circle cx={-3} cy={1.5} r={3.6} fill="#8a5830" />
        <circle cx={79} cy={1.5} r={3.6} fill="#8a5830" />
      </>
    ),
    stars: ({ count }) => (
      <>
        <path d="M0 3Q44 24 88 3" fill="none" stroke="#8b84bd" strokeWidth={1.8} />
        {STARS.slice(0, count === 0 ? 3 : 5).map(([x, y], i) => (
          <g key={x}>
            <path d={`M${x} ${y - 10}V${y - 17 + Math.abs(x - 44) * 0.06}`} stroke="#8b84bd" strokeWidth={1.4} />
            <path
              d="M0 -10.500L3.200 -3.700L10.300 -3.200L4.800 1.600L6.600 8.800L0 4.900L-6.600 8.800L-4.800 1.600L-10.300 -3.200L-3.200 -3.700Z"
              transform={`translate(${x} ${y})`}
              fill={PAPER[i]}
              stroke={PAPER[i]}
              strokeWidth={2}
              strokeLinejoin="round"
            />
          </g>
        ))}
      </>
    ),
    picture: () => (
      <>
        <path d="M14 2L25 -6L36 2" fill="none" stroke="#8b84bd" strokeWidth={1.6} />
        <rect x={0} y={1} width={50} height={42} rx={3} fill="#e8923f" />
        <rect x={5} y={6} width={40} height={32} rx={1.5} fill="#bfe9ff" />
        <path d="M5 29Q16 20 26 28Q36 20 45 27V38H5Z" fill="#7fcb76" />
        <path d="M17 33V22L25 15L33 22V33Z" fill="#fff3d6" />
        <path
          d="M14 23L25 13L36 23"
          fill="none"
          stroke="#e0524d"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x={22.5} y={25} width={5} height={8} fill="#a8703f" />
        <circle cx={39} cy={12} r={3} fill="#ffcb3d" />
      </>
    ),
    clock: () => (
      <>
        <path
          d="M6 8A7 7 0 0 1 17 3M38 8A7 7 0 0 0 27 3"
          fill="none"
          stroke="#c4373a"
          strokeWidth={5}
          strokeLinecap="round"
        />
        <circle cx={22} cy={23} r={20} fill="#ef5350" />
        <circle cx={22} cy={23} r={15.5} fill="#fffdf6" />
        <path
          d="M22 10.500V13M22 33V35.500M9.500 23H12M32 23H34.500"
          stroke="#8b84bd"
          strokeWidth={2}
          strokeLinecap="round"
        />
        <path d="M22 23V14M22 23L15.500 25" stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
        <circle cx={22} cy={23} r={2.2} fill={INK} />
      </>
    ),
    bedlamp: ({ state }) => {
      const on = state === 0
      return (
        <>
          {on && <ellipse cx={23} cy={24} rx={31} ry={29} fill="#fff3a6" opacity={0.75} />}
          <ellipse cx={23} cy={51} rx={13} ry={3.5} fill="#8f5bb5" />
          <path d="M23 30V50" stroke="#a66fd0" strokeWidth={5} strokeLinecap="round" />
          <path d="M12 3H34L43 29Q23 35 3 29Z" fill={on ? '#ffe04f' : '#a9a6c4'} />
          <path
            d="M3 29Q23 35 43 29"
            fill="none"
            stroke={on ? '#e8a81e' : '#8481a6'}
            strokeWidth={2.6}
            strokeLinecap="round"
          />
          <path d="M15 8L10 24" stroke="#fff" strokeWidth={2.8} strokeLinecap="round" opacity={0.7} />
          <path d="M34 32V40" stroke="#8481a6" strokeWidth={1.4} />
          <circle cx={34} cy={41.5} r={2} fill="#ffcb3d" />
        </>
      )
    },
    blanket: ({ tone }) => {
      const { main, dark, light } = PAINT[tone === 0 ? 'yellow' : 'blue']
      return (
        <>
          <path
            d="M3 8Q20 1 46 3Q72 0 84 7Q92 9 92 16V32Q87 38 81 33Q75 39 69 33Q63 39 57 33Q51 39 45 33Q39 39 33 33Q27 39 21 33Q15 39 9 33Q4 37 1 32V14Q1 9 3 8Z"
            fill={main}
          />
          <path d="M78 5Q92 8 92 16V32Q87 38 81 33Q76 22 78 5Z" fill={light} />
          <g fill={light}>
            <circle cx={14} cy={18} r={3.4} />
            <circle cx={32} cy={25} r={3.4} />
            <circle cx={42} cy={13} r={3.4} />
            <circle cx={60} cy={22} r={3.4} />
          </g>
          <path
            d="M1 32Q4 37 9 33Q15 39 21 33Q27 39 33 33Q39 39 45 33Q51 39 57 33Q63 39 69 33Q75 39 81 33Q87 38 92 32"
            fill="none"
            stroke={dark}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </>
      )
    },
    bear: () => <Pic id="teddy" x={0} y={2} s={44} />,
    toybox: ({ state }) => (
      <>
        <Shade x={34} y={53} r={36} />
        {state === 0 ? (
          <>
            <path d="M4 20L-1 2Q-1 -2 3 -2H65Q69 -2 69 2L64 20Z" fill="#c4373a" />
            <path d="M9 17L5.500 3H62.500L59 17Z" fill="#8f2529" />
            <circle cx={19} cy={15} r={9.5} fill="#3f8cf0" />
            <path d="M12 11Q19 16 26 11" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" />
            <path d="M34 24V8H46V24Z" fill="#ffcb3d" />
            <path d="M38 13H42M38 18H42" stroke="#dd9c10" strokeWidth={2} strokeLinecap="round" />
            <path d="M52 24L56 7L61 9L58 24Z" fill="#63b866" />
          </>
        ) : (
          <>
            <path d="M0 20Q0 7 10 7H58Q68 7 68 20Z" fill="#c4373a" />
            <path d="M6 17Q7 11 13 11H40" fill="none" stroke="#ff9a90" strokeWidth={2.6} strokeLinecap="round" />
          </>
        )}
        <path d="M0 20H68V49Q68 53 64 53H4Q0 53 0 49Z" fill="#ef5350" />
        <rect x={-2} y={18} width={72} height={6.5} rx={3} fill="#ffcb3d" />
        <path
          d="M34 29L37 35.200L43.800 36L38.800 40.700L40.100 47.500L34 44.200L27.900 47.500L29.200 40.700L24.200 36L31 35.200Z"
          fill="#fff3c4"
        />
      </>
    ),
    dinosaur: () => <Pic id="dinosaur" x={1} y={0} s={42} />,
    train: ({ tone }) => {
      const { main, dark, light } = PAINT[tone === 0 ? 'red' : 'blue']
      return (
        <>
          <Shade x={31} y={40} r={29} />
          <path d="M8 4H19L17 15H10Z" fill="#4a4470" />
          <rect x={6} y={1} width={15} height={5} rx={2.5} fill="#4a4470" />
          <path d="M8 15Q2 15 2 22Q2 31 8 31H38V15Z" fill={main} />
          <circle cx={8} cy={23} r={6} fill={light} />
          <circle cx={26} cy={14} r={4.6} fill="#ffcb3d" />
          <path d="M36 5H59V31H36Z" fill={dark} />
          <rect x={33} y={1} width={29} height={6} rx={3} fill="#ffcb3d" />
          <rect x={42} y={10.5} width={12} height={10} rx={2} fill="#d7f0ff" />
          <rect x={2} y={29} width={58} height={4.5} rx={2} fill="#4a4470" />
          <path d="M2 33L-2 38H6Z" fill="#ffcb3d" />
          {[14, 30].map((x) => (
            <g key={x}>
              <circle cx={x} cy={34.5} r={6} fill="#4a4470" />
              <circle cx={x} cy={34.5} r={2.5} fill="#ffcb3d" />
            </g>
          ))}
          <circle cx={49} cy={32.5} r={8} fill="#4a4470" />
          <circle cx={49} cy={32.5} r={3.6} fill="#ffcb3d" />
        </>
      )
    },
  },
}
