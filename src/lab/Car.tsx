/** A toy car, with wheels that can turn. */
import type { Coat } from '../games/lab'
import { COATS } from './drawings'

export function Car({ coat }: { coat: Coat }) {
  const [main, dark, light] = COATS[coat]
  return (
    <svg viewBox="0 0 88 52" aria-hidden="true" focusable="false">
      <path d="M4 36q0 -13 13 -14l9 -13q3 -5 9 -5h19q6 0 9 5l8 12q13 1 13 14v3q0 4 -4 4H8q-4 0 -4 -4z" fill={main} />
      <path d="M4 34h80v5q0 4 -4 4H8q-4 0 -4 -4z" fill={dark} />
      <path d="M31 21l6 -9q1 -2 3 -2h4v11zM48 10h6q2 0 3 2l6 9H48z" fill="#dff3ff" />
      <path d="M10 28q3 -3 9 -3h10" fill="none" stroke={light} strokeWidth={4} strokeLinecap="round" />
      <circle cx={80} cy={30} r={3.4} fill="#ffe48f" />
      {[22, 66].map((x) => (
        <g key={x} className="lab-wheel">
          <circle cx={x} cy={41} r={10} fill="#3c3a52" />
          <circle cx={x} cy={41} r={4.6} fill="#e8eef8" />
          <path d={`M${x} 33v16M${x - 8} 41h16`} stroke="#e8eef8" strokeWidth={2} />
        </g>
      ))}
    </svg>
  )
}
