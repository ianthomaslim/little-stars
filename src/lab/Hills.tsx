/** The land outside the window. Where plants stand in front of it there are no trees, and it is drawn once more for the night. */
const DAY = ['#b4e08f', '#8fcf74']
const NIGHT = ['#3d4786', '#333b76']

export function Hills({ look = 'trees' }: { look?: 'trees' | 'bare' | 'night' }) {
  const [far, close] = look === 'night' ? NIGHT : DAY
  return (
    <svg className={`lab-hills ${look}`} viewBox="0 0 420 150" aria-hidden="true" focusable="false">
      <path d="M0 96q70 -66 170 -30t250 -24v108H0z" fill={far} />
      <path d="M0 122q90 -50 210 -16t210 -20v64H0z" fill={close} />
      {look === 'trees' && (
        <>
          <g fill="#5fae5a">
            <circle cx="60" cy="62" r="17" />
            <circle cx="42" cy="74" r="13" />
            <circle cx="78" cy="75" r="13" />
            <circle cx="356" cy="40" r="15" />
            <circle cx="341" cy="50" r="11" />
            <circle cx="371" cy="51" r="11" />
          </g>
          <path d="M60 76v18M356 52v16" stroke="#9a6a42" strokeWidth="6" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}
