/** Her boat: a little pinisi with a red and a white sail. */
export function Ship() {
  return (
    <svg className="pulau-ship" viewBox="0 0 100 96" aria-hidden="true">
      <g strokeLinejoin="round" strokeLinecap="round">
        <path d="M50 68V8" stroke="#7a4a22" strokeWidth={4.5} />
        <path d="M54 12q30 12 32 48H54Z" fill="#fff" stroke="#d9cfbc" strokeWidth={2} />
        <path d="M58 30q16 8 22 24" stroke="#ece4d4" strokeWidth={2.4} fill="none" />
        <path d="M46 20Q20 34 16 60h30Z" fill="#e8483f" stroke="#b8302a" strokeWidth={2} />
        <path d="M50 8l15-5-3 6 3 5-15-1Z" fill="#ffc531" />
        <path d="M6 64h88q-2 24-26 26H32Q10 88 6 64Z" fill="#9a5a28" stroke="#6d3d18" strokeWidth={2.4} />
        <path d="M10 73h80" stroke="#f4ead2" strokeWidth={4} />
        <circle cx={34} cy={81} r={3} fill="#ffe9a8" />
        <circle cx={50} cy={82} r={3} fill="#ffe9a8" />
        <circle cx={66} cy={81} r={3} fill="#ffe9a8" />
      </g>
    </svg>
  )
}
