/** The street of Spot the Difference: a cake shop, a toy shop, and whoever drives past. */
import { Awning, Cat, Pic, Shade, Sheet, Wheel } from './art'
import { PAINT, type PlaceArt } from './paints'

export const STREET: PlaceArt = {
  Back: () => (
    <>
      <Sheet fill="#c9ecfc" />
      <Sheet y={34} h={80} fill="#e2f5fd" />
      <path d="M190 132V92Q206 84 222 92V80Q240 72 258 82V96Q280 88 370 98V132Z" fill="#c3e6c0" />
      {/* The cake shop. */}
      <rect x={-70} y={46} width={180} height={90} fill="#ffc2d1" />
      <rect x={-70} y={40} width={184} height={8} rx={3} fill="#e5849f" />
      <Awning x={-2} y={55} w={110} fill="#ef7f9f" />
      <rect x={2} y={75} width={58} height={43} rx={3} fill="#fff" />
      <rect x={5} y={78} width={52} height={37} rx={2} fill="#fff4dc" />
      <rect x={-70} y={120} width={134} height={14} fill="#e5849f" />
      <rect x={61} y={69} width={48} height={67} rx={3} fill="#fff" />
      {/* The toy shop. */}
      <rect x={110} y={46} width={78} height={90} fill="#bfe3c9" />
      <rect x={107} y={40} width={84} height={8} rx={3} fill="#6fb98a" />
      <Awning x={110} y={55} w={78} fill="#6fb98a" />
      <rect x={120} y={75} width={60} height={49} rx={3} fill="#fff" />
      <rect x={123} y={78} width={54} height={43} rx={2} fill="#fff4dc" />
      <rect x={110} y={124} width={78} height={10} fill="#6fb98a" />
      {/* The pavement, and the road. */}
      <Sheet y={133} h={12} fill="#e4dfe9" />
      <path
        d="M-40 134V144M0 134V144M40 134V144M80 134V144M120 134V144M160 134V144M200 134V144M240 134V144M280 134V144M320 134V144"
        stroke="#cfc8d8"
        strokeWidth={1.6}
      />
      <Sheet y={144} h={130} fill="#9a9cb5" />
      <Sheet y={144} h={3} fill="#83859f" />
      <path d="M-62 198H370" stroke="#fff" strokeWidth={4} strokeDasharray="22 16" opacity={0.85} />
    </>
  ),
  things: {
    plane: () => (
      <>
        <path d="M50 14L62 0H67L64 18Z" fill="#ef5350" />
        <path d="M1 20Q3 10 18 9H52Q66 11 66 18Q66 24 54 26H14Q2 26 1 20Z" fill="#fff" />
        <path d="M2 22Q20 27 65 20Q63 25 54 26H14Q4 26 2 22Z" fill="#cdd8e8" />
        <path d="M26 19H42L54 36H45Z" fill="#ef5350" />
        <path d="M30 9H40L47 1H41Z" fill="#c4373a" />
        <path d="M5 15Q8 11.500 14 11.500V16H5Z" fill="#6cb8ee" />
        {[21, 29, 37, 45].map((x) => (
          <circle key={x} cx={x} cy={14.5} r={2.2} fill="#6cb8ee" />
        ))}
      </>
    ),
    cat: () => (
      <g transform="scale(0.94 0.88)">
        <Cat hat={false} />
      </g>
    ),
    cakes: ({ count }) =>
      (count === 0 ? [3, 30] : [-1.5, 17, 35.5]).map((x) => (
        <Pic key={x} id="cupcake" x={x} y={count === 0 ? 11 : 14} s={count === 0 ? 26 : 22} />
      )),
    shopdoor: ({ tone, state }) => {
      const { main, dark, light } = PAINT[tone === 0 ? 'red' : 'blue']
      return state === 0 ? (
        <>
          <rect x={0} y={0} width={42} height={62} rx={2} fill={main} />
          <rect x={6} y={6} width={30} height={26} rx={2} fill="#d7f0ff" />
          <path d="M11 24L20 11M18 27L28 12" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
          <rect x={6} y={37} width={30} height={19} rx={2} fill={dark} />
          <circle cx={36} cy={35} r={2.3} fill="#ffe897" />
        </>
      ) : (
        <>
          <rect x={0} y={0} width={42} height={62} rx={2} fill="#7a4a3a" />
          <path d="M14 62V30H42V62Z" fill="#8f5a45" />
          <Pic id="cook" x={11} y={19} s={34} />
          <path d="M0 0H2L16 7V60L2 62H0Z" fill={main} />
          <path d="M4 7L13 11V31L4 31Z" fill="#d7f0ff" />
          <path d="M4 37L13 36.500V53L4 55.500Z" fill={dark} />
          <circle cx={13.5} cy={34} r={1.7} fill={light} />
        </>
      )
    },
    robot: () => <Pic id="robot" x={-1} y={0} s={46} />,
    streetlamp: ({ state }) => {
      const on = state === 0
      return (
        <>
          {on && <circle cx={17} cy={17} r={25} fill="#fff1a0" opacity={0.8} />}
          <ellipse cx={17} cy={109} rx={14} ry={3} fill="#3b2a55" opacity={0.16} />
          <path d="M14.500 34H19.500V104H14.500Z" fill="#4f5b7d" />
          <path d="M9 109Q9 100 17 100Q25 100 25 109Z" fill="#4f5b7d" />
          <path d="M5 8H29L24 34H10Z" fill={on ? '#ffe04f' : '#b9c2d6'} />
          <path d="M3 9Q17 -6 31 9Z" fill="#4f5b7d" />
          <path d="M5 8L10 34H24L29 8" fill="none" stroke="#4f5b7d" strokeWidth={2.6} strokeLinejoin="round" />
          <path d="M17 9V33" stroke="#4f5b7d" strokeWidth={1.8} />
        </>
      )
    },
    tree: () => (
      <>
        <Shade x={25} y={61} r={17} />
        <path d="M21 34H28L30 61H19Z" fill="#a8703f" />
        <path
          d="M9 40A11 11 0 0 1 4 21A14 14 0 0 1 18 4A14 14 0 0 1 40 10A12 12 0 0 1 44 30A11 11 0 0 1 32 42Q20 46 9 40Z"
          fill="#58b55d"
        />
        <path
          d="M10 22A10 10 0 0 1 18 10M26 6A10 10 0 0 1 36 12"
          fill="none"
          stroke="#7fd07f"
          strokeWidth={3.4}
          strokeLinecap="round"
        />
      </>
    ),
    bus: ({ tone }) => {
      const { main, dark, light } = PAINT[tone === 0 ? 'red' : 'blue']
      return (
        <>
          <Shade x={56} y={54} r={54} />
          <path d="M1 12Q1 2 11 2H104Q111 2 111 9V46H1Z" fill={main} />
          <path d="M1 35H111V46H1Z" fill={dark} />
          <path d="M14 6H100" stroke={light} strokeWidth={2.6} strokeLinecap="round" />
          <path d="M4 14Q4 11 8 11H17V29H4Z" fill="#d7f0ff" />
          {[38, 62, 86].map((x) => (
            <rect key={x} x={x} y={11} width={20} height={18} rx={3} fill="#d7f0ff" />
          ))}
          <svg x={38} y={11} width={20} height={18}>
            <Pic id="panda" x={1.5} y={3} s={17} />
          </svg>
          <svg x={86} y={11} width={20} height={18}>
            <Pic id="koala" x={1.5} y={3} s={17} />
          </svg>
          <rect x={20} y={11} width={14} height={33} rx={2} fill="#eaf7ff" />
          <path d="M27 11V44" stroke={dark} strokeWidth={1.6} />
          <circle cx={4} cy={38} r={3} fill="#fff3b0" />
          <Wheel x={25} y={46} r={9} />
          <Wheel x={87} y={46} r={9} />
        </>
      )
    },
    car: ({ tone }) => {
      const { main, dark, light } = PAINT[tone === 0 ? 'yellow' : 'purple']
      return (
        <>
          <Shade x={38} y={42} r={36} />
          <path d="M18 17Q23 2 34 2H49Q59 2 64 17Z" fill={dark} />
          <path d="M23 17Q27 6 35 6H39V17ZM43 6H49Q56 6 60 17H43Z" fill="#d7f0ff" />
          <path d="M1 27Q1 17 14 16H64Q75 17 75 28V35H1Z" fill={main} />
          <path d="M16 20.500H56" stroke={light} strokeWidth={2.6} strokeLinecap="round" />
          <circle cx={4} cy={25} r={3.2} fill="#fff" />
          <rect x={-1} y={31} width={78} height={5} rx={2.5} fill={dark} />
          <Wheel x={18} y={35} r={8.5} />
          <Wheel x={58} y={35} r={8.5} />
        </>
      )
    },
    bicycle: () => <Pic id="bicycle" x={2} y={-2} s={52} />,
  },
}
