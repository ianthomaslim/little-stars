/** The machine that turns everything round: a hatch on the left, a hatch on the right, and a lever on top. */
export function MachineArt({ happy, down }: { happy: boolean; down: boolean }) {
  return (
    <svg viewBox="0 0 300 190" className="topsy-body" aria-hidden="true">
      {/* the lever */}
      <g className={`topsy-lever ${down ? 'down' : ''}`}>
        <path d="M150 52V16" stroke="#7a6a8f" strokeWidth={9} strokeLinecap="round" />
        <circle cx={150} cy={14} r={13} fill="#f2554f" />
        <circle cx={146} cy={10} r={4} fill="#ff9a94" />
      </g>
      {/* hatches */}
      <path d="M8 84H62V160H8Q2 160 2 154V90Q2 84 8 84Z" fill="#5a4fa3" />
      <path d="M292 84H238V160H292Q298 160 298 154V90Q298 84 292 84Z" fill="#5a4fa3" />
      {/* feet and body */}
      <rect x={82} y={168} width={34} height={17} rx={7} fill="#4a3f86" />
      <rect x={184} y={168} width={34} height={17} rx={7} fill="#4a3f86" />
      <rect x={52} y={48} width={196} height={126} rx={26} fill="#7c6fd6" />
      <rect x={52} y={48} width={196} height={22} rx={11} fill="#9a8fe8" />
      {/* cogs */}
      <g className="topsy-cog one" fill="#ffc531">
        <circle cx={84} cy={142} r={13} />
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={80.5} y={124} width={7} height={9} rx={2} transform={`rotate(${i * 45} 84 142)`} />
        ))}
        <circle cx={84} cy={142} r={5} fill="#7c6fd6" />
      </g>
      <g className="topsy-cog two" fill="#43b65a">
        <circle cx={216} cy={142} r={13} />
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={212.5} y={124} width={7} height={9} rx={2} transform={`rotate(${i * 45} 216 142)`} />
        ))}
        <circle cx={216} cy={142} r={5} fill="#7c6fd6" />
      </g>
      {/* lamps */}
      {[108, 129, 150, 171, 192].map((x, i) => (
        <circle
          key={x}
          cx={x}
          cy={59}
          r={4.6}
          className="topsy-light"
          fill={['#ffe07a', '#ff9a94', '#a0e2ab', '#9cc6ff', '#ffe07a'][i]}
        />
      ))}
      {/* the face */}
      <circle cx={122} cy={98} r={17} fill="#fff" />
      <circle cx={178} cy={98} r={17} fill="#fff" />
      <circle cx={126} cy={100} r={7.5} fill="#2b2a4c" />
      <circle cx={174} cy={100} r={7.5} fill="#2b2a4c" />
      <circle cx={128.5} cy={97} r={2.6} fill="#fff" />
      <circle cx={176.5} cy={97} r={2.6} fill="#fff" />
      {happy ? (
        <path d="M124 130Q150 164 176 130Z" fill="#2b2a4c" strokeLinejoin="round" />
      ) : (
        <path d="M130 134Q150 146 170 134" fill="none" stroke="#2b2a4c" strokeWidth={6} strokeLinecap="round" />
      )}
    </svg>
  )
}
