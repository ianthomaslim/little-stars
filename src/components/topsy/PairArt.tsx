/** Both sides of every pair of opposites, drawn into a square of a hundred: the same thing, the other way round. */
import type { ReactNode } from 'react'
import { emojiUrl } from '../../data/emoji'
import type { EmojiId } from '../../data/emoji'
import type { Pair, Side } from '../../games/topsy'
import { STAR } from '../starPath'

const Emoji = ({ id, x, y, size }: { id: EmojiId; x: number; y: number; size: number }) => (
  <image href={emojiUrl(id)} x={x} y={y} width={size} height={size} />
)
const INK = '#2b2a4c'
const Floor = () => <path d="M8 91H92" stroke="#d9c7ae" strokeWidth={5} strokeLinecap="round" />
const line = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const DRAWN: Record<Pair, (other: boolean) => ReactNode> = {
  // The ladybird stays as it is, so that it can be seen how big the ball is.
  size: (small) => (
    <>
      <Floor />
      <g transform={small ? 'translate(35 75) scale(0.3)' : 'translate(40 48) scale(0.98)'}>
        <circle r={40} fill="#3f8cf0" />
        <path
          d="M0 -40C-20 -24 -20 24 0 40M0 -40C20 -24 20 24 0 40M-37 -8Q0 8 37 -8"
          stroke="#fff"
          strokeWidth={6}
          {...line}
        />
      </g>
      <Emoji id="ladybug" x={80} y={75} size={16} />
    </>
  ),
  heat: (cold) => (
    <>
      <path d="M70 48Q92 44 90 62T66 74" stroke={cold ? '#2a6ac4' : '#c93a38'} strokeWidth={8} {...line} />
      <path
        d="M14 38H74L69 84Q68 92 60 92H28Q20 92 19 84Z"
        fill={cold ? '#8cc8ff' : '#ff7a59'}
        stroke={cold ? '#2a6ac4' : '#c93a38'}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {cold ? (
        <>
          <rect
            x={24}
            y={24}
            width={18}
            height={18}
            rx={4}
            fill="#e9f7ff"
            stroke="#7ab6ea"
            strokeWidth={2.5}
            transform="rotate(-12 33 33)"
          />
          <rect
            x={46}
            y={22}
            width={18}
            height={18}
            rx={4}
            fill="#e9f7ff"
            stroke="#7ab6ea"
            strokeWidth={2.5}
            transform="rotate(14 55 31)"
          />
          <g stroke="#fff" strokeWidth={3.6} {...line}>
            <path d="M44 52V78M33 58.5L55 71.5M55 58.5L33 71.5" />
          </g>
          <rect x={10} y={36} width={68} height={7} rx={3.5} fill="#d6eeff" />
        </>
      ) : (
        <>
          <rect x={10} y={34} width={68} height={8} rx={4} fill="#ffb199" />
          <g stroke="#b9bfd0" strokeWidth={5} {...line}>
            <path d="M28 26q-6 -6 0 -11t0 -11M44 26q-6 -6 0 -11t0 -11M60 26q-6 -6 0 -11t0 -11" />
          </g>
          <path d="M44 80C30 72 31 58 41 56Q40 64 46 62Q44 55 48 50Q60 62 56 73Q52 80 44 80Z" fill="#ffd23f" />
        </>
      )}
    </>
  ),
  fill: (empty) => (
    <>
      <path d="M24 12H76L69 88Q68 94 62 94H38Q32 94 31 88Z" fill="#eaf6ff" />
      {!empty && <path d="M26.500 24H73.500L67.500 86Q67 90 62 90H38Q33 90 32.500 86Z" fill="#ff9f43" />}
      {!empty && <ellipse cx={50} cy={24} rx={23.5} ry={4.5} fill="#ffc078" />}
      <path
        d="M24 12H76L69 88Q68 94 62 94H38Q32 94 31 88Z"
        fill="none"
        stroke="#7fa6c9"
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      <path d="M36 32L39 74" stroke="#fff" strokeWidth={5} opacity={0.85} {...line} />
    </>
  ),
  door: (closed) => (
    <>
      <Floor />
      <rect x={20} y={8} width={60} height={82} rx={5} fill="#8a5a34" />
      {closed ? (
        <>
          <rect x={27} y={15} width={46} height={75} rx={3} fill="#e0653a" />
          <rect x={34} y={22} width={32} height={24} rx={3} fill="#f08a5d" />
          <rect x={34} y={54} width={32} height={28} rx={3} fill="#f08a5d" />
          <circle cx={67} cy={51} r={3.8} fill="#ffe07a" />
        </>
      ) : (
        <>
          <rect x={27} y={15} width={46} height={75} rx={3} fill="#bfe8ff" />
          <path d="M27 72Q50 58 73 70V90H27Z" fill="#8fd47f" />
          <circle cx={60} cy={30} r={7} fill="#ffd23f" />
          <path d="M27 15L8 24V97L27 90Z" fill="#e0653a" />
          <path d="M23 24L12 29V54L23 51ZM23 60L12 63V89L23 84Z" fill="#f08a5d" />
        </>
      )}
    </>
  ),
  mood: (sad) => (
    <>
      <circle cx={50} cy={50} r={42} fill={sad ? '#a9c6ea' : '#ffd84d'} />
      <circle cx={50} cy={50} r={42} fill="none" stroke={sad ? '#7ea3cf' : '#eab308'} strokeWidth={4} />
      <circle cx={36} cy={43} r={5} fill={INK} />
      <circle cx={64} cy={43} r={5} fill={INK} />
      {sad ? (
        <>
          <path d="M34 72Q50 56 66 72" stroke={INK} strokeWidth={5} {...line} />
          <path d="M28 33L40 29M72 33L60 29" stroke={INK} strokeWidth={4} {...line} />
          <path d="M67 52Q75 62 67 66Q59 62 67 52Z" fill="#3f8cf0" />
        </>
      ) : (
        <>
          <path d="M30 58Q50 84 70 58Z" fill={INK} strokeLinejoin="round" />
          <circle cx={24} cy={56} r={5.5} fill="#ff8fa3" opacity={0.8} />
          <circle cx={76} cy={56} r={5.5} fill="#ff8fa3" opacity={0.8} />
        </>
      )}
    </>
  ),
  sky: (night) => (
    <>
      <rect x={6} y={10} width={88} height={80} rx={14} fill={night ? '#2b3a7d' : '#a9dfff'} />
      {night ? (
        <>
          <path d="M66 20a19 19 0 1 0 15 29A16 16 0 0 1 66 20Z" fill="#ffe79a" />
          {[
            [22, 26],
            [38, 44],
            [30, 60],
            [46, 22],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={2.6} fill="#fff" />
          ))}
        </>
      ) : (
        <>
          <g fill="#ffd23f">
            <circle cx={66} cy={34} r={13} />
            {Array.from({ length: 8 }, (_, i) => (
              <rect key={i} x={64} y={13} width={4} height={6.5} rx={2} transform={`rotate(${i * 45} 66 34)`} />
            ))}
          </g>
          <path d="M18 46a8 8 0 0 1 3 -15a12 12 0 0 1 22 1a8 8 0 0 1 2 14Z" fill="#fff" />
        </>
      )}
      <path d="M6 72Q30 58 54 70T94 66V76Q94 90 80 90H20Q6 90 6 76Z" fill={night ? '#2f5a4a' : '#8fd47f'} />
      <path d="M26 82V66L37 57L48 66V82Z" fill={night ? '#5b4a7a' : '#ff9a76'} />
      <rect x={33} y={69} width={8} height={8} fill={night ? '#ffe07a' : '#fff'} />
    </>
  ),
  rain: (dry) => (
    <>
      <Floor />
      <Emoji id="dog" x={19} y={27} size={62} />
      {dry ? (
        <g fill="#ffd23f">
          <circle cx={80} cy={17} r={10} />
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={78.5} y={1.5} width={3} height={4.5} rx={1.5} transform={`rotate(${i * 45} 80 17)`} />
          ))}
        </g>
      ) : (
        <>
          <path d="M24 22a9 9 0 0 1 3 -16a15 15 0 0 1 28 -1a11 11 0 0 1 18 7a8 8 0 0 1 0 10Z" fill="#9fb0c4" />
          <g fill="#3f8cf0">
            {[
              [14, 34],
              [88, 36],
              [30, 30],
              [68, 30],
              [12, 58],
              [90, 60],
              [36, 66],
              [64, 62],
              [50, 42],
            ].map(([x, y]) => (
              <path key={`${x}-${y}`} d={`M${x} ${y}q5.500 7 0 10q-5.500 -3 0 -10z`} />
            ))}
          </g>
          <ellipse cx={50} cy={91} rx={38} ry={5} fill="#8cc8ff" />
        </>
      )}
    </>
  ),
  lamp: (off) => (
    <>
      <Floor />
      {!off && <circle cx={50} cy={42} r={40} fill="#fff3b0" />}
      <path d="M50 52V86" stroke="#7a6a8f" strokeWidth={6} {...line} />
      <ellipse cx={50} cy={88} rx={17} ry={5} fill="#7a6a8f" />
      <path
        d="M36 18H64L77 52H23Z"
        fill={off ? '#a7a3b8' : '#ffc531'}
        stroke={off ? '#85809a' : '#e9a400'}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {!off && <ellipse cx={50} cy={54} rx={12} ry={5} fill="#fff" />}
      {!off && <path d="M12 30L4 26M88 30L96 26M14 62L7 67M86 62L93 67" stroke="#ffc531" strokeWidth={5} {...line} />}
    </>
  ),
  mud: (dirty) => (
    <>
      <path
        d="M34 14L10 28L18 48L28 43V88H72V43L82 48L90 28L66 14Q50 28 34 14Z"
        fill={dirty ? '#cfe3dc' : '#7fd6c2'}
        stroke="#3a9c87"
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {dirty ? (
        <g fill="#7a5233">
          <path d="M40 40q8 -8 14 0t4 10t-12 6t-10 -6t4 -10z" />
          <circle cx={62} cy={70} r={7} />
          <circle cx={38} cy={72} r={5} />
          <circle cx={52} cy={78} r={3} />
          <circle cx={19} cy={34} r={4} />
          <circle cx={79} cy={32} r={4.5} />
        </g>
      ) : (
        <g fill="#fff">
          <path d="M42 44l3 7l7 3l-7 3l-3 7l-3 -7l-7 -3l7 -3zM62 62l2.500 5.500l5.500 2.500l-5.500 2.500l-2.500 5.500l-2.500 -5.500l-5.500 -2.500l5.500 -2.500z" />
        </g>
      )}
    </>
  ),
  tree: (down) => (
    <>
      <Floor />
      <path d="M36 90V44" stroke="#8a5a34" strokeWidth={12} strokeLinecap="round" />
      <path d="M36 52L66 42" stroke="#8a5a34" strokeWidth={7} strokeLinecap="round" />
      <g fill="#5cbf60">
        <circle cx={22} cy={30} r={18} />
        <circle cx={42} cy={20} r={18} />
        <circle cx={40} cy={38} r={15} />
      </g>
      <Emoji id="monkey" x={down ? 58 : 56} y={down ? 56 : 8} size={33} />
    </>
  ),
  pencil: (short) => (
    <g transform={short ? 'translate(28 0)' : undefined}>
      <rect x={short ? 20 : 4} y={38} width={10} height={24} rx={4} fill="#ff8fa3" />
      <rect x={short ? 28 : 12} y={38} width={6} height={24} fill="#b9bfd0" />
      <rect x={short ? 34 : 18} y={38} width={short ? 6 : 58} height={24} fill="#ffc531" />
      <rect x={short ? 34 : 18} y={46} width={short ? 6 : 58} height={8} fill="#ffe07a" />
      <path d={short ? 'M40 38L62 50L40 62Z' : 'M76 38L98 50L76 62Z'} fill="#f3d2ab" />
      <path d={short ? 'M54 45.600L62 50L54 54.400Z' : 'M90 45.600L98 50L90 54.400Z'} fill={INK} />
    </g>
  ),
  sleep: (asleep) => (
    <>
      <g transform={`translate(50 52) scale(0.86) rotate(${asleep ? 14 : 0}) translate(-50 -50)`}>
        <path d={STAR} fill="#FFC531" stroke="#FFC531" strokeWidth={9} strokeLinejoin="round" />
        {asleep ? (
          <g stroke={INK} strokeWidth={3.6} {...line}>
            <path d="M35 48q5 5 10 0M55 48q5 5 10 0M45 60q5 3 10 0" />
          </g>
        ) : (
          <g fill={INK}>
            <ellipse cx={40} cy={47} rx={4.6} ry={6} />
            <ellipse cx={60} cy={47} rx={4.6} ry={6} />
            <circle cx={41.6} cy={45} r={1.7} fill="#fff" />
            <circle cx={61.6} cy={45} r={1.7} fill="#fff" />
            <path d="M40 57q10 13 20 0z" />
          </g>
        )}
      </g>
      {asleep && (
        <g stroke="#6f7bd0" strokeWidth={4.6} {...line}>
          <path d="M76 20h12l-12 13h12M64 6h8l-8 9h8" />
        </g>
      )}
    </>
  ),
  book: (thin) => (
    <>
      <Floor />
      <g transform={`translate(0 ${thin ? 62 : 24})`}>
        <rect x={14} y={0} width={72} height={thin ? 25 : 63} rx={6} fill="#8a63c9" />
        <rect x={22} y={thin ? 7 : 9} width={66} height={thin ? 11 : 45} rx={3} fill="#fffaf0" />
        <g stroke="#d8ccb4" strokeWidth={2} {...line}>
          {(thin ? [12.5] : [17, 25, 33, 41, 48]).map((y) => (
            <path key={y} d={`M26 ${y}H84`} />
          ))}
        </g>
        <rect x={12} y={0} width={9} height={thin ? 25 : 63} rx={4.5} fill="#6c48a8" />
      </g>
    </>
  ),
  shoe: (old) => (
    <>
      <Floor />
      <path
        d="M16 32Q26 38 36 32L58 54Q84 56 90 68Q92 78 88 82H14Q10 60 16 32Z"
        fill={old ? '#b8a890' : '#f2554f'}
        stroke={old ? '#8d7c62' : '#c93a38'}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path d="M10 82H92" stroke={old ? '#8d7c62' : '#fff'} strokeWidth={9} strokeLinecap="round" />
      <path d="M10 82H92" stroke={old ? 'none' : '#c9cfdd'} strokeWidth={2} strokeLinecap="round" />
      <g stroke="#fff" strokeWidth={4.5} {...line}>
        <path d="M40 44l9 -6M48 52l9 -6M56 58l8 -7" />
      </g>
      {old ? (
        <>
          <ellipse cx={76} cy={67} rx={8} ry={6} fill="#5a4a38" />
          <rect x={20} y={54} width={17} height={15} rx={2} fill="#7fa6c9" transform="rotate(-8 28 61)" />
          <path
            d="M19 58l-3 -1M20 65l-3 1M37 55l3 -1M38 63l3 1M28 52v-3M30 70v3"
            stroke="#5a4a38"
            strokeWidth={2.4}
            {...line}
          />
        </>
      ) : (
        <g fill="#ffd23f">
          <path d="M78 22l3 7l7 3l-7 3l-3 7l-3 -7l-7 -3l7 -3zM56 10l2.200 5l5 2.200l-5 2.200l-2.200 5l-2.200 -5l-5 -2.200l5 -2.200z" />
        </g>
      )}
    </>
  ),
  weight: (light) =>
    light ? (
      <>
        <Floor />
        <path d="M50 46Q44 62 50 74" stroke="#7a6a8f" strokeWidth={2.6} {...line} />
        <ellipse cx={50} cy={26} rx={17} ry={21} fill="#ff8fab" />
        <path d="M46 46h8l-4 -5z" fill="#ee6f90" />
        <ellipse cx={43} cy={18} rx={4} ry={6} fill="#fff" opacity={0.7} transform="rotate(20 43 18)" />
        <rect x={38} y={66} width={24} height={17} rx={3} fill="#e0a566" />
        <path d="M50 66v17M38 73h24" stroke="#f2554f" strokeWidth={3.4} />
      </>
    ) : (
      <>
        <Floor />
        <rect x={16} y={34} width={68} height={54} rx={5} fill="#c98a4b" stroke="#9c6730" strokeWidth={4} />
        <path d="M50 34v54M16 58h68" stroke="#f2554f" strokeWidth={8} />
        <path d="M8 94l8 -5M92 94l-8 -5M30 97l4 -6M70 97l-4 -6" stroke="#9c8f7e" strokeWidth={4} {...line} />
        <path d="M34 26V8M26 18l8 8 8 -8M66 26V8M58 18l8 8 8 -8" stroke="#7a6a8f" strokeWidth={5} {...line} />
      </>
    ),
  race: (slow) => (
    <>
      <Floor />
      {slow ? (
        <Emoji id="snail" x={20} y={34} size={58} />
      ) : (
        <>
          <Emoji id="rocket" x={34} y={14} size={60} />
          <g stroke="#8fb7e6" strokeWidth={6} {...line}>
            <path d="M6 50H26M10 66H32M4 80H20" />
          </g>
        </>
      )}
    </>
  ),
}

/** How large each is when it has to be seen whether it is a big one or a small one. */
const SCALE = [1, 0.5] as const

export function PairArt({ pair, side, size }: Side) {
  return (
    <svg viewBox="0 0 100 100" className="topsy-art" aria-hidden="true">
      {size === undefined ? (
        DRAWN[pair](side === 1)
      ) : (
        <>
          <g transform={`translate(50 94) scale(${SCALE[size]}) translate(-50 -94)`}>{DRAWN[pair](side === 1)}</g>
          <Emoji id="ladybug" x={84} y={80} size={15} />
        </>
      )}
    </svg>
  )
}
