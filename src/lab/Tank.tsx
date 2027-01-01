/**
 * The tank: things are dropped in, and they go down with a trail of bubbles
 * or pop up again and bob. What is in the tank stays in it.
 */
import { useState, type CSSProperties } from 'react'
import { about, type ThingId } from '../data/lab'
import type { Thing } from '../games/lab'
import { unlockAudio } from '../lib/sfx'
import { noises } from './noises'
import { Poke } from './Poke'
import { lying } from './poses'
import { slotsFor } from './slots'
import { ThingArt } from './Things'

/** How much of a thing looks out of the water when it floats: what is full of air rides high, and a melon lies deep. */
const RIDE: Partial<Record<ThingId, number>> = {
  rubberduck: 0.74,
  toyboat: 0.72,
  ball: 0.72,
  beachball: 0.76,
  block: 0.46,
  cork: 0.62,
  leaf: 0.55,
  feather: 0.6,
  apple: 0.36,
  watermelon: 0.32,
  pumpkin: 0.45,
  log: 0.5,
}

/** Its splash: drops that fly up and out. */
const DROPS = [
  [-34, -58],
  [-18, -84],
  [-4, -66],
  [12, -92],
  [26, -62],
  [40, -46],
]
const TRAIL = [0, 1, 2, 3, 4, 5, 6]

function Goldfish() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path d="M40 33q10 -17 21 -16q-6 8 -5 16t5 17q-11 1 -21 -17z" fill="#ff7436" />
      <path d="M46 33l11 -9M46 33l11 9" stroke="#ffa469" strokeWidth="2" strokeLinecap="round" />
      <path d="M20 21q7 -12 21 -9q-4 5 -3 12zM24 44q2 10 12 11q0 -7 -3 -12z" fill="#ff7436" />
      <path d="M3 33q5 -15 21 -15q15 0 21 15q-6 15 -21 15q-16 0 -21 -15z" fill="#ff9838" />
      <path d="M5 37q6 11 19 11q14 0 21 -15q-14 9 -40 4z" fill="#ffc06a" />
      <path d="M24 23q6 10 0 20M32 25q4 8 0 16" fill="none" stroke="#f07f22" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="14" cy="30" r="5" fill="#fff" />
      <circle cx="13" cy="30.4" r="3" fill="#2b2a4c" />
      <circle cx="12.2" cy="29.2" r="1.1" fill="#fff" />
      <path d="M5.5 38q4 2.4 7 -.5" fill="none" stroke="#c4551a" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

type Props = {
  things: Thing[]
  floats: boolean[]
  /** Those that have been dropped in, in that order. */
  inside: readonly number[]
  /** Held over the water: the one that is asked about by itself. */
  held?: number
  /** Something went right: the fish jumps for joy. */
  glad: boolean
}

