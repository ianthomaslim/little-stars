/**
 * Who and what hides in Hide and Seek: the friends, with a body of their own so that they can wave and dance, and the
 * cloths they hide under. High up in the air it is a small cloud.
 */
import type { CSSProperties } from 'react'
import { emojiUrl, type EmojiId } from '../data/emoji'
import type { Cloth, Motif } from '../data/hideCloths'

/** The colour of a friend's body and tummy, to go with the face. The hen's picture has it all already. */
const FUR: Partial<Record<EmojiId, [fur: string, tummy: string]>> = {
  mouse: ['#CDC4D6', '#F1ECF6'],
  cat: ['#FFB02E', '#FFE3AE'],
  dog: ['#E9BC7C', '#FFF1DA'],
  rabbit: ['#CDC4D6', '#F6F1FA'],
  bear: ['#A56953', '#E0B49F'],
  pig: ['#FF8687', '#FFC9C6'],
  fox: ['#FF822D', '#FFE4B8'],
  frog: ['#00C765', '#FCD53F'],
  monkey: ['#7D4533', '#E8AE9C'],
  lion: ['#F59F2B', '#FFE0A6'],
}

/** A friend: the face from the picture library on a small body that is all ours. */
export function Friend({ id, className = '' }: { id: EmojiId; className?: string }) {
  const [fur, tummy] = FUR[id] ?? ['#FFB02E', '#FFE3AE']
  const whole = !FUR[id]
  return (
    <span
      className={`hide-friend ${whole ? 'whole' : ''} ${className}`}
      style={{ '--fur': fur } as CSSProperties}
      aria-hidden="true"
    >
      {!whole && (
        <>
          <i className="hide-arm left" />
          <i className="hide-arm right" />
          <svg viewBox="0 0 34 24" className="hide-tummy">
            <ellipse cx={11.5} cy={20.5} rx={5} ry={3} fill={fur} />
            <ellipse cx={22.5} cy={20.5} rx={5} ry={3} fill={fur} />
            <path d="M17 0C25 0 27.500 8 27 13C26.500 19 23 21 17 21S7.500 19 7 13C6.500 8 9 0 17 0z" fill={fur} />
            <ellipse cx={17} cy={12.5} rx={6} ry={7} fill={tummy} />
          </svg>
        </>
      )}
      <img className="hide-head" src={emojiUrl(id)} alt="" draggable={false} />
    </span>
  )
}

/** The spots of the pattern, all well inside the cloth. */
const PRINT = [
  [20, 9.5],
  [13.5, 14.5],
  [26.5, 14.5],
  [20, 18.5],
  [9.5, 21.5],
  [30.5, 21.5],
  [15, 25],
  [25, 25],
  [7.5, 29],
  [20, 30],
  [32.5, 29],
] as const

const SHAPES: Record<Exclude<Motif, 'stripes' | 'checks'>, string> = {
  dots: 'M-1.700 0a1.700 1.700 0 1 0 3.400 0a1.700 1.700 0 1 0-3.400 0z',
  stars: 'M0-2.500l.750 1.650 1.800.200-1.300 1.250.350 1.800-1.600-.900-1.600.900.350-1.800-1.300-1.250 1.800-.200z',
  hearts:
    'M0 2.100C-3.200 0-2.900-2.600-1.350-2.600-.500-2.600 0-1.900 0-1.500 0-1.900.500-2.600 1.350-2.600 2.900-2.600 3.200 0 0 2.100z',
  leaves: 'M-2 2q-.500-4 3.600-4.600q.600 4.400-3.600 4.600z',
}

const DOME =
  'M3.500 31C3 22 6 15 9.500 10.500C12.500 5 17 3 21 3.600C27 4 30 8.500 31.500 12.500C35 18 37 24 36.500 31' +
  'q-2.750 3.700-5.500 0t-5.500 0t-5.500 0t-5.500 0t-5.500 0t-5.500 0z'

