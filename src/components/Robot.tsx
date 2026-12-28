/** Beep, the robot of Robot Talk: it says a word in pieces, and what it says shows on its screen. */
import type { ReactNode } from 'react'

export type RobotMood = 'wait' | 'talk' | 'happy'

export function Robot({ mood = 'wait', children }: { mood?: RobotMood; children?: ReactNode }) {
  return (
    <div className={`robot robot-${mood}`}>
      <svg viewBox="0 0 240 230" aria-hidden="true" focusable="false">
        {/* Wheels and arms sit behind the body. */}
        <rect x={62} y={206} width={116} height={9} rx={4.5} fill="#2b2a4c" />
        {[74, 120, 166].map((x) => (
          <g key={x}>
            <circle cx={x} cy={213} r={14} fill="#2b2a4c" />
            <circle cx={x} cy={213} r={6} fill="#c9d3e6" />
          </g>
        ))}
        <g className="robot-arm left">
          <path d="M30 124C12 128 6 146 10 164" fill="none" stroke="#8d99b8" strokeWidth={11} strokeLinecap="round" />
          <path d="M2 166a10 10 0 0 0 18 4" fill="none" stroke="#5A4ED0" strokeWidth={7} strokeLinecap="round" />
        </g>
        <g className="robot-arm right">
          <path d="M210 124c18 4 24 22 20 40" fill="none" stroke="#8d99b8" strokeWidth={11} strokeLinecap="round" />
          <path d="M238 166a10 10 0 0 1-18 4" fill="none" stroke="#5A4ED0" strokeWidth={7} strokeLinecap="round" />
        </g>
        <g className="robot-head">
          <path d="M120 22V8" stroke="#8d99b8" strokeWidth={5} strokeLinecap="round" />
          <circle className="robot-bulb" cx={120} cy={8} r={8} />
          <rect x={52} y={44} width={14} height={24} rx={5} fill="#5A4ED0" />
          <rect x={174} y={44} width={14} height={24} rx={5} fill="#5A4ED0" />
          <rect x={62} y={20} width={116} height={72} rx={22} fill="#A9A1F8" />
          <rect x={72} y={30} width={96} height={52} rx={15} fill="#23224a" />
          <g className="robot-eyes">
            {mood === 'happy' ? (
              <g fill="none" stroke="#7CF5E4" strokeWidth={6} strokeLinecap="round">
                <path d="M89 54q9-13 18 0" />
                <path d="M133 54q9-13 18 0" />
              </g>
            ) : (
              <g fill="#7CF5E4">
                <circle cx={98} cy={49} r={8} />
                <circle cx={142} cy={49} r={8} />
              </g>
            )}
          </g>
          {mood === 'happy' ? (
            <path d="M104 64q16 17 32 0z" fill="#7CF5E4" />
          ) : (
            <g className="robot-mouth" fill="#7CF5E4">
              {[102, 111, 120, 129, 138].map((x) => (
                <rect key={x} x={x - 2.6} y={64} width={5.2} height={10} rx={2.6} />
              ))}
            </g>
          )}
        </g>
        <rect x={104} y={90} width={32} height={12} fill="#8d99b8" />
        <rect x={26} y={100} width={188} height={104} rx={24} fill="#8F85F5" />
        <rect x={26} y={184} width={188} height={20} rx={10} fill="#7A6FF0" />
        <rect x={38} y={112} width={164} height={68} rx={14} fill="#EAF6FF" stroke="#5A4ED0" strokeWidth={5} />
      </svg>
      <div className="robot-screen">{children}</div>
    </div>
  )
}
