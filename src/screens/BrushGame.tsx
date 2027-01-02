/**
 * Magic Brush: her brush is a magic one. She writes a Chinese character stroke by stroke, in the right order and
 * direction, and what it means comes to life: 鱼 wobbles, becomes a fish, and swims off into the painting beside the
 * paper. After five of them the painting is full, everything in it moves, and she can tap it all.
 *
 * Nothing ever fails here. A line in the wrong place dries away like water, and the brush shows the way once more.
 */
import { useEffect, useRef, useState } from 'react'
import { Living } from '../brush/Living'
import { NOISES } from '../brush/noises'
import { Painting, type PaintingHandle } from '../brush/Painting'
import { Panda } from '../brush/Panda'
import { Paper } from '../brush/Paper'
import { Splash } from '../brush/Splash'
import { Turning } from '../brush/Turning'
import { Icon } from '../components/Icon'
import { Look } from '../components/Look'
import { TopBar } from '../components/TopBar'
import { gloss, zhClip } from '../data/chinese'
import {
  ALIVE_SAY,
  astraySay,
  HOW_SAY,
  MAGIC_SAY,
  makeBrushRound,
  SECOND_SAY,
  strokesOf,
  TOGETHER_SAY,
  type Astray,
  type BrushTask,
} from '../games/brush'
import { said, saidTwice } from '../games/chinese'
import { clipsOn, loadLines, type Line } from '../lib/clips'
import { calm, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, needsGuide, type RoundResult } from '../lib/store'
import { useClips, useIdle, useSay } from '../lib/talk'
import { useJob, useJobs, type JobProps, type Say } from '../lib/task'
import '../styles/brush.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

const GUIDE = 'brush'
/** The strokes are counted in Chinese while she writes: one, two, three. */
const COUNT = ['yi1', 'er4', 'san1', 'si4', 'wu3', 'liu4', 'qi1', 'ba1', 'jiu3', 'shi2']
const countOf = (stroke: number): Line => (COUNT[stroke - 1] ? [zhClip(COUNT[stroke - 1])] : [])
/** More lines than this that were no stroke, and she has not done it by herself. */
const STRAYS = 3

/** The character trembles, and turns into what it means; that is looked at, and flies into the painting. */
const TREMBLE_MS = 900
/** Two characters come together first. */
const TOGETHER_MS = 1500
const ASIDE_MS = 650
const ALIVE_MS = 2600
const FLY_MS = 900
/** At the end, with nothing tapped: on to the stars. */
const LOOK_MS = 9000
/** Her red seal on the painting is the last thing she sees of it. */
const SIGNED_MS = 1100

export function BrushGame({ onFinish, onHome }: Props) {
  const [round] = useState<BrushTask[]>(() => makeBrushRound(getState().games.brush.level, Math.random, itemWeight))
  const [painted, setPainted] = useState(0)
  const painting = useRef<PaintingHandle>(null)
  const jobs = useJobs(round.length, onHome, onFinish)
  const { tell, hush, talking, caption } = useClips()
  const done = painted === round.length
  const names = round.map(({ word }) => `${word.hanzi}, ${word.pinyin}, ${word.means}`)
  const [touched, setTouched] = useState(0)
  const [signed, setSigned] = useState(false)

  useMount(() => {
    loadLines(round.map(({ word }) => said(word)))
    loadLines(COUNT.map((name) => [zhClip(name)]))
  })

  return (
    <div className={`screen brush ${done ? 'finished' : ''}`}>
      {done ? (
        <Finished
          key="done"
          touched={touched}
          talking={talking}
          caption={caption}
          hush={hush}
          marks={jobs.marks}
          onHome={jobs.onNext}
          onSign={() => setSigned(true)}
          onDone={jobs.onNext}
        />
      ) : (
        <Writing
          key={jobs.index}
          task={round[jobs.index]}
          {...jobs}
          // Nothing she writes is so wrong that it costs her the stars.
          onWrong={() => {}}
          // The last one is not over before the whole painting has been looked at.
          onNext={() => {
            setPainted(jobs.index + 1)
            if (jobs.index + 1 < round.length) jobs.onNext()
          }}
          boxOf={() => painting.current?.boxOf(jobs.index) ?? null}
        />
      )}
      <Painting
        ref={painting}
        things={round.map(({ life }) => life)}
        painted={painted}
        done={done}
        signed={signed}
        names={names}
        onTouch={(at) => {
          unlockAudio()
          // While she writes it only moves, so as not to talk over what is being said there.
          if (!done) return
          setTouched((n) => n + 1)
          void tell([120, ...said(round[at].word)], gloss(round[at].word))
        }}
      />
    </div>
  )
}

/**
 * turning: the picture becomes writing. write: she writes. aside: the first of two characters makes room for the
 * second. tremble, alive, fly: what becomes of it.
 */
type Stage = 'turning' | 'write' | 'aside' | 'tremble' | 'alive' | 'fly'
const isOver = (stage: Stage) => stage === 'tremble' || stage === 'alive' || stage === 'fly'

