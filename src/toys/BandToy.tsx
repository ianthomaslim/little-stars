/**
 * The Animal Band. Six animals sit on the stage, and each one she taps joins in, always in time and always in tune
 * with the others. She plays along on eight bars, on four instruments, with a finger or with all of them. The parrot
 * plays her own tune back to her. With a song chosen, a star shows which bar comes next, as fast or as slowly as she
 * likes, and at the end the whole song is played for her.
 */
import { useRef, useState, type PointerEvent } from 'react'
import { Icon } from '../components/Icon'
import { Mascot } from '../components/Mascot'
import { TopBar } from '../components/TopBar'
import { emojiUrl, type EmojiId } from '../data/emoji'
import { useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { useSay } from '../lib/talk'
import {
  Band,
  BARS,
  INSTRUMENTS,
  lineAt,
  notesOf,
  PLAYERS,
  SONGS,
  strike,
  type Instrument,
  type Player,
  type Song,
} from './band'
import { keepToy, loadToy } from './keep'
import type { ToyProps } from './types'
import { BAND_SAYS, INSTRUMENT_NAMES } from './words'
import '../styles/band.css'
import { holdOn } from '../lib/hold'

/** The bars and the notes on the sheet have the colours of the bells that schools use. */
const COLOURS = ['#e8394a', '#f58220', '#f2c500', '#7fb928', '#12a37f', '#3b7de0', '#8b55c8', '#e8394a']
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
const colourOf = (step: number) => COLOURS[(((step - 1) % 7) + 7) % 7]
const letterOf = (step: number) => LETTERS[(((step - 1) % 7) + 7) % 7]

/** What each of them holds. The bird needs nothing: it whistles. */
const HOLDS: Record<Player, EmojiId | 'cymbals' | 'maracas' | 'notes'> = {
  elephant: 'drum',
  monkey: 'cymbals',
  frog: 'maracas',
  bear: 'violin',
  cat: 'guitar',
  bird: 'notes',
}

const SONG_PICTURES: Record<string, EmojiId> = {
  twinkle: 'star',
  lamb: 'sheep',
  boat: 'sailboat',
  bridge: 'castle',
  farm: 'cow',
  bus: 'bus',
  tigers: 'tiger',
  jingle: 'bell',
  joy: 'sun',
  birthday: 'cake',
  jasmine: 'blossom',
}

/** The parrot learns what was played after the last pause as long as this, and at most so many notes. */
const PAUSE_MS = 3500
const LEARNS = 80
/** Held down, the angklung goes on shaking. */
const SHAKE_MS = 430

function Held({ what }: { what: 'cymbals' | 'maracas' | 'notes' }) {
  return (
    <svg className="band-held" viewBox="0 0 40 40" aria-hidden="true">
      {what === 'cymbals' && (
        <g fill="#f4b41a" stroke="#b97f00" strokeWidth={1.6}>
          <ellipse cx={12} cy={21} rx={6} ry={15} transform="rotate(-14 12 21)" />
          <ellipse cx={28} cy={21} rx={6} ry={15} transform="rotate(14 28 21)" />
          <circle cx={11} cy={21} r={2.4} fill="#b97f00" />
          <circle cx={29} cy={21} r={2.4} fill="#b97f00" />
        </g>
      )}
      {what === 'maracas' && (
        <g strokeLinecap="round" strokeWidth={4}>
          <path d="M14 20 19 37M27 20 22 37" stroke="#8a5a2b" />
          <ellipse cx={11} cy={12} rx={8} ry={10} fill="#e8394a" transform="rotate(-16 11 12)" />
          <ellipse cx={30} cy={12} rx={8} ry={10} fill="#2f8fe0" transform="rotate(16 30 12)" />
          <path d="M4.5 11.5 17 8M23 8l12.5 3.5" stroke="#fff" strokeWidth={2.4} />
        </g>
      )}
      {what === 'notes' && (
        <g fill="#7a4fc0" stroke="#7a4fc0" strokeWidth={2.4}>
          <ellipse cx={9} cy={30} rx={5} ry={3.8} transform="rotate(-20 9 30)" />
          <ellipse cx={26} cy={26} rx={5} ry={3.8} transform="rotate(-20 26 26)" />
          <path d="M13.5 29V10l17-4v19" fill="none" />
        </g>
      )}
    </svg>
  )
}

function InstrumentArt({ id }: { id: Instrument }) {
  return (
    <svg viewBox="0 0 32 24" aria-hidden="true">
      {id === 'xylophone' &&
        ['#e8394a', '#f2c500', '#12a37f', '#3b7de0'].map((c, i) => (
          <rect key={c} x={3 + i * 7} y={2 + i * 1.5} width={5.5} height={20 - i * 3} rx={2} fill={c} />
        ))}
      {id === 'gamelan' && (
        <>
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={4 + i * 6.3}
              y={5}
              width={5}
              height={10}
              rx={1.5}
              fill="#e9b83a"
              stroke="#a87708"
              strokeWidth={0.8}
            />
          ))}
          <path d="M2 17h28l-2.5 5h-23z" fill="#a3262e" />
        </>
      )}
      {id === 'angklung' && (
        <g fill="none" stroke="#a8763c" strokeWidth={1.8}>
          <path d="M4 3h24M4 21h24M5 3v18M27 3v18" stroke="#7c5426" />
          {[9.5, 16, 22.5].map((x, i) => (
            <rect key={x} x={x - 2} y={5 + i * 2} width={4} height={13 - i * 2} rx={1.8} fill="#f0cf8e" />
          ))}
        </g>
      )}
      {id === 'piano' && (
        <>
          <rect x={3} y={3} width={26} height={18} rx={2.5} fill="#fff" stroke="#2b2a4c" strokeWidth={1.5} />
          <path d="M11.6 3.5v17M20.3 3.5v17" stroke="#2b2a4c" />
          <path d="M9.3 3h4.6v10H9.3zM18 3h4.6v10H18z" fill="#2b2a4c" />
        </>
      )}
    </svg>
  )
}

