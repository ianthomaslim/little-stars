/** The kitchen of Spot the Difference: a table with a lamp over it, a chair for the cat, a shelf, and a cooker. */
import { Cat, Glass, Pic, Shade, Sheet } from './art'
import { INK, PAINT, type PlaceArt } from './paints'

const WOOD = { main: '#d9995a', dark: '#b87a3f', light: '#ecb87f' }

const APPLES: readonly (readonly [number, number])[] = [
  [5, 14],
  [18, 14],
  [31, 14],
  [18, 0],
]

export const KITCHEN: PlaceArt = {
  Back: () => (
    <>
      <Sheet fill="#ffefd0" />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={-64 + i * 36} y={-70} width={18} height={206} fill="#ffe7bd" />
      ))}
      <Sheet y={134} h={9} fill="#f3cf98" />
      <Sheet y={142} h={130} fill="#e3b583" />
      <path
        d="M-70 158H370M-70 176H370M-70 196H370M-70 218H370M40 142V158M180 142V158M100 158V176M230 158V176M20 176V196M170 176V196M290 176V196"
        stroke="#d3a26e"
        strokeWidth={1.4}
      />
      {/* The window, with a hill and a little cloud. */}
      <rect x={103} y={9} width={54} height={48} rx={4} fill="#fff" />
      <rect x={107} y={13} width={46} height={40} rx={2} fill="#a9defb" />
      <path d="M107 44Q120 33 133 42Q143 36 153 41V53H107Z" fill="#8fce7c" />
      <path d="M113 25a5 5 0 0 1 9-2a4 4 0 0 1 5 5H114a2.500 2.500 0 0 1-1-3z" fill="#fff" />
      <path d="M130 12V54" stroke="#fff" strokeWidth={3} />
      <rect x={100} y={55} width={60} height={5} rx={2.5} fill="#f0dcb8" />
      {/* The shelf. */}
      <path d="M186 66V76L194 66ZM284 66V76L276 66Z" fill={WOOD.dark} />
      <rect x={170} y={61} width={150} height={6.5} rx={3} fill={WOOD.main} />
      <path d="M173 63H316" stroke={WOOD.light} strokeWidth={1.6} strokeLinecap="round" />
      {/* The cooker, with room for the oven. */}
      <rect x={190} y={114} width={200} height={76} fill="#68b8b0" />
      <rect x={190} y={184} width={200} height={8} fill="#3f8d87" />
      <rect x={284} y={124} width={60} height={54} rx={4} fill="#7fc9c1" />
      <circle cx={290} cy={150} r={2.4} fill="#3f8d87" />
      <rect x={186} y={111} width={200} height={8} rx={3} fill="#f6f1e6" />
      <path d="M188 118.500H380" stroke="#4a9a93" strokeWidth={1.4} />
      {/* The table. */}
      <Shade x={58} y={187} r={54} />
      <path
        d="M15 120H24V185Q24 187 22 187H17Q15 187 15 185ZM92 120H101V185Q101 187 99 187H94Q92 187 92 185Z"
        fill={WOOD.dark}
      />
      <rect x={4} y={114} width={108} height={9} rx={4} fill={WOOD.main} />
      <path d="M8 116.500H106" stroke={WOOD.light} strokeWidth={1.8} strokeLinecap="round" />
      {/* The chair: its back and its back legs. */}
      <Shade x={147} y={190} r={32} />
      <path d="M128 138H133V178H128ZM161 138H166V178H161Z" fill="#8f5bb5" />
      <path
        d="M123 84Q123 80 127 80Q131 80 131 84V138H123ZM163 84Q163 80 167 80Q171 80 171 84V138H163Z"
        fill="#a66fd0"
      />
      <rect x={126} y={86} width={42} height={11} rx={4} fill="#b985e0" />
      <rect x={129} y={104} width={36} height={8} rx={3} fill="#b985e0" />
    </>
  ),
  Front: () => (
    <>
      <rect x={119} y={136} width={56} height={9} rx={4} fill="#b985e0" />
      <path d="M122 143.500H172" stroke="#8f5bb5" strokeWidth={1.6} strokeLinecap="round" />
      <path
        d="M121 145H128V188Q128 190 126 190H123Q121 190 121 188ZM166 145H173V188Q173 190 171 190H168Q166 190 166 188Z"
        fill="#a66fd0"
      />
    </>
  ),
  things: {
    curtains: ({ tone }) => {
      const { main, dark, light } = PAINT[tone === 0 ? 'yellow' : 'purple']
      return (
        <>
          <path d="M3 4H22Q22 34 8 46L8 58Q4 60 1 57Z" fill={main} />
          <path d="M65 4H46Q46 34 60 46L60 58Q64 60 67 57Z" fill={main} />
          <path
            d="M8 6Q9 30 4 46M15 6Q15 28 8 40M60 6Q59 30 64 46M53 6Q53 28 60 40"
            stroke={dark}
            strokeWidth={1.5}
            fill="none"
            strokeLinecap="round"
            opacity={0.6}
          />
          <path
            d="M1 44Q5 48 10 44.500M67 44Q63 48 58 44.500"
            stroke={light}
            strokeWidth={3.4}
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M0 0H68V7Q62.300 12 56.700 7Q51 12 45.300 7Q39.700 12 34 7Q28.300 12 22.700 7Q17 12 11.300 7Q5.700 12 0 7Z"
            fill={main}
          />
          <rect x={-2} y={-2.5} width={72} height={4.5} rx={2.2} fill={dark} />
        </>
      )
    },
    lamp: ({ state }) => {
      const on = state === 0
      return (
        <>
          {on && <ellipse cx={25} cy={38} rx={34} ry={22} fill="#fff3a6" opacity={0.75} />}
          <path d="M25 -70V12" stroke="#7a6a8e" strokeWidth={2.4} />
          <circle cx={25} cy={37} r={8.5} fill={on ? '#ffe14d' : '#c9ccd8'} />
          <path d="M20 10H30L45 31Q46 35 42 35H8Q4 35 5 31Z" fill="#e4574f" />
          <path d="M5 31Q4 35 8 35H42Q46 35 45 31Q25 36 5 31Z" fill="#bd3b3b" />
          <rect x={19} y={6} width={12} height={6} rx={2.5} fill="#bd3b3b" />
          <path d="M19 15L12 26" stroke="#ff9a90" strokeWidth={2.6} strokeLinecap="round" />
          {on && (
            <path
              d="M6 42L0 46M15 48L12 55M35 48L38 55M44 42L50 46"
              stroke="#ffc531"
              strokeWidth={2.8}
              strokeLinecap="round"
            />
          )}
        </>
      )
    },
    apples: ({ count }) => (
      <>
        {APPLES.slice(0, count === 0 ? 3 : 4)
          .reverse()
          .map(([x, y]) => (
            <Pic key={`${x}${y}`} id="apple" x={x - 2} y={y} s={22} />
          ))}
        <path d="M1 30H53Q52 49 34 49H20Q2 49 1 30Z" fill="#5ab0ec" />
        <path
          d="M5 37Q27 43 49 37"
          fill="none"
          stroke="#fff"
          strokeWidth={2.6}
          strokeDasharray="0.1 6.500"
          strokeLinecap="round"
        />
        <rect x={-1} y={28} width={56} height={5} rx={2.5} fill="#8fd0ff" />
      </>
    ),
    cake: () => <Pic id="cake" s={42} />,
    mouse: () => (
      <>
        <Shade x={22} y={36} r={18} />
        <path d="M38 31Q50 32 47 20Q45 13 49 10" fill="none" stroke="#e79aa6" strokeWidth={2.6} strokeLinecap="round" />
        <path d="M2 27Q6 15 19 13Q38 11 41 27Q42 36 33 36H10Q3 35 2 27Z" fill="#9aa3bb" />
        <path d="M10 36Q9 29 17 28Q27 28 28 36Z" fill="#c3cadb" />
        <circle cx={20} cy={11} r={8} fill="#9aa3bb" />
        <circle cx={20} cy={11} r={5} fill="#ffb9c4" />
        <circle cx={10} cy={22} r={2} fill={INK} />
        <circle cx={10.7} cy={21.3} r={0.7} fill="#fff" />
        <circle cx={2} cy={27.5} r={2.6} fill="#e0567a" />
        <path d="M8 28L-1 32M9 30L2 35" stroke="#6c7590" strokeWidth={0.9} strokeLinecap="round" />
      </>
    ),
    cat: ({ state }) => <Cat hat={state === 0} />,
    honey: () => <Pic id="honey" s={42} />,
    plant: () => <Pic id="plant" s={42} />,
    teapot: ({ tone }) => {
      const { main, dark, light } = PAINT[tone === 0 ? 'red' : 'blue']
      return (
        <>
          <path d="M39 16Q53 14 51 25Q49 34 38 33" fill="none" stroke={dark} strokeWidth={4.4} strokeLinecap="round" />
          <path d="M14 30Q6 29 3 15L8.500 14Q10 22 16 22Z" fill={main} />
          <ellipse cx={5.7} cy={14.4} rx={3.6} ry={1.8} fill={dark} />
          <path d="M27 9C40 9 44 18 44 26Q44 41 27 41Q10 41 10 26C10 18 14 9 27 9Z" fill={main} />
          <path d="M14 36Q27 41 40 36Q37 41.500 27 41.500Q17 41.500 14 36Z" fill={dark} />
          <path d="M17 12Q27 4 37 12Q27 15.500 17 12Z" fill={dark} />
          <circle cx={27} cy={4.6} r={3.4} fill={light} />
          <path
            d="M16 20Q17.500 16 21 14.500"
            stroke="#fff"
            strokeWidth={2.8}
            strokeLinecap="round"
            fill="none"
            opacity={0.85}
          />
          <g fill="#fff" opacity={0.92}>
            <circle cx={27} cy={22.5} r={2.6} />
            <circle cx={31.4} cy={25.7} r={2.6} />
            <circle cx={29.7} cy={30.9} r={2.6} />
            <circle cx={24.3} cy={30.9} r={2.6} />
            <circle cx={22.6} cy={25.7} r={2.6} />
          </g>
          <circle cx={27} cy={27} r={2.2} fill="#ffcb3d" />
        </>
      )
    },
    glass: ({ state }) => <Glass full={state === 0} />,
    oven: ({ state }) => {
      const on = state === 0
      return (
        <>
          <rect x={0} y={0} width={76} height={54} rx={5} fill="#f6f1e6" />
          <circle cx={11} cy={7.5} r={3.4} fill={on ? '#ef5350' : '#8c94a8'} />
          <circle cx={21} cy={7.5} r={3.4} fill="#8c94a8" />
          <rect x={44} y={4.5} width={25} height={6} rx={3} fill="#c9d0dc" />
          <rect x={6} y={14} width={64} height={36} rx={5} fill={on ? '#ff8f2b' : '#4a4d63'} />
          {on && <rect x={11} y={18} width={54} height={28} rx={4} fill="#ffc94a" />}
          <path d="M9 42H67" stroke={on ? '#c9571a' : '#6b6f88'} strokeWidth={2} />
          {on && <Pic id="bread" x={23} y={15} s={28} />}
          {!on && <path d="M14 20L26 38M22 19L30 31" stroke="#6b6f88" strokeWidth={2.6} strokeLinecap="round" />}
        </>
      )
    },
  },
}
