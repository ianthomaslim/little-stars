/** What is drawn for Lomba Tujuh Belasan: flags in red and white, kerupuk on a string, sacks to hop in, and a rope. */
import type { ReactNode } from 'react'
import { Figure } from '../Figure'
import type { Outfit, Who } from '../people'

const RED = '#e8343a'
const BAMBOO = '#d9b765'

/** A child up to the waist in a sack, holding on to it. */
const inSack = (who: Who, wears: Outfit) => (
  <>
    <Figure who={who} pose="stand" wears={wears} inside />
    <path d="M17 96Q50 108 83 96 90 124 84 146 50 154 16 146 10 124 17 96z" fill="#d6a86a" />
    <path d="M17 96Q50 108 83 96L84 103Q50 116 16 103z" fill="#b98a4e" />
    <path d="M30 116v26M50 120v26M70 116v26" stroke="#c1935a" strokeWidth={2.5} strokeDasharray="5 5" />
    <circle cx={21} cy={97} r={5.8} fill="#ffc83d" />
    <circle cx={79} cy={97} r={5.8} fill="#ffc83d" />
  </>
)

const post = (x: number) => (
  <g key={x}>
    <path d={`M${x} 6V214`} stroke={BAMBOO} strokeWidth={10} strokeLinecap="round" />
    <path d={`M${x - 5} 50h10M${x - 5} 98h10M${x - 5} 146h10M${x - 5} 190h10`} stroke="#b08f45" strokeWidth={3} />
  </g>
)

export const LOMBA_ART = {
  bendera: (
    <>
      <path d="M14 8V196" stroke="#c9ccd8" strokeWidth={6} strokeLinecap="round" />
      <circle cx={14} cy={7} r={6} fill="#ffd449" />
      <path d="M17 16Q40 6 62 16T106 16V46Q84 56 62 46T17 46z" fill={RED} />
      <path d="M17 46Q40 36 62 46T106 46V76Q84 86 62 76T17 76z" fill="#fff" />
      <path d="M0 200q2 -10 14 -10t14 10z" fill="#9aa0b4" />
    </>
  ),
  umbul: (
    <>
      <path d="M0 6Q100 34 200 12T400 6" fill="none" stroke="#8a6b52" strokeWidth={3} />
      {Array.from({ length: 15 }, (_, n) => {
        const x = 14 + n * 26.6
        const y = x < 200 ? 6 + 17 * Math.sin((x / 200) * Math.PI) : 10 - 4 * Math.sin(((x - 200) / 200) * Math.PI)
        return (
          <g key={n} transform={`translate(${x.toFixed(1)} ${(y + 2).toFixed(1)})`}>
            <path d="M-10 0H10L6.700 11H-6.700z" fill={RED} />
            <path d="M-6.700 11H6.700L0 33z" fill="#fff" stroke="#e6dfe8" strokeWidth={0.8} />
          </g>
        )
      })}
    </>
  ),
  tiang: (
    <>
      {post(16)}
      {post(284)}
      <path d="M4 16H296" stroke={BAMBOO} strokeWidth={9} strokeLinecap="round" />
      <path d="M70 11v10M130 11v10M190 11v10M250 11v10" stroke="#b08f45" strokeWidth={3} />
    </>
  ),
  kerupuktali: (
    <>
      <path d="M30 0V98" stroke="#fff" strokeWidth={3} />
      <circle cx={30} cy={122} r={25} fill="#ffe9bd" stroke="#e6bf78" strokeWidth={3} />
      <path
        d="M14 118q6 -10 12 0t12 0 10 -2M16 130q6 -8 12 0t14 -2M22 108q6 -6 10 0t10 -2"
        stroke="#f0cf92"
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  kerupukhabis: (
    <>
      <path d="M30 0V102" stroke="#fff" strokeWidth={3} />
      <path d="M21 102Q30 94 39 102 36 108 31 105 27 112 21 102z" fill="#ffe9bd" stroke="#e6bf78" strokeWidth={2.5} />
    </>
  ),
  boykarung: inSack('boy', 'shirt-red'),
  girlkarung: inSack('girl', 'dress-white'),
  /** He has fallen on his nose, sack and all. */
  boyjatuh: (
    <g transform="rotate(84 75 50) translate(0 8)">
      <svg viewBox="0 0 100 150" overflow="visible">
        {inSack('boy', 'shirt-red')}
      </svg>
    </g>
  ),
  tambang: (
    <>
      <path d="M4 33L396 9" stroke="#b98a4e" strokeWidth={8} strokeLinecap="round" />
      <path d="M4 33L396 9" stroke="#e0bd84" strokeWidth={4} strokeDasharray="6 7" />
      <path d="M194 20h12v20l-6 -6 -6 6z" fill={RED} />
    </>
  ),
  /** A cone of yellow rice on a tray of woven bamboo, with what goes round it. */
  tumpeng: (
    <>
      <ellipse cx={85} cy={112} rx={82} ry={17} fill="#b98a4e" />
      <ellipse cx={85} cy={107} rx={82} ry={17} fill="#e2b877" />
      <ellipse cx={85} cy={106} rx={72} ry={13} fill="#5fae58" />
      <path d="M85 6Q92 8 96 20L124 100Q105 112 85 112T46 100L74 20Q78 8 85 6z" fill="#ffd449" />
      <path d="M96 20L124 100Q113 107 100 110 104 60 92 12z" fill="#f2bb2c" />
      <path d="M68 38Q78 46 102 38L96 20 85 4 74 20z" fill="#4f9d4e" />
      <path d="M85 4V42" stroke="#7cc46a" strokeWidth={2.5} />
      <path d="M85 4q7 -6 3 -4" stroke={RED} strokeWidth={6} strokeLinecap="round" />
      {[24, 146].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={101} rx={12} ry={9} fill="#fff" />
          <circle cx={x} cy={101} r={5} fill="#ffb02e" />
        </g>
      ))}
      <path d="M40 112q8 6 16 2M116 114q8 2 14 -4" stroke={RED} strokeWidth={5} strokeLinecap="round" fill="none" />
      <circle cx={70} cy={115} r={6} fill="#a56238" />
      <circle cx={100} cy={116} r={6} fill="#a56238" />
    </>
  ),
} satisfies Record<string, ReactNode>
