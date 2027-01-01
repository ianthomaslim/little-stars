/** The beach of Spot the Difference. */
import { Flag, Pic, Shade, Sheet, Turtle } from './art'
import { INK, PAINT, type PlaceArt } from './paints'

export const BEACH: PlaceArt = {
  Back: () => (
    <>
      <Sheet fill="#bfe8fb" />
      <Sheet y={30} h={60} fill="#d8f2fc" />
      <g fill="#fff" opacity={0.9}>
        <path d="M206 20a9 9 0 0 1 17-3a8 8 0 0 1 12 7a5 5 0 0 1-1 9H207a6.500 6.500 0 0 1-1-13z" />
        <path d="M262 8a7 7 0 0 1 13-2a6 6 0 0 1 9 5a4 4 0 0 1-1 7H263a5 5 0 0 1-1-10z" />
      </g>
      <Sheet y={72} h={200} fill="#4db4e8" />
      <path
        d="M-70 80q10-4 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0"
        stroke="#8fd3f5"
        strokeWidth={2.4}
        fill="none"
        strokeLinecap="round"
      />
      <path d="M-70 96q30-8 60 0t60 0t60 0t60 0t60 0t60 0t80 0V280H-70Z" fill="#e9f8ff" />
      <path d="M-70 101q30-8 60 0t60 0t60 0t60 0t60 0t60 0t80 0V280H-70Z" fill="#fbdf9f" />
      <path
        d="M-70 101q30-8 60 0t60 0t60 0t60 0t60 0t60 0t80 0V108q-40-6-80 0t-60 0t-60 0t-60 0t-60 0t-60 0t-60 0Z"
        fill="#f0cb82"
      />
      <g fill="#eec67a">
        <circle cx={30} cy={192} r={1.4} />
        <circle cx={120} cy={150} r={1.4} />
        <circle cx={152} cy={196} r={1.4} />
        <circle cx={238} cy={158} r={1.4} />
        <circle cx={276} cy={206} r={1.4} />
        <circle cx={90} cy={208} r={1.4} />
        <circle cx={190} cy={212} r={1.4} />
      </g>
    </>
  ),
  things: {
    sun: ({ state }) => (
      <>
        <g fill="#ffc531">
          {Array.from({ length: 10 }, (_, i) => (
            <path key={i} d="M21 7.500L25 -1L29 7.500Z" transform={`rotate(${i * 36} 25 25)`} />
          ))}
        </g>
        <circle cx={25} cy={25} r={17.5} fill="#ffd84d" />
        <circle cx={25} cy={25} r={17.5} fill="none" stroke="#ffc531" strokeWidth={2} />
        {state === 1 && (
          <>
            <circle cx={19} cy={23} r={2.3} fill={INK} />
            <circle cx={31} cy={23} r={2.3} fill={INK} />
          </>
        )}
        <circle cx={13.5} cy={29} r={3} fill="#ffab5c" opacity={0.8} />
        <circle cx={36.5} cy={29} r={3} fill="#ffab5c" opacity={0.8} />
        <path d="M18.500 31Q25 37.500 31.500 31" fill="none" stroke="#a5630c" strokeWidth={2.2} strokeLinecap="round" />
        {state === 0 && (
          <g>
            <path d="M5 18.500L12 21M45 18.500L38 21" stroke="#3a2d63" strokeWidth={2.6} strokeLinecap="round" />
            <path
              d="M9.500 18.500H23.500Q24.500 28.500 16.500 28.500Q9 28.500 9.500 18.500ZM26.500 18.500H40.500Q41 28.500 33.500 28.500Q25.500 28.500 26.500 18.500Z"
              fill="#3a2d63"
            />
            <path d="M22 19.500H28" stroke="#3a2d63" strokeWidth={3} />
            <path
              d="M13 21.500L16.500 21.500M30 21.500L33.500 21.500"
              stroke="#9d8be0"
              strokeWidth={2}
              strokeLinecap="round"
            />
          </g>
        )}
      </>
    ),
    gull: () => (
      <>
        <path d="M22 18Q24 2 40 -1Q38 12 32 21Z" fill="#aebbd0" />
        <path d="M5 16Q6 9 13 10Q18 11 20 15Q34 14 48 21Q36 32 21 29Q9 27 8 20Z" fill="#fff" />
        <path d="M36 22L50 18L49 27Z" fill="#aebbd0" />
        <path d="M20 19Q26 34 42 35Q38 20 30 16Z" fill="#c9d4e4" />
        <path d="M6.500 13.500L-1 17.500L7 18.500Z" fill="#ff9f2e" />
        <circle cx={11.5} cy={14.5} r={1.9} fill={INK} />
      </>
    ),
    kite: ({ tone }) => {
      const { main, dark, light } = PAINT[tone === 0 ? 'yellow' : 'purple']
      return (
        <>
          <path d="M25 42Q16 48 24 53T18 62" fill="none" stroke="#6b6a85" strokeWidth={1.6} strokeLinecap="round" />
          <path d="M14 47L21 50L14 53.500ZM28 47L21 50L28 53.500Z" fill={dark} />
          <path
            d="M13 56L20 58.500L13 62ZM27 55.500L20 58.500L27 61.500Z"
            fill={light}
            stroke={dark}
            strokeWidth={0.8}
          />
          <path d="M25 0L46 18L25 43L4 18Z" fill={main} />
          <path d="M25 0L46 18H25ZM25 18V43L4 18Z" fill={light} />
          <path d="M25 0V43M4 18H46" stroke={dark} strokeWidth={1.6} />
          <path d="M25 0L46 18L25 43L4 18Z" fill="none" stroke={dark} strokeWidth={2} strokeLinejoin="round" />
        </>
      )
    },
    boat: ({ tone }) => {
      const { main, dark, light } = PAINT[tone === 0 ? 'red' : 'blue']
      return (
        <>
          <path d="M33 0V42" stroke="#8a5a34" strokeWidth={3} strokeLinecap="round" />
          <path d="M30 4Q10 16 5 36H30Z" fill={main} />
          <path d="M22 12Q14 18 10 28" stroke={light} strokeWidth={2.6} strokeLinecap="round" fill="none" />
          <path d="M36 8Q50 20 53 36H36Z" fill="#fff" />
          <path d="M36 23Q45 22 49.500 25M36 30H52" stroke={light} strokeWidth={2.4} />
          <path d="M-6 34Q2 40 14 40H56L51 53Q50 55 47 55H16Q3 52 -6 34Z" fill="#a8683a" />
          <path d="M-1 40H57L55 44.500H1.500Z" fill="#c98a55" />
          <path d="M8 52Q20 46 31 52T56 51V57H6Z" fill="#4db4e8" />
          <path d="M6 52Q20 46 31 52T58 51" fill="none" stroke="#e9f8ff" strokeWidth={2.2} strokeLinecap="round" />
          <path d="M33 0L45 3.500L33 7Z" fill={dark} />
        </>
      )
    },
    umbrella: ({ tone, state }) => {
      const { main, dark } = PAINT[tone === 0 ? 'orange' : 'blue']
      return state === 0 ? (
        <>
          <ellipse cx={47} cy={97} rx={40} ry={5} fill="#3b2a55" opacity={0.13} />
          <path d="M45 8V96" stroke="#c9a171" strokeWidth={4} strokeLinecap="round" />
          <path
            d="M0 38C2 14 22 3 45 3C68 3 88 14 90 38Q82.500 33 75 38Q67.500 33 60 38Q52.500 33 45 38Q37.500 33 30 38Q22.500 33 15 38Q7.500 33 0 38Z"
            fill={main}
          />
          <path
            d="M15 38C15 18 32 4 45 3C32 8 30 24 30 38Q22.500 33 15 38ZM75 38C75 18 58 4 45 3C58 8 60 24 60 38Q67.500 33 75 38Z"
            fill="#fff"
          />
          <path
            d="M0 38Q7.500 33 15 38Q22.500 33 30 38Q37.500 33 45 38Q52.500 33 60 38Q67.500 33 75 38Q82.500 33 90 38"
            fill="none"
            stroke={dark}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <circle cx={45} cy={2.5} r={3.4} fill={dark} />
        </>
      ) : (
        <>
          <ellipse cx={47} cy={97} rx={14} ry={2.8} fill="#3b2a55" opacity={0.16} />
          <path d="M45 8V96" stroke="#c9a171" strokeWidth={4} strokeLinecap="round" />
          <path d="M45 4Q56 24 56 62Q50 67 45 62Q40 67 34 62Q34 24 45 4Z" fill={main} />
          <path d="M45 4Q50 30 49.500 64Q47 64 45 62Q43 64 40.500 64Q40 30 45 4Z" fill="#fff" />
          <path d="M34.500 52Q45 57 55.500 52" fill="none" stroke={dark} strokeWidth={3} strokeLinecap="round" />
          <circle cx={45} cy={3} r={3.4} fill={dark} />
        </>
      )
    },
    ball: () => (
      <>
        <Shade x={21} y={41} r={17} />
        <circle cx={21} cy={21} r={20} fill="#fff" />
        <path d="M21 21L21 1A20 20 0 0 1 38.300 11Z" fill="#ef5350" />
        <path d="M21 21L38.300 31A20 20 0 0 1 21 41Z" fill="#ffcb3d" />
        <path d="M21 21L3.700 31A20 20 0 0 1 3.700 11Z" fill="#3f8cf0" />
        <circle cx={21} cy={21} r={4.5} fill="#fff" />
        <circle cx={21} cy={21} r={20} fill="none" stroke="#c9bfae" strokeWidth={1.2} />
        <path d="M10 9Q14 5 19 4.500" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" fill="none" opacity={0.9} />
      </>
    ),
    castle: ({ count }) => (
      <>
        <ellipse cx={33} cy={61} rx={35} ry={5} fill="#3b2a55" opacity={0.14} />
        <Flag x={11} y={7} fill="#ef5350" />
        <Flag x={51} y={7} fill="#3f8cf0" />
        {count === 1 && <Flag x={31} y={-3} fill="#8e63d6" />}
        <path d="M3 61V26H7V30H11V26H15V30H19V26H23V61ZM43 61V26H47V30H51V26H55V30H59V26H63V61Z" fill="#edb65f" />
        <path d="M20 61V16H24V20H28.500V16H33V16H37.500V20H42V16H46V61Z" fill="#f5c775" />
        <path d="M26 61V50Q26 43 33 43Q40 43 40 50V61Z" fill="#b87a3a" />
        <path d="M11 38V44M55 38V44M33 29V35" stroke="#b87a3a" strokeWidth={4} strokeLinecap="round" />
      </>
    ),
    bucket: ({ tone, state }) => {
      const { main, dark, light } = PAINT[tone === 0 ? 'red' : 'blue']
      return (
        <>
          <Shade x={23} y={48} r={18} />
          <path d="M5 17Q23 -10 41 17" fill="none" stroke="#f6f1e6" strokeWidth={3.4} strokeLinecap="round" />
          <path d="M5 17Q23 -10 41 17" fill="none" stroke="#a9a4b8" strokeWidth={1} strokeLinecap="round" />
          {state === 0 ? (
            <path d="M4 18Q10 3 23 4Q36 3 42 18Z" fill="#edb65f" />
          ) : (
            <ellipse cx={23} cy={17.5} rx={19} ry={4.6} fill={dark} />
          )}
          <path d="M3 17Q23 24 43 17L38.500 45Q38 49 34 49H12Q8 49 7.500 45Z" fill={main} />
          <path d="M9.500 24L12.500 43" stroke={light} strokeWidth={3} strokeLinecap="round" />
          <path
            d="M23 28L25 32.500L29.800 33L26.200 36.200L27.300 41L23 38.400L18.700 41L19.800 36.200L16.200 33L21 32.500Z"
            fill="#fff"
          />
          <path d="M3 17Q23 24 43 17" fill="none" stroke={dark} strokeWidth={2.4} strokeLinecap="round" />
        </>
      )
    },
    crab: () => <Pic id="crab" x={2} y={0} s={40} />,
    shells: ({ count }) => (
      <>
        {[0, 1, 2].slice(0, count === 0 ? 2 : 3).map((i) => (
          <g key={i} transform={`translate(${i * 23} ${i % 2 === 0 ? 8 : 2})`}>
            <Shade x={11} y={22} r={9} />
            <path
              d="M11 1Q21 2 21.500 12Q20 17 14.500 19L14 22H8L7.500 19Q2 17 0.500 12Q1 2 11 1Z"
              fill={['#ff9fb8', '#c4a8f2', '#ffb267'][i]}
            />
            <path
              d="M11 3.500V18M6 5Q7 13 9 18M16 5Q15 13 13 18M2.500 11Q5 16 7.500 18M19.500 11Q17 16 14.500 18"
              fill="none"
              stroke={['#d9557c', '#7c57c4', '#d76a12'][i]}
              strokeWidth={1.3}
              strokeLinecap="round"
            />
          </g>
        ))}
      </>
    ),
    turtle: () => <Turtle />,
  },
}
