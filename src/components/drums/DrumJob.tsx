/**
 * One rhythm. The elephant drums it, and she drums it back; or she finds the footprints that belong to it, puts in the
 * one that is missing, puts them all down herself, or drums from the footprints alone. When it is right somebody joins
 * the band, and they all play it once more.
 */
import { useRef, useState } from 'react'
import { BEATS, TELLS, judge, placesOf, rightSay, type Beat, type DrumTask, type Rhythm } from '../../games/drums'
import type { EmojiId } from '../../data/emoji'
import { useAlive, useMount } from '../../lib/hooks'
import { hiss, sfx, unlockAudio } from '../../lib/sfx'
import { needsGuide } from '../../lib/store'
import { useJob, type JobProps, type Say } from '../../lib/task'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { HerDrum } from './HerDrum'
import { Jungle } from './Jungle'
import { BeatArt, Steps } from './Steps'
import { useDrummer } from './useDrummer'

/** She has stopped in the middle: so long she may think. */
const MORE_MS = 3000
/** She has drummed as often as it takes: a little time, in case there is one too many. In beats. */
const ENOUGH = 0.8
/** The words, and then the whole band. */
const BAND_MS = 1350
/** The band plays a little faster than the elephant did. */
const BRISK = 0.85

const BEAT_NAMES: Record<Beat, string> = { big: 'One slow step', small: 'Two quick steps', hush: 'The owl: quiet' }

type Props = JobProps & { task: DrumTask; band: readonly EmojiId[] }

