/** What a cloth becomes: a dress, a kite, an umbrella, a sail, a balloon or a bag, all of it out of her own pattern. */
import { useId, type ReactNode } from 'react'
import { emojiUrl, type EmojiId } from '../data/emoji'
import type { Thing } from './batik'

/** Who wears the dress: whoever was not here the last time. */
export const WEARERS = ['rabbit', 'cat', 'bear', 'panda', 'mouse', 'koala'] as const satisfies readonly EmojiId[]

type Props = {
  thing: Thing
  /** The cloth as a picture, and how much of it there is before the pattern begins again. */
  cloth: string
  pieces: [number, number]
  who?: EmojiId
  /** How wide one piece of the pattern is, in the 200 of the picture. */
  size?: number
}

const WOOD = '#a9713f'

export function BatikThing({ thing, cloth, pieces, who = 'rabbit', size = 44 }: Props) {
  const id = `batik-${useId().replaceAll(':', '')}`
  const fill = `url(#${id})`
  return (
    <svg className={`batik-thing is-${thing}`} viewBox="0 0 200 220" aria-hidden="true" focusable="false">
      <defs>
        <pattern
          id={id}
          x={100}
          y={100}
          width={pieces[0] * size}
          height={pieces[1] * size}
          patternUnits="userSpaceOnUse"
        >
          <image href={cloth} width={pieces[0] * size} height={pieces[1] * size} preserveAspectRatio="none" />
        </pattern>
      </defs>
      {MADE[thing](fill, who)}
    </svg>
  )
}

