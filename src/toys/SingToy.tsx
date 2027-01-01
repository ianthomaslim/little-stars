/**
 * Sing Along. The words of a song light up one syllable after the other, a star hops along on them, and the stage
 * shows what the song tells about. A line that is tapped is read aloud. With the microphone she hears herself afterwards: what
 * she sang is forgotten as soon as she leaves.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { noises } from '../components/tv/noises'
import { pinyinOf } from '../data/chinese'
import { emojiUrl } from '../data/emoji'
import { STAR } from '../components/starPath'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { audio, sfx, unlockAudio } from '../lib/sfx'
import { stopSpeaking } from '../lib/speech'
import { useClips, useSay } from '../lib/talk'
import { keepToy, loadToy } from './keep'
import { PER_SECOND, Tape, unpacked } from './tape'
import { clipOf, isSong, SONG_IDS, songOf, standingAt, sleeveOf, type Song, type SongId, type SungLine } from './songs'
import { Sleeve, SongStage, type Scene } from './SingArt'
import { Tune } from './tune'
import type { ToyProps } from './types'
import { SING_SAYS } from './words'
import '../styles/books.css'
import '../styles/sing.css'

export function SingToy({ onBack }: ToyProps) {
  const [song, setSong] = useState<SongId | null>(null)
  const [last, setLast] = useState<SongId | null>(() => {
    const kept = loadToy('sing') as { song?: unknown } | null
    return isSong(kept?.song) ? kept.song : null
  })
  const open = (id: SongId) => {
    unlockAudio()
    sfx.flip()
    setLast(id)
    keepToy('sing', { song: id })
    setSong(id)
  }
  const next = () => open(SONG_IDS[(SONG_IDS.indexOf(song!) + 1) % SONG_IDS.length])
  if (song) return <Singing key={song} song={songOf(song)} onBack={() => setSong(null)} onNext={next} />
  return <Records last={last} onOpen={open} onBack={onBack} />
}

function Records({ last, onOpen, onBack }: ToyProps & { last: SongId | null; onOpen: (id: SongId) => void }) {
  const { say, talking, caption } = useSay()
  useMount(() => void say(SING_SAYS.how))
  return (
    <div className="screen singing">
      <TopBar
        back
        onHome={onBack}
        prompt={SING_SAYS.how}
        caption={caption}
        talking={talking}
        onReplay={() => {
          unlockAudio()
          void say(SING_SAYS.how)
        }}
      />
      <main className="song-shelf">
        {SONG_IDS.map((id) => {
          const { title, tongue, cover, colour } = sleeveOf(id)
          return (
            <button key={id} className={id === last ? 'last' : ''} onClick={() => onOpen(id)} aria-label={title}>
              <i className="song-record" />
              <Sleeve cover={cover} colour={colour} />
              <b lang={tongue === 'en' ? undefined : tongue}>{title}</b>
            </button>
          )
        })}
      </main>
    </div>
  )
}

/** ready: nothing yet. sing: it plays. rest: it stands still. asking: for the microphone. hear: her own voice. over: done. */
type Mode = 'ready' | 'sing' | 'rest' | 'asking' | 'hear' | 'over'
const SLOW = 1.35

