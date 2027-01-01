/** The television set with the studio in it: the panda, the guest, the curtain, and what is on the air. */
import type { CSSProperties, ReactNode } from 'react'
import { Look } from '../Look'
import { Icon } from '../Icon'
import type { Card, TvKind, TvTask } from '../../games/tv'
import { Performer } from './Performer'
import type { Act } from './noises'
import type { Show, Talk } from './useShow'

/** The colours of the wall, kind by kind. */
const WALLS: Record<TvKind, [light: string, dark: string]> = {
  who: ['#FFD9A8', '#FFC480'],
  like: ['#FFD3DC', '#FFBBC9'],
  age: ['#CFE9FF', '#B3DAFB'],
  can: ['#DCD2FF', '#C6B6FB'],
  family: ['#FFE9BD', '#FFDB97'],
  have: ['#CFF0D8', '#B2E4BF'],
  not: ['#FFDCCB', '#FFC7AE'],
  answer: ['#C9EEF0', '#A9E0E4'],
  riddle: ['#C5CCF7', '#AAB4F0'],
  me: ['#FFE48F', '#FFD45E'],
}

const RAYS = Array.from({ length: 12 }, (_, i) => {
  const at = (turn: number) => `${50 + 140 * Math.cos(turn)} ${62 + 140 * Math.sin(turn)}`
  return `M50 62L${at((i * Math.PI) / 6)}L${at(((i + 0.5) * Math.PI) / 6)}Z`
}).join('')

/** What hangs on the wall. */
function Decoration({ kind }: { kind: TvKind }) {
  if (kind === 'age' || kind === 'me' || kind === 'have')
    return (
      <g>
        <path d="M0 12Q25 24 50 13T100 12" fill="none" stroke="#ffffffcc" strokeWidth={0.8} />
        {[6, 18, 30, 42, 56, 68, 80, 92].map((x, i) => (
          <path
            key={x}
            d={`M${x - 4} ${[15, 18, 18, 15.5, 11, 9.5, 9.5, 11][i]}h8l-4 8Z`}
            fill={['#E5484D', '#FFC94A', '#3E9BE0', '#45B36B'][i % 4]}
          />
        ))}
      </g>
    )
  if (kind === 'like' || kind === 'not')
    return (
      <g fill="#fff" opacity={0.55}>
        {[
          [12, 20, 1],
          [34, 11, 0.7],
          [66, 13, 0.8],
          [88, 22, 1],
          [50, 24, 0.55],
        ].map(([x, y, s]) => (
          <path
            key={x}
            transform={`translate(${x} ${y}) scale(${s})`}
            d="M0 7C-9 1 -7 -7 -3 -7C-1 -7 0 -5 0 -4C0 -5 1 -7 3 -7C7 -7 9 1 0 7Z"
          />
        ))}
      </g>
    )
  if (kind === 'can')
    return (
      <g opacity={0.5} fill="#fff">
        <path d="M18 0L4 78H34ZM82 0L66 78H96Z" opacity={0.55} />
        {[10, 26, 42, 58, 74, 90].map((x, i) => (
          <circle key={x} cx={x} cy={i % 2 ? 9 : 16} r={2.2} />
        ))}
      </g>
    )
  return (
    <g fill="#fff" opacity={0.5}>
      {[
        [10, 16, 1],
        [30, 9, 0.7],
        [52, 15, 0.9],
        [72, 8, 0.7],
        [90, 17, 1],
      ].map(([x, y, s]) => (
        <path
          key={x}
          transform={`translate(${x} ${y}) scale(${s})`}
          d="M0 -5L1.5 -1.6L5 -1.3L2.3 1L3.2 4.6L0 2.6L-3.2 4.6L-2.3 1L-5 -1.3L-1.5 -1.6Z"
        />
      ))}
    </g>
  )
}

/** The set around it: a box with two feelers, two knobs, and a lamp that is red while somebody is on the air. */
export function Television({ kind, onAir, children }: { kind: TvKind; onAir: boolean; children: ReactNode }) {
  const [light, dark] = WALLS[kind]
  return (
    <section className={`tv-set ${onAir ? 'on-air' : ''}`}>
      <svg className="tv-feelers" viewBox="0 0 100 30" aria-hidden="true" focusable="false">
        <path d="M48 30L24 5M52 30L78 3" stroke="#5B4636" strokeWidth={2.4} strokeLinecap="round" />
        <circle cx={24} cy={5} r={3.6} fill="#E5484D" />
        <circle cx={78} cy={4} r={3.6} fill="#FFC94A" />
        <path d="M36 30Q50 18 64 30Z" fill="#5B4636" />
      </svg>
      <div className="tv-case">
        <div className="tv-screen">
          <svg
            className="tv-wall"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <rect width={100} height={100} fill={light} />
            <path d={RAYS} fill={dark} />
            <rect y={79} width={100} height={21} fill="#B5794A" />
            <path
              d="M0 79H100V81H0ZM14 81L6 100M34 81L30 100M54 81L54 100M74 81L78 100M92 81L100 100"
              fill="#9C6439"
              stroke="#9C6439"
              strokeWidth={0.5}
            />
          </svg>
          <svg
            className="tv-wall"
            viewBox="0 0 100 60"
            preserveAspectRatio="xMidYMin slice"
            aria-hidden="true"
            focusable="false"
          >
            <Decoration kind={kind} />
          </svg>
          {children}
        </div>
      </div>
      <div className="tv-panel" aria-hidden="true">
        <i />
        <i />
        <span className="tv-lamp">
          <b className="kai">直播</b>
        </span>
        <em />
      </div>
    </section>
  )
}

