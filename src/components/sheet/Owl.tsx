/** Teacher Owl, who looks over the top of the sheet; and a sheet that was folded into a plane. */
import { useBlink } from '../../lib/hooks'

export type OwlMood = 'wait' | 'happy' | 'no'

export const Owl = ({ mood, className = '' }: { mood: OwlMood; className?: string }) => {
  const eyes = useBlink(mood !== 'happy')
  return (
    <svg viewBox="0 0 140 120" className={`sheet-owl is-${mood} ${className}`} aria-hidden="true">
      <g className="sheet-owl-body">
        <path d="M22 128C16 70 30 30 70 30S124 70 118 128Z" fill="#a9713f" />
        <path d="M44 128C40 96 50 78 70 78S100 96 96 128Z" fill="#f4dfbd" />
        <path
          d="M56 96q7 6 14 0M70 96q7 6 14 0M52 110q9 7 18 0M70 110q9 7 18 0"
          fill="none"
          stroke="#cf9f68"
          strokeWidth={3}
          strokeLinecap="round"
        />
        <g className="sheet-owl-head">
          <path
            d="M31 46Q24 26 28 14Q40 22 52 28H88Q100 22 112 14Q116 26 109 46Q116 84 70 86Q24 84 31 46Z"
            fill="#bd834c"
          />
          <path d="M70 34Q92 30 101 46Q104 76 70 80Q36 76 39 46Q48 30 70 34Z" fill="#f4dfbd" />
          {mood === 'happy' ? (
            <g fill="none" stroke="#3b2a1c" strokeWidth={4.5} strokeLinecap="round">
              <path d="M44 56q8-10 16 0" />
              <path d="M80 56q8-10 16 0" />
            </g>
          ) : (
            <>
              <circle cx={52} cy={53} r={14} fill="#fff" />
              <circle cx={88} cy={53} r={14} fill="#fff" />
              <g ref={eyes} className="sheet-owl-eyes">
                <circle cx={54} cy={56} r={7.5} fill="#3b2a1c" />
                <circle cx={86} cy={56} r={7.5} fill="#3b2a1c" />
                <circle cx={56.5} cy={53} r={2.5} fill="#fff" />
                <circle cx={88.5} cy={53} r={2.5} fill="#fff" />
              </g>
            </>
          )}
          <g fill="none" stroke="#e0a100" strokeWidth={3}>
            <circle cx={52} cy={53} r={16} />
            <circle cx={88} cy={53} r={16} />
            <path d="M68 51q2-3 4 0" />
          </g>
          <path d="M63 62Q70 58 77 62L70 75Z" fill="#f2922d" />
          <path d="M34 20L70 6L106 20L70 33Z" fill="#33437f" />
          <path d="M50 26V34Q70 43 90 34V26L70 33Z" fill="#26335f" />
          <g className="sheet-owl-tassel">
            <path d="M70 19L102 24V40" fill="none" stroke="#ffc531" strokeWidth={2.6} strokeLinecap="round" />
            <path d="M98.5 38h7l1.5 11h-10Z" fill="#ffc531" />
          </g>
        </g>
      </g>
    </svg>
  )
}

const PAPERS = ['#ffd6de', '#fff0b8', '#cdeccb', '#cfe5ff', '#e6d8fb'] as const
/** Seen from the side: it flies to the right. */
export const PlaneArt = ({ n, className = '' }: { n: number; className?: string }) => (
  <svg viewBox="0 0 100 60" className={`sheet-plane ${className}`} aria-hidden="true">
    <path d="M4 8L97 26L40 34Z" fill={PAPERS[n % PAPERS.length]} />
    <path d="M40 34L97 26L30 54Z" fill={PAPERS[n % PAPERS.length]} />
    <path d="M40 34L97 26L30 54Z" fill="rgb(40 40 90 / 0.2)" />
    <path d="M4 8L40 34L30 54L24 27Z" fill={PAPERS[n % PAPERS.length]} />
    <path d="M4 8L40 34L30 54L24 27Z" fill="rgb(40 40 90 / 0.1)" />
    <path d="M4 8L97 26L40 34Z" fill="none" stroke="rgb(40 40 90 / 0.18)" strokeWidth={1.4} strokeLinejoin="round" />
  </svg>
)
