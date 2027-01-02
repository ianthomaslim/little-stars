/** The word machine: funnels on top, a round window in front, and a belt on which comes out what was made. */
import { picUrl, type Pic } from '../../data/mixer'

/** What is in a funnel: a picture, or a card with a word on it. */
export type Put = { pic?: Pic; word: string } | null
export type Mood = 'idle' | 'running' | 'coughing' | 'done'

type Props = {
  mood: Mood
  /** One or two funnels. */
  puts: readonly Put[]
  /** In the window: what is wanted, or what somebody does. `null` is a question mark. */
  shows: Pic | null
  /** When it happens. */
  when?: 'now' | 'before'
  /** What lies on the belt. */
  out?: { pic: Pic; count: 1 | 3; word?: string } | null
}

/** Where the middle of a funnel is. */
const AT = { 1: [150], 2: [84, 188] } as const
const LAMPS = ['#FF6B6B', '#FFD23F', '#5CD68C', '#62B5EA', '#C79BF5'] as const

export function Machine({ mood, puts, shows, when, out }: Props) {
  const at = AT[puts.length as 1 | 2]
  return (
    <svg
      viewBox="0 0 420 330"
      preserveAspectRatio="xMidYMax meet"
      className={`mixer-machine is-${mood}`}
      aria-hidden="true"
    >
      <g className="mixer-legs" fill="#5B4A86">
        <rect x={44} y={284} width={14} height={40} rx={5} />
        <rect x={372} y={284} width={14} height={40} rx={5} />
        <rect x={208} y={284} width={14} height={40} rx={5} />
      </g>
      <g className="mixer-body">
        <rect x={238} y={78} width={22} height={40} rx={6} fill="#7C66B8" />
        <rect x={233} y={72} width={32} height={11} rx={5.5} fill="#9C88D6" />
        <g className="mixer-puffs" fill="#fff">
          <circle cx={249} cy={58} r={11} />
          <circle cx={262} cy={42} r={15} />
          <circle cx={244} cy={26} r={18} />
        </g>
        {at.map((x, i) => {
          const put = puts[i]
          return (
            <g key={x}>
              <ellipse cx={x} cy={62} rx={45} ry={9} fill="#B97A10" />
              {put && (
                <g key={put.word} className="mixer-put">
                  {put.pic ? (
                    <image href={picUrl(put.pic)} x={x - 33} y={4} width={66} height={66} />
                  ) : (
                    <g>
                      <rect
                        x={x - 40}
                        y={18}
                        width={80}
                        height={48}
                        rx={9}
                        fill="#fff"
                        stroke="#D9CDEF"
                        strokeWidth={3}
                      />
                      <text x={x} y={46} className="mixer-word" fontSize={put.word.length > 6 ? 19 : 23}>
                        {put.word}
                      </text>
                    </g>
                  )}
                </g>
              )}
              <path d={`M${x - 46} 62Q${x} 78 ${x + 46} 62L${x + 21} 114H${x - 21}Z`} fill="#FFC43D" />
              <path d={`M${x - 46} 62Q${x} 78 ${x + 46} 62L${x + 41} 72Q${x} 88 ${x - 41} 72Z`} fill="#FFE08A" />
              {put && put.pic && (
                <text x={x} y={95} className="mixer-word is-small" fontSize={put.word.length > 6 ? 14 : 17}>
                  {put.word}
                </text>
              )}
            </g>
          )
        })}
        <rect x={256} y={200} width={42} height={52} rx={10} fill="#6E58AC" />
        <rect x={284} y={204} width={14} height={44} rx={7} fill="#3D2F66" />
        <rect x={30} y={110} width={240} height={152} rx={30} fill="#9078D6" />
        <path d="M30 220H270V232A30 30 0 0 1 240 262H60A30 30 0 0 1 30 232Z" fill="#7C66B8" />
        <path d="M60 110H240A30 30 0 0 1 268 130H32A30 30 0 0 1 60 110Z" fill="#B3A0EC" />
        {LAMPS.map((lamp, i) => (
          <circle
            key={lamp}
            className="mixer-lamp"
            style={{ animationDelay: `${i * 0.12}s` }}
            cx={102 + i * 24}
            cy={121}
            r={5.5}
            fill={lamp}
          />
        ))}
        <Cog x={58} y={232} r={17} />
        <Cog x={242} y={170} r={15} />
        <circle cx={150} cy={190} r={58} fill="#FFC43D" />
        <circle cx={150} cy={190} r={49} fill="#F7F3FF" />
        {shows ? (
          <g className={`mixer-shows ${when === 'before' ? 'is-before' : ''}`}>
            <image href={picUrl(shows)} x={113} y={153} width={74} height={74} />
          </g>
        ) : (
          <text x={150} y={193} className="mixer-word is-question" fontSize={66}>
            ?
          </text>
        )}
        {when && <When when={when} />}
        <path
          d="M112 166Q122 148 142 144"
          fill="none"
          stroke="#fff"
          strokeWidth={6}
          strokeLinecap="round"
          opacity={0.75}
        />
      </g>
      <rect x={16} y={270} width={394} height={24} rx={12} fill="#4B3D74" />
      <g className="mixer-rollers">
        {Array.from({ length: 13 }, (_, i) => (
          <circle key={i} cx={30 + i * 30.5} cy={282} r={7} fill="#8C7FB5" />
        ))}
      </g>
      {out && (
        <g className="mixer-out">
          {out.count === 1 ? (
            <image href={picUrl(out.pic)} x={302} y={172} width={98} height={98} />
          ) : (
            [296, 332, 366].map((x, i) => (
              <image key={x} href={picUrl(out.pic)} x={x} y={i === 1 ? 192 : 218} width={52} height={52} />
            ))
          )}
          {out.word && (
            <g className="mixer-tag">
              <rect x={284} y={290} width={128} height={34} rx={11} fill="#fff" stroke="#FFC43D" strokeWidth={3.5} />
              <text x={348} y={308} className="mixer-word" fontSize={out.word.length > 8 ? 19 : 22}>
                {out.word}
              </text>
            </g>
          )}
        </g>
      )}
    </svg>
  )
}

const Cog = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g className="mixer-cog" style={{ transformOrigin: `${x}px ${y}px` }}>
    {Array.from({ length: 8 }, (_, i) => (
      <rect
        key={i}
        x={x - 3.5}
        y={y - r - 4}
        width={7}
        height={9}
        rx={2}
        fill="#FFE08A"
        transform={`rotate(${i * 45} ${x} ${y})`}
      />
    ))}
    <circle cx={x} cy={y} r={r} fill="#FFE08A" />
    <circle cx={x} cy={y} r={r * 0.4} fill="#7C66B8" />
  </g>
)

/** A green light for what happens now, and a page of the calendar turned back for yesterday. */
const When = ({ when }: { when: 'now' | 'before' }) =>
  when === 'now' ? (
    <g>
      <circle cx={192} cy={228} r={17} fill="#fff" />
      <circle className="mixer-now" cx={192} cy={228} r={12} fill="#33B36B" />
      <path d="M188.500 221.500V234.500L199 228Z" fill="#fff" />
    </g>
  ) : (
    <g>
      <rect x={172} y={208} width={40} height={40} rx={8} fill="#fff" stroke="#E2557A" strokeWidth={3} />
      <path d="M172 216A8 8 0 0 1 180 208H204A8 8 0 0 1 212 216V220H172Z" fill="#E2557A" />
      <path
        d="M203 241Q206 228 192 228H184M189.500 222L183 228 189.500 234"
        fill="none"
        stroke="#5B4A86"
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  )
