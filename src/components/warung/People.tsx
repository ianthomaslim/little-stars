/** Who is in the shop: Bu Bebek behind the counter, the guests in front of it, and the cat on the sack of rice. */
import { emojiUrl } from '../../data/emoji'
import type { Guest } from '../../data/warung'
import { useBlink } from '../../lib/hooks'

export type Mood = 'wait' | 'happy' | 'no'

/** A duck in a scarf and an apron. She is happy about everybody who comes. */
export function BuBebek({ mood }: { mood: Mood }) {
  const eyes = useBlink(mood !== 'happy')
  return (
    <svg className={`warung-duck ${mood}`} viewBox="0 0 200 210" aria-hidden="true">
      {/* body and the wing that lies on the counter */}
      <path d="M30 210q-4-66 34-86 36-16 72 0 38 20 34 86Z" fill="#fff6dc" />
      <path d="M46 210q-2-50 22-74l64 0q24 24 22 74Z" fill="#3fa7a0" />
      <path d="M74 136q26 20 52 0l6 74H68Z" fill="#ffe08a" />
      <path d="M78 176h44v20q0 9-9 9H87q-9 0-9-9Z" fill="#ffc94a" />
      <path d="M78 176h44" stroke="#e39a12" strokeWidth={4} strokeLinecap="round" />
      <g fill="#2c8a84">
        {[
          [56, 168],
          [60, 192],
          [144, 168],
          [140, 192],
        ].map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M${x} ${y}q6-8 0-14-6 6 0 14`} />
        ))}
      </g>
      <path d="M36 150q-20 22-12 50 16 6 30-10 6-28-4-46Z" fill="#fff1c9" stroke="#f0dca4" strokeWidth={3} />
      <path
        className="warung-wing"
        d="M164 150q20 22 12 50-16 6-30-10-6-28 4-46Z"
        fill="#fff1c9"
        stroke="#f0dca4"
        strokeWidth={3}
      />
      {/* head with its scarf, tied at the side */}
      <g className="warung-head">
        <path d="M152 112q22 2 26 20-16 4-30-8ZM150 116q10 16 2 32-14-8-12-26Z" fill="#d8433f" />
        <circle cx={100} cy={76} r={58} fill="#e4534d" />
        <path d="M58 116q42 28 84 0l10 6q-52 32-104 0Z" fill="#c93a38" />
        <g fill="#ffd9a0">
          {[
            [62, 42],
            [84, 27],
            [110, 25],
            [135, 40],
            [48, 62],
            [152, 62],
            [47, 88],
            [153, 88],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={4.2} />
          ))}
        </g>
        <path d="M100 38c-28 0-44 18-44 42 0 26 18 42 44 42s44-16 44-42c0-24-16-42-44-42Z" fill="#fff6dc" />
        <path
          d="M92 42q2-10 10-12M100 42q4-7 11-7"
          stroke="#fff6dc"
          strokeWidth={6}
          strokeLinecap="round"
          fill="none"
        />
        <circle cx={66} cy={94} r={9} fill="#ffc2ae" />
        <circle cx={134} cy={94} r={9} fill="#ffc2ae" />
        {mood === 'happy' ? (
          <path
            d="M70 76q9-13 18 0M112 76q9-13 18 0"
            stroke="#3a2a20"
            strokeWidth={6}
            strokeLinecap="round"
            fill="none"
          />
        ) : (
          <g ref={eyes} className="warung-eyes">
            <ellipse cx={79} cy={73} rx={7.5} ry={9.5} fill="#3a2a20" />
            <ellipse cx={121} cy={73} rx={7.5} ry={9.5} fill="#3a2a20" />
            <circle cx={82} cy={69} r={2.8} fill="#fff" />
            <circle cx={124} cy={69} r={2.8} fill="#fff" />
          </g>
        )}
        {mood === 'no' && (
          <path
            d="M68 57q9-6 17-1M115 56q8-5 17 1"
            stroke="#3a2a20"
            strokeWidth={4.5}
            strokeLinecap="round"
            fill="none"
          />
        )}
        {/* the beak */}
        {mood === 'happy' ? (
          <>
            <path d="M74 94q26 8 52 0-2 26-26 26T74 94Z" fill="#c8641a" />
            <path d="M84 110q16-8 32 0-6 9-16 9t-16-9Z" fill="#ff9c8a" />
          </>
        ) : (
          <path className="warung-chin" d="M78 97q22 7 44 0-4 16-22 16T78 97Z" fill="#dd7a1e" />
        )}
        <path d="M68 96q4-16 32-17 28 1 32 17-14 8-32 8t-32-8Z" fill="#ff9f2e" />
        <path d="M93 88l2 3M107 88l-2 3" stroke="#c8641a" strokeWidth={3.4} strokeLinecap="round" />
      </g>
    </svg>
  )
}

const SHIRTS: Record<Guest, [shirt: string, stripe: string, sarong: string]> = {
  monkey: ['#f7b538', '#fff1c9', '#3e6fb5'],
  tiger: ['#3e9be0', '#d5ecff', '#7c4a86'],
  rabbit: ['#ef7fa6', '#ffe3ec', '#5aa469'],
  frog: ['#f2665a', '#ffdcd6', '#e0a12c'],
  bear: ['#5aa469', '#dff3e2', '#c75b39'],
  mouse: ['#8f7bd0', '#e9e2fb', '#3fa7a0'],
  dog: ['#3fa7a0', '#d6f2ee', '#c75b39'],
  cow: ['#f7b538', '#fff1c9', '#4a7c59'],
}

/** A guest in a shirt and a sarong, and with both hands free: what is bought goes between them. */
export function GuestArt({ who }: { who: Guest }) {
  const [shirt, stripe, sarong] = SHIRTS[who]
  return (
    <span className="warung-person" aria-hidden="true">
      <svg viewBox="0 0 120 100">
        <path d="M42 88h12v9q0 3-3 3H38q-4 0-2-5ZM78 88H66v9q0 3 3 3h13q4 0 2-5Z" fill="#6b4a35" />
        <path d="M32 20q-20 16-18 42 8 6 14 0 0-16 12-26ZM88 20q20 16 18 42-8 6-14 0 0-16-12-26Z" fill={shirt} />
        <path d="M34 12h52q8 24 6 48H28q-2-24 6-48Z" fill={shirt} />
        <path d="M29 34h62M28 47h64" stroke={stripe} strokeWidth={5} />
        <path d="M27 56h66q4 20 0 36H27q-4-16 0-36Z" fill={sarong} />
        <path d="M27 66h67M26 80h68M44 56v36M60 56v36M76 56v36" stroke="#fff" strokeOpacity={0.35} strokeWidth={3} />
      </svg>
      <img src={emojiUrl(who)} alt="" draggable={false} />
    </span>
  )
}

/** Fast asleep on the rice. */
export function CatOnRice() {
  return (
    <svg className="warung-art" viewBox="0 0 120 110" aria-hidden="true">
      <path d="M16 50q44-12 88 0 8 30 2 54-46 10-92 0-6-24 2-54Z" fill="#efe3c8" />
      <path d="M16 50q44-12 88 0l1 8q-45-11-90 0Z" fill="#dccba4" />
      <path d="M12 92q48 12 96 0l-2 12q-46 10-92 0Z" fill="#dccba4" />
      <text x={60} y={88} textAnchor="middle" fontSize={21} fontWeight={700} fill="#3f9a5a" letterSpacing={1}>
        BERAS
      </text>
      <g className="warung-cat">
        <path d="M102 42q12-2 10-14-2-9-10-6" fill="none" stroke="#e8892c" strokeWidth={9} strokeLinecap="round" />
        <path d="M20 50Q12 22 44 18q50-8 60 24 2 8-6 9H28q-6 0-8-1Z" fill="#f6a13c" />
        <path
          d="M66 17q6 8 4 16M80 20q6 7 5 15M92 27q5 6 5 12"
          stroke="#d9771f"
          strokeWidth={5}
          strokeLinecap="round"
          fill="none"
        />
        <path d="M14 24l2-13 11 6h12l11-6 2 13q5 12-2 20-17 11-35 0-6-9-1-20Z" fill="#ffb454" />
        <path d="M21 32q4 4 8 0M37 32q4 4 8 0" stroke="#5a3214" strokeWidth={3} strokeLinecap="round" fill="none" />
        <path d="M30.500 37h5l-2.500 3Z" fill="#e5615e" />
        <path d="M44 52q10-8 20-2" stroke="#ffd398" strokeWidth={9} strokeLinecap="round" fill="none" />
      </g>
    </svg>
  )
}

/** The little lizard that lives on every wall here. */
export function Gecko() {
  return (
    <svg className="warung-art" viewBox="0 0 100 60" aria-hidden="true">
      <path d="M36 32Q18 36 4 24" fill="none" stroke="#b89e78" strokeWidth={6} strokeLinecap="round" />
      <path
        d="M42 24L34 11M42 38L35 51M64 23L70 10M64 38l8 12"
        stroke="#b89e78"
        strokeWidth={5}
        strokeLinecap="round"
        fill="none"
      />
      <g fill="#b89e78">
        <circle cx={34} cy={10} r={4.5} />
        <circle cx={35} cy={52} r={4.5} />
        <circle cx={70} cy={9} r={4.5} />
        <circle cx={73} cy={51} r={4.5} />
      </g>
      <path d="M32 31q10-13 34-9 8-9 20-5 11 5 11 14t-11 14q-12 4-20-5-24 4-34-9Z" fill="#cfb68e" />
      <path d="M44 27l1 1M54 33l1 1M62 28l1 1M49 36l1 1" stroke="#a88c63" strokeWidth={5} strokeLinecap="round" />
      <circle cx={84} cy={21} r={5} fill="#fff" />
      <circle cx={84} cy={41} r={5} fill="#fff" />
      <circle cx={85.5} cy={21} r={2.8} fill="#2b2a4c" />
      <circle cx={85.5} cy={41} r={2.8} fill="#2b2a4c" />
      <path d="M95 27q2 4 0 8" stroke="#8f7450" strokeWidth={2.4} strokeLinecap="round" fill="none" />
    </svg>
  )
}

/** On the signs: a face that nods, and one that shakes its head. */
export function Nod({ yes, moves }: { yes: boolean; moves: boolean }) {
  return (
    <svg
      className={`warung-nod ${yes ? 'yes' : 'no'} ${moves ? 'warung-moves' : ''}`}
      viewBox="0 0 120 100"
      aria-hidden="true"
    >
      {/* Which way it moves. */}
      <g fill="none" stroke={yes ? '#2f9e5b' : '#e5533d'} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
        {yes ? <path d="M10 34V66M3 42l7-9 7 9M3 58l7 9 7-9" /> : <path d="M15 38L4 50l11 12M105 38l11 12-11 12" />}
      </g>
      <g className="warung-face">
        <circle cx={60} cy={48} r={36} fill="#ffd257" />
        {yes ? (
          <>
            <path
              d="M43 42q5-8 10 0M67 42q5-8 10 0"
              stroke="#4a3312"
              strokeWidth={4.5}
              strokeLinecap="round"
              fill="none"
            />
            <path d="M42 54q18 6 36 0-3 20-18 20T42 54Z" fill="#8a3b1a" />
            <path d="M48 67q12-8 24 0-5 7-12 7t-12-7Z" fill="#ff8a7c" />
          </>
        ) : (
          <>
            <circle cx={47} cy={44} r={4.5} fill="#4a3312" />
            <circle cx={73} cy={44} r={4.5} fill="#4a3312" />
            <path
              d="M39 37q6-2 12-7M81 37q-6-2-12-7"
              stroke="#4a3312"
              strokeWidth={4}
              strokeLinecap="round"
              fill="none"
            />
            <path d="M49 64q11-5 22 0" stroke="#4a3312" strokeWidth={4.5} strokeLinecap="round" fill="none" />
          </>
        )}
        <circle cx={35} cy={55} r={5.5} fill="#ff9f6b" opacity={0.7} />
        <circle cx={85} cy={55} r={5.5} fill="#ff9f6b" opacity={0.7} />
      </g>
    </svg>
  )
}