export function DrumJob({ task, band, ...round }: Props) {
  const { kind, rhythm, beatMs, cards, answer, missing } = task
  const drumming = kind === 'copy' || kind === 'read'
  const empty: (Beat | null)[] =
    kind === 'build' ? rhythm.map(() => null) : rhythm.map((beat, i) => (i === missing ? null : beat))
  const places = placesOf(rhythm)

  const drummer = useDrummer()
  const [board, setBoard] = useState(empty)
  const [count, setCount] = useState(0)
  const [awake, setAwake] = useState(false)
  const [solved, setSolved] = useState(false)
  const [mine, setMine] = useState(0)
  const [all, setAll] = useState(0)
  const [shaken, setShaken] = useState<{ at: number | Beat; n: number } | null>(null)
  const [right] = useState(() => rightSay(Math.random))
  const alive = useAlive()
  const s = useRef({
    board: empty,
    times: [] as number[],
    timer: undefined as ReturnType<typeof setTimeout> | undefined,
    /** It is her turn. */
    open: false,
    over: false,
    /** She has heard it to the end at least once. */
    heard: false,
    /** Counts what the elephant was asked to do, so that an earlier thing stops for a later one. */
    turn: 0,
    shakes: 0,
  })
  useMount(() => {
    const now = s.current
    return () => clearTimeout(now.timer)
  })

  const turn = (on: boolean) => {
    s.current.open = on
    setAwake(on)
  }
  const lay = (next: (Beat | null)[]) => {
    s.current.board = next
    setBoard(next)
  }
  const afresh = () => {
    clearTimeout(s.current.timer)
    s.current.times = []
    setCount(0)
  }
  const shake = (at: number | Beat) => setShaken({ at, n: ++s.current.shakes })

  /** The elephant drums, and then it is her turn. */
  async function listen(say: Say, beckon = false) {
    const now = s.current
    const mineNow = ++now.turn
    afresh()
    // Where she only has to choose, she may do so as soon as she knows.
    turn(now.heard && !drumming)
    const last = places.length
    let hit = 0
    const heard = await drummer.play(rhythm, beatMs, -1, () => {
      // Some begin at once: what they drum then counts already.
      if (++hit === last && drumming) now.timer = setTimeout(() => turn(true), beatMs * 0.3)
    })
    if (!heard || mineNow !== now.turn || now.over || !alive()) return
    now.heard = true
    turn(true)
    if (beckon && now.times.length === 0) void say(TELLS.you, true)
  }

  /** Done together: she hears it, and then the hand shows each step. */
  async function together(say: Say) {
    const now = s.current
    const mineNow = ++now.turn
    drummer.stop()
    afresh()
    turn(false)
    lay(now.board.map((beat, i) => (beat === rhythm[i] ? beat : empty[i])))
    await say(TELLS.together, true)
    if (mineNow !== now.turn || !alive()) return
    await drummer.play(rhythm, beatMs, kind === 'which' ? answer : -1)
    if (mineNow !== now.turn || !alive()) return
    now.heard = true
    turn(true)
  }

  const story = async (say: Say) => {
    if (!needsGuide(task.guide) || task.easy || kind !== 'copy') return
    const tell = async (words: string, beats: Rhythm) => {
      if (!alive()) return
      await say(words, true)
      if (alive()) await drummer.play(beats, beatMs)
    }
    if (rhythm.includes('hush')) return tell(TELLS.owl, ['big', 'hush', 'big'])
    await tell(TELLS.begin, ['big', 'big'])
    await tell(TELLS.small, ['small', 'small'])
  }

  const job = useJob(
    {
      key: task.key,
      say: task.say,
      guide: task.guide,
      before: story,
      always: true,
      asked: (say) => (kind === 'read' ? turn(true) : void listen(say, round.index === 0 && kind === 'copy')),
    },
    round,
    (say) => void together(say),
  )

  const done = () => {
    const now = s.current
    now.over = true
    now.turn++
    clearTimeout(now.timer)
    drummer.stop()
    turn(false)
    setSolved(true)
    lay([...rhythm])
    job.enjoy(right, BAND_MS + 450 + rhythm.length * beatMs * BRISK)
    job.later(
      () => void drummer.play(rhythm, beatMs * BRISK, kind === 'which' ? answer : -1, () => setAll((n) => n + 1)),
      BAND_MS,
    )
  }

  /** She hears what hers sounds like, and then the elephant again. */
  const notThat = (hers: Rhythm, at: number, then: () => void) => {
    const now = s.current
    turn(false)
    drummer.stop()
    void job.slip(TELLS.other).then(async (heard) => {
      // By now they may be doing it together: that is not to be disturbed.
      if (!heard || job.now.current.coaching || now.over || !alive()) return
      const mineNow = ++now.turn
      const off = () => mineNow !== now.turn || !alive() || job.now.current.coaching || now.over
      await drummer.play(hers, beatMs, at)
      if (off()) return
      then()
      await job.say(TELLS.elephant)
      if (off()) return
      job.wait()
      void listen(job.say)
    })
  }

  const verdict = () => {
    const now = s.current
    const heard = judge(task, now.times)
    if (heard === 'right') return done()
    turn(false)
    void job.slip(TELLS[heard]).then((said) => {
      if (!said || !alive() || job.now.current.coaching || now.over) return
      if (kind === 'read') {
        afresh()
        turn(true)
      } else void listen(job.say)
    })
    setCount(0)
  }

  const hit = (at: number) => {
    const now = s.current
    unlockAudio()
    setMine((n) => n + 1)
    const place = places[now.open ? now.times.length : -1]
    sfx.tomtom(!place ? 0.7 : rhythm[place.beat] === 'big' ? 1 : 0.35)
    if (!now.open || now.over) return
    clearTimeout(now.timer)
    now.times.push(at)
    setCount(now.times.length)
    const left = places.length - now.times.length
    if (job.now.current.coaching) {
      if (left <= 0) done()
      return
    }
    job.wait()
    now.timer = setTimeout(verdict, left > 0 ? MORE_MS : left < -3 ? 0 : beatMs * ENOUGH)
  }

  const choose = (at: number) => {
    const now = s.current
    unlockAudio()
    if (!now.open || now.over) return
    if (at === answer) return done()
    shake(at)
    if (job.now.current.coaching) return sfx.tap()
    notThat(cards[at], at, () => {})
  }

  const at = kind === 'gap' ? missing : board.indexOf(null)
  const wanted = at < 0 ? null : rhythm[at]

  const put = (beat: Beat) => {
    const now = s.current
    unlockAudio()
    if (!now.open || now.over || at < 0) return
    if (job.now.current.coaching && beat !== wanted) {
      shake(beat)
      sfx.tap()
      return
    }
    if (beat === 'hush') hiss([{ freq: 2600, to: 1800, dur: 0.45, gain: 0.05 }])
    else sfx.drumming(beat === 'big' ? [{ ms: 0, deep: 1 }] : [0, beatMs / 2].map((ms) => ({ ms, deep: 0.35 })))
    drummer.stop()
    job.wait()
    const next = now.board.map((one, i) => (i === at ? beat : one))
    lay(next)
    if (next.includes(null)) return
    if (next.every((one, i) => one === rhythm[i])) return done()
    shake(-1)
    notThat(next as Beat[], -1, () => lay(next.map((one, i) => (one === rhythm[i] && i !== missing ? one : null))))
  }

  const take = (i: number) => {
    const now = s.current
    unlockAudio()
    if (!now.open || now.over || job.now.current.coaching) return
    sfx.flip()
    lay(now.board.map((one, k) => (k === i ? null : one)))
  }

  const again = () => {
    const now = s.current
    if (now.over) return
    unlockAudio()
    if (job.now.current.coaching) return void together(job.say)
    // Where she reads, hearing it first is help.
    if (kind === 'read') job.helped()
    job.wait()
    void listen(job.say)
  }
  const replay = () => (job.now.current.coaching ? again() : job.bar.onReplay())

  const hand = job.coaching && awake && !solved
  const playingHere = drummer.board === -1 ? drummer.now : null
  const lit =
    playingHere ?? (drumming && count > 0 && !solved ? (places[Math.min(count, places.length) - 1] ?? null) : null)
  return (
    <div className="screen drums">
      <TopBar {...job.bar} onReplay={replay} prompt={task.text} />
      <main className={`drums-room is-${kind} ${job.mood}`}>
        <Jungle
          band={solved ? [...band, task.friend] : band}
          glad={solved}
          hits={drummer.hits}
          all={all}
          onElephant={again}
          label="Hear the elephant again"
        />
        {kind === 'which' ? (
          <section className={`drums-cards of-${cards.length} ${awake || solved ? '' : 'asleep'}`}>
            {cards.map((card, i) => (
              <button
                key={shaken?.at === i ? `${i}-${shaken.n}` : i}
                className={`drums-card ${shaken?.at === i ? 'shake' : ''} ${solved && i === answer ? 'right' : ''} ${solved && i !== answer ? 'gone' : ''}`}
                onClick={() => choose(i)}
              >
                <Steps rhythm={card} now={drummer.board === i ? drummer.now : null} />
                {hand && i === answer && <Hand className="drums-pointer" />}
              </button>
            ))}
          </section>
        ) : (
          <section
            key={shaken?.at === -1 ? shaken.n : 0}
            className={`drums-plank ${shaken?.at === -1 ? 'shake' : ''} ${solved ? 'right' : ''}`}
          >
            <Steps
              rhythm={board}
              now={lit}
              done={drumming && !drummer.playing ? (places[count]?.beat ?? (count > 0 ? rhythm.length : 0)) : 0}
              open={drumming ? -1 : at}
              onTake={kind === 'build' && !solved ? take : undefined}
            />
          </section>
        )}
        {drumming && <HerDrum hits={mine} awake={awake} hand={hand} onHit={hit} />}
        {(kind === 'gap' || kind === 'build') && (
          <section className={`drums-beats ${awake || solved ? '' : 'asleep'}`}>
            {BEATS.map((beat) => (
              <button
                key={shaken?.at === beat ? `${beat}-${shaken.n}` : beat}
                className={`drums-beat ${beat} ${shaken?.at === beat ? 'shake' : ''}`}
                onClick={() => put(beat)}
                aria-label={BEAT_NAMES[beat]}
              >
                <BeatArt beat={beat} />
                {hand && beat === wanted && <Hand className="drums-pointer" />}
              </button>
            ))}
          </section>
        )}
      </main>
    </div>
  )
}
