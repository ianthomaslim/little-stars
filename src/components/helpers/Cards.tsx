/** What she answers with, below the street: helpers, tools, words, or what has happened. */
import type { ReactNode } from 'react'
import { picUrl, type Pic } from '../../data/helpers'
import { unlockAudio } from '../../lib/sfx'
import { Hand } from '../Hand'

export type Card = { pics?: readonly Pic[]; word?: string; label: string; mark?: ReactNode }
type Props = {
  cards: readonly Card[]
  look?: string
  asleep?: boolean
  right?: number | null
  wrong?: number | null
  lit?: number | null
  pointed?: number | null
  used?: readonly number[]
  onPick: (card: number) => void
}

export const Cards = ({ cards, look = '', asleep = false, right = null, used = [], ...of }: Props) => (
  <div className={`helper-cards ${look} ${asleep ? 'is-asleep' : ''}`}>
    {cards.map(({ pics, word, label, mark }, i) => (
      <button
        key={i}
        className={[
          'helper-card',
          pics ? '' : 'is-word',
          right === i ? 'is-right' : right !== null ? 'is-left' : '',
          of.wrong === i ? 'is-wrong' : '',
          of.lit === i ? 'is-lit' : '',
          used.includes(i) ? 'is-taken' : '',
        ].join(' ')}
        aria-label={label}
        aria-disabled={asleep}
        onClick={() => {
          unlockAudio()
          of.onPick(i)
        }}
      >
        {pics && (
          <span className={`helper-pics of-many-${pics.length}`}>
            {pics.map((pic, n) => (
              <img key={n} src={picUrl(pic)} alt="" draggable={false} />
            ))}
          </span>
        )}
        {word && <b>{word}</b>}
        {mark}
        {of.pointed === i && <Hand className="helper-hand" />}
      </button>
    ))}
  </div>
)
