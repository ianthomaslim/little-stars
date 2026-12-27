/** A pointing hand: it shows which thing to tap, and it is the picture on the "show me" button. */
export function Hand({ className }: { className?: string }) {
  return (
    <svg className={`hand ${className ?? ''}`} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path
        className="hand-shape"
        d="M24 10a6 6 0 0 1 12 0V27C40 26 52 27 52 34V46C52 54 46 60 38 60H30C22 60 18 56 14 50L8 41C5 36 10 31 15 35L24 41V10Z"
      />
      <path className="hand-lines" d="M41 29V37M46.5 30.5V38" />
    </svg>
  )
}