function Singing({ song, onBack, onNext }: { song: Song; onBack: () => void; onNext: () => void }) {
  const [mode, setMode] = useState<Mode>('ready')
  const [slow, setSlow] = useState(false)
  const [recorded, setRecorded] = useState(false)
  const [recording, setRecording] = useState(false)
  const lead = song.from - song.meter
  const [scene, setScene] = useState<Scene>(() => sceneAt(song, lead, false))
  const { say, talking, caption } = useSay()
  const clips = useClips()
  const later = useLater()
  const alive = useAlive()
  const ball = useRef<HTMLSpanElement>(null)
  const words = useRef<HTMLDivElement>(null)
  const tries = useRef<HTMLDivElement>(null)
  const s = useRef({
    tune: null as Tune | null,
    tape: null as Tape | null,
    voice: null as Uint8Array<ArrayBuffer> | null,
    playing: null as AudioBufferSourceNode | null,
    run: 0,
    mode: 'ready' as Mode,
    slow: 1,
  })
  const go = (to: Mode) => {
    s.current.mode = to
    setMode(to)
  }

  const quiet = useCallback(() => {
    const now = s.current
    now.run++
    now.tune?.stop()
    now.tape?.stop()
    now.tape = null
    try {
      now.playing?.stop()
    } catch {
      // It was over already.
    }
    now.playing = null
  }, [])
  useEffect(() => quiet, [quiet])

  // ---------------------------------------------------------------- the star that hops on the words

  const hop = (beat: number) => {
    const star = ball.current
    const room = words.current
    if (!star || !room) return
    const { note, line } = standingAt(song, beat)
    const here = song.notes[note]
    const coming = song.notes[note + 1]
    const middle = (n: typeof here | undefined): [number, number] | null => {
      if (!n || n.line !== line) return null
      const q = room.querySelectorAll<HTMLElement>('.song-now [data-syllable]')[n.syllable]
      if (!q) return null
      const a = q.getBoundingClientRect()
      const b = room.getBoundingClientRect()
      // Just above the letters: the rows of a line stand far apart, so that the star fits in between.
      const top = song.tongue === 'zh' ? a.top : a.top + a.height * 0.26
      return [a.left + a.width / 2 - b.left, top - b.top]
    }
    const to = middle(coming)
    const from = middle(here) ?? to
    if (!from) return
    const begins = here && here.line === line ? here.at : (coming?.at ?? 0) - 1
    const long = (coming?.at ?? begins + 1) - begins
    const part = Math.min(1, Math.max(0, (beat - begins) / long))
    const end = to ?? from
    // On to another row of the line: straight up and down, and there it is.
    const over = end[1] > from[1] + 4 ? (part < 0.5 ? 0 : 1) : part
    const x = from[0] + (end[0] - from[0]) * over
    const y = from[1] + (end[1] - from[1]) * (over === part ? part : over)
    const high = Math.min(26, 9 + long * 9) * 4 * part * (1 - part)
    star.style.transform = `translate(${x.toFixed(1)}px, ${(y - high).toFixed(1)}px)`
  }

  const follow = (run: number) => {
    const look = () => {
      const now = s.current
      if (run !== now.run || !alive()) return
      const beat = now.tune!.beat
      hop(beat)
      setScene((was) => {
        const fresh = sceneAt(song, beat, true)
        return same(was, fresh) ? was : fresh
      })
      requestAnimationFrame(look)
    }
    requestAnimationFrame(look)
  }

  // ---------------------------------------------------------------- singing

  const from = (beat: number) => {
    const now = s.current
    now.run++
    now.tune ??= new Tune(song, () => void finished())
    now.tune.start(beat, now.slow)
    go('sing')
    follow(now.run)
  }

  const finished = async () => {
    const now = s.current
    now.run++
    const { run, tape } = now
    setScene((was) => ({ ...was, on: false }))
    if (tape) {
      now.voice = tape.cut()
      tape.stop()
      now.tape = null
      setRecording(false)
      if (now.voice) {
        setRecorded(true)
        go('hear')
        await say(SING_SAYS.listen)
        if (alive() && run === now.run) hear()
        return
      }
    }
    go('over')
    later(() => noises.applause(), 150)
    void say(SING_SAYS.bravo)
  }

  useMount(() => {
    const now = s.current
    const { run } = now
    void say(song.tongue === 'en' ? `${song.title}! ${SING_SAYS.ready}` : SING_SAYS.ready).then((through) => {
      if (through && run === now.run && now.mode === 'ready') from(lead)
    })
  })

  const press = () => {
    unlockAudio()
    const now = s.current
    stopSpeaking()
    clips.hush()
    if (mode === 'sing') {
      now.run++
      now.tune?.stop()
      if (now.tape) {
        now.tape.stop()
        now.tape = null
        setRecording(false)
      }
      setScene((was) => ({ ...was, on: false }))
      return go('rest')
    }
    if (mode === 'hear') {
      quiet()
      setScene((was) => ({ ...was, on: false }))
      return go('over')
    }
    sfx.tap()
    // On from the line where it stopped.
    from(mode === 'rest' ? Math.max(lead, song.starts[scene.line] - (scene.line === 0 ? song.meter : 0)) : lead)
  }

  const pace = () => {
    unlockAudio()
    sfx.tap()
    const now = s.current
    setSlow(!slow)
    now.slow = slow ? 1 : SLOW
    if (mode === 'sing' && !now.tape) from(now.tune!.beat)
  }

  // ---------------------------------------------------------------- her own voice

  const record = async () => {
    unlockAudio()
    const now = s.current
    if (now.tape) return press()
    quiet()
    stopSpeaking()
    clips.hush()
    const { run } = now
    go('asking')
    const tape = new Tape()
    now.tape = tape
    const on = await tape.start()
    if (!alive() || run !== now.run) return tape.stop()
    if (!on) {
      now.tape = null
      void say(SING_SAYS.deaf, true)
      return go('rest')
    }
    setRecording(true)
    setRecorded(false)
    await say(SING_SAYS.ready)
    if (!alive() || run !== now.run) return
    tape.roll()
    from(lead)
  }

  const hear = () => {
    const now = s.current
    const ctx = audio()
    if (!now.voice || !ctx) return go('over')
    quiet()
    const sound = ctx.createBuffer(1, now.voice.length, PER_SECOND)
    sound.copyToChannel(unpacked(now.voice), 0)
    const source = ctx.createBufferSource()
    source.buffer = sound
    source.connect(ctx.destination)
    source.start(ctx.currentTime + 0.12)
    now.playing = source
    now.tune = new Tune(song, () => {
      now.run++
      now.playing = null
      now.tune = null
      setScene((was) => ({ ...was, on: false }))
      go('over')
      noises.applause()
      void say(SING_SAYS.bravo)
    })
    now.tune.start(lead, now.slow, true)
    go('hear')
    follow(now.run)
  }

  // Out of sight, the microphone and the music are off.
  useEffect(() => {
    const look = () => {
      if (document.visibilityState !== 'hidden' || !['sing', 'hear', 'asking'].includes(s.current.mode)) return
      quiet()
      setRecording(false)
      setScene((was) => ({ ...was, on: false }))
      s.current.mode = 'rest'
      setMode('rest')
    }
    document.addEventListener('visibilitychange', look)
    return () => document.removeEventListener('visibilitychange', look)
  }, [quiet])

  // The words are as big as they can be, and the same size all through the song.
  useLayoutEffect(() => {
    const box = words.current!
    const all = tries.current!
    const fit = () => {
      const room = box.clientHeight - 2.9 * parseFloat(getComputedStyle(document.documentElement).fontSize)
      const least = Math.min(window.innerWidth, window.innerHeight)
      let size = Math.min(song.tongue === 'zh' ? 62 : 52, least * (song.tongue === 'zh' ? 0.105 : 0.088))
      const fits = () => [...all.children].every((p) => p.scrollHeight <= room && p.scrollWidth <= p.clientWidth + 1)
      do {
        box.style.setProperty('--sung', `${size.toFixed(1)}px`)
        size *= 0.94
      } while (size > 13 && !fits())
    }
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(box)
    void document.fonts?.ready.then(fit)
    return () => watch.disconnect()
  }, [song])

  /** While nothing is sung, a tap on a line reads it aloud. */
  const read = (line: SungLine) => {
    unlockAudio()
    if (mode === 'sing' || mode === 'hear' || mode === 'asking') return
    s.current.run++
    if (mode === 'ready') go('rest')
    if (song.tongue === 'en') void say(line.text)
    else void clips.tell([clipOf(line, song.tongue)], line.text)
  }

  const line = song.lines[scene.line]
  const next = song.lines[scene.line + 1]
  const sung = scene.note >= 0 && song.notes[scene.note].line === scene.line ? song.notes[scene.note].syllable : -1
  const plays = mode === 'sing' || mode === 'hear'
  return (
    <div className="screen singing">
      <TopBar
        back
        onHome={onBack}
        prompt={song.title}
        caption={caption}
        talking={talking || clips.talking}
        onReplay={() => {
          unlockAudio()
          if (!plays && mode !== 'asking') read(line)
        }}
      >
        <div className="song-acts">
          <button
            className={`round-btn ${slow ? 'on' : ''}`}
            onClick={pace}
            disabled={recording || mode === 'hear' || mode === 'asking'}
            aria-label={slow ? 'Faster' : 'Slower'}
            aria-pressed={slow}
          >
            <img src={emojiUrl('turtle')} alt="" draggable={false} />
          </button>
        </div>
      </TopBar>
      <main className={`song-place is-${mode}`}>
        <section className="song-house">
          <SongStage song={song} scene={scene} />
          {mode === 'asking' && (
            <p className="song-note">
              <b>For a grown-up.</b> To hear herself sing, she needs the microphone: please allow it. The song is played
              back once it is over, and forgotten when she leaves. It is never stored or sent.
            </p>
          )}
        </section>
        <section
          ref={words}
          className="song-words"
          lang={song.tongue === 'en' ? undefined : song.tongue}
          onClick={() => read(line)}
        >
          <span ref={ball} className={`song-ball ${plays ? 'on' : ''}`} aria-hidden="true">
            <svg viewBox="0 0 100 96">
              <path d={STAR} />
            </svg>
          </span>
          <div ref={tries} className="song-try" aria-hidden="true">
            {song.lines.map((each, i) => (
              <p key={i} className="song-line">
                <Words line={each} at={-1} />
              </p>
            ))}
          </div>
          <p key={scene.line} className="song-line song-now">
            <Words line={line} at={sung} />
          </p>
          <p className="song-next" aria-hidden="true">
            {next ? next.text : ' '}
          </p>
        </section>
        <section className="song-keys">
          <button
            className={`song-mic ${recording ? 'on' : ''}`}
            onClick={() => void record()}
            disabled={mode === 'hear' || mode === 'asking'}
            aria-label={SING_SAYS.record}
            aria-pressed={recording}
          >
            <i />
          </button>
          <button
            className={`song-play ${plays ? 'on' : ''}`}
            onClick={press}
            disabled={mode === 'asking'}
            aria-label={plays ? 'Stop' : mode === 'over' ? 'Sing it again' : 'Sing'}
          >
            {plays ? (
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z" fill="currentColor" />
              </svg>
            ) : mode === 'over' ? (
              <Icon name="replay" />
            ) : (
              <Icon name="play" filled />
            )}
          </button>
          {recorded && (mode === 'over' || mode === 'rest') ? (
            <button className="song-ear" onClick={hear} aria-label={SING_SAYS.listen}>
              <img src={emojiUrl('ear')} alt="" draggable={false} />
            </button>
          ) : (
            <button className="song-more" onClick={onNext} disabled={mode === 'asking'} aria-label="Another song">
              <Icon name="next" />
            </button>
          )}
        </section>
      </main>
    </div>
  )
}

