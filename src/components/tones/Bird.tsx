/** The four birds of the four tones, each with its mark for a crest. Number 0 is a white one, which flies where she draws. */
import type { Tone } from '../../data/tones'
import { MARK, PAINT } from './paint'

type Props = {
  tone: Tone | 0
  /** It sings. */ open?: boolean
  /** In the air: no feet, and its wing is out. */ flies?: boolean
}

/** In a box of 100 by 100. It looks to the right, the way it flies. */
export function BirdArt({ tone, open, flies }: Props) {
  const { body, dark, belly } = PAINT[tone]
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {!flies && <path d="M44 86V95M39 96H49M58 86V95M53 96H63" stroke="#E08A2C" strokeWidth={3.4} fill="none" />}
      <path d="M24 60Q6 52 3 62Q9 66 12 68Q5 70 6 77Q20 82 32 72Z" fill={dark} />
      <ellipse cx={50} cy={59} rx={33} ry={29} fill={body} />
      <path d="M33 74Q46 91 64 84Q81 77 82 58Q66 50 50 58Q36 64 33 74Z" fill={belly} />
      <circle cx={63} cy={43} r={22} fill={body} />
      <ellipse cx={74} cy={52} rx={5.2} ry={3.6} fill="#FF9DA5" opacity={0.8} />
      <circle cx={68} cy={41} r={8.6} fill="#fff" />
      <circle cx={70.5} cy={41.5} r={5.2} fill="#2B2A4A" />
      <circle cx={72.4} cy={39.4} r={1.8} fill="#fff" />
      {open ? (
        <>
          <path d="M82 41L99 33L86 49Z" fill="#FFA62B" />
          <path d="M84 49L95 56L81 54Z" fill="#E08A2C" />
        </>
      ) : (
        <path d="M83 40L99 47L83 53Z" fill="#FFA62B" />
      )}
      <g className={flies ? 'tone-wing' : undefined}>
        {flies ? (
          <path d="M52 60Q40 20 18 14Q20 34 24 44Q28 62 46 70Z" fill={dark} />
        ) : (
          <path d="M26 52Q40 46 52 58Q50 74 34 76Q22 72 20 62Z" fill={dark} />
        )}
      </g>
      {tone !== 0 && (
        <g transform="translate(58 10)">
          <path d={MARK[tone]} fill="none" stroke={dark} strokeWidth={7.5} />
        </g>
      )}
    </g>
  )
}
