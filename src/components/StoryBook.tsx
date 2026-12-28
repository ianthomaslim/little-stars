/** Story Time's book: a page with its picture and its words, the small pages that blow about, and the faces to choose from. */
import { emojiUrl } from '../data/emoji'
import type { BookPage, Feeling } from '../data/books'
import { sentencesOf } from '../games/story'
import { stuckAt } from '../lib/scene'
import { Scenery } from './Scenery'
import { SmallScene } from './SmallScene'

/** The picture of a page. On the open page everybody does what the story says; the small ones keep still. */
export function PagePicture({ page, still = false }: { page: BookPage; still?: boolean }) {
  if (still) return <SmallScene place={page.place} placed={page.cast} />
  return (
    <span className="scenery-box">
      <Scenery place={page.place} />
      {page.cast.map((one) => (
        <span key={one.id} className="stuck" style={stuckAt(one)}>
          <span className={`stuck-art book-${one.act ?? 'still'}`}>
            <img className={one.flip ? 'flipped' : ''} src={emojiUrl(one.id)} alt="" draggable={false} />
          </span>
        </span>
      ))}
    </span>
  )
}

/** The open book. `reading` is the sentence being read aloud; tapping the words reads them again. */
export function OpenPage({ page, reading, onHear }: { page: BookPage; reading: number | null; onHear: () => void }) {
  return (
    <div className="book-open">
      <PagePicture page={page} />
      <button className="book-words" onClick={onHear}>
        {sentencesOf(page.text).map((sentence, i) => (
          <span key={i} className={reading === i ? 'now' : ''}>
            {`${sentence} `}
          </span>
        ))}
      </button>
    </div>
  )
}

/** A face for a feeling, drawn large and plain so that the brows and the mouth say it. */
export function FeelingFace({ feeling }: { feeling: Feeling }) {
  const eye = '#3a2a55'
  const eyes = (r: number, y = 44) => (
    <g fill={eye}>
      <circle cx={34} cy={y} r={r} />
      <circle cx={66} cy={y} r={r} />
    </g>
  )
  const line = { fill: 'none', stroke: eye, strokeWidth: 5, strokeLinecap: 'round' as const }
  const parts = {
    happy: (
      <>
        <path d="M27 45q7-9 14 0M59 45q7-9 14 0" {...line} />
        <path d="M28 60q22 28 44 0z" fill={eye} />
        <path d="M39 71q11-7 22 0-11 8-22 0z" fill="#ff7f9b" />
        <circle cx={20} cy={58} r={6} fill="#ffa07a" opacity={0.8} />
        <circle cx={80} cy={58} r={6} fill="#ffa07a" opacity={0.8} />
      </>
    ),
    sad: (
      <>
        {eyes(5, 48)}
        <path d="M24 38l14-7M76 38l-14-7" {...line} />
        <path d="M34 74q16-15 32 0" {...line} />
        <path d="M70 55q8 12 0 15-8-3 0-15z" fill="#58b7f0" />
      </>
    ),
    angry: (
      <>
        {eyes(5.5, 48)}
        <path d="M24 32l17 9M76 32l-17 9" {...line} strokeWidth={6} />
        <path d="M32 72h36" {...line} strokeWidth={6} />
        <path d="M41 67v10M50 67v10M59 67v10" {...line} strokeWidth={3} />
      </>
    ),
    scared: (
      <>
        <circle cx={34} cy={45} r={10} fill="#fff" />
        <circle cx={66} cy={45} r={10} fill="#fff" />
        {eyes(4, 45)}
        <path d="M23 29q8-6 16-3M77 29q-8-6-16-3" {...line} strokeWidth={4} />
        <path d="M31 73l6-6 6 6 7-6 7 6 6-6 6 6" {...line} strokeWidth={4.5} strokeLinejoin="round" />
      </>
    ),
    surprised: (
      <>
        <circle cx={34} cy={45} r={10} fill="#fff" />
        <circle cx={66} cy={45} r={10} fill="#fff" />
        {eyes(6, 45)}
        <path d="M25 27q9-9 18 0M57 27q9-9 18 0" {...line} strokeWidth={4.5} />
        <ellipse cx={50} cy={73} rx={8} ry={11} fill={eye} />
      </>
    ),
    sleepy: (
      <>
        <path d="M26 46q8 8 16 0M58 46q8 8 16 0" {...line} />
        <ellipse cx={50} cy={69} rx={7} ry={6} fill={eye} />
        <path
          d="M76 12h13l-13 14h13M66 2h8l-8 9h8"
          fill="none"
          stroke="#6a63c9"
          strokeWidth={4}
          strokeLinejoin="round"
        />
      </>
    ),
  }
  const skin = {
    happy: '#ffd54a',
    sad: '#a9cdf2',
    angry: '#ff8a73',
    scared: '#c9b6f0',
    surprised: '#ffd54a',
    sleepy: '#bfe0c2',
  }
  return (
    <svg className="feeling" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx={50} cy={52} r={44} fill={skin[feeling]} />
      {parts[feeling]}
    </svg>
  )
}