type WritingProps = JobProps & { task: BrushTask; boxOf: () => DOMRect | null }

function Writing({ task, boxOf, ...round }: WritingProps) {
  const { word, hanzi, life, help, turning } = task
  const [heard] = useState(clipsOn)
  const [stage, setStage] = useState<Stage>(turning ? 'turning' : 'write')
  /** Which of two characters she is at. */
  const [at, setAt] = useState(0)
  const thing = useRef<HTMLDivElement>(null)
  /** What is being said are the numbers of the strokes. Anything else is not interrupted for the next number. */
  const counting = useRef(false)
  const { tell, hush, talking, caption } = useClips()
  // What she is to write from memory is not written at the top of the screen.
  const secret = help === 'memory' && !isOver(stage)
  const written = secret ? `${word.pinyin} (${word.means})` : gloss(word)

  /** Its name in Chinese, twice; written out where there is no voice. */
  const name = (line: Line = saidTwice(said(word))) => {
    counting.current = false
    return tell(line, heard ? null : written)
  }

  const fly = () => {
    setStage('fly')
    sfx.whoosh()
    const from = thing.current?.getBoundingClientRect()
    const to = boxOf()
    if (from && to && from.width > 0 && !calm()) {
      const x = to.left + to.width / 2 - from.left - from.width / 2
      const y = to.top + to.height / 2 - from.top - from.height / 2
      const size = Math.min(to.width / from.width, to.height / from.height)
      // Up in a bow first, and then down to its place.
      thing.current?.animate?.(
        [
          { transform: 'none', easing: 'cubic-bezier(0.3, 0, 0.7, 1)' },
          {
            transform: `translate(${x * 0.45}px, ${Math.min(0, y) * 0.6 - from.height * 0.16}px) scale(${(1 + size) / 2}) rotate(-8deg)`,
            easing: 'cubic-bezier(0.3, 0, 0.5, 1)',
          },
          { transform: `translate(${x}px, ${y}px) scale(${size})` },
        ],
        { duration: FLY_MS, fill: 'forwards' },
      )
    }
    later(() => {
      sfx.pop()
      round.onNext()
    }, FLY_MS)
  }

  const coach = (say: Say) => {
    hush()
    setStage((was) => (was === 'turning' ? 'write' : was))
    const how = needsGuide(GUIDE) ? HOW_SAY : TOGETHER_SAY
    void say(how, true).then((current) => current && name(said(word)))
  }

  const opening = round.index === 0 && needsGuide(GUIDE) ? `${MAGIC_SAY} ${task.say}` : task.say
  const job = useJob(
    {
      key: task.key,
      say: opening,
      guide: GUIDE,
      // Its name comes after the question. When nothing happens for a while she hears what to do, and not that again.
      asked: () => {
        void name()
        goOn(help === 'full' ? HOW_SAY : task.say)
        wait()
      },
    },
    { ...round, onNext: fly },
    coach,
  )
  const { now, mood, coaching, say, wait, later, settle, enjoy, slip, helped, goOn, bar } = job

  /** She is writing: whatever was being said has been said, and help is not needed for a while. */
  const press = () => {
    if (!now.current.coaching) wait()
  }

  const stray = (astray: Astray, times: number) => {
    const s = now.current
    if (s.coaching || s.firstTime || help === 'full') {
      sfx.drop()
      if (times >= STRAYS) helped()
      // The brush shows it. Only when that is not enough are there words for it too.
      if (times % 2) return
      hush()
      void say(astraySay(astray), true)
      return
    }
    hush()
    // Finding out where it begins is what these levels are about. The first time the red dot is help enough.
    if (times === 1) {
      sfx.drop()
      void say(astraySay(astray), true)
    } else void slip(astraySay(astray), sfx.drop)
  }

  const strokes = strokesOf(hanzi[at]).length

  /** One, two, three. The last one is counted together with what follows it. */
  const count = (stroke: number) => {
    press()
    if (stroke === strokes || bar.talking || (talking && !counting.current)) return
    counting.current = true
    void tell(countOf(stroke)).then((current) => {
      if (current) counting.current = false
    })
  }

  const complete = () => {
    const last = countOf(strokes)
    if (at + 1 < hanzi.length) {
      sfx.star()
      setStage('aside')
      later(() => {
        setAt(at + 1)
        setStage('write')
      }, ASIDE_MS)
      void tell(last).then((current) => current && say(SECOND_SAY))
      press()
      return
    }
    settle()
    setStage('tremble')
    sfx.awaken()
    later(
      () => {
        setStage('alive')
        NOISES[life.noise]()
        const many = life.count ?? 1
        for (let i = 1; i < many; i++) later(() => sfx.hop(i), i * 90)
      },
      hanzi.length > 1 ? TOGETHER_MS : TREMBLE_MS,
    )
    void tell([...last, 450, ...said(word)], gloss(word)).then(() => enjoy(life.say, ALIVE_MS))
  }

  const replay = () => {
    if (now.current.busy) return
    unlockAudio()
    hush()
    void say(task.say).then((current) => current && name())
    press()
  }

  const living = stage === 'alive' || stage === 'fly'
  const showing = bar.caption ?? caption
  return (
    <>
      <TopBar
        {...bar}
        prompt={written}
        caption={showing}
        talking={bar.talking || talking}
        onReplay={replay}
        onShowMe={() => {
          if (!now.current.busy) bar.onShowMe()
        }}
      />
      <section className="brush-desk">
        <div className={`brush-sheet ${stage}`}>
          <Paper
            key={at}
            hanzi={hanzi[at]}
            help={help}
            coaching={coaching}
            closed={stage !== 'write'}
            awake={isOver(stage)}
            onPress={press}
            onStroke={count}
            onWritten={complete}
            onStray={stray}
            // Shown once, she still found most of it. After that it was done with help.
            onShown={(times) => times > 1 && helped()}
          />
          {stage === 'tremble' && hanzi.length > 1 && <Together hanzi={hanzi} />}
          {stage === 'turning' && <Turning word={word} onOver={() => setStage('write')} />}
          {living && (
            <>
              <Splash />
              <div ref={thing} className={`brush-thing ${(life.count ?? 1) > 1 ? 'many' : ''}`}>
                <Living life={life} go={1} born />
              </div>
            </>
          )}
        </div>
      </section>
      <section className="brush-friends">
        <Panda happy={mood === 'happy' || stage === 'tremble'} />
        <Card task={task} at={at} stage={stage} onHear={() => now.current.busy || void name(said(word))} />
      </section>
    </>
  )
}

