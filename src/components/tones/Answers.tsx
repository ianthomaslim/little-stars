/** What she answers with: the birds on their wire, two pictures, or a word written in four ways. And what is sung, above it. */
import type { Tone } from '../../data/tones'
import type { ToneTask } from '../../games/tones'
import { Hand } from '../Hand'
import { Icon } from '../Icon'
import { Look } from '../Look'
import { BirdArt } from './Bird'
import type { Song } from './useSong'

const NAME: Record<Tone, string> = {
  1: 'the bird that sings high and straight',
  2: 'the bird that climbs',
  3: 'the bird that dips',
  4: 'the bird that dives',
}
const shakes = (song: Song, id: string) => (song.shaken?.id === id ? `shaken shake-${song.shaken.n % 2}` : '')

export function Wire({ task, song }: { task: ToneTask; song: Song }) {
  return (
    <div className={`tone-wire has-${task.birds.length} ${song.asleep ? 'is-asleep' : ''}`}>
      {task.birds.map((tone) => (
        <button
          key={tone}
          className={`tone-bird ${song.birds.includes(tone) ? '' : 'not-yet'} ${song.away.includes(tone) ? 'is-away' : ''} ${song.glad ? 'is-glad' : ''} ${shakes(song, `bird-${tone}`)}`}
          aria-label={NAME[tone]}
          aria-disabled={song.asleep}
          onClick={() => song.call(tone)}
        >
          <svg viewBox="-2 -4 104 104" aria-hidden="true">
            <BirdArt tone={tone} open={song.glad} />
          </svg>
          {song.shown === tone && !song.away.includes(tone) && <Hand className="tone-hand" />}
        </button>
      ))}
    </div>
  )
}

export function Pictures({ task, song }: { task: ToneTask; song: Song }) {
  return (
    <div className={`tone-cards ${song.asleep && song.lit === null ? 'is-asleep' : ''}`}>
      {task.pictures!.map((word, i) => {
        const right = word.id === task.word!.id
        return (
          <button
            key={word.id}
            className={`tone-card ${song.lit === i ? 'is-lit' : ''} ${song.glad ? (right ? 'is-right' : 'is-left') : ''} ${shakes(song, `card-${i}`)}`}
            aria-label={word.means}
            aria-disabled={song.asleep}
            onClick={() => song.pickPicture(i)}
          >
            <Look look={word.look} />
            <span className="tone-name kai">{song.glad ? `${word.hanzi} ${word.pinyin}` : '\u200b'}</span>
            {song.coaching && right && <Hand className="tone-hand" />}
          </button>
        )
      })}
    </div>
  )
}

export function Written({ task, song }: { task: ToneTask; song: Song }) {
  return (
    <div className={`tone-cards is-written ${song.asleep ? 'is-asleep' : ''}`}>
      {task.written!.map((sung, i) => {
        const right = sung.tones[0] === task.tunes[0]
        return (
          <button
            key={sung.clip}
            className={`tone-card kai ${song.glad ? (right ? 'is-right' : 'is-left') : ''} ${shakes(song, `card-${i}`)}`}
            aria-disabled={song.asleep}
            onClick={() => song.pickWritten(i)}
          >
            {sung.marked[0]}
            {song.coaching && right && <Hand className="tone-hand" />}
          </button>
        )
      })}
    </div>
  )
}

/** What is sung, or has to be read: a picture, letters, or a bush with somebody in it. Tapping it sings it again. */
export function Asked({ task, song }: { task: ToneTask; song: Song }) {
  const { word, pictures, letters, by, row, kind } = task
  return (
    <button
      className={`tone-asked is-${kind} ${song.talking ? 'is-singing' : ''}`}
      onClick={song.hear}
      aria-label={letters && by === 'bird' ? row[0].marked[0] : 'Hear it again'}
    >
      {letters && by === 'bird' ? (
        <span className="tone-sign kai">{row[0].marked[0]}</span>
      ) : word && !pictures ? (
        <>
          <span className="tone-picture">
            <Look look={word.look} />
          </span>
          <span className="tone-name kai">{song.glad ? `${word.hanzi} ${word.pinyin}` : word.hanzi}</span>
        </>
      ) : (
        <Bush
          count={kind === 'choir' ? row.length : 1}
          lit={kind === 'choir' ? song.lit : null}
          done={kind === 'choir' ? song.found : 0}
        />
      )}
      <span className="tone-again">
        <Icon name="speaker" />
      </span>
    </button>
  )
}

const NOTE = 'M0 8V-7L8 -9.500V5.500'
function Bush({ count, lit, done }: { count: number; lit: number | null; done: number }) {
  return (
    <svg viewBox="0 0 120 84" className="tone-bush" aria-hidden="true">
      <path
        d="M14 78C0 70 2 50 16 48C12 32 30 22 42 30C48 14 74 12 80 30C94 22 110 34 104 48C120 52 120 72 106 78Z"
        fill="#4FAE58"
      />
      <path
        d="M22 78C12 72 14 58 26 57C24 44 40 38 48 46C54 34 72 34 76 47C88 42 98 50 94 60C106 62 106 74 98 78Z"
        fill="#6CC66F"
      />
      {count === 1 ? (
        <g fill="#2B2A4A">
          <g className="tone-eyes">
            <circle cx={50} cy={60} r={6.5} fill="#fff" />
            <circle cx={68} cy={60} r={6.5} fill="#fff" />
            <circle cx={51.5} cy={60} r={3.6} />
            <circle cx={69.5} cy={60} r={3.6} />
          </g>
        </g>
      ) : (
        Array.from({ length: count }, (_, i) => {
          const x = 60 + (i - (count - 1) / 2) * 21
          return (
            <g key={i} transform={`translate(${x} 60)`}>
              <g className={`tone-who ${lit === i ? 'is-lit' : ''}`}>
                <circle r={8.5} fill={i < done ? '#FFD24A' : '#fff'} />
                <circle cx={-3} cy={-1} r={1.9} fill="#2B2A4A" />
                <circle cx={3} cy={-1} r={1.9} fill="#2B2A4A" />
                {lit === i && <circle cy={4} r={2} fill="#E5484D" />}
              </g>
            </g>
          )
        })
      )}
      <g className="tone-notes" fill="none" stroke="#2B2A4A" strokeWidth={2.4} strokeLinejoin="round">
        {[
          [36, 20],
          [62, 8],
          [88, 19],
        ].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(.8)`}>
            <path d={NOTE} />
            <ellipse cx={-2.4} cy={8} rx={3} ry={2.2} fill="#2B2A4A" />
            <ellipse cx={5.6} cy={5.5} rx={3} ry={2.2} fill="#2B2A4A" />
          </g>
        ))}
      </g>
    </svg>
  )
}
