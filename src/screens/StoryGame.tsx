/**
 * Story Time: a little book, a page at a time. Twinkle reads it, or she reads
 * it herself. Then the wind blows the pages about and she puts them back, and
 * tells what happened in it. A wrong answer opens the book again at the page
 * where the right one is.
 */
import { useRef, useState } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { FeelingFace, OpenPage, PagePicture } from '../components/StoryBook'
import { SmallScene } from '../components/SmallScene'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import type { Choice } from '../data/books'
import { yes } from '../games/phrases'
import {
  jobsIn,
  makeStoryRound,
  NOT_YET,
  lookAgainSay,
  orderSay,
  sentencesOf,
  titleSaid,
  WIND,
  type AskJob,
  type OrderJob,
  type Telling,
} from '../games/story'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { voiceOn } from '../lib/speech'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useIdle, useNap, useSay } from '../lib/talk'
import '../styles/story.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** What is on: the cover, a page being read, a question, or the pages to put in order. */
type Phase = 'cover' | 'read' | 'ask' | 'order'

const IDLE_MS = [12000, 13000]
/** A page that nobody turns: a word about it, and in the end it turns by itself. */
const TURN_MS = 9000
/** She reads a page herself: the arrow wakes after a moment, so that it is not all tapped through. */
const readFor = (text: string) => 900 + text.length * 45
/** The choices rest this long after a wrong one. */
const NAP_MS = 1200
const WILD = 7
const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export function StoryGame({ onFinish, onHome }: Props) {
  const [round] = useState<Telling[]>(() => {
    const { games, guides } = getState()
    return makeStoryRound(games.story.level, Math.random, itemWeight, (id) => guides[`book-${id}`] ?? 0)
  })
  const count = jobsIn(round)
  const [turn, setTurn] = useState(0)
  /** She asked for help on this page: once it is read, the hand is on the arrow. */
  const [pointed, setPointed] = useState(false)
  const [phase, setPhase] = useState<Phase>('cover')
  /** The page that is open, while reading and while looking back. */
  const [open, setOpen] = useState<number | null>(null)
  const [reading, setReading] = useState<number | null>(null)
  const [job, setJob] = useState<AskJob | OrderJob | null>(null)
  /** The pages put back so far, when they are being put in order. */
  const [placed, setPlaced] = useState(0)
  const [lit, setLit] = useState<number | null>(null)
  const [heard, setHeard] = useState<number | null>(null)
  const [shaken, setShaken] = useState<{ at: number; k: number } | null>(null)
  const [won, setWon] = useState(false)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => Array.from({ length: count }, () => null))
  const { say, talking, caption } = useSay()
  const { asleep, dozing, sleep, wake } = useNap()
  const { watch, rest } = useIdle()
  const later = useLater()
  const alive = useAlive()

  const now = useRef({
    turn: 0,
    page: 0,
    phase: 'cover' as Phase,
    /** Which of the jobs of the book is on; -1 is the guess in front of its last page. */
    at: 0,
    done: 0,
    placed: 0,
    clean: true,
    firstTime: false,
    misses: 0,
    slips: 0,
    wrong: 0,
    busy: true,
    over: false,
    /** Goes up whenever something new begins, so that what was still going on stops. */
    run: 0,
    marks: Array.from({ length: count }, () => null) as (boolean | null)[],
  })

  const telling = () => round[now.current.turn]
  const begin = () => ++now.current.run
  const live = (run: number) => alive() && now.current.run === run

  // ----------------------------------------------------------- the book

  /** Reads a page aloud, a sentence at a time. */
  const readOut = async (at: number, run: number) => {
    const sentences = sentencesOf(telling().book.pages[at].text)
    for (const [i, sentence] of sentences.entries()) {
      if (!live(run)) return false
      setReading(i)
      await say(sentence)
      if (!voiceOn()) await pause(readFor(sentence))
    }
    if (live(run)) setReading(null)
    return live(run)
  }

  const waitForTurn = (stage = 0) =>
    watch(() => {
      if (stage === 0 && !telling().alone) {
        void say('Turn the page.')
        waitForTurn(1)
      } else if (!telling().alone) turnPage()
    }, TURN_MS)

  const openPage = (at: number) => {
    const s = now.current
    const run = begin()
    s.phase = 'read'
    s.page = at
    s.busy = false
    setPhase('read')
    setOpen(at)
    setReading(null)
    setPointed(false)
    sfx.flip()
    rest()
    sleep(Infinity)
    void (async () => {
      await pause(350)
      if (telling().alone) {
        if (at === 0) void say('You read it to me!')
        await pause(readFor(telling().book.pages[at].text))
        if (live(run)) wake()
        return
      }
      if (!(await readOut(at, run))) return
      wake()
      waitForTurn()
    })()
  }

  function turnPage() {
    const s = now.current
    if (s.phase !== 'read') return
    const { book, guess } = telling()
    unlockAudio()
    if (guess && s.page === book.pages.length - 2) startJob(-1)
    else if (s.page + 1 < book.pages.length) openPage(s.page + 1)
    else startJob(0)
  }

  /** Tapping the words reads them aloud: also the way to get help with a word. */
  const hearPage = () => {
    const s = now.current
    if (s.phase !== 'read' || open === null) return
    unlockAudio()
    rest()
    const run = begin()
    void readOut(open, run).then((current) => {
      if (!current) return
      wake()
      waitForTurn()
    })
  }

  const startBook = (index: number) => {
    const s = now.current
    const run = begin()
    s.turn = index
    s.phase = 'cover'
    s.busy = true
    setTurn(index)
    setPhase('cover')
    setOpen(null)
    setJob(null)
    setWon(false)
    void Promise.all([say(titleSaid(round[index].book.title)), pause(1900)]).then(() => {
      if (live(run)) openPage(0)
    })
  }

  useMount(() => startBook(0))

  // ------------------------------------------------------------ the jobs

  const current = (): AskJob | OrderJob | null => {
    const { at } = now.current
    return at < 0 ? telling().guess : (telling().jobs[at] ?? null)
  }

  function startJob(at: number) {
    const s = now.current
    s.at = at
    const next = current()
    if (!next) {
      markGuided(`book-${telling().book.id}`)
      if (s.turn + 1 < round.length) startBook(s.turn + 1)
      else finish()
      return
    }
    const run = begin()
    s.phase = next.kind === 'order' ? 'order' : 'ask'
    s.busy = false
    s.clean = true
    s.misses = 0
    s.slips = 0
    s.placed = 0
    s.firstTime = needsGuide(next.kind === 'order' ? 'story-order' : 'story-ask')
    setPhase(s.phase)
    setOpen(next.kind === 'next' ? next.page : null)
    setReading(null)
    setJob(next)
    setPlaced(0)
    setLit(null)
    setHeard(null)
    setWon(false)
    sleep(Infinity)
    rest()
    if (next.kind === 'order') sfx.splash()
    void (async () => {
      await say(next.kind === 'order' ? `${WIND} ${orderSay(0)}` : next.say)
      if (!live(run)) return
      if (s.firstTime) help()
      else await choicesWake(next, run)
    })()
  }

  /** Why, and what will happen: the answers are read out one by one, unless she is reading herself. */
  async function choicesWake(next: AskJob | OrderJob, run: number) {
    if ((next.kind === 'why' || next.kind === 'next') && !telling().alone) {
      for (const [i, { label }] of next.choices.entries()) {
        setHeard(i)
        await say(label)
        if (!live(run)) return
      }
      setHeard(null)
    }
    if (!live(run)) return
    wake()
    wait()
  }

  const wait = (stage = 0) =>
    watch(() => {
      const s = now.current
      if (s.over || s.busy) return
      if (stage >= 1) {
        help()
        return
      }
      void say(question())
      wait(1)
    }, IDLE_MS[Math.min(stage, 1)])

  const question = () => {
    const one = current()
    return one === null ? '' : one.kind === 'order' ? orderSay(now.current.placed) : one.say
  }

  /** Which card is right just now. */
  const rightAt = () => {
    const one = current()!
    return one.kind === 'order' ? one.mixed.indexOf(now.current.placed) : one.answer
  }

  /** Looks it up together: the page with the answer is read once more, and then the right card lights up. */
  function help(lead = '', light = true) {
    const s = now.current
    const one = current()
    if (!one || s.busy) return
    if (light && !s.firstTime) s.clean = false
    const run = begin()
    rest()
    setHeard(null)
    sleep(Infinity)
    void (async () => {
      if (lead) await say(lead, true)
      if (!live(run)) return
      if (one.kind === 'order') {
        if (light) {
          setLit(rightAt())
          await say(telling().book.pages[s.placed].text, true)
        }
      } else {
        setOpen(one.page)
        sfx.flip()
        await pause(300)
        if (!(await readOut(one.page, run))) return
        await say(one.say)
        if (live(run) && light) setLit(one.answer)
      }
      if (!live(run)) return
      wake()
      wait(1)
    })()
  }

  function finish() {
    const s = now.current
    s.over = true
    rest()
    const clean = s.marks.filter(Boolean).length
    const wild = s.wrong >= WILD
    onFinish({
      asked: count,
      firstTry: clean,
      stars: wild ? 0 : clean,
      wild,
      outcome: outcomeFor(count, clean),
      earned: !wild && clean * 5 >= count * 3,
    })
  }

  /** The job is done: a star for it, and the words for it while the page is open. */
  const enjoy = (one: AskJob | OrderJob) => {
    const s = now.current
    const run = begin()
    s.busy = true
    s.marks = s.marks.map((m, i) => (i === s.done ? s.clean || s.firstTime : m))
    s.done++
    setMarks(s.marks)
    if (s.firstTime) markGuided(one.kind === 'order' ? 'story-order' : 'story-ask')
    else recordItem(one.key, !s.clean)
    rest()
    sleep(Infinity)
    setLit(null)
    setHeard(null)
    setWon(true)
    sfx.correct()
    buzz()
    const words =
      one.kind === 'order' ? `${yes(Math.random)} Now the story is whole again.` : `${yes(Math.random)} ${one.tell}`
    if (one.kind !== 'order') setOpen(one.page)
    void Promise.all([say(words, true), pause(one.kind === 'next' ? 900 : 2100)]).then(() => {
      if (!live(run)) return
      if (one.kind === 'next') openPage(telling().book.pages.length - 1)
      else startJob(s.at + 1)
    })
  }

  const tap = (i: number) => {
    const s = now.current
    const one = current()
    if (!one || s.over || s.busy || dozing() || s.phase === 'read') return
    unlockAudio()
    if (i === rightAt()) {
      setLit(null)
      s.misses = 0
      if (one.kind !== 'order') {
        enjoy(one)
        return
      }
      const page = s.placed++
      setPlaced(s.placed)
      sfx.pop()
      // With one page left it knows its own way home.
      if (s.placed >= one.mixed.length - 1) {
        s.placed = one.mixed.length
        later(() => setPlaced(one.mixed.length), 500)
        enjoy(one)
        return
      }
      const run = begin()
      sleep(500)
      void (async () => {
        if (!telling().alone) await say(telling().book.pages[page].text)
        if (!live(run)) return
        await say(orderSay(s.placed))
        if (live(run) && s.firstTime) help()
      })()
      wait()
      return
    }
    s.misses++
    s.slips++
    s.wrong++
    if (!s.firstTime && (one.kind !== 'order' || s.slips > 1)) s.clean = false
    setShaken({ at: i, k: Date.now() })
    sfx.wrong()
    if (one.kind === 'order' && s.misses < 2) {
      const run = begin()
      sleep(NAP_MS)
      void say(`${NOT_YET} ${orderSay(s.placed)}`, true).then(() => live(run) && wake())
      wait()
      return
    }
    help(one.kind === 'order' ? `${NOT_YET} ${orderSay(s.placed)}` : lookAgainSay(one, i), s.misses >= 2)
  }

  const replay = () => {
    const s = now.current
    unlockAudio()
    if (s.phase === 'read') hearPage()
    else if (!s.busy && !s.over && s.phase !== 'cover') {
      const run = begin()
      const one = current()!
      void say(question()).then(() => {
        if (live(run)) void choicesWake(one, run)
      })
      wait()
    }
  }

  const showMe = () => {
    const s = now.current
    unlockAudio()
    if (s.phase === 'read') {
      setPointed(true)
      hearPage()
    } else if (s.phase !== 'cover') help()
  }

  const { book, words, sentences } = round[turn]
  const prompt =
    phase === 'cover' || phase === 'read' || !job
      ? book.title
      : job.kind === 'order'
        ? placed >= job.mixed.length
          ? 'The story is whole again!'
          : orderSay(placed)
        : job.say
  const last = open === book.pages.length - 1

  return (
    <div className="screen story">
      <TopBar
        onHome={onHome}
        prompt={prompt}
        caption={phase === 'read' ? null : caption}
        onReplay={replay}
        talking={talking}
        onShowMe={phase === 'cover' ? undefined : showMe}
        marks={marks}
        current={Math.min(marks.indexOf(null) < 0 ? count - 1 : marks.indexOf(null), count - 1)}
      />
      <main className={`story-body ${phase}`}>
        <div className={`story-book ${phase === 'order' && sentences ? 'lines' : ''}`}>
          {phase === 'order' && job?.kind === 'order' ? (
            <ol className="story-frames" style={{ ['--pages' as string]: book.pages.length }}>
              {book.pages.map((page, i) => (
                <li key={i} className={i < placed ? 'full' : i === placed ? 'next' : ''}>
                  {i < placed ? (
                    sentences ? (
                      <span className="story-line">{page.text}</span>
                    ) : (
                      <PagePicture page={page} still />
                    )
                  ) : (
                    <b>{i + 1}</b>
                  )}
                </li>
              ))}
            </ol>
          ) : open !== null ? (
            <OpenPage key={open} page={book.pages[open]} reading={reading} onHear={hearPage} />
          ) : phase === 'ask' ? (
            // The front has the answer on it as often as not, so the book lies on its face while she thinks.
            <div key="back" className="book-cover book-back" aria-hidden="true">
              <b>?</b>
            </div>
          ) : (
            <div key="front" className="book-cover">
              <img src={emojiUrl(book.hero)} alt="" draggable={false} />
              <strong>{book.title}</strong>
            </div>
          )}
        </div>
        <div className="story-below">
          {phase === 'read' && (
            <button
              className={`story-turn ${asleep ? 'asleep' : 'ready'}`}
              onClick={() => !dozing() && turnPage()}
              aria-label={last ? 'Close the book' : 'Turn the page'}
            >
              <span className="story-dots">
                {book.pages.map((_, i) => (
                  <i key={i} className={i <= (open ?? 0) ? 'on' : ''} />
                ))}
              </span>
              <span className="story-arrow">
                <Icon name={last ? 'check' : 'play'} filled={!last} />
                {pointed && !asleep && <Hand className="words-hand" />}
              </span>
            </button>
          )}
          {phase === 'order' && job?.kind === 'order' && (
            <div className={`story-pages ${sentences ? 'lines' : ''} ${asleep ? 'asleep' : ''}`}>
              {job.mixed.map((page, i) => (
                <button
                  key={i}
                  className={`${page < placed ? 'gone' : ''} ${shaken?.at === i ? 'shake' : ''} ${lit === i ? 'lit' : ''}`}
                  style={{ ['--i' as string]: i }}
                  onAnimationEnd={(e) => e.animationName === 'shake' && setShaken(null)}
                  onClick={() => tap(i)}
                  disabled={page < placed}
                  aria-label={book.pages[page].text}
                >
                  {sentences ? (
                    <span className="story-line">{book.pages[page].text}</span>
                  ) : (
                    <PagePicture page={book.pages[page]} still />
                  )}
                  {lit === i && !asleep && <Hand className="words-hand" />}
                </button>
              ))}
            </div>
          )}
          {phase === 'ask' && job && job.kind !== 'order' && (
            <div
              className={`story-choices ${words ? 'words' : ''} ${job.kind === 'why' || job.kind === 'next' ? 'long' : ''} ${asleep && !won ? 'asleep' : ''}`}
            >
              {job.choices.map((choice, i) => (
                <button
                  key={i}
                  className={`${shaken?.at === i ? 'shake' : ''} ${lit === i || heard === i ? 'lit' : ''} ${won ? (i === job.answer ? 'right' : 'gone') : ''}`}
                  onAnimationEnd={(e) => e.animationName === 'shake' && setShaken(null)}
                  onClick={() => tap(i)}
                  aria-label={choice.label}
                >
                  {!words && <ChoicePicture choice={choice} />}
                  <span>{choice.label}</span>
                  {lit === i && !asleep && <Hand className="words-hand" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

function ChoicePicture({ choice }: { choice: Choice }) {
  if (choice.feeling) return <FeelingFace feeling={choice.feeling} />
  if (choice.place) return <SmallScene place={choice.place} placed={[]} />
  return <img src={emojiUrl(choice.pic!)} alt="" draggable={false} />
}
