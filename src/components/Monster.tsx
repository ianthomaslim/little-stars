/** The little monsters of Word Wizard. One look goes with each name, so that zog is the same monster every time. */
import { useBlink } from '../lib/hooks'

const COATS = [
  ['#7BC950', '#4F9A2B'],
  ['#FF8A5B', '#D9602F'],
  ['#5BB8F5', '#2E88C7'],
  ['#C58BEA', '#9557C2'],
  ['#FFC94D', '#D99A14'],
  ['#F57FA8', '#C94F7C'],
  ['#4FCBB4', '#25998A'],
] as const
const BODIES = [
  'M20 92V52Q20 18 50 18T80 52V92Q70 84 60 92T40 92T20 92Z',
  'M50 20Q88 20 86 60Q84 94 50 94Q16 94 14 60Q12 20 50 20Z',
  'M24 28Q50 12 76 28Q92 60 80 92H20Q8 60 24 28Z',
] as const
const EYES = [[50], [37, 63], [30, 50, 70]] as const

const coatOf = (look: number): number => look % COATS.length

export function Monster({ look, happy = false, className }: { look: number; happy?: boolean; className?: string }) {
  const blinking = useBlink()
  const [coat, edge] = COATS[coatOf(look)]
  const eyes = EYES[look % EYES.length]
  const size = eyes.length === 1 ? 13 : eyes.length === 2 ? 9.5 : 7.5
  const horns = Math.floor(look / 2) % 3
  return (
    <svg className={`monster ${className ?? ''}`} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      {horns === 0 && (
        <g fill="#fff4d6" stroke={edge} strokeWidth={2.5} strokeLinejoin="round">
          <path d="M30 30L24 8L42 22Z" />
          <path d="M70 30L76 8L58 22Z" />
        </g>
      )}
      {horns === 1 && (
        <g stroke={edge} strokeWidth={3.5} strokeLinecap="round" fill={coat}>
          <path d="M40 22Q36 10 30 8M60 22Q64 10 70 8" fill="none" />
          <circle cx={29} cy={8} r={5} />
          <circle cx={71} cy={8} r={5} />
        </g>
      )}
      {horns === 2 && <path d="M38 22L42 6L48 17L54 4L57 18L65 8L64 24Z" fill={edge} />}
      <path
        d={BODIES[Math.floor(look / 3) % BODIES.length]}
        fill={coat}
        stroke={edge}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <g ref={blinking} className="monster-eyes">
        {eyes.map((x) => (
          <g key={x}>
            <circle cx={x} cy={44} r={size} fill="#fff" />
            <circle cx={x} cy={45} r={size * 0.52} fill="#2b2a4c" />
            <circle cx={x + size * 0.2} cy={42} r={size * 0.18} fill="#fff" />
          </g>
        ))}
      </g>
      {happy ? (
        <path d="M32 62Q50 88 68 62Z" fill="#2b2a4c" />
      ) : (
        <path d="M36 65Q50 76 64 65" fill="none" stroke="#2b2a4c" strokeWidth={3.5} strokeLinecap="round" />
      )}
      <path d={happy ? 'M40 62.5h7l-3.5 6z' : 'M43 69l3.4 6 3.2-5z'} fill="#fff" />
    </svg>
  )
}
