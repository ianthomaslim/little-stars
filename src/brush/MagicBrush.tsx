/** Her brush. The tip of its hair is in the middle of the lower edge; the style sheet puts that where the ink is. */
export function MagicBrush({ className }: { className?: string }) {
  return (
    <svg className={`brush-art ${className ?? ''}`} viewBox="0 0 60 200" aria-hidden="true" focusable="false">
      {/* Bamboo, with a red cord to hang it up by. */}
      <path d="M30 8q-7-9 0-9t0 9" fill="none" stroke="#C8372D" strokeWidth={3} />
      <rect x={23} y={8} width={14} height={126} rx={6} fill="#D9A55A" />
      <path d="M26 12h3v118h-3z" fill="#F3D08F" />
      <path d="M23 46h14M23 88h14" stroke="#A8742F" strokeWidth={2.6} />
      <path d="m40 62 1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#FFF3B0" />
      <path d="M21 132h18l2 14H19z" fill="#8E2A22" />
      <path d="M21 136h18" stroke="#E0A33B" strokeWidth={2.4} />
      {/* The hair: white where it is dry, and black with ink at the tip. */}
      <path d="M19 145h22q4 20-3 35-4 10-8 19-4-9-8-19-7-15-3-35z" fill="#F4EBD8" />
      <path d="M18 160q5 4 11 1t13 0q1 10-4 20-4 10-8 19-4-9-8-19-5-10-4-21z" fill="#26222F" />
      <path d="M25 150v8M31 149v10M37 150v7" stroke="#D8C9AB" strokeWidth={1.6} strokeLinecap="round" />
      <path d="M25 168q1 9 4 15" fill="none" stroke="#6A6480" strokeWidth={2.2} strokeLinecap="round" />
    </svg>
  )
}
