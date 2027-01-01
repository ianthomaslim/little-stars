/** Behind the stall: a little street with houses, red lanterns and the striped awning over the counter. */
export function MarketStreet() {
  return (
    <div className="market-street" aria-hidden="true">
      <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice">
        <path d="M-200 0H600V220H-200z" fill="#CFEFFF" />
        <circle cx={330} cy={58} r={24} fill="#FFE08A" />
        <path d="M44 74a13 13 0 0 1 5-25 20 20 0 0 1 37-3 14 14 0 0 1 18 28z" fill="#fff" />
        <path d="M-200 150Q-60 96 70 138T300 128T600 140V220H-200z" fill="#B7E2A0" />
        {[
          [-130, 96, '#FFD9B8', '#D9644A'],
          [-46, 112, '#FFF0C9', '#3E8E7E'],
          [34, 104, '#FFE3D0', '#C9503C'],
          [262, 108, '#FFF0C9', '#3E8E7E'],
          [346, 98, '#FFD9B8', '#D9644A'],
          [428, 112, '#FFE3D0', '#C9503C'],
        ].map(([x, y, wall, roof]) => (
          <g key={x}>
            <path d={`M${Number(x) + 8} ${y}h62v90h-62z`} fill={String(wall)} />
            <path
              d={`M${Number(x) - 8} ${Number(y) + 4}q16-6 24-26h46q8 20 24 26q-47 9-94 0z`}
              fill={String(roof)}
              stroke="#00000022"
              strokeWidth={2}
            />
            <path d={`M${Number(x) + 30} ${Number(y) + 90}v-34h18v34z`} fill="#8A5A3C" />
            <path
              d={`M${Number(x) + 15} ${Number(y) + 22}h13v15h-13zM${Number(x) + 50} ${Number(y) + 22}h13v15h-13z`}
              fill="#9ED8F5"
            />
          </g>
        ))}
        <path d="M-200 192H600V220H-200z" fill="#EBD3A6" />
      </svg>
      <span className="market-awning" />
      {['a', 'b', 'c', 'd'].map((one) => (
        <i key={one} className={`market-lantern ${one}`} />
      ))}
    </div>
  )
}