const MADE: Record<Thing, (fill: string, who: EmojiId) => ReactNode> = {
  dress: (fill, who) => (
    <g className="batik-wearer">
      <ellipse cx={100} cy={212} rx={52} ry={6} fill="#000" opacity={0.13} />
      <path d="M86 186V206M114 186V206" stroke="#f3c9a5" strokeWidth={10} strokeLinecap="round" />
      <path d="M78 209q6-7 15 0ZM107 209q9-7 15 0Z" fill="#8b5a3a" stroke="#8b5a3a" strokeWidth={3} />
      <path d="M72 102Q50 112 40 138M128 102Q150 112 160 138" stroke="#f3c9a5" strokeWidth={11} strokeLinecap="round" />
      {/* A wide skirt, a belt and short sleeves. */}
      <path d="M76 94h48l8 42q16 24 20 54-52 14-104 0 4-30 20-54Z" fill={fill} stroke="#00000022" strokeWidth={2} />
      <path
        d="M77 92q-18 2-27 22l18 9q4-8 12-11ZM123 92q18 2 27 22l-18 9q-4-8-12-11Z"
        fill={fill}
        stroke="#00000022"
        strokeWidth={2}
      />
      <path d="M69 134q31 7 62 0l1.6 8q-32 8-65 0Z" fill="#ffd84d" />
      <path d="M62 190q4-24 14-44M138 190q-4-24-14-44M100 196v-50" stroke="#00000018" strokeWidth={4} fill="none" />
      <image href={emojiUrl(who)} x={56} y={12} width={88} height={88} />
    </g>
  ),
  kite: (fill) => (
    <g className="batik-flies">
      <path d="M100 138Q86 160 104 178T98 218" stroke="#7a5a3c" strokeWidth={2} fill="none" />
      {[
        [95, 156, -24],
        [104, 180, 22],
        [98, 204, -18],
      ].map(([x, y, turn]) => (
        <path
          key={y}
          d="M0 0L-13-8V8ZM0 0L13-8V8Z"
          transform={`translate(${x} ${y}) rotate(${turn})`}
          fill={fill}
          stroke="#00000030"
          strokeWidth={1.4}
        />
      ))}
      <path d="M100 8L158 66L100 140L42 66Z" fill={fill} stroke={WOOD} strokeWidth={4} strokeLinejoin="round" />
      <path d="M100 8V140M42 66H158" stroke={WOOD} strokeWidth={3} />
    </g>
  ),
  umbrella: (fill, who) => (
    <g>
      <ellipse cx={78} cy={213} rx={48} ry={5} fill="#000" opacity={0.13} />
      <image href={emojiUrl(who)} x={30} y={122} width={92} height={92} />
      <g className="batik-turns">
        <path
          d="M100 24V90L126 130V190q0 11 10 11t10-10"
          fill="none"
          stroke={WOOD}
          strokeWidth={6}
          strokeLinecap="round"
        />
        <path
          d="M14 104C18 50 58 22 100 20C142 22 182 50 186 104q-14-15-29 0-14-15-28 0-14-15-29 0-15-15-29 0-14-15-28 0-15-15-29 0Z"
          fill={fill}
          stroke="#00000022"
          strokeWidth={2}
        />
        <path
          d="M43 104Q56 50 100 20M71 104Q78 50 100 20M129 104Q122 50 100 20M157 104Q144 50 100 20"
          stroke="#0000001f"
          strokeWidth={3}
          fill="none"
        />
        <circle cx={100} cy={17} r={5} fill={WOOD} />
      </g>
      {[16, 26, 158, 182].map((x, i) => (
        <path
          key={x}
          className="batik-drop"
          d="M0-7q6 8 0 13-6-5 0-13Z"
          transform={`translate(${x} ${150 + (i % 2) * 26})`}
          fill="#7cc4f4"
        />
      ))}
    </g>
  ),
  sail: (fill, who) => (
    <g className="batik-sails">
      <path d="M100 166V14" stroke={WOOD} strokeWidth={6} strokeLinecap="round" />
      <path d="M106 20Q176 74 172 148Q140 156 106 150Z" fill={fill} stroke="#00000022" strokeWidth={2} />
      <path d="M94 42Q46 92 42 146Q70 154 94 150Z" fill={fill} stroke="#00000022" strokeWidth={2} />
      <path d="M100 14l24 7-24 8Z" fill="#ff6f6f" />
      <image href={emojiUrl(who)} x={38} y={122} width={50} height={50} />
      <path d="M22 164H178Q168 198 142 200H58Q32 198 22 164Z" fill="#c98a55" />
      <path d="M22 164H178l-3 10H25Z" fill="#e0a56e" />
    </g>
  ),
  balloon: (fill, who) => (
    <g className="batik-floats">
      <path d="M70 132L82 168M130 132L118 168" stroke="#8b6a4a" strokeWidth={2.4} />
      <image href={emojiUrl(who)} x={79} y={140} width={42} height={42} />
      <path d="M76 166H124L119 200Q100 205 81 200Z" fill="#c98a55" />
      <path d="M74 164H126V171H74Z" fill="#e0a56e" />
      <path
        d="M100 6C154 6 176 44 172 76C168 106 142 122 132 138H68C58 122 32 106 28 76C24 44 46 6 100 6Z"
        fill={fill}
        stroke="#00000022"
        strokeWidth={2}
      />
      <path d="M100 6Q66 60 84 138M100 6Q134 60 116 138" stroke="#0000001f" strokeWidth={3} fill="none" />
      <path d="M52 34Q66 16 84 14Q62 30 56 58Q46 48 52 34Z" fill="#fff" opacity={0.3} />
    </g>
  ),
  bag: (fill) => (
    <g>
      <ellipse cx={100} cy={206} rx={74} ry={7} fill="#000" opacity={0.13} />
      <image href={emojiUrl('bread')} x={44} y={44} width={62} height={62} />
      <image href={emojiUrl('apple')} x={96} y={48} width={54} height={54} />
      <path d="M66 96C62 30 138 30 134 96" stroke="#8b5a3a" strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M34 88H166L174 192Q176 204 162 204H38Q24 204 26 192Z" fill={fill} stroke="#00000022" strokeWidth={2} />
      <path d="M34 88H166l1 12H33Z" fill="#8b5a3a" />
      <path d="M58 92v22M142 92v22" stroke="#8b5a3a" strokeWidth={9} strokeLinecap="round" />
    </g>
  ),
}
