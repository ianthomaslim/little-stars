/** The farm of Spot the Difference: a barn, a pond, and somebody who keeps the birds away. */
import { Pic, Shade, Sheet, StrawHat } from './art'
import { INK, PAINT, type PlaceArt } from './paints'

export const FARM: PlaceArt = {
  Back: () => (
    <>
      <Sheet fill="#bfe8fb" />
      <Sheet y={36} h={70} fill="#dbf3fc" />
      <path d="M-70 84Q-10 52 60 78Q126 64 186 84Q270 60 370 80V280H-70Z" fill="#a9dc8c" />
      <path d="M-70 104Q60 84 190 102Q300 92 370 100V280H-70Z" fill="#f2d27a" />
      <path
        d="M-70 112Q60 92 190 110M-70 121Q60 101 190 119M-70 130Q60 110 190 128"
        stroke="#dfba5c"
        strokeWidth={2}
        fill="none"
      />
      <path d="M-70 138Q50 124 190 134Q290 126 370 132V280H-70Z" fill="#86cb6e" />
      {/* The barn. */}
      <Shade x={248} y={135} r={56} />
      <path d="M200 74L222 46H272L294 74V135H200Z" fill="#d6493f" />
      <path d="M194 78L219 44H275L300 78L293 82L271 52H223L201 82Z" fill="#8c2f2b" />
      <path d="M206 88V132M288 88V132" stroke="#b8382f" strokeWidth={2} />
      <rect x={238} y={57} width={18} height={16} rx={2} fill="#fff3d6" />
      <path d="M247 57V73M238 65H256" stroke="#d6493f" strokeWidth={2} />
      {/* The pond. */}
      <ellipse cx={256} cy={174} rx={58} ry={23} fill="#5fae55" />
      <ellipse cx={256} cy={173} rx={54} ry={20} fill="#6cc4f0" />
      <path
        d="M214 176q6-3 12 0t12 0M276 184q6-3 12 0t12 0"
        fill="none"
        stroke="#c9ecfc"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <g stroke="#5fae55" strokeWidth={2} strokeLinecap="round" fill="none">
        <path d="M76 150l-2-6M79 150l1-7M82 150l4-5M160 146l-2-6M163 146l1-7M166 146l4-5M62 196l-2-6M65 196l1-7" />
      </g>
    </>
  ),
  things: {
    cloud: () => (
      <>
        <path
          d="M12 37A11.500 11.500 0 0 1 11 14A15 15 0 0 1 38 8A13 13 0 0 1 54 17A10.500 10.500 0 0 1 54 37Z"
          fill="#fff"
        />
        <path d="M12 37A11.500 11.500 0 0 1 3 30Q20 35 40 31T64 28A10.500 10.500 0 0 1 54 37Z" fill="#cfe3f2" />
      </>
    ),
    windmill: ({ tone }) => {
      const { main, dark, light } = PAINT[tone === 0 ? 'red' : 'blue']
      return (
        <>
          <Shade x={31} y={83} r={19} />
          <path d="M22 36H40L47 83H15Z" fill="#fff6e2" />
          <path d="M33 36H40L47 83H36Z" fill="#eadbbd" />
          <path d="M21 37Q31 20 41 37Z" fill="#8c6a4e" />
          <path d="M26 83V70Q26 64 31 64Q36 64 36 70V83Z" fill="#8c6a4e" />
          {[45, 135, 225, 315].map((turn) => (
            <g key={turn} transform={`rotate(${turn} 31 32)`}>
              <path d="M31 32V-3" stroke={dark} strokeWidth={2.4} strokeLinecap="round" />
              <rect x={31} y={-3} width={11} height={25} rx={1.5} fill={main} />
              <path d="M33.500 3H39.500M33.500 10H39.500M33.500 17H39.500" stroke={light} strokeWidth={1.8} />
            </g>
          ))}
          <circle cx={31} cy={32} r={4} fill="#ffcb3d" />
        </>
      )
    },
    bird: () => <Pic id="bird" x={1} y={0} s={42} />,
    barndoor: ({ state }) =>
      state === 0 ? (
        <>
          <path d="M12 2H54V52H12Z" fill="#54302a" />
          <Pic id="cow" x={15} y={15} s={36} />
          <path d="M12 2L0 7V55L12 52ZM54 2L66 7V55L54 52Z" fill="#f4a24a" />
          <path
            d="M12 2L0 7V55L12 52ZM12 2L0 55M54 2L66 7V55L54 52ZM54 2L66 55"
            fill="none"
            stroke="#fff3d6"
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <path d="M12 2H54V52" fill="none" stroke="#fff3d6" strokeWidth={2.4} />
        </>
      ) : (
        <>
          <path d="M12 2H54V52H12Z" fill="#f4a24a" />
          <path
            d="M12 2H54V52H12ZM33 2V52M12 2L33 52M33 2L12 52M33 2L54 52M54 2L33 52"
            fill="none"
            stroke="#fff3d6"
            strokeWidth={2.6}
            strokeLinejoin="round"
          />
          <circle cx={29.5} cy={28} r={1.9} fill="#8c2f2b" />
          <circle cx={36.5} cy={28} r={1.9} fill="#8c2f2b" />
        </>
      ),
    tractor: ({ tone }) => {
      const { main, dark, light } = PAINT[tone === 0 ? 'orange' : 'blue']
      return (
        <>
          <Shade x={37} y={54} r={35} />
          <path d="M15 20V4" stroke="#4a4470" strokeWidth={4} strokeLinecap="round" />
          <path d="M37 3H64V28H37Z" fill="#d7f0ff" />
          <path d="M37 28V3H64V28" fill="none" stroke={dark} strokeWidth={4} />
          <rect x={32} y={-1} width={37} height={6} rx={3} fill={main} />
          <path d="M4 24Q4 19 9 19H38V26H66Q70 26 70 31V43H4Z" fill={main} />
          <path d="M9 25H30" stroke={light} strokeWidth={3} strokeLinecap="round" />
          <path d="M8 32H24M8 37H24" stroke={dark} strokeWidth={2.2} strokeLinecap="round" />
          <circle cx={3.5} cy={27} r={3.4} fill="#ffe58a" />
          <circle cx={15} cy={44} r={10} fill="#4a4470" />
          <circle cx={15} cy={44} r={4.6} fill="#ffe58a" />
          <circle cx={53} cy={37} r={17.5} fill="#4a4470" />
          <circle cx={53} cy={37} r={9} fill="#ffe58a" />
          <circle cx={53} cy={37} r={3} fill="#4a4470" />
        </>
      )
    },
    scarecrow: ({ state }) => (
      <>
        <path d="M25 40V66" stroke="#a8703f" strokeWidth={4.5} strokeLinecap="round" />
        <path d="M2 33H48" stroke="#a8703f" strokeWidth={4} strokeLinecap="round" />
        <path
          d="M0 29L-3 27M0 33L-4 33M0 37L-3 40M50 29L53 27M50 33L54 33M50 37L53 40"
          stroke="#f6c65b"
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        <path d="M5 28H45V38H36L38 56H12L14 38H5Z" fill="#3f8cf0" />
        <path d="M14 38L12 56H38L36 38" fill="none" stroke="#2464c0" strokeWidth={1.6} />
        <rect x={17} y={44} width={8} height={8} rx={1} fill="#ffcb3d" />
        <path
          d="M13 56L11 61M19 57L18 62M31 57L32 62M37 56L39 61"
          stroke="#f6c65b"
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        <circle cx={25} cy={18} r={11.5} fill="#ffe3ae" />
        {state === 1 && (
          <path
            d="M15 11L11 5M19 8L17 1M25 7V0M31 8L33 1M35 11L39 5"
            stroke="#f0b83e"
            strokeWidth={2.8}
            strokeLinecap="round"
          />
        )}
        <circle cx={21} cy={17} r={1.9} fill={INK} />
        <circle cx={29} cy={17} r={1.9} fill={INK} />
        <path d="M25 19L23 22H27Z" fill="#ff9238" />
        <path d="M19 23.500Q25 28 31 23.500" fill="none" stroke={INK} strokeWidth={1.5} strokeLinecap="round" />
        {state === 0 && <StrawHat x={25} y={11} s={1.2} />}
      </>
    ),
    sheep: () => (
      <>
        <Shade x={26} y={43} r={20} />
        <Pic id="sheep" x={3} y={-2} s={46} />
      </>
    ),
    pumpkin: () => (
      <>
        <Shade x={22} y={38} r={20} />
        <path d="M21 10Q20 3 25 0L29 2Q25 5 26 10Z" fill="#4a9a4f" />
        <ellipse cx={11} cy={24} rx={10.5} ry={13.5} fill="#f0812b" />
        <ellipse cx={33} cy={24} rx={10.5} ry={13.5} fill="#f0812b" />
        <ellipse cx={22} cy={24} rx={12} ry={15} fill="#ff9a3d" />
        <path
          d="M12 13Q7 24 12 36M32 13Q37 24 32 36"
          fill="none"
          stroke="#d76a12"
          strokeWidth={1.8}
          strokeLinecap="round"
        />
        <path d="M17 15Q14.500 21 16 27" fill="none" stroke="#ffc491" strokeWidth={3} strokeLinecap="round" />
      </>
    ),
    chicks: ({ count }) =>
      [0, 1, 2]
        .slice(0, count === 0 ? 2 : 3)
        .map((i) => <Pic key={i} id="chick" x={i * 25} y={i === 1 ? 0 : 5} s={27} />),
    duck: ({ spot }) => (
      <>
        {spot === 1 && <Shade x={25} y={41} r={18} />}
        <Pic id="duck" x={2} y={-3} s={46} />
        {spot === 0 && (
          <>
            <path d="M1 37Q25 31 50 37V46H1Z" fill="#6cc4f0" />
            <path d="M0 37Q13 32 25 36T50 36" fill="none" stroke="#e9f8ff" strokeWidth={2.6} strokeLinecap="round" />
          </>
        )}
      </>
    ),
  },
}
