/** The big wheel: eight cabins that always hang straight, and who sits in them. */
import type { CSSProperties, ReactNode } from 'react'
import { Figure } from '../../books/Figure'
import { CABINS, type Guest } from '../../games/wheel'
import { unlockAudio } from '../../lib/sfx'
import { Hand } from '../Hand'

const COLOURS = ['#ef5b5b', '#f79a3c', '#f2c12e', '#5cb85c', '#3fa9d6', '#5b7be0', '#9b6fd8', '#e56aa6'] as const
const STEP = 360 / CABINS

export type Cabin = {
  riders?: readonly Guest[]
  /** What is written on it. */
  plate?: ReactNode
  /** The number is all there is to it, and as big as the cabin. */
  big?: boolean
  lit?: boolean
  /** Nobody can look in: two are in there, and that is all one knows. */
  shut?: boolean
  /** The other seat is empty, and that is to be seen. */
  seat?: boolean
  wrong?: boolean
  pointed?: boolean
  label?: string
}
type Props = {
  cabins: readonly Cabin[]
  /** By so many cabins it has gone round. */
  turn: number
  /** How long it takes for one cabin. */
  ms: number
  onCabin?: (n: number) => void
  /** Only the one at the bottom can be tapped. */
  only?: number | null
  spins?: boolean
}

export function Wheel({ cabins, turn, ms, onCabin, only = null, spins = false }: Props) {
  return (
    <div className={`fair-wheel ${spins ? 'spins' : ''}`} style={{ ['--ms' as string]: `${ms}ms` }}>
      <svg viewBox="0 0 400 400" className="fair-legs" aria-hidden="true">
        <path d="M196 196L112 398M204 196L288 398" stroke="#7a86a8" strokeWidth={13} strokeLinecap="round" />
        <path d="M150 312H250" stroke="#7a86a8" strokeWidth={8} />
      </svg>
      <svg viewBox="0 0 400 400" className="fair-rim" aria-hidden="true" style={{ rotate: `${-turn * STEP}deg` }}>
        <g fill="none" stroke="#fff">
          <circle cx={200} cy={200} r={146} strokeWidth={9} />
          <circle cx={200} cy={200} r={118} strokeWidth={5} />
          {Array.from({ length: CABINS }, (_, i) => (
            <path
              key={i}
              d="M200 200V346M200 318L256 303.5"
              strokeWidth={5}
              transform={`rotate(${i * STEP} 200 200)`}
            />
          ))}
        </g>
        {Array.from({ length: CABINS * 2 }, (_, i) => (
          <circle
            key={i}
            cx={200}
            cy={346}
            r={6}
            className="fair-bulb"
            style={{ animationDelay: `${(i % 4) * -0.3}s`, fill: COLOURS[i % COLOURS.length] }}
            transform={`rotate(${(i + 0.5) * (STEP / 2)} 200 200)`}
          />
        ))}
        <circle cx={200} cy={200} r={22} fill="#ffcf3f" stroke="#fff" strokeWidth={6} />
        <path
          d="M200 187L203.8 195.2L212.8 196.2L206 202.3L207.9 211.1L200 206.6L192.1 211.1L194 202.3L187.2 196.2L196.2 195.2Z"
          fill="#fff"
        />
      </svg>
      {cabins.map((cabin, i) => (
        <CabinArt
          key={i}
          cabin={cabin}
          n={i}
          at={(i - turn) * STEP}
          onTap={onCabin && (only === null || only === i) ? () => (unlockAudio(), onCabin(i)) : undefined}
        />
      ))}
    </div>
  )
}

function CabinArt({ cabin, n, at, onTap }: { cabin: Cabin; n: number; at: number; onTap?: () => void }) {
  const { riders = [], plate, big, lit, shut, seat, wrong, pointed, label } = cabin
  const colour = COLOURS[n % COLOURS.length]
  const style = { ['--at' as string]: `${at}deg`, ['--cabin' as string]: colour } as CSSProperties
  const inside = (
    <>
      <svg viewBox="0 0 100 100" aria-hidden="true" className="fair-back">
        <path d="M50 2V14" stroke="#7a86a8" strokeWidth={5} strokeLinecap="round" />
        <path d="M14 30V66M86 30V66" stroke="#fff" strokeWidth={5} />
        <path d="M14 34H86V70H14Z" fill={lit ? '#fff3b8' : 'rgb(40 44 90 / 0.28)'} />
        {seat && <circle cx={71} cy={50} r={15} fill="none" stroke="#c19a35" strokeWidth={3.6} strokeDasharray="6 6" />}
      </svg>
      {riders.map((who, i) => (
        <span key={i} className={`fair-rider on-${i} ${riders.length === 1 ? 'is-alone' : ''}`}>
          <Figure who={who} pose="head" />
        </span>
      ))}
      <svg viewBox="0 0 100 100" aria-hidden="true" className="fair-front">
        {shut && <path d="M14 30H86V70H14Z" fill="#fff3d6" />}
        {shut && <path d="M26 30V70M38 30V70M50 30V70M62 30V70M74 30V70" stroke="#ecd9a8" strokeWidth={3} />}
        <path d="M8 32Q10 12 50 11T92 32Z" fill="var(--cabin)" />
        <path d="M30 32Q32 15 50 11Q68 15 70 32Z" fill="#fff" opacity={0.45} />
        <path d="M8 66H92L86 90Q84 96 76 96H24Q16 96 14 90Z" fill="var(--cabin)" />
        <path d="M8 66H92" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      </svg>
      {plate !== undefined && <b className={`fair-plate ${big ? 'is-big' : ''}`}>{plate}</b>}
      {pointed && <Hand className="fair-points" />}
    </>
  )
  const className = `fair-cabin ${lit ? 'is-lit' : ''} ${wrong ? 'is-wrong' : ''}`
  return onTap ? (
    <button className={className} style={style} onClick={onTap} aria-label={label ?? 'The cabin'} data-cabin={n}>
      {inside}
    </button>
  ) : (
    <div className={className} style={style} data-cabin={n}>
      {inside}
    </div>
  )
}