/** The words of a line, syllable by syllable. What has been sung is coloured. */
function Words({ line, at }: { line: SungLine; at: number }) {
  let n = -1
  return line.words.map((word, w) => (
    <span key={w} className="song-word">
      {word.map(({ text, cue, sound }) => {
        n++
        const how = n === at ? 'now' : n < at ? 'sung' : ''
        return (
          <span key={n} data-syllable={n} className={how}>
            {sound && <small>{pinyinOf(sound)}</small>}
            {cue === 'clap' ? (
              <>
                <img src={emojiUrl('clap')} alt="" draggable={false} />
                {/[^\p{L}]+$/u.exec(text)?.[0]}
              </>
            ) : (
              text
            )}
          </span>
        )
      })}
    </span>
  ))
}

function sceneAt(song: Song, beat: number, on: boolean): Scene {
  const standing = standingAt(song, beat)
  const note = song.notes[standing.note]
  const text = note ? song.lines[note.line].words.flat()[note.syllable].text : ''
  return {
    ...standing,
    beat: Math.floor((beat - song.from) / (song.meter === 6 ? 3 : 1)),
    syllable: text.replace(/[^\p{L}]+$/u, ''),
    clap: note?.cue === 'clap',
    on,
  }
}
const same = (a: Scene, b: Scene) => a.beat === b.beat && a.note === b.note && a.line === b.line && a.on === b.on
