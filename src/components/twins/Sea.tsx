/** Under the sea, for Spot the Difference: a treasure chest, a submarine, and an octopus with a hat. */
import { Pic, Shade, Sheet, TopHat, Turtle } from './art'
import { INK, PAINT, type PlaceArt } from './paints'

const LITTLE: readonly (readonly [number, number, string, string])[] = [
  [0, 2, '#ffcb3d', '#dd9c10'],
  [34, 18, '#ff9ab8', '#d9557c'],
  [62, 0, '#ffcb3d', '#dd9c10'],
  [4, 27, '#ff9ab8', '#d9557c'],
]

export const SEA: PlaceArt = {
  Back: () => (
    <>
      <Sheet fill="#9adcf7" />
      <path d="M-70 8q22 8 44 0t44 0t44 0t44 0t44 0t44 0t44 0t44 0t44 0t44 0V280H-70Z" fill="#7fcef2" />
      <path d="M-70 62q22 8 44 0t44 0t44 0t44 0t44 0t44 0t44 0t44 0t44 0t44 0V280H-70Z" fill="#66c0ec" />
      <path d="M-70 120q22 8 44 0t44 0t44 0t44 0t44 0t44 0t44 0t44 0t44 0t44 0V280H-70Z" fill="#53b1e3" />
      <g fill="#fff" opacity={0.13}>
        <path d="M70 -70H100L60 200H0ZM190 -70H230L220 200H160Z" />
      </g>
      <g fill="none" stroke="#3aa77c" strokeWidth={7} strokeLinecap="round">
        <path d="M288 176q-9-12 0-24t0-24t2-20M300 178q9-14 1-26t2-22" />
        <path d="M70 176q-6-9 1-18t0-17" stroke="#4fc093" strokeWidth={6} />
      </g>
      <path d="M-70 172Q0 160 80 170Q170 156 240 168Q300 160 370 168V280H-70Z" fill="#f6dc9c" />
      <path d="M-70 186Q40 174 150 186Q260 176 370 186V280H-70Z" fill="#efcf86" />
      {/* The rock. */}
      <path d="M-70 200V130Q-30 116 -4 126Q20 116 48 126Q66 132 66 150Q74 166 70 184Q40 192 -70 190Z" fill="#8d8fb5" />
      <path d="M-6 128Q20 118 46 128Q58 132 60 142Q30 134 -6 142Z" fill="#aeb0d1" />
      <path
        d="M10 152Q18 160 14 170M40 148Q46 158 42 166"
        fill="none"
        stroke="#70729b"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </>
  ),
  things: {
    seaturtle: () => <Turtle swims />,
    submarine: ({ tone }) => {
      const { main, dark, light } = PAINT[tone === 0 ? 'yellow' : 'purple']
      return (
        <>
          <path
            d="M44 14V3H54"
            fill="none"
            stroke={dark}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M28 18L31 9Q31.500 7 34 7H49Q51.500 7 52 9L55 18Z" fill={dark} />
          <path d="M72 24L82 14V50L72 40Z" fill={dark} />
          <path d="M26 16H54Q74 17 75 32Q74 51 54 52H26Q2 51 1 34Q2 17 26 16Z" fill={main} />
          <path d="M3 40Q10 51 26 52H54Q70 51 74 39Q40 48 3 40Z" fill={dark} />
          <path d="M14 23Q20 19.500 28 19.500H44" fill="none" stroke={light} strokeWidth={3.4} strokeLinecap="round" />
          {[18, 38, 57].map((x) => (
            <g key={x}>
              <circle cx={x} cy={32} r={7} fill="#fff" />
              <circle cx={x} cy={32} r={4.8} fill="#4a7bd0" />
              <path
                d={`M${x - 2.2} 31Q${x - 1.6} 29 ${x + 0.4} 28.600`}
                stroke="#fff"
                strokeWidth={1.6}
                strokeLinecap="round"
                fill="none"
              />
            </g>
          ))}
        </>
      )
    },
    littlefish: ({ count }) =>
      LITTLE.slice(0, count === 0 ? 3 : 4).map(([x, y, main, dark], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path d="M19 9L29 1Q27 9 29 18Z" fill={dark} />
          <path d="M0 10Q7 -1 19 4Q24 9 19 15Q7 21 0 10Z" fill={main} />
          <path d="M11 3Q14 10 11 17" fill="none" stroke="#fff" strokeWidth={2.4} />
          <circle cx={6} cy={8.4} r={1.7} fill={INK} />
        </g>
      )),
    bigfish: ({ tone }) => {
      const { main, dark, light } = PAINT[tone === 0 ? 'orange' : 'purple']
      return (
        <>
          <path d="M24 8Q34 -5 48 9Z" fill={dark} />
          <path d="M28 42Q34 54 44 42Z" fill={dark} />
          <path d="M50 25L69 6Q64 25 69 44Z" fill={dark} />
          <path d="M1 27Q8 4 32 5Q50 6 57 25Q50 44 32 45Q8 46 1 27Z" fill={main} />
          <path d="M24 5.500Q31 24 24 44.500Q29 46 34 45Q41 24 34 5Q29 4.500 24 5.500Z" fill="#fff" />
          <path d="M44 9Q49 25 44 41Q47 39 50 35Q53 25 50 15Q47 11 44 9Z" fill="#fff" />
          <circle cx={13} cy={21} r={4.6} fill="#fff" />
          <circle cx={12.4} cy={21.4} r={2.6} fill={INK} />
          <path d="M4 32Q8 35.500 12 32" fill="none" stroke={INK} strokeWidth={1.7} strokeLinecap="round" />
          <circle cx={18} cy={31} r={2.6} fill={light} />
        </>
      )
    },
    jellyfish: () => <Pic id="jellyfish" x={-1} y={1} s={44} />,
    starfish: () => (
      <>
        <path
          d="M23 2Q27 2 28.500 7L31.500 16L41 16Q46 16 45 20Q44.500 22.500 41 25L34.500 30L37.500 39Q39 44 35.500 45Q33 45.500 29.500 43L23 38L16.500 43Q13 45.500 10.500 45Q7 44 8.500 39L11.500 30L5 25Q1.500 22.500 1 20Q0 16 5 16L14.500 16L17.500 7Q19 2 23 2Z"
          fill="#ff7d6b"
        />
        <g fill="#ffc4b6">
          <circle cx={23} cy={9} r={2} />
          <circle cx={38} cy={20} r={2} />
          <circle cx={8} cy={20} r={2} />
          <circle cx={33} cy={39} r={2} />
          <circle cx={13} cy={39} r={2} />
        </g>
        <circle cx={18} cy={22} r={2} fill={INK} />
        <circle cx={28} cy={22} r={2} fill={INK} />
        <path d="M18.500 27Q23 31.500 27.500 27" fill="none" stroke={INK} strokeWidth={1.7} strokeLinecap="round" />
      </>
    ),
    chest: ({ state }) => (
      <>
        <Shade x={35} y={57} r={35} />
        {state === 0 ? (
          <>
            <path d="M6 28L1 8Q1 1 9 0H61Q69 1 69 8L64 28Z" fill="#8a5330" />
            <path d="M11 26L7 9Q8 5 12 5H58Q62 5 63 9L59 26Z" fill="#54302a" />
            <path d="M8 30Q16 14 28 19Q36 10 46 18Q58 16 62 30Z" fill="#ffcb3d" />
            <g fill="#ffe897">
              <circle cx={20} cy={23} r={4.4} />
              <circle cx={37} cy={20} r={4.4} />
              <circle cx={51} cy={24} r={4.4} />
            </g>
            <path d="M26 27L30 21H37L41 27L33.500 33Z" fill="#ef5f8e" />
          </>
        ) : (
          <>
            <path d="M2 30V20Q3 5 18 4H52Q67 5 68 20V30Z" fill="#a8683a" />
            <path d="M12 6V30M58 6V30" stroke="#ffcb3d" strokeWidth={5} />
            <path d="M19 10H50" stroke="#c98a55" strokeWidth={3} strokeLinecap="round" />
          </>
        )}
        <path d="M2 29H68V53Q68 57 64 57H6Q2 57 2 53Z" fill="#b87645" />
        <path d="M2 40H68" stroke="#96592f" strokeWidth={2} />
        <path d="M12 31V57M58 31V57" stroke="#ffcb3d" strokeWidth={5} />
        <rect x={0} y={27} width={70} height={6} rx={3} fill="#dd9c10" />
        <rect x={28} y={26} width={14} height={15} rx={3.5} fill="#ffe897" />
        <circle cx={35} cy={32} r={2.3} fill={INK} />
        <path d="M35 32V37" stroke={INK} strokeWidth={2} strokeLinecap="round" />
      </>
    ),
    octopus: ({ state }) => (
      <>
        <Pic id="octopus" x={3} y={11} s={51} />
        {state === 0 && <TopHat x={28.5} y={15} s={1.05} />}
      </>
    ),
    seacrab: () => (
      <>
        <Shade x={23} y={38} r={19} />
        <Pic id="crab" x={2} y={-2} s={42} />
      </>
    ),
    shell: () => (
      <>
        <Shade x={21} y={38} r={19} />
        <path d="M21 2Q39 3 41 20Q38 30 28 33L27 38H15L14 33Q4 30 1 20Q3 3 21 2Z" fill="#ffb0c8" />
        <path
          d="M21 6V32M12 9Q14 22 18 32M30 9Q28 22 24 32M5 18Q9 27 15 32M37 18Q33 27 27 32"
          fill="none"
          stroke="#e0709a"
          strokeWidth={2}
          strokeLinecap="round"
        />
      </>
    ),
  },
}
