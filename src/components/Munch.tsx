/** Munch: the round, hungry creature that is fed in Feed Munch. Drawn here, so its face can change. */
export type MunchMood = 'wait' | 'eat' | 'happy' | 'no'

export function Munch({ mood = 'wait', className }: { mood?: MunchMood; className?: string }) {
  return (
    <svg
      className={`munch munch-${mood} ${className ?? ''}`}
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
    >
      {/* Feet and arms sit behind the body. */}
      <ellipse cx={42} cy={111} rx={14} ry={6} fill="#5B3FB5" />
      <ellipse cx={78} cy={111} rx={14} ry={6} fill="#5B3FB5" />
      <ellipse cx={13} cy={72} rx={9} ry={13} fill="#7B5BD6" transform="rotate(18 13 72)" />
      <ellipse cx={107} cy={72} rx={9} ry={13} fill="#7B5BD6" transform="rotate(-18 107 72)" />
      {/* Two stubby horns. */}
      <path d="M33 26 26 6l17 12z" fill="#FFC53D" />
      <path d="M87 26 94 6 77 18z" fill="#FFC53D" />
      <path d="M60 14C30 14 12 38 12 66s18 46 48 46 48-18 48-46-18-52-48-52z" fill="#8B6FE8" />
      <ellipse cx={60} cy={84} rx={31} ry={23} fill="#C9BBFF" />
      {/* Spots. */}
      <circle cx={24} cy={52} r={4} fill="#7455D8" />
      <circle cx={97} cy={50} r={3.2} fill="#7455D8" />
      <circle cx={90} cy={36} r={2.4} fill="#7455D8" />
      <g className="munch-eyes">
        {mood === 'happy' ? (
          <>
            <path d="M34 46q9-10 18 0" fill="none" stroke="#2b2a4c" strokeWidth={4} strokeLinecap="round" />
            <path d="M68 46q9-10 18 0" fill="none" stroke="#2b2a4c" strokeWidth={4} strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx={43} cy={44} r={12} fill="#fff" />
            <circle cx={77} cy={44} r={12} fill="#fff" />
            <circle cx={mood === 'no' ? 41 : 45} cy={46} r={5.5} fill="#2b2a4c" />
            <circle cx={mood === 'no' ? 75 : 79} cy={46} r={5.5} fill="#2b2a4c" />
            <circle cx={mood === 'no' ? 43 : 47} cy={44} r={1.8} fill="#fff" />
            <circle cx={mood === 'no' ? 77 : 81} cy={44} r={1.8} fill="#fff" />
          </>
        )}
      </g>
      <g className="munch-mouth">
        {mood === 'no' ? (
          <path d="M46 80q14-9 28 0" fill="none" stroke="#2b2a4c" strokeWidth={4} strokeLinecap="round" />
        ) : mood === 'wait' ? (
          <>
            <path d="M38 70h44c0 14-9 24-22 24s-22-10-22-24z" fill="#4A2C6B" />
            <path d="M48 88c6-6 18-6 24 0-6 6-18 6-24 0z" fill="#FF8FA8" />
            <path d="M46 70h8v6h-8zM66 70h8v6h-8z" fill="#fff" />
          </>
        ) : (
          <>
            <path d="M34 68h52c0 18-11 30-26 30S34 86 34 68z" fill="#4A2C6B" />
            <path d="M46 91c7-7 21-7 28 0-7 6-21 6-28 0z" fill="#FF8FA8" />
            <path d="M44 68h9v7h-9zM67 68h9v7h-9z" fill="#fff" />
          </>
        )}
      </g>
    </svg>
  )
}