/** A cloth with somebody, or something, under it. */
export function Cover({ cloth }: { cloth: Cloth }) {
  return (
    <svg viewBox="0 0 40 35" className="hide-cloth" aria-hidden="true" focusable="false">
      <path d={DOME} fill={cloth.main} />
      {cloth.motif === 'stripes' ? (
        <path
          d="M14 6.500C9.500 14 8.300 23 8.700 32.500M20 4.200C18 13 18 23 18.500 32M26 6.200C28.500 14 29 23 28.600 32.300M31.500 13C34 20 34.500 26 34 32"
          fill="none"
          stroke={cloth.light}
          strokeWidth={2.8}
        />
      ) : cloth.motif === 'checks' ? (
        <path
          d="M14 6.500C9.500 14 8.300 23 8.700 32.500M20 4.200C18 13 18 23 18.500 32M26 6.200C28.500 14 29 23 28.600 32.300M10.500 10q9.500 3 19.500 0M6.500 17q13.500 4 27 0M4.500 24.500q15.500 4 31 0"
          fill="none"
          stroke={cloth.light}
          strokeWidth={2}
          opacity={0.8}
        />
      ) : (
        PRINT.map(([x, y], i) => (
          <path
            key={i}
            d={SHAPES[cloth.motif as keyof typeof SHAPES]}
            transform={`translate(${x} ${y})`}
            fill={cloth.light}
          />
        ))
      )}
      <path
        d="M12 14Q8.500 22 8.700 30.500M21.500 12Q23 21 21 30.500M30 15.500Q33 22 32 30"
        fill="none"
        stroke={cloth.dark}
        strokeWidth={1.3}
        strokeLinecap="round"
        opacity={0.5}
      />
      <path
        d="M4.500 30.200q2.400 3.600 5 .800t5.500 0t5.500 0t5.500 0t5.500 0t4.800-.500"
        fill="none"
        stroke={cloth.dark}
        strokeWidth={1.2}
        strokeLinecap="round"
        opacity={0.55}
      />
      <path
        d="M13 9.500Q15.500 6.300 19 6"
        fill="none"
        stroke="#fff"
        strokeWidth={1.6}
        strokeLinecap="round"
        opacity={0.6}
      />
    </svg>
  )
}

/** What hides somebody up in the air. */
export function Cloud() {
  return (
    <svg viewBox="0 0 40 35" className="hide-cloth" aria-hidden="true" focusable="false">
      <path
        d="M9 32Q2 32 2 25.500T9 18.500Q8 11 15.500 10.500Q19 4.500 25.500 7.500Q31 9.500 31 16Q38 16 38 24T31 32z"
        fill="#C9DDF6"
      />
      <path
        d="M10 29.500Q4 29.500 4 24.500T10.500 19.500Q9.500 12.500 16 12Q19.500 6.500 25 9.300Q29.500 11 29.500 17.500Q36 17.500 36 23.500T30 29.500z"
        fill="#fff"
      />
      <path
        d="M14 17.500Q17 13.500 21 14.500M24 20q3-2 6 0"
        fill="none"
        stroke="#DCE9FA"
        strokeWidth={1.7}
        strokeLinecap="round"
      />
    </svg>
  )
}

/**
 * Her own two hands as she sees them from behind, up in the corners where left and right matter: one finger up beside
 * the thumb, the other three folded. So the left one makes an L. It is drawn on it, and that hand wears a ribbon.
 */
export function SideHand({ side }: { side: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 60 60" className="hide-side-hand" aria-hidden="true" focusable="false">
      <g transform={side === 'right' ? 'translate(60 0) scale(-1 1)' : undefined}>
        <path
          d="M15 56V46Q6.500 40.500 6.500 33V31.500a3.400 3.400 0 0 1 6.800-1.200V29a3.400 3.400 0 0 1 6.800 0V28a3.400 3.400 0 0 1 6.800 0V8.500a4.400 4.400 0 0 1 8.800 0V26.500q.300 2.300 2.800 2.300H52a4.500 4.500 0 0 1 0 9H41Q39 43.500 34 46.500V56z"
          fill="#F7C9A0"
          stroke="#D99B6C"
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        <path
          d="M13.300 31v6.500M20.100 29.500v7.500M26.900 28.500v7.500"
          fill="none"
          stroke="#D99B6C"
          strokeWidth={1.8}
          strokeLinecap="round"
        />
        {side === 'left' && (
          <>
            <path
              d="M31.300 9.500V33.300H51.500"
              fill="none"
              stroke="#E8584F"
              strokeWidth={3.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M14 49h21v5.500H14z" fill="#E8584F" />
            <path
              d="M24.500 51.700L12.500 45q-3 6.700 0 13.400zM24.500 51.700l12-6.700q3 6.700 0 13.400z"
              fill="#E8584F"
              stroke="#BF3D38"
              strokeWidth={1}
              strokeLinejoin="round"
            />
            <circle cx={24.5} cy={51.7} r={3.4} fill="#BF3D38" />
          </>
        )}
      </g>
    </svg>
  )
}
