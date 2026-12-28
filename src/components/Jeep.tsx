/** Twinkle's safari jeep, with a camera on the go. The wheels turn while it drives. */
import { Mascot, type Mood } from './Mascot'

function Wheel({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 88)`}>
      <circle r={17} fill="#3a3a4e" />
      <g className="jeep-wheel">
        <circle r={9} fill="#e9e6da" />
        <path d="M-9 0H9M0 -9V9" stroke="#a8a493" strokeWidth={3} />
      </g>
      <circle r={3} fill="#3a3a4e" />
    </g>
  )
}

export function Jeep({ driving, mood }: { driving: boolean; mood: Mood }) {
  return (
    <div className={`jeep ${driving ? 'driving' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 170 108" className="jeep-back">
        <path d="M30 56V14h84l12 42" fill="none" stroke="#7d5a3c" strokeWidth={5} strokeLinejoin="round" />
        <path d="M22 16q0 -8 8 -8h84q8 0 10 8z" fill="#f2c879" />
        <path d="M32 40h22v20H32z" fill="#b5824f" />
      </svg>
      <Mascot mood={mood} className="jeep-driver" />
      <svg viewBox="0 0 170 108" className="jeep-front">
        <g transform="translate(94 44)">
          <rect x={0} y={0} width={22} height={15} rx={3} fill="#2b2a4c" />
          <rect x={5} y={-4} width={8} height={5} rx={1.5} fill="#2b2a4c" />
          <circle cx={22} cy={7.5} r={5.5} fill="#5b6bb0" />
          <circle cx={22} cy={7.5} r={2.6} fill="#cfe9ff" />
        </g>
        <path d="M14 58h112q30 0 34 16l3 14H14q-6 0 -6 -6V64q0 -6 6 -6z" fill="#6fbf5a" />
        <path d="M8 78h153l2 10H14q-6 0 -6 -6z" fill="#4c9a3c" />
        <g fill="#4c9a3c">
          <path d="M26 58q8 8 2 16 -8 2 -10 -6 0 -7 8 -10z" />
          <path d="M64 62q12 -2 14 6 -4 8 -14 5 -8 -6 0 -11z" />
          <path d="M102 60q10 2 6 10 -8 6 -12 0 -2 -8 6 -10z" />
        </g>
        <circle cx={155} cy={72} r={5} fill="#fff3b0" />
        <Wheel x={42} />
        <Wheel x={128} />
      </svg>
    </div>
  )
}
