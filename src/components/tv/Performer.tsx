/** Who stands on the stage: the guests, the girl who tells about her family, and the panda who has the show. */
import { emojiUrl, type EmojiId } from '../../data/emoji'
import { NEIGHBOURS, type Who } from '../../data/post'

type Body = { fur: string; tummy: string }
const isNeighbour = (who: EmojiId): who is Who => who in NEIGHBOURS
/** Whose picture is only a head. The others are drawn from top to toe already. */
const BODIES: Partial<Record<EmojiId, Body>> = { horse: { fur: '#A56953', tummy: '#C98D77' } }
const bodyOf = (who: EmojiId): Body | null => (isNeighbour(who) ? NEIGHBOURS[who] : (BODIES[who] ?? null))

const SKIN = '#FFC83D'

function Girl() {
  return (
    <>
      <path d="M42 96V122M58 96V122" stroke={SKIN} strokeWidth={8} strokeLinecap="round" />
      <path d="M34 124Q34 117 42 117H46V125H34ZM66 124Q66 117 58 117H54V125H66Z" fill="#C2355B" />
      <path d="M40 66H60L74 104Q50 114 26 104Z" fill="#F0577B" />
      <path d="M29 97Q50 106 71 97" fill="none" stroke="#FFD1DC" strokeWidth={3} />
      <image href={emojiUrl('girl')} x={16} y={2} width={68} height={68} />
    </>
  )
}

/** `mike`: with a microphone in the hand. `glad`: both arms up. */
export function Performer({
  who,
  mike = false,
  glad = false,
  className = '',
}: {
  who: EmojiId
  mike?: boolean
  glad?: boolean
  className?: string
}) {
  const body = bodyOf(who)
  const girl = who === 'girl'
  if (!body && !girl)
    return (
      <span className={`tv-who as-${who} ${className}`} aria-hidden="true">
        {who === 'fish' && <i className="tv-bowl" />}
        <img src={emojiUrl(who)} alt="" draggable={false} />
      </span>
    )
  const { fur, tummy } = body ?? { fur: SKIN, tummy: SKIN }
  const edge = { stroke: '#00000018', strokeWidth: 1.5 }
  const arm = { fill: 'none', stroke: fur, strokeWidth: girl ? 8 : 10, strokeLinecap: 'round' as const }
  return (
    <span className={`tv-who ${glad ? 'glad' : ''} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 100 130" focusable="false">
        <ellipse cx={50} cy={126} rx={32} ry={3.6} fill="#2b2a4c" opacity={0.18} />
        {girl ? (
          <Girl />
        ) : (
          <>
            <ellipse cx={39} cy={122} rx={10.5} ry={6} fill={fur} {...edge} />
            <ellipse cx={61} cy={122} rx={10.5} ry={6} fill={fur} {...edge} />
            <path
              d="M50 62C69 62 77 82 76 98C75 114 66 120 50 120S25 114 24 98C23 82 31 62 50 62Z"
              fill={fur}
              {...edge}
            />
            <ellipse cx={50} cy={99} rx={17} ry={18} fill={tummy} />
            <image href={emojiUrl(who)} x={11} y={0} width={78} height={78} />
          </>
        )}
      </svg>
      <svg viewBox="0 0 100 130" focusable="false" className="tv-arm left">
        <path d={glad ? 'M28 86Q12 84 8 70' : 'M28 86Q16 94 22 106'} {...arm} />
      </svg>
      <svg viewBox="0 0 100 130" focusable="false" className="tv-arm right">
        {mike && (
          <g transform="rotate(18 82 72)">
            <rect x={78.5} y={70} width={7} height={22} rx={3} fill="#3A3854" />
            <circle cx={82} cy={65} r={8} fill="#8B89A6" />
            <path d="M75 63H89M76 68H88M82 57V73" stroke="#5C5A78" strokeWidth={1.4} />
            <rect x={76} y={71} width={12} height={4} rx={2} fill="#E5484D" />
          </g>
        )}
        <path d={mike ? 'M71 90Q82 94 80 82' : glad ? 'M72 86Q88 84 92 70' : 'M72 86Q84 94 78 106'} {...arm} />
      </svg>
    </span>
  )
}