/** Both characters side by side, in ink: two of them make a word. */
function Together({ hanzi }: { hanzi: string[] }) {
  return (
    <svg className="brush-both" viewBox="0 0 1024 512" aria-hidden="true">
      {hanzi.map((one, i) => (
        <g key={i} transform={`translate(${i * 512})`}>
          <g className={i ? 'right' : 'left'}>
            {strokesOf(one).map(({ outline }, n) => (
              <path key={n} className="brush-ink" d={outline} />
            ))}
          </g>
        </g>
      ))}
    </svg>
  )
}

/** What it means, as a picture, and how it is said. From memory the character itself is not given away. */
function Card({ task, at, stage, onHear }: { task: BrushTask; at: number; stage: Stage; onHear: () => void }) {
  const { word, hanzi, help } = task
  const over = isOver(stage)
  const hidden = help === 'memory' && !over
  const hear = () => {
    unlockAudio()
    onHear()
  }
  return (
    <button
      className={`brush-card ${hanzi.length > 1 && word.look.size === 'small' ? 'tiny' : ''}`}
      onClick={hear}
      aria-label={`${word.pinyin}, ${word.means}. Tap to hear it.`}
    >
      <Look look={word.look} className="brush-card-look" />
      <span className="brush-card-word">
        {hidden ? (
          <b className="kai">?</b>
        ) : (
          <b className="kai">
            {hanzi.map((one, i) => (
              <span key={i} className={hanzi.length > 1 ? (over || i < at ? 'done' : i === at ? 'now' : 'next') : ''}>
                {one}
              </span>
            ))}
          </b>
        )}
        <small className="kai">{word.pinyin}</small>
      </span>
    </button>
  )
}

type FinishedProps = {
  /** Counts the things she tapped. */
  touched: number
  talking: boolean
  caption: string | null
  hush: () => void
  marks: (boolean | null)[]
  onHome: () => void
  /** She is done with it: her seal goes on the painting. */
  onSign: () => void
  onDone: () => void
}

/** The painting is full. She looks at it and taps the things in it for as long as she likes. */
function Finished({ touched, talking, caption, hush, marks, onHome, onSign, onDone }: FinishedProps) {
  const voice = useSay()
  const { watch, rest } = useIdle()
  const later = useLater()
  const over = useRef(false)

  const finish = () => {
    if (over.current) return
    over.current = true
    rest()
    hush()
    later(() => sfx.thump(0.6), 280)
    onSign()
    later(onDone, SIGNED_MS)
  }
  const ask = () => {
    hush()
    void voice.say(ALIVE_SAY)
  }
  useMount(() => {
    sfx.win()
    void voice.say(ALIVE_SAY)
  })
  const latest = useRef(finish)
  useEffect(() => {
    latest.current = finish
  })
  // Everything she taps gives her that much longer.
  useEffect(() => watch(() => latest.current(), touched > 0 ? LOOK_MS : LOOK_MS + 3000), [touched, watch])
  return (
    <>
      <TopBar
        onHome={onHome}
        prompt="Your painting is alive!"
        caption={caption}
        onReplay={ask}
        talking={talking || voice.talking}
        marks={marks}
        current={marks.length - 1}
      />
      <div className="brush-end">
        <Panda happy />
        <button className="feed-give brush-done" onClick={finish} aria-label="On to the stars">
          <Icon name="check" />
        </button>
      </div>
    </>
  )
}