/** What is said, over the head of whoever says it. A tap says it again. */
function Bubble({ line, onHear }: { line: Talk | null; onHear: () => void }) {
  if (!line || line.who === 'star') return null
  const { who, hanzi, pinyin } = line
  return (
    <button
      className={`tv-bubble by-${who} ${hanzi.length > 8 ? 'long' : ''}`}
      onClick={onHear}
      aria-label={`${hanzi} ${pinyin}`}
    >
      <span key={hanzi}>
        <b className="kai">{hanzi}</b>
        <small className="kai">{pinyin}</small>
      </span>
      <i>
        <Icon name="speaker" />
      </i>
    </button>
  )
}

/** The cake on its stand. */
export function Cake({ candles, blown, children }: { candles: number; blown: boolean; children?: ReactNode }) {
  return (
    <span className={`tv-cake ${blown ? 'blown' : ''}`}>
      <span className="tv-candles" style={{ '--n': Math.max(candles, 6) } as CSSProperties}>
        {Array.from({ length: candles }, (_, i) => (
          <i key={i} className={`of-${i % 4}`} />
        ))}
      </span>
      <svg viewBox="0 0 120 74" aria-hidden="true" focusable="false">
        <path d="M44 62H76L82 74H38Z" fill="#D9DCEB" />
        <ellipse cx={60} cy={60} rx={58} ry={7} fill="#fff" stroke="#C9CCDD" strokeWidth={1.5} />
        <path d="M12 18V52Q12 60 60 60T108 52V18Z" fill="#F7B7C5" />
        <path d="M12 36Q36 44 60 42T108 36V46Q84 54 60 53T12 46Z" fill="#fff" opacity={0.75} />
        <ellipse cx={60} cy={17} rx={48} ry={11} fill="#FFF6E6" />
        <path
          d="M12 17V26Q16 33 21 26Q26 36 32 28Q38 38 45 30Q52 39 60 31Q68 39 75 30Q82 38 88 28Q94 36 99 26Q104 33 108 26V17Q100 27 60 28T12 17Z"
          fill="#FFF6E6"
        />
      </svg>
      {children}
    </span>
  )
}

/** Waves, notes, a rainbow: what belongs to what the guest can do. */
function Around({ act }: { act: Act }) {
  if (act === 'swim')
    return (
      <svg className="tv-water" viewBox="0 0 120 40" aria-hidden="true" focusable="false">
        <path d="M0 14Q10 4 20 14T40 14T60 14T80 14T100 14T120 14V40H0Z" fill="#3E9BE0" opacity={0.9} />
        <path d="M0 24Q10 16 20 24T40 24T60 24T80 24T100 24T120 24V40H0Z" fill="#7CC4F2" opacity={0.8} />
      </svg>
    )
  if (act === 'sleep')
    return (
      <span className="tv-zzz" aria-hidden="true">
        <b>z</b>
        <b>z</b>
        <b>z</b>
      </span>
    )
  if (act === 'sing' || act === 'dance')
    return (
      <span className="tv-notes" aria-hidden="true">
        {['♪', '♫', '♪', '♫'].map((note, i) => (
          <b key={i}>{note}</b>
        ))}
      </span>
    )
  if (act === 'paint' || act === 'write')
    return (
      <svg className="tv-easel" viewBox="0 0 80 96" aria-hidden="true" focusable="false">
        <path d="M26 60L14 95M54 60L66 95M40 62V90" stroke="#8F5C2B" strokeWidth={5} strokeLinecap="round" />
        <rect x={5} y={4} width={70} height={60} rx={3} fill="#fff" stroke="#8F5C2B" strokeWidth={4} />
        {act === 'paint' ? (
          <g fill="none" strokeWidth={5} className="tv-strokes">
            <path d="M16 52A24 24 0 0 1 64 52" stroke="#E5484D" pathLength={1} />
            <path d="M22 52A18 18 0 0 1 58 52" stroke="#FFC94A" pathLength={1} />
            <path d="M28 52A12 12 0 0 1 52 52" stroke="#3E9BE0" pathLength={1} />
          </g>
        ) : (
          <g fill="none" stroke="#2B2A4C" strokeWidth={5} strokeLinecap="round" className="tv-strokes">
            <path d="M40 14V56" pathLength={1} />
            <path d="M20 26H60" pathLength={1} />
            <path d="M39 28Q32 44 18 52M41 28Q48 44 62 52" pathLength={1} />
          </g>
        )}
      </svg>
    )
  return null
}

