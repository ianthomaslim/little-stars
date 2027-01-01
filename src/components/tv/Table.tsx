/** What lies in front of the television: the pictures, the box of candles, or the words of her own sentence. */
import type { Card, TvTask } from '../../games/tv'
import { tilesOf } from '../../games/tv'
import { Hand } from '../Hand'
import { Icon } from '../Icon'
import { CardArt } from './Studio'
import type { Show } from './useShow'

const nameOf = ({ word, count, said }: Card) =>
  said ? `${said.hanzi} ${said.means}` : `${count ? `${count} ` : ''}${word.means}`

export function Table({ task, show }: { task: TvTask; show: Show }) {
  const { kind, cards, candles, about } = task
  const { phase, asleep, shown, shaken, lit, chosen, tiles, laid, placed } = show
  const shakes = (id: string) => (shaken?.id === id ? `shake-${shaken.n % 2}` : '')
  const nap = asleep ? 'asleep' : ''

  if (candles !== undefined)
    return (
      <section className={`tv-table for-candles ${nap}`}>
        <button className="tv-minus" onClick={() => show.light(-1)} disabled={lit === 0} aria-label="One candle less">
          <Icon name="minus" />
          {shown === 'less' && <Hand className="tv-hand" />}
        </button>
        <button className="tv-box" onClick={() => show.light(1)} aria-label="One more candle">
          <span aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <i key={i} className={`of-${i % 4}`} />
            ))}
          </span>
          <b aria-hidden="true">+1</b>
          {shown === 'more' && <Hand className="tv-hand" />}
        </button>
        <button className="tv-ready" onClick={show.serve} disabled={lit === 0} aria-label="The cake is ready">
          <Icon name="check" />
          {shown === 'ready' && <Hand className="tv-hand" />}
        </button>
      </section>
    )

  if (kind === 'me' && chosen && phase !== 'play') {
    const order = tilesOf(about, chosen)
    return (
      <section className={`tv-table for-words ${nap}`}>
        <div className="tv-line">
          {order.map((tile, i) => (
            <span key={i} className={i < laid ? 'full' : i === laid ? 'next' : ''}>
              {i < laid && <b className="kai">{tile.hanzi}</b>}
            </span>
          ))}
        </div>
        <div className="tv-words">
          {tiles.map((tile) => {
            const gone = order.slice(0, laid).includes(tile) || order.findIndex((o) => o.hanzi === tile.hanzi) < laid
            return (
              <button
                key={tile.hanzi}
                className={`tv-word ${gone ? 'gone' : ''} ${shakes(tile.hanzi)}`}
                onClick={() => show.lay(tile)}
                disabled={gone}
                aria-label={`${tile.hanzi} ${tile.pinyin}`}
              >
                <b className="kai">{tile.hanzi}</b>
                <small className="kai">{tile.pinyin}</small>
                {shown === tile.hanzi && <Hand className="tv-hand" />}
              </button>
            )
          })}
        </div>
      </section>
    )
  }

  return (
    <section className={`tv-table for-cards of-${cards.length} ${kind === 'answer' ? 'with-words' : ''} ${nap}`}>
      {cards.map((card) => (
        <button
          key={card.id}
          className={`tv-card ${placed.includes(card.id) ? 'gone' : ''} ${shakes(card.id)}`}
          onClick={() => show.choose(card)}
          disabled={placed.includes(card.id)}
          aria-label={nameOf(card)}
        >
          <CardArt card={card} />
          {kind === 'answer' && card.said && <b className="kai tv-says">{card.said.hanzi}</b>}
          {shown === card.id && <Hand className="tv-hand" />}
        </button>
      ))}
    </section>
  )
}
