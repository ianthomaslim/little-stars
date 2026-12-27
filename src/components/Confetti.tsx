/** A burst of falling paper for the end of a round. Pure CSS animation. */
import { useState } from 'react'

const COLOURS = ['#FF6B6B', '#4D96FF', '#34B36B', '#FFC531', '#9B5DE5', '#F15BB5', '#14B8A6', '#FF8E3C']

function scatter(pieces: number) {
  return Array.from({ length: pieces }, (_, i) => ({
    left: Math.random() * 100,
    delay: Math.random() * 0.9,
    duration: 2.2 + Math.random() * 1.8,
    size: 0.5 + Math.random() * 0.6,
    drift: (Math.random() - 0.5) * 30,
    spin: (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 540),
    colour: COLOURS[i % COLOURS.length],
    round: i % 3 === 0,
  }))
}

export function Confetti({ pieces = 46 }: { pieces?: number }) {
  // Scattered once, when the celebration starts.
  const [items] = useState(() => scatter(pieces))
  return (
    <div className="confetti" aria-hidden="true">
      {items.map((p, i) => (
        <i
          key={i}
          style={{
            left: `${p.left}%`,
            width: `${p.size}rem`,
            height: `${p.size * (p.round ? 1 : 0.55)}rem`,
            background: p.colour,
            borderRadius: p.round ? '50%' : '0.12rem',
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            ['--drift' as string]: `${p.drift}vw`,
            ['--spin' as string]: `${p.spin}deg`,
          }}
        />
      ))}
    </div>
  )
}