/** What she has put on the air: in the middle, under the lights. */
function OnStage({ task, show, slots }: { task: TvTask; show: Show; slots: (Card | null)[] }) {
  const { kind, candles } = task
  if (candles !== undefined) return <Cake candles={show.lit} blown={show.phase === 'act'} />
  if (kind === 'who' || kind === 'riddle' || kind === 'family') return null
  return (
    <span className={`tv-slots ${kind === 'not' ? 'two' : ''}`}>
      {slots.map((card, i) => (
        <span
          key={i}
          className={`tv-slot ${card ? 'full' : show.placed.length === i ? 'next' : ''} ${i === 1 ? 'no' : ''}`}
        >
          {card ? <CardArt card={card} /> : <b aria-hidden="true">{kind === 'not' ? '' : '?'}</b>}
          {kind === 'not' && <Heart crossed={i === 1} />}
        </span>
      ))}
    </span>
  )
}

export function Heart({ crossed }: { crossed: boolean }) {
  return (
    <svg className="tv-heart" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <circle cx={20} cy={20} r={18} fill="#fff" stroke={crossed ? '#8B89A6' : '#E5484D'} strokeWidth={3} />
      <path
        d="M20 31C8 23 10 12 15.5 12C18.5 12 20 14.5 20 16C20 14.5 21.5 12 24.5 12C30 12 32 23 20 31Z"
        fill={crossed ? '#B9B7CB' : '#E5484D'}
      />
      {crossed && <path d="M9 31L31 9" stroke="#3A3854" strokeWidth={4} strokeLinecap="round" />}
    </svg>
  )
}

/** The picture of a card: an age is a cake with that many candles. */
export function CardArt({ card }: { card: Card }) {
  if (card.look.with === 'candle')
    return (
      <span className="tv-age">
        <Cake candles={Math.min(card.count ?? 0, 10)} blown={false} />
        <b>{card.count}</b>
      </span>
    )
  return <Look look={card.look} className="tv-look" />
}

type Props = {
  task: TvTask
  show: Show
  /** The family album: who has been shown already. */
  album: readonly Card[]
}

export function Studio({ task, show, album }: Props) {
  const { kind, guest, cards, wants } = task
  const { phase, line, act, placed, chosen } = show
  const on = phase === 'act'
  const talks = (who: Talk['who']) => show.talking && line?.who === who
  const aired = (id: string) => cards.find((card) => card.id === id) ?? null
  const slots = kind === 'me' ? [chosen] : wants.map((_, i) => (placed[i] ? aired(placed[i]) : null))
  return (
    <Television kind={kind} onAir={on || phase === 'aloud'}>
      {kind === 'family' && <Album cards={album} now={placed[0] ? aired(placed[0]) : null} />}
      <span className={`tv-host ${talks('panda') ? 'talks' : ''} ${on ? 'happy' : ''}`}>
        <Performer who="panda" mike glad={on} />
      </span>
      <OnStage task={task} show={show} slots={slots} />
      <span
        className={`tv-guest ${kind === 'who' || kind === 'riddle' || kind === 'family' ? 'alone' : ''} ${talks('guest') ? 'talks' : ''} ${on ? `does-${act ?? 'hop'}` : ''}`}
      >
        <i className="tv-round" aria-hidden="true" />
        <Performer who={guest} glad={on && act !== 'sleep'} mike={phase === 'aloud'} />
        {on && act && <Around act={act} />}
      </span>
      {(kind === 'who' || kind === 'riddle') && (
        <span className={`tv-curtain ${on ? 'open' : ''}`} aria-hidden="true">
          <i />
          <i />
          <b className="tv-eyes">
            <u />
            <u />
          </b>
        </span>
      )}
      {phase === 'aloud' && (
        <span className="tv-levels" aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <i key={i} />
          ))}
        </span>
      )}
      {on && (
        <span className="tv-confetti" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} />
          ))}
        </span>
      )}
      <Bubble line={line} onHear={show.hear} />
    </Television>
  )
}

/** The pictures of the family on the wall, one more with every right answer. */
export function Album({ cards, now }: { cards: readonly Card[]; now: Card | null }) {
  const all = [...cards, ...(now && !cards.includes(now) ? [now] : [])]
  return (
    <span className="tv-album" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={all[i] ? 'full' : ''}>
          {all[i] && <CardArt card={all[i]} />}
        </span>
      ))}
    </span>
  )
}
