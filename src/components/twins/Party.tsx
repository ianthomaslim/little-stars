/** The birthday table of Spot the Difference: a cake, a present, and two guests. */
import { Balloon, Glass, PartyHat, Pic, Shade, Sheet } from './art'
import { PAINT, type PlaceArt } from './paints'

const FLAGS = ['#ef5350', '#ffcb3d', '#3f8cf0', '#63b866', '#ff8fb4', '#8e63d6']
/** Three candles stand in the places where the first three of five stand too, so that only some more are added. */
const CANDLES = [13, 33, 53, 23, 43]

export const PARTY: PlaceArt = {
  Back: () => (
    <>
      <Sheet fill="#d4f1e4" />
      <g fill="#bfe8d6">
        {Array.from({ length: 30 }, (_, i) => (
          <path
            key={i}
            d="M0 -4L1.300 -1.300L4 0L1.300 1.300L0 4L-1.300 1.300L-4 0L-1.300 -1.300Z"
            transform={`translate(${-58 + (i % 10) * 42 + (Math.floor(i / 10) % 2) * 21} ${-44 + Math.floor(i / 10) * 60}) scale(1.4)`}
          />
        ))}
      </g>
      <path d="M50 8Q136 44 222 8" fill="none" stroke="#fff" strokeWidth={2.4} />
      {FLAGS.map((fill, i) => {
        const t = (i + 0.7) / 6.4
        const x = 50 + 172 * t
        const y = 8 + 72 * t * (1 - t)
        return <path key={fill} d={`M${x - 9} ${y}h18l-9 17z`} fill={fill} />
      })}
      <Sheet y={142} h={6} fill="#fff" />
      <Sheet y={147} h={130} fill="#f0c592" />
      <path d="M-70 164H370M-70 182H370M-70 202H370" stroke="#e0b17c" strokeWidth={1.4} />
      {/* The swing of the parrot. */}
      <path d="M14 -70V50M38 -70V50" stroke="#b5835a" strokeWidth={2} />
      <rect x={7} y={49} width={38} height={5} rx={2.5} fill="#c98a55" />
      {/* The table: its legs. The cloth lies on top of it. */}
      <Shade x={150} y={184} r={146} />
      <path d="M18 128H30V186H18ZM270 128H282V186H270Z" fill="#a8703f" />
      <rect x={10} y={112} width={280} height={18} rx={4} fill="#c98a55" />
    </>
  ),
  things: {
    parrot: () => <Pic id="parrot" x={-1} y={3} s={46} />,
    balloons: ({ count }) => (
      <>
        <path
          d={`M17 38L38 62M58 32L38 62${count === 1 ? 'M37 46L38 62' : ''}`}
          stroke="#8a86a6"
          strokeWidth={1.5}
          fill="none"
        />
        <Balloon x={17} y={20} fill="#ff8fb4" shine="#ffd3e0" />
        <Balloon x={59} y={18} fill="#ffcb3d" shine="#fff0b8" />
        {count === 1 && <Balloon x={38} y={28} fill="#3f8cf0" shine="#a9d0ff" />}
      </>
    ),
    partybear: ({ state }) => (
      <>
        <path d="M4 76Q4 56 26 56Q48 56 48 76Z" fill="#a5683f" />
        <Pic id="bear" x={2} y={21} s={48} />
        {state === 0 && <PartyHat x={26} y={25} s={1.22} />}
      </>
    ),
    rabbit: ({ state }) => (
      <>
        <path d="M5 66Q5 48 26 48Q47 48 47 66Z" fill="#c9c2dc" />
        <Pic id="rabbit" x={-1} y={0} s={54} />
        {state === 0 && (
          <g fill="none" stroke="#e0385a" strokeWidth={3.2}>
            <circle cx={17.5} cy={32} r={7.6} fill="#fff" fillOpacity={0.35} />
            <circle cx={34.5} cy={32} r={7.6} fill="#fff" fillOpacity={0.35} />
            <path d="M25 31H27" />
          </g>
        )}
      </>
    ),
    cloth: ({ tone }) => {
      const { main, dark, light } = PAINT[tone === 0 ? 'yellow' : 'blue']
      return (
        <>
          <path
            d="M4 0H284L288 8V26Q279 35 270 26Q261 35 252 26Q243 35 234 26Q225 35 216 26Q207 35 198 26Q189 35 180 26Q171 35 162 26Q153 35 144 26Q135 35 126 26Q117 35 108 26Q99 35 90 26Q81 35 72 26Q63 35 54 26Q45 35 36 26Q27 35 18 26Q9 35 0 26V8Z"
            fill={main}
          />
          <path d="M4 0H284L288 8H0Z" fill={light} />
          <path
            d="M0 26Q9 35 18 26Q27 35 36 26Q45 35 54 26Q63 35 72 26Q81 35 90 26Q99 35 108 26Q117 35 126 26Q135 35 144 26Q153 35 162 26Q171 35 180 26Q189 35 198 26Q207 35 216 26Q225 35 234 26Q243 35 252 26Q261 35 270 26Q279 35 288 26"
            fill="none"
            stroke={dark}
            strokeWidth={1.8}
          />
          <g fill="#fff" opacity={0.85}>
            {Array.from({ length: 16 }, (_, i) => (
              <circle key={i} cx={9 + i * 18} cy={19} r={2.6} />
            ))}
          </g>
        </>
      )
    },
    juice: ({ state }) => <Glass full={state === 0} juice="#ef6a9a" />,
    candles: ({ count }) => (
      <>
        {CANDLES.slice(0, count === 0 ? 3 : 5).map((x) => (
          <g key={x}>
            <rect x={x - 2.7} y={11} width={5.4} height={17} rx={1.5} fill={x % 4 === 1 ? '#3f8cf0' : '#ef5f8e'} />
            <path d={`M${x} 0Q${x + 4.5} 5 ${x + 2.8} 8Q${x} 11 ${x - 2.8} 8Q${x - 4.5} 5 ${x} 0Z`} fill="#ffb52e" />
            <path d={`M${x} 4Q${x + 2} 7 ${x} 9Q${x - 2} 7 ${x} 4Z`} fill="#fff3b0" />
          </g>
        ))}
        <ellipse cx={33} cy={72} rx={35} ry={4} fill="#fff" />
        <ellipse cx={33} cy={73.5} rx={30} ry={2.6} fill="#d8d3e6" />
        <path d="M4 32Q4 26 10 26H56Q62 26 62 32V71H4Z" fill="#f7c98b" />
        <path d="M4 52H62V58H4Z" fill="#ef7f9f" />
        <path
          d="M4 32Q4 26 10 26H56Q62 26 62 32V41Q57.200 48 52.300 41Q47.500 48 42.700 41Q37.800 48 33 41Q28.200 48 23.300 41Q18.500 48 13.700 41Q8.800 48 4 41Z"
          fill="#fff"
        />
        <g fill="#ef5f8e">
          <circle cx={12} cy={33} r={1.9} />
          <circle cx={26} cy={34} r={1.9} />
          <circle cx={40} cy={33} r={1.9} />
          <circle cx={54} cy={34} r={1.9} />
        </g>
      </>
    ),
    present: () => <Pic id="gift" s={46} />,
    toyduck: () => (
      <>
        <Shade x={27} y={48} r={24} />
        <Pic id="duck" x={5} y={-3} s={44} />
        <rect x={4} y={38} width={46} height={5} rx={2.5} fill="#e0524d" />
        {[13, 41].map((x) => (
          <g key={x}>
            <circle cx={x} cy={44} r={5.5} fill="#3f8cf0" />
            <circle cx={x} cy={44} r={2} fill="#fff" />
          </g>
        ))}
      </>
    ),
    drum: ({ tone }) => {
      const { main, dark, light } = PAINT[tone === 0 ? 'red' : 'blue']
      return (
        <>
          <Shade x={23} y={42} r={21} />
          <path d="M3 13V34Q6 43 23 43Q40 43 43 34V13Z" fill={main} />
          <path
            d="M5 20L11 39L18 22L24 42L30 22L36 39L42 20"
            fill="none"
            stroke="#fff3d6"
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <path d="M3 31Q6 43 23 43Q40 43 43 34V31Q38 40 23 40Q8 40 3 31Z" fill={dark} />
          <ellipse cx={23} cy={13} rx={21} ry={8} fill={light} />
          <ellipse cx={23} cy={12.5} rx={17.5} ry={6} fill="#fffaf0" />
          <path d="M20 12L2 -1M27 12L44 0" stroke="#c98a55" strokeWidth={2.8} strokeLinecap="round" />
          <circle cx={21} cy={12.5} r={3} fill="#c98a55" />
          <circle cx={26.5} cy={12.5} r={3} fill="#c98a55" />
        </>
      )
    },
  },
}