type Guided = { song: Song; at: number; playing: boolean }

export function BandToy({ onBack }: ToyProps) {
  const [on, setOn] = useState<Player[]>([])
  const [instrument, setInstrument] = useState<Instrument>(() => {
    const kept = (loadToy('band') as { instrument?: Instrument } | null)?.instrument
    return kept && INSTRUMENTS.includes(kept) ? kept : 'xylophone'
  })
  const [choosing, setChoosing] = useState(false)
  const [guided, setGuided] = useState<Guided | null>(null)
  const { say, talking, caption } = useSay()
  const later = useLater()
  const seats = useRef(new Map<Player, HTMLElement>())
  const bars = useRef<HTMLDivElement>(null)
  const parrot = useRef<HTMLButtonElement>(null)
  const band = useRef<Band>(null)
  const now = useRef({
    /** What she played last: which note, and when. */
    tune: [] as { step: number; at: number }[],
    fingers: new Map<number, { bar: number; shaking?: ReturnType<typeof setInterval> }>(),
    /** Goes up when whatever is being played for her has to stop. */
    turn: 0,
  })
  const from = guided?.song.from ?? 1
  const notes = guided ? notesOf(guided.song) : []
  const next = guided && !guided.playing ? notes[guided.at]?.[0] : undefined

  useMount(() => {
    const { fingers } = now.current
    band.current = new Band((player, ms) =>
      later(() => {
        const seat = seats.current.get(player)
        seat?.firstElementChild?.animate?.(
          [{ transform: 'none' }, { transform: 'translateY(-9%) scale(1.05, 0.96)' }, { transform: 'none' }],
          { duration: 240, easing: 'ease-out' },
        )
      }, ms),
    )
    void say(BAND_SAYS.how)
    return () => {
      band.current?.stop()
      fingers.forEach(({ shaking }) => clearInterval(shaking))
    }
  })

  const join = (player: Player) => {
    unlockAudio()
    band.current?.toggle(player)
    setOn([...(band.current?.playing ?? [])])
  }

  /** A bar lights up and bounces. */
  const light = (bar: number) => {
    bars.current?.children[bar]?.animate?.(
      [
        { transform: 'none', filter: 'none' },
        { transform: 'translateY(4%) scaleY(0.97)', filter: 'brightness(1.35)' },
        { transform: 'none', filter: 'none' },
      ],
      { duration: 260, easing: 'ease-out' },
    )
  }

  /** Somebody else plays: the parrot, or the band when the song is done. */
  const perform = (
    played: { step: number; at: number }[],
    base: number,
    end: () => void,
    each?: (i: number) => void,
  ) => {
    const mine = ++now.current.turn
    const still = () => now.current.turn === mine
    played.forEach(({ step, at }, i) =>
      later(() => {
        if (!still()) return
        strike(instrument, step)
        light(step - base)
        each?.(i)
      }, at),
    )
    later(() => still() && end(), (played[played.length - 1]?.at ?? 0) + 900)
  }

  const hit = (bar: number) => {
    const s = now.current
    const step = from + bar
    s.turn++
    strike(instrument, step)
    light(bar)
    const at = performance.now()
    const last = s.tune[s.tune.length - 1]
    if (last && at - last.at > PAUSE_MS) s.tune = []
    s.tune = [...s.tune, { step, at }].slice(-LEARNS)
    // The band stops when she plays into it: then the song is over, and what she plays is hers again.
    if (guided?.playing) setGuided(null)
    if (!guided || guided.playing || step !== next) return
    const { song } = guided
    if (guided.at + 1 < notes.length) {
      setGuided({ ...guided, at: guided.at + 1 })
      return
    }
    // The last note of the song: now she hears all of it.
    setGuided({ song, at: 0, playing: true })
    void say(BAND_SAYS.done, true).then(() => {
      let t = 400
      const whole = notes.map(([note, beats]) => {
        const at = t
        t += beats * song.beat * 1000
        return { step: note, at }
      })
      perform(
        whole,
        song.from,
        () => {
          sfx.win()
          setGuided(null)
        },
        (i) => setGuided((g) => (g?.playing ? { ...g, at: i } : g)),
      )
    })
  }

  const barAt = (event: PointerEvent): number => {
    const box = bars.current!.getBoundingClientRect()
    return Math.max(0, Math.min(BARS - 1, Math.floor(((event.clientX - box.left) / box.width) * BARS)))
  }

  const press = (pointer: number, bar: number) => {
    const { fingers } = now.current
    clearInterval(fingers.get(pointer)?.shaking)
    fingers.set(pointer, {
      bar,
      shaking: instrument === 'angklung' ? setInterval(() => strike(instrument, from + bar), SHAKE_MS) : undefined,
    })
    hit(bar)
  }

  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    unlockAudio()
    holdOn(event.currentTarget, event.pointerId)
    press(event.pointerId, barAt(event))
  }
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const finger = now.current.fingers.get(event.pointerId)
    const bar = finger ? barAt(event) : -1
    // Sliding over the bars plays each in passing.
    if (finger && finger.bar !== bar) press(event.pointerId, bar)
  }
  const up = (event: PointerEvent<HTMLDivElement>) => {
    const { fingers } = now.current
    clearInterval(fingers.get(event.pointerId)?.shaking)
    fingers.delete(event.pointerId)
  }

  const echo = () => {
    unlockAudio()
    const { tune } = now.current
    parrot.current?.firstElementChild?.animate?.(
      [{ transform: 'none' }, { transform: 'rotate(-12deg) scale(1.1)' }, { transform: 'none' }],
      { duration: 400 },
    )
    if (tune.length === 0) {
      void say(BAND_SAYS.parrot, true)
      return
    }
    const start = tune[0].at - 250
    perform(
      tune.map(({ step, at }) => ({ step, at: at - start })),
      from,
      () => {},
    )
  }

  const take = (id: Instrument) => {
    unlockAudio()
    setInstrument(id)
    keepToy('band', { instrument: id })
    strike(id, from + 4)
    void say(INSTRUMENT_NAMES[id])
  }

  const begin = (song: Song) => {
    unlockAudio()
    now.current.turn++
    now.current.tune = []
    // The others have a rest: their chords belong to another tune.
    band.current?.stop()
    setOn([])
    setChoosing(false)
    setGuided({ song, at: 0, playing: false })
    void say(`${song.name}. ${BAND_SAYS.follow}`)
  }

  const quit = () => {
    now.current.turn++
    setGuided(null)
  }

  // The line of the song she is in, as coloured notes, and which note of the song it begins with.
  const lineNow = guided ? lineAt(guided.song, guided.at) : null

  return (
    <div className="screen band">
      <TopBar
        back
        onHome={onBack}
        prompt={guided ? guided.song.name : 'Animal band'}
        caption={caption}
        talking={talking}
        onReplay={() => {
          unlockAudio()
          void say(guided ? `${guided.song.name}. ${BAND_SAYS.follow}` : BAND_SAYS.how)
        }}
      >
        <button
          className={`round-btn at-end band-song ${guided ? 'on' : ''}`}
          onClick={() => {
            unlockAudio()
            if (guided) {
              quit()
              return
            }
            sfx.tap()
            setChoosing(true)
            void say(BAND_SAYS.which)
          }}
          aria-label={guided ? 'Stop the song' : 'Songs'}
        >
          <Icon name={guided ? 'close' : 'music'} />
        </button>
      </TopBar>
      <main className="band-stage">
        {guided && lineNow ? (
          <div className="band-sheet" aria-hidden="true">
            <Mascot mood="cheer" />
            <div className="band-notes">
              {lineNow.notes.map(([step], i) => (
                <i
                  key={`${lineNow.first}-${i}`}
                  className={lineNow.first + i === guided.at ? 'now' : lineNow.first + i < guided.at ? 'past' : ''}
                  style={{ background: colourOf(step), ['--high' as string]: (step - from) / (BARS - 1) }}
                >
                  {letterOf(step)}
                </i>
              ))}
            </div>
          </div>
        ) : (
          PLAYERS.map((player) => {
            const held = HOLDS[player]
            return (
              <button
                key={player}
                ref={(el) => {
                  if (el) seats.current.set(player, el)
                  else seats.current.delete(player)
                }}
                className={`band-seat ${on.includes(player) ? 'on' : ''}`}
                onClick={() => join(player)}
                aria-label={player}
                aria-pressed={on.includes(player)}
              >
                <span className="band-animal">
                  <img src={emojiUrl(player)} alt="" draggable={false} />
                  {held === 'cymbals' || held === 'maracas' || held === 'notes' ? (
                    <Held what={held} />
                  ) : (
                    <img className={`band-held ${held}`} src={emojiUrl(held)} alt="" draggable={false} />
                  )}
                </span>
              </button>
            )
          })
        )}
      </main>
      <div className="band-tools" role="group" aria-label="Instruments">
        {INSTRUMENTS.map((id) => (
          <button
            key={id}
            className={`band-pick ${instrument === id ? 'on' : ''}`}
            onClick={() => take(id)}
            aria-label={INSTRUMENT_NAMES[id]}
            aria-pressed={instrument === id}
          >
            <InstrumentArt id={id} />
          </button>
        ))}
        <button className="band-pick band-parrot" ref={parrot} onClick={echo} aria-label="The parrot plays it too">
          <img src={emojiUrl('parrot')} alt="" draggable={false} />
        </button>
      </div>
      <div
        className={`band-bars ${instrument}`}
        ref={bars}
        role="group"
        aria-label={INSTRUMENT_NAMES[instrument]}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {Array.from({ length: BARS }, (_, i) => {
          const step = from + i
          return (
            <button
              key={i}
              className={`band-bar ${step === next ? 'next' : ''}`}
              style={{ ['--bar' as string]: colourOf(step), ['--short' as string]: i / (BARS - 1) }}
              // With a keyboard; a finger is seen to above.
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') hit(i)
              }}
              aria-label={letterOf(step)}
            >
              <span>{letterOf(step)}</span>
              {step === next && <Mascot className="band-star" />}
            </button>
          )
        })}
      </div>
      {choosing && (
        <div className="band-songs" role="dialog" aria-label="Songs">
          <TopBar
            back
            onHome={() => setChoosing(false)}
            prompt={BAND_SAYS.which}
            onReplay={() => void say(BAND_SAYS.which)}
          />
          <div className="band-list">
            {SONGS.map((song) => (
              <button key={song.id} onClick={() => begin(song)}>
                <img src={emojiUrl(SONG_PICTURES[song.id])} alt="" draggable={false} />
                <span>{song.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