export function Tank({ things, floats, inside, held, glad }: Props) {
  /** Which way the fish is swimming: it darts off when it is tapped, and when something falls in. */
  const [dart, setDart] = useState(0)
  // What hangs over the water by itself has to have room above it.
  const slots = slotsFor(things, 48, 412, held === undefined ? 108 : 86)
  const styleOf = (at: number) => {
    const { id } = things[at]
    const { turn, gap } = lying(id)
    return {
      '--x': slots[at].x,
      '--size': slots[at].size,
      '--ride': RIDE[id] ?? 0.5,
      '--lay': `${turn}deg`,
      '--gap': gap,
    } as CSSProperties
  }

  return (
    <div className="lab-stage lab-tank-set">
      <svg className="lab-art" viewBox="0 0 460 440" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="lab-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a5e3f7" />
            <stop offset="0.55" stopColor="#62bfe8" />
            <stop offset="1" stopColor="#3a97cf" />
          </linearGradient>
          <linearGradient id="lab-sand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f8e2ac" />
            <stop offset="1" stopColor="#e0b974" />
          </linearGradient>
        </defs>
        <ellipse cx="230" cy="412" rx="216" ry="13" fill="#7a5130" opacity="0.28" />
        <rect x="26" y="92" width="408" height="318" rx="22" fill="#eefaff" />
        <path d="M30 150h400v240q0 16 -18 16H48q-18 0 -18 -16z" fill="url(#lab-water)" />
        <path d="M80 150l-30 250h60l30 -250zM210 150l-44 250h36l44 -250z" fill="#fff" opacity="0.1" />
        <path d="M30 372q50 -16 104 -5t110 -2 106 0 80 1v24q0 16 -18 16H48q-18 0 -18 -16z" fill="url(#lab-sand)" />
        <g fill="none" strokeLinecap="round" strokeWidth="7">
          <path d="M58 376q-14 -30 2 -56t-4 -52" stroke="#2f9e62" />
          <path d="M74 378q12 -26 0 -44t6 -40" stroke="#56bf7c" />
          <path d="M404 376q14 -34 -2 -58t4 -40" stroke="#2f9e62" />
          <path d="M388 378q-10 -20 0 -36t-4 -30" stroke="#56bf7c" />
        </g>
        <g fill="#cfa35c">
          <circle cx="120" cy="388" r="3" />
          <circle cx="206" cy="392" r="2.4" />
          <circle cx="262" cy="386" r="3" />
          <circle cx="340" cy="391" r="2.6" />
        </g>
        <path d="M330 384q2 -11 8 0q11 -2 3 6q5 10 -5 5q-8 7 -8 -4q-11 -5 2 -7z" fill="#ff8f6b" />
      </svg>

      <button
        className={`lab-fish ${dart > 0 ? `dart-${dart % 2}` : ''} ${glad ? 'glad' : ''}`}
        onClick={() => {
          unlockAudio()
          setDart((n) => n + 1)
          noises.bubbles(4, 0.4)
        }}
        aria-label="Fish"
      >
        <span>
          <Goldfish />
        </span>
      </button>

      {things.map((_, i) => (
        <i key={i} className="lab-drop" data-drop={i} style={styleOf(i)} />
      ))}
      {held !== undefined && !inside.includes(held) && (
        <span className="lab-grab" style={styleOf(held)}>
          <Poke label={about(things[held].id).name} sound={noises.tock}>
            <span className="lab-dip-art">
              <ThingArt thing={things[held]} />
            </span>
          </Poke>
          <svg viewBox="0 0 60 70" aria-hidden="true" focusable="false">
            <path d="M30 0v26" stroke="#8d97a8" strokeWidth="6" />
            <path
              d="M30 22q-24 4 -22 30l10 12M30 22q24 4 22 30l-10 12"
              fill="none"
              stroke="#6a738d"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="30" cy="24" r="8" fill="#ffc93c" />
          </svg>
        </span>
      )}

      {inside.map((at) => (
        <span key={at} className={`lab-dip ${floats[at] ? 'floats' : 'sinks'}`} style={styleOf(at)}>
          <span className="lab-dip-fall">
            <span className="lab-dip-art">
              <ThingArt thing={things[at]} />
            </span>
          </span>
          {!floats[at] && TRAIL.map((n) => <i key={n} className="lab-trail" style={{ '--n': n } as CSSProperties} />)}
        </span>
      ))}

      <div className="lab-water-front">
        <i />
      </div>
      {inside.map((at) => (
        <span key={at} className="lab-splash" style={styleOf(at)}>
          <i className="lab-ring" />
          <i className="lab-ring" />
          {DROPS.map(([x, y], n) => (
            <i key={n} className="lab-spray" style={{ '--sx': x, '--sy': y, '--n': n } as CSSProperties} />
          ))}
        </span>
      ))}
      <svg className="lab-art lab-glass-front" viewBox="0 0 460 440" aria-hidden="true" focusable="false">
        <path d="M42 112v262" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity="0.55" />
        <path d="M58 122v70" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.5" />
        <path d="M418 200v150" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.4" />
        <path d="M28 88v300q0 22 22 22h360q22 0 22 -22V88" fill="none" stroke="#a9cbdc" strokeWidth="6" />
        <rect x="18" y="80" width="424" height="13" rx="6.5" fill="#d5e9f2" stroke="#a9cbdc" strokeWidth="2" />
      </svg>
    </div>
  )
}
