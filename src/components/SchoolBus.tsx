/** The end of School Bag: the bus brings everybody whose bag she has packed to school. Twinkle drives. */
import { emojiUrl, type EmojiId } from '../data/emoji'
import { Mascot } from './Mascot'

const WINDOW = 46

function Wheel({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 122)`}>
      <circle r={21} fill="#3a3a4e" />
      <g className="bag-bus-wheel">
        <circle r={11} fill="#e9e6da" />
        <path d="M-11 0H11M0 -11V11" stroke="#a8a493" strokeWidth={3.4} />
      </g>
      <circle r={3.6} fill="#3a3a4e" />
    </g>
  )
}

function School() {
  return (
    <svg className="bag-school" viewBox="0 0 220 190">
      <path d="M110 46V8" stroke="#8a6b52" strokeWidth={4} strokeLinecap="round" />
      <path d="M112 8h34l-9 10 9 10h-34z" fill="#4aa8e0" />
      <rect x={14} y={92} width={192} height={98} fill="#ffe6bf" />
      <path d="M4 94l16 -26h180l16 26z" fill="#d9605a" />
      <rect x={72} y={74} width={76} height={116} fill="#fff1d8" />
      <path d="M62 78l48 -36 48 36z" fill="#e8756c" />
      <circle cx={110} cy={92} r={14} fill="#fff" stroke="#b98350" strokeWidth={4} />
      <path d="M110 92v-8M110 92l6 3" stroke="#2b2a4c" strokeWidth={3} strokeLinecap="round" />
      <path d="M92 190v-48q0 -16 18 -16t18 16v48z" fill="#4aa8e0" />
      <path d="M110 127v63" stroke="#2c7fb5" strokeWidth={3} />
      <g fill="#bfe7ff" stroke="#c9985a" strokeWidth={3}>
        {[24, 48, 154, 178].map((x) => (
          <rect key={x} x={x} y={112} width={18} height={26} rx={3} />
        ))}
      </g>
    </svg>
  )
}

export function SchoolBus({ kids }: { kids: readonly EmojiId[] }) {
  return (
    <div className="bag-street" aria-hidden="true">
      <svg className="bag-hills" viewBox="0 0 400 100" preserveAspectRatio="none">
        <path d="M0 46Q70 4 160 32T400 20V100H0z" fill="#c4e6a6" />
        <path d="M0 74Q120 44 240 66T400 58V100H0z" fill="#a9d884" />
      </svg>
      <School />
      <div className="bag-road" />
      <div className="bag-bus">
        <svg viewBox="0 0 330 146">
          <path d="M8 32q0 -20 20 -20h246q16 0 22 16l10 30q18 4 18 22v32q0 8 -8 8H16q-8 0 -8 -8z" fill="#ffc531" />
          <path d="M8 90h316v8H8z" fill="#2b2a4c" opacity={0.75} />
          <path d="M8 104h316v8q0 8 -8 8H16q-8 0 -8 -8z" fill="#e9a400" />
          {kids.map((kid, i) => (
            <g key={kid}>
              <rect x={17 + i * WINDOW} y={27} width={WINDOW - 6} height={48} rx={8} fill="#dff3ff" />
              <image
                className="bag-rider"
                style={{ ['--nth' as string]: i }}
                href={emojiUrl(kid)}
                x={19 + i * WINDOW}
                y={38}
                width={WINDOW - 10}
                height={WINDOW - 10}
              />
            </g>
          ))}
          <path d="M252 27h20q8 0 11 8l9 26q3 8 -5 8h-35z" fill="#dff3ff" />
          <circle cx={316} cy={82} r={6} fill="#fff3b0" />
          <Wheel x={76} />
          <Wheel x={252} />
        </svg>
        <Mascot mood="cheer" className="bag-driver" />
      </div>
    </div>
  )
}
