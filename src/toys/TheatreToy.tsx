/**
 * My Theatre. She puts puppets on a stage, moves them with her fingers, and tells what happens. With the red button it
 * is all recorded, her voice too, and then the curtain opens and she watches her own film.
 *
 * The microphone is only on while the red button is. Her films stay on this device: see `films.ts`.
 */
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { Backdrop } from '../books/Backdrop'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { noises as studio } from '../components/tv/noises'
import { emojiName, emojiUrl } from '../data/emoji'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { shuffle } from '../lib/random'
import { audio, sfx, unlockAudio } from '../lib/sfx'
import { stopSpeaking } from '../lib/speech'
import { markGuided, needsGuide } from '../lib/store'
import { useSay } from '../lib/talk'
import { loadWall, type Hung } from '../paint/wall'
import { keepFilm, loadFilms } from './films'
import { keepToy, loadToy } from './keep'
import { PER_SECOND, Tape, unpacked } from './tape'
import {
  FRAME_MS,
  freeSpot,
  hasBody,
  isPuppet,
  isShow,
  LONGEST,
  MOST,
  nextAct,
  placeOf,
  NOISES,
  PUPPETS,
  Showing,
  sizeAt,
  STAGES,
  STARTERS,
  Take,
  THINGS,
  within,
  HIGH,
  WIDE,
  ACTS,
  type Act,
  type Film,
  type NoiseId,
  type Puppet,
  type PuppetId,
  type StageId,
} from './theatre'
import { NoiseArt, Poster, PuppetArt, Stage } from './TheatreArt'
import type { ToyProps } from './types'
import { THEATRE_SAYS } from './words'
import '../styles/books.css'
import '../styles/theatre.css'
import { holdOn } from '../lib/hold'

/** A finger that moves less than this has only tapped, in pixels. */
const MOVED = 8
/** After so long without moving, a puppet stands still again. */
const STOPS_MS = 220
/** So many to a page of the tray. */
const PAGE = 10
const TRAY: readonly PuppetId[] = [...PUPPETS, ...THINGS]
const PAGES = Math.ceil(TRAY.length / PAGE)

/**
 * play: she moves the puppets. asking: the device asks a grown-up for the microphone. count: three, two, one. film: it
 * is recorded. shut: the curtain is closed for a moment. watch: the film is on. over: it has come to an end.
 */
type Mode = 'play' | 'asking' | 'count' | 'film' | 'shut' | 'watch' | 'over'
type Shelf = 'places' | 'films' | null
type Hold = {
  /** Which puppet, or who is to be taken out of the tray. */
  id: number | null
  who: PuppetId | null
  x: number
  y: number
  /** From the finger to its feet. */
  dx: number
  dy: number
  moved: boolean
  out: boolean
}

const NOISE: Record<NoiseId, () => unknown> = {
  drums: () => sfx.drums(),
  thunder: () => sfx.boom(),
  magic: () => sfx.awaken(),
  knock: () => sfx.knock(),
  boing: () => sfx.boing(),
  clap: () => studio.applause(),
}
const NOISE_NAMES: Record<NoiseId, string> = {
  drums: 'Drums',
  thunder: 'Thunder',
  magic: 'Magic',
  knock: 'Knocking',
  boing: 'Boing',
  clap: 'Clapping',
}

/** So many of her own pictures can be the scenery: the newest. */
const OWN = 3

/** What was on the stage the last time. */
function setting(): { place: StageId; scene: Hung | null; puppets: Puppet[] } {
  const kept = loadToy('theatre') as { place?: unknown; puppets?: unknown; own?: unknown } | null
  const scene = typeof kept?.own === 'number' ? (loadWall().find(({ at }) => at === kept.own) ?? null) : null
  const place = STAGES.includes(kept?.place as StageId) ? (kept!.place as StageId) : 'meadow'
  const puppets = (Array.isArray(kept?.puppets) ? (kept.puppets as Partial<Puppet>[]) : [])
    .filter((one) => isPuppet(one?.who) && Number.isFinite(one.x) && Number.isFinite(one.y))
    .slice(0, MOST)
    .map((one, id): Puppet => {
      const [x, y] = within(one.x!, one.y!)
      return {
        id,
        who: one.who!,
        x,
        y,
        flip: one.flip === true,
        act: ACTS.includes(one.act as Act) ? one.act! : 'stand',
      }
    })
  if (puppets.length > 0) return { place, scene, puppets }
  return {
    place: 'meadow',
    scene: null,
    puppets: [
      { id: 0, who: 'rabbit', x: 140, y: 266, flip: false, act: 'wave' },
      { id: 1, who: 'bear', x: 262, y: 266, flip: true, act: 'stand' },
    ],
  }
}

