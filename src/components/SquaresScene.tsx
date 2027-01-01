/** What is around the friends of Picture Squares: the evening sky, the roof, the lamps and curtains, and the street. */
import type { House } from '../games/squares'
import { paintsOf, vars } from './squaresPaints'

const STARS = [
  [7, 12],
  [18, 30],
  [29, 8],
  [41, 22],
  [56, 7],
  [67, 27],
  [78, 11],
  [90, 32],
  [95, 9],
  [12, 47],
  [85, 50],
  [50, 38],
] as const

/** The sky over the street: day, dusk, and night, as `--eve` goes from 0 to 1 while the houses fill up. */
export const Evening = () => (
  <div className="squares-sky" aria-hidden="true">
    <i className="squares-dusk" />
    <i className="squares-sun" />
    <i className="squares-night">
      {STARS.map(([x, y], i) => (
        <b key={x} className={i % 4 === 0 ? 'bright' : ''} style={{ left: `${x}%`, top: `${y}%` }} />
      ))}
    </i>
    <i className="squares-moon" />
    <i className="squares-cloud" />
    <i className="squares-cloud two" />
    <svg className="squares-hills" viewBox="0 0 400 120" preserveAspectRatio="none">
      <path d="M0 58Q80 6 190 40T400 30V120H0z" fill="#9fd48a" />
      <path d="M0 74Q120 40 240 66T400 58V120H0z" fill="#86c673" />
    </svg>
    <i className="squares-dim" />
  </div>
)

export const Roof = () => (
  <div className="squares-roof" aria-hidden="true">
    <i className="squares-chimney" />
    <i className="squares-tiles" />
    <i className="squares-eaves" />
  </div>
)

/** The light is on, and nobody is at home yet. */
export const Lamp = () => (
  <svg className="squares-lamp" viewBox="0 0 100 100" aria-hidden="true">
    <path d="M50 30 20 100H80z" fill="#fffbe0" opacity={0.7} />
    <path d="M50 0V16" stroke="#b9872f" strokeWidth={3} />
    <circle cx={50} cy={31} r={6.5} fill="#fffef2" />
    <path d="M42 15h16l11 15q-19 6-38 0z" fill="#f08a4b" />
    <path d="M42 15h16l3 4H39z" fill="#d76d31" />
  </svg>
)

export const Note = () => (
  <svg viewBox="0 0 24 30" aria-hidden="true">
    <path d="M9 24V5l12-3v18" fill="none" stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
    <path d="M9 24V5l12-3v18" fill="none" stroke="#7b4fc0" strokeWidth={2.6} strokeLinejoin="round" />
    <ellipse cx={6} cy={24.5} rx={4.6} ry={3.6} fill="#7b4fc0" stroke="#fff" strokeWidth={1.2} />
    <ellipse cx={18} cy={20.5} rx={4.6} ry={3.6} fill="#7b4fc0" stroke="#fff" strokeWidth={1.2} />
  </svg>
)

/** One of the houses as it stands in the street at night, with its curtains shut. */
export const SmallHouse = ({ house: { cols, rows }, nth }: { house: House; nth: number }) => (
  <span className="squares-small" style={{ ...paintsOf(nth), ...vars({ '--cols': cols, '--rows': rows }) }}>
    <Roof />
    <span>
      {Array.from({ length: cols * rows }, (_, i) => (
        <i key={i} />
      ))}
    </span>
  </span>
)
