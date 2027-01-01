/** Paint: a blot of it, and a glass of it. Each comes with a picture of something that has the colour, for those who cannot tell them apart. */
import { emojiUrl } from '../data/emoji'
import type { Mixed, Paint } from '../data/lab'
import { LOOKS } from './colours'

/** A blot of paint, with a picture of something that has the colour. */
export function Blot({ colour }: { colour: Paint | Mixed }) {
  const { main, dark, light, picture } = LOOKS[colour]
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path
        d="M50 5q13 0 17 10q6 -6 14 0q8 7 3 16q12 5 11 19q-1 13 -12 17q5 12 -5 19q-9 6 -17 -1q-5 10 -16 9q-11 -1 -14 -11q-9 6 -17 -1q-8 -8 -2 -17q-10 -5 -9 -18q1 -12 12 -16q-5 -11 4 -18q8 -5 15 1q5 -9 16 -9z"
        fill={main}
        stroke={dark}
        strokeWidth={3}
      />
      <path d="M27 24q6 -6 13 -6M20 38q1 -4 3 -6" fill="none" stroke={light} strokeWidth={5} strokeLinecap="round" />
      <circle cx={51} cy={52} r={30} fill="#fff" opacity={0.94} />
      <image href={emojiUrl(picture)} x={29} y={30} width={44} height={44} />
    </svg>
  )
}

/** A glass of paint, labelled with something that has its colour. */
export function Paintpot({ paint }: { paint: Paint }) {
  const { main, dark, light, picture } = LOOKS[paint]
  return (
    <svg viewBox="0 0 80 92" aria-hidden="true" focusable="false">
      <g className="lab-paint">
        <path d="M12 26h56v50q0 10 -10 10H22q-10 0 -10 -10z" fill={main} />
        <path d="M54 26h14v50q0 10 -10 10h-9q5 -4 5 -12z" fill={dark} opacity={0.55} />
        <ellipse cx={40} cy={26} rx={28} ry={6.5} fill={light} stroke={dark} strokeWidth={1.4} />
      </g>
      <path
        d="M10 8h60v68q0 12 -12 12H22q-12 0 -12 -12zM4 8h72"
        fill="#fff"
        fillOpacity={0.22}
        stroke="#9fbccd"
        strokeWidth={3.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={40} cy={56} r={17.5} fill="#fff" opacity={0.94} />
      <image href={emojiUrl(picture)} x={27.5} y={43.5} width={25} height={25} />
      <path d="M17 34v34" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
    </svg>
  )
}