export function TheatreToy({ onBack }: ToyProps) {
  const [began] = useState(setting)
  const [place, setPlace] = useState<StageId>(began.place)
  const [scene, setScene] = useState(began.scene?.src)
  const [own] = useState(() => loadWall().slice(0, OWN))
  const [puppets, setPuppets] = useState<readonly Puppet[]>(began.puppets)
  const [mode, setMode] = useState<Mode>('play')
  const [shelf, setShelf] = useState<Shelf>(null)
  const [films, setFilms] = useState<Film[]>([])
  const [talker, setTalker] = useState(-1)
  const [page, setPage] = useState(0)
  const [out, setOut] = useState(-1)
  const [guide, setGuide] = useState(false)
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const stage = useRef<HTMLDivElement>(null)
  const room = useRef<HTMLElement>(null)
  const below = useRef<HTMLElement>(null)
  const s = useRef({
    place: began.place,
    /** The picture of hers that hangs there instead. */
    scene: began.scene,
    /** Who is on the stage, as it is this moment. */
    puppets: began.puppets,
    talker: -1,
    next: began.puppets.length,
    holds: new Map<number, Hold>(),
    /** How each one stood before it was moved, and when it was moved last. */
    rests: new Map<number, { act: Act; at: number }>(),
    tape: null as Tape | null,
    take: null as Take | null,
    /** What goes on now: whatever began before it has no more say. */
    run: 0,
    playing: null as AudioBufferSourceNode | null,
    last: null as Film | null,
    starters: [] as number[],
    hinted: false,
  })

  const show = () => setPuppets([...s.current.puppets])
  const keep = () => {
    const { place: at, puppets: all, scene: hung } = s.current
    keepToy('theatre', { place: at, puppets: all, own: hung?.at })
  }
  const change = (id: number, what: Partial<Puppet>) => {
    const now = s.current
    now.puppets = now.puppets.map((one) => (one.id === id ? { ...one, ...what } : one))
    show()
  }
  const talks = (id: number) => {
    s.current.talker = id
    setTalker(id)
  }

  // ---------------------------------------------------------------- the end of everything

  const stopAll = useCallback(() => {
    const now = s.current
    now.run++
    now.tape?.stop()
    now.tape = null
    now.take = null
    try {
      now.playing?.stop()
    } catch {
      // It was over already.
    }
    now.playing = null
  }, [])
  useEffect(() => stopAll, [stopAll])

  useMount(() => {
    setGuide(needsGuide('toy-theatre'))
    void say(THEATRE_SAYS.how).then((through) => {
      if (through && s.current.run === 0) void say(THEATRE_SAYS.record)
    })
    void loadFilms().then((all) => alive() && setFilms(all))
  })

  // ---------------------------------------------------------------- recording

  const loop = (run: number, each: () => boolean) => {
    const go = () => {
      if (run !== s.current.run || !alive()) return
      if (each()) requestAnimationFrame(go)
    }
    requestAnimationFrame(go)
  }
  const talkAt = (loud: number) => room.current?.style.setProperty('--talk', loud.toFixed(2))
  const partAt = (part: number) => room.current?.style.setProperty('--part', part.toFixed(3))

  const record = async () => {
    unlockAudio()
    const now = s.current
    if (now.puppets.length === 0) return void say(THEATRE_SAYS.how, true)
    stopAll()
    stopSpeaking()
    const { run } = now
    if (guide) {
      setGuide(false)
      markGuided('toy-theatre')
    }
    setShelf(null)
    setMode('asking')
    const tape = new Tape()
    now.tape = tape
    const on = await tape.start()
    if (!alive() || run !== now.run) return tape.stop()
    if (!on) {
      now.tape = null
      await say(THEATRE_SAYS.deaf, true)
      if (!alive() || run !== now.run) return
    }
    setMode('count')
    sfx.drums()
    await say(THEATRE_SAYS.ready, true)
    if (!alive() || run !== now.run) return
    // The last of her own words must not be on the tape.
    later(() => {
      if (run !== now.run) return
      const take = new Take(Date.now(), now.place, now.scene?.src)
      now.take = take
      talks(now.puppets[0]?.id ?? -1)
      setMode('film')
      tape.roll()
      const begins = performance.now()
      loop(run, () => {
        const frame = Math.floor((performance.now() - begins) / FRAME_MS)
        const loud = Math.min(1, tape.level * 7)
        while (take.film.frames < Math.min(frame, LONGEST)) take.see(now.puppets, now.talker, on ? loud : 0)
        talkAt(on ? loud : 0)
        partAt(take.film.frames / LONGEST)
        if (take.film.frames < LONGEST) return true
        void cut()
        return false
      })
    }, 350)
  }

  const cut = async () => {
    const now = s.current
    const { take, tape } = now
    if (!take) return
    const { film } = take
    film.voice = tape?.cut() ?? null
    stopAll()
    talkAt(0)
    partAt(0)
    talks(-1)
    if (!isShow(film)) {
      setMode('play')
      void say(THEATRE_SAYS.short, true)
      return
    }
    setMode('shut')
    sfx.swish()
    await keepFilm(film)
    const all = await loadFilms()
    if (!alive()) return
    setFilms(all)
    void watch(film)
  }

  // ---------------------------------------------------------------- watching

  const watch = async (film: Film) => {
    stopAll()
    stopSpeaking()
    setShelf(null)
    const now = s.current
    now.last = film
    const { run } = now
    setMode('shut')
    await say(THEATRE_SAYS.watch, true)
    if (!alive() || run !== now.run) return
    const showing = new Showing(film)
    showing.to(0)
    setPlace(film.place)
    setScene(film.scene)
    setPuppets([...showing.puppets])
    setMode('watch')
    later(() => {
      if (run !== now.run) return
      const ctx = audio()
      let clock = () => performance.now()
      let begins = clock()
      if (ctx && film.voice) {
        const sound = ctx.createBuffer(1, film.voice.length, PER_SECOND)
        sound.copyToChannel(unpacked(film.voice), 0)
        const source = ctx.createBufferSource()
        source.buffer = sound
        source.connect(ctx.destination)
        source.start(ctx.currentTime + 0.05)
        now.playing = source
        if (ctx.state === 'running') {
          clock = () => ctx.currentTime * 1000
          begins = clock() + 50
        }
      }
      let seen = -1
      loop(run, () => {
        const frame = Math.floor((clock() - begins) / FRAME_MS)
        if (frame === seen || frame < 0) return true
        seen = frame
        const { noises, loud, over } = showing.to(frame)
        for (const one of noises) NOISE[one]()
        talkAt(loud)
        partAt(frame / film.frames)
        setTalker(showing.talker)
        setPuppets([...showing.puppets])
        if (!over) return true
        curtainDown()
        return false
      })
    }, 700)
  }

  const curtainDown = () => {
    stopAll()
    talkAt(0)
    setTalker(-1)
    setMode('over')
    sfx.swish()
    later(() => studio.applause(), 350)
    later(() => studio.applause(), 1100)
    void say(THEATRE_SAYS.again)
  }

  /** Back to the stage, where everybody stands as she left them. */
  const backstage = () => {
    unlockAudio()
    sfx.tap()
    stopAll()
    stopSpeaking()
    talkAt(0)
    partAt(0)
    setPlace(s.current.place)
    setScene(s.current.scene?.src)
    show()
    setTalker(-1)
    setMode('play')
  }

  // Out of sight, the microphone is off and nothing is recorded.
  useEffect(() => {
    const look = () => {
      if (document.visibilityState !== 'hidden' || !(s.current.tape || s.current.take || s.current.playing)) return
      stopAll()
      setPlace(s.current.place)
      setScene(s.current.scene?.src)
      setPuppets([...s.current.puppets])
      setMode('play')
    }
    document.addEventListener('visibilitychange', look)
    return () => document.removeEventListener('visibilitychange', look)
  }, [stopAll])

  // ---------------------------------------------------------------- the fingers, as many as there are

  const canMove = mode === 'play' || mode === 'film'
  const spotOf = (event: { clientX: number; clientY: number }): [number, number, boolean] => {
    const { left, top, width, height } = stage.current!.getBoundingClientRect()
    const tray = below.current!.getBoundingClientRect()
    const off = event.clientX > tray.left && event.clientY > tray.top
    return [((event.clientX - left) / width) * WIDE, ((event.clientY - top) / height) * HIGH, off]
  }

  const enter = (who: PuppetId, x: number, y: number): Puppet | null => {
    const now = s.current
    if (now.puppets.length >= MOST) {
      sfx.boing()
      if (mode === 'play') void say(THEATRE_SAYS.full, true)
      return null
    }
    const [inX, inY] = within(x, y)
    const one: Puppet = { id: now.next++, who, x: inX, y: inY, flip: inX > WIDE / 2, act: 'stand' }
    now.puppets = [...now.puppets, one]
    talks(one.id)
    sfx.pop()
    show()
    return one
  }

  const down = (event: PointerEvent<HTMLElement>) => {
    const now = s.current
    if (!canMove || shelf || (event.pointerType === 'mouse' && event.button !== 0)) return
    const target = event.target as HTMLElement
    const who = target.closest<HTMLElement>('[data-who]')?.dataset.who
    const held = target.closest<HTMLElement>('[data-puppet]')?.dataset.puppet
    if (!who && !held) return
    unlockAudio()
    holdOn(event.currentTarget, event.pointerId)
    if (guide) {
      setGuide(false)
      markGuided('toy-theatre')
    }
    const hold: Hold = {
      id: null,
      who: null,
      x: event.clientX,
      y: event.clientY,
      dx: 0,
      dy: 0,
      moved: false,
      out: false,
    }
    if (who && isPuppet(who)) hold.who = who
    const one = held ? now.puppets.find(({ id }) => id === Number(held)) : undefined
    if (one) {
      const [x, y] = spotOf(event)
      hold.id = one.id
      hold.dx = one.x - x
      hold.dy = one.y - y
      talks(one.id)
    }
    if (hold.id !== null || hold.who) now.holds.set(event.pointerId, hold)
  }

  const move = (event: PointerEvent<HTMLElement>) => {
    const now = s.current
    const hold = now.holds.get(event.pointerId)
    if (!hold) return
    if (!hold.moved && Math.hypot(event.clientX - hold.x, event.clientY - hold.y) < MOVED) return
    hold.moved = true
    const [x, y, off] = spotOf(event)
    if (hold.id === null) {
      if (off || !hold.who) return
      const fresh = enter(hold.who, x, y + sizeAt(y) / 2)
      if (!fresh) return void now.holds.delete(event.pointerId)
      hold.id = fresh.id
      // The finger holds it in the middle.
      hold.dy = sizeAt(y) / 2
    }
    const one = now.puppets.find(({ id }) => id === hold.id)
    if (!one) return
    hold.out = off
    setOut(off ? one.id : -1)
    const [toX, toY] = within(x + hold.dx, y + hold.dy)
    if (toX === one.x && toY === one.y) return
    const rest = now.rests.get(one.id)
    const at = performance.now()
    if (rest) rest.at = at
    else now.rests.set(one.id, { act: one.act, at })
    const side = toX - one.x
    change(one.id, {
      x: toX,
      y: toY,
      flip: Math.abs(side) > 1 ? side < 0 : one.flip,
      act: hasBody(one.who) ? 'walk' : one.act,
    })
    later(() => standStill(one.id), STOPS_MS + 20)
  }
  /** It has come to a stop. */
  const standStill = (id: number) => {
    const now = s.current
    const rest = now.rests.get(id)
    if (!rest || performance.now() - rest.at < STOPS_MS) return
    now.rests.delete(id)
    change(id, { act: rest.act === 'sleep' || rest.act === 'sit' ? 'stand' : rest.act })
  }

  const up = (event: PointerEvent<HTMLElement>) => {
    const now = s.current
    const hold = now.holds.get(event.pointerId)
    if (!hold) return
    now.holds.delete(event.pointerId)
    setOut(-1)
    if (!hold.moved && event.type !== 'pointercancel') {
      if (hold.who) enter(hold.who, ...freeSpot(now.puppets))
      else {
        const one = now.puppets.find(({ id }) => id === hold.id)
        if (one) {
          sfx.pop()
          change(one.id, { act: nextAct(one.act) })
        }
      }
    } else if (hold.out && hold.id !== null) {
      sfx.puff()
      now.puppets = now.puppets.filter(({ id }) => id !== hold.id)
      now.rests.delete(hold.id)
      show()
    }
    if (mode === 'play') keep()
  }

  const noise = (id: NoiseId) => {
    unlockAudio()
    NOISE[id]()
    s.current.take?.noise(id)
  }

  // ---------------------------------------------------------------- the buttons above

  const open = (which: 'places' | 'films') => {
    unlockAudio()
    sfx.tap()
    if (shelf === which) return setShelf(null)
    if (which === 'films' && films.length === 0) return void say(THEATRE_SAYS.none, true)
    setShelf(which)
    void say(THEATRE_SAYS[which])
  }
  const goTo = (to: StageId, hung: Hung | null = null) => {
    unlockAudio()
    sfx.pop()
    s.current.place = to
    s.current.scene = hung
    setPlace(to)
    setScene(hung?.src)
    if (hung) void say(THEATRE_SAYS.own, true)
    setShelf(null)
    keep()
  }
  /** Somebody else begins the story, and she goes on with it. */
  const begin = () => {
    unlockAudio()
    sfx.flip()
    const now = s.current
    if (now.starters.length === 0) now.starters = shuffle(Math.random, [...STARTERS.keys()])
    const { place: where, say: words, cast } = STARTERS[now.starters.pop()!]
    now.place = where
    now.scene = null
    setScene(undefined)
    now.puppets = cast.map(([who, x, y, flip = false, act = 'stand']) => ({ id: now.next++, who, x, y, flip, act }))
    setPlace(where)
    setShelf(null)
    show()
    keep()
    void say(words, true)
  }

  const busy = mode !== 'play'
  const closed = mode === 'count' || mode === 'shut' || mode === 'over'
  const prompt = shelf ? THEATRE_SAYS[shelf] : mode === 'film' ? THEATRE_SAYS.hint : 'My theatre'
  return (
    <div className="screen theatre">
      <TopBar
        back
        onHome={onBack}
        prompt={prompt}
        caption={mode === 'film' ? null : caption}
        talking={talking}
        onReplay={() => {
          unlockAudio()
          // While she records nobody else talks.
          if (mode === 'play') void say(shelf ? THEATRE_SAYS[shelf] : THEATRE_SAYS.how, true)
        }}
      >
        <div className={`thea-acts ${busy ? 'away' : ''}`}>
          <button className="round-btn" onClick={begin} disabled={busy} aria-label="Begin a story for me">
            <img src={emojiUrl('dice')} alt="" draggable={false} />
          </button>
          <button
            className={`round-btn ${shelf === 'places' ? 'on' : ''}`}
            onClick={() => open('places')}
            disabled={busy}
            aria-label={THEATRE_SAYS.places}
          >
            <Icon name="frame" />
          </button>
          <button
            className={`round-btn ${shelf === 'films' ? 'on' : ''} ${films.length === 0 ? 'none' : ''}`}
            onClick={() => open('films')}
            disabled={busy}
            aria-label={THEATRE_SAYS.films}
          >
            <Icon name="play" filled />
          </button>
        </div>
      </TopBar>
      <main
        ref={room}
        className={`thea-place is-${mode}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <section className="thea-house">
          <Stage place={place} scene={scene} curtain={closed ? 'closed' : 'open'} stage={stage}>
            {puppets.map((one) => (
              <span
                key={one.id}
                data-puppet={one.id}
                className={`thea-one ${talker === one.id ? 'talks' : ''} ${out === one.id ? 'out' : ''}`}
                style={placeOf(one)}
              >
                <PuppetArt who={one.who} act={one.act} flip={one.flip} />
              </span>
            ))}
            {guide && mode === 'play' && !shelf && <Hand className="thea-hand" />}
          </Stage>
          {mode === 'count' && (
            <span className="thea-count" aria-hidden="true">
              <b>3</b>
              <b>2</b>
              <b>1</b>
            </span>
          )}
          {mode === 'asking' && (
            <p className="thea-note">
              <b>For a grown-up.</b> To record the story, the theatre needs the microphone: please allow it. What is
              said stays on this device, and is never sent. Without it, only the puppets are recorded.
            </p>
          )}
          {mode === 'over' && (
            <span className="thea-after">
              <button onClick={() => s.current.last && void watch(s.current.last)} aria-label="Watch it again">
                <Icon name="replay" />
              </button>
              <button className="thea-on" onClick={backstage} aria-label="Back to the stage">
                <Icon name="next" />
              </button>
            </span>
          )}
          {shelf && (
            <div className={`thea-shelf of-${shelf}`} role="group" aria-label={THEATRE_SAYS[shelf]}>
              {shelf === 'places' &&
                STAGES.map((id) => (
                  <button
                    key={id}
                    className={id === place && !scene ? 'on' : ''}
                    onClick={() => goTo(id)}
                    aria-label={id}
                  >
                    <Backdrop place={id} />
                  </button>
                ))}
              {shelf === 'places' &&
                own.map((hung) => (
                  <button
                    key={hung.at}
                    className={hung.src === scene ? 'on' : ''}
                    onClick={() => goTo(place, hung)}
                    aria-label="A picture of yours"
                  >
                    <img className="thea-scene" src={hung.src} alt="" draggable={false} />
                  </button>
                ))}
              {shelf === 'films' &&
                films.map((film) => (
                  <button key={film.id} onClick={() => void watch(film)} aria-label="Watch this film">
                    <Poster film={film} />
                    <i>
                      <Icon name="play" filled />
                    </i>
                  </button>
                ))}
            </div>
          )}
        </section>
        <section ref={below} className="thea-below">
          {mode === 'watch' || mode === 'film' ? (
            <button
              className={`thea-red stops ${mode}`}
              onClick={() => (mode === 'film' ? void cut() : curtainDown())}
              aria-label={mode === 'film' ? 'The end' : 'Stop the film'}
            >
              <i />
            </button>
          ) : (
            <button
              className="thea-red"
              onClick={() => void record()}
              disabled={mode !== 'play'}
              aria-label={THEATRE_SAYS.record}
            >
              <i />
            </button>
          )}
          <div className="thea-noises" role="group" aria-label="Noises">
            {NOISES.map((id) => (
              <button key={id} onClick={() => noise(id)} disabled={!canMove} aria-label={NOISE_NAMES[id]}>
                <NoiseArt noise={id} />
              </button>
            ))}
          </div>
          <div className="thea-tray" role="group" aria-label="Puppets">
            {TRAY.slice(page * PAGE, (page + 1) * PAGE).map((who) => (
              <button
                key={who}
                data-who={who}
                className={puppets.some((one) => one.who === who) ? 'there' : ''}
                disabled={!canMove}
                aria-label={emojiName(who)}
              >
                <img src={emojiUrl(who)} alt="" draggable={false} />
              </button>
            ))}
            <button
              className="thea-more"
              onClick={() => {
                unlockAudio()
                sfx.tap()
                setPage((page + 1) % PAGES)
              }}
              aria-label="More"
            >
              <Icon name="next" />
              <span>
                {Array.from({ length: PAGES }, (_, i) => (
                  <i key={i} className={i === page ? 'on' : ''} />
                ))}
              </span>
            </button>
          </div>
        </section>
      </main>
    </div>
  )
}
