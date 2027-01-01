/**
 * Paint & Draw: choose a blank page, a picture to colour, drawing together
 * with Twinkle, or painting by numbers. Choosing is by picture, since the child cannot read yet. Finished
 * paintings hang on a wall, which she can visit from here.
 */
import { useState } from 'react'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import type { RoundResult } from '../lib/store'
import { DrawWithMe } from '../paint/DrawWithMe'
import type { Op } from '../paint/ink'
import { loadPictures } from '../paint/keep'
import { LessonArt } from '../paint/LessonArt'
import { DRAW_SAY, LESSON_BY_ID, LESSONS, type Lesson } from '../paint/lessons'
import { NumberPainter } from '../paint/NumberPainter'
import { PageArt } from '../paint/PageArt'
import { PAGES, type Page } from '../paint/pages'
import { Painter } from '../paint/Painter'
import { PictureWall } from '../paint/PictureWall'
import { loadWall } from '../paint/wall'

type Props = {
  onFinish: (result: RoundResult, picture?: string) => void
  onHome: () => void
}

type Choice =
  | { kind: 'free' }
  | { kind: 'numbers' }
  | { kind: 'colour'; page: Page }
  | { kind: 'wall' }
  | { kind: 'lessons' }
  | { kind: 'lesson'; lesson: Lesson; begun?: { ops: Op[]; step: number } }
  | { kind: 'drawn'; lesson: Lesson; ops: Op[] }

const ASK = 'What shall we paint?'

export function PaintGame({ onFinish, onHome }: Props) {
  const [choice, setChoice] = useState<Choice | null>(null)
  const [wall] = useState(loadWall)
  /** Pictures she has begun: they come first, with a brush on them. */
  const [pictures] = useState(loadPictures)
  const begun = pictures.map((picture) => picture.page)
  const [pages] = useState(() => {
    const first = pictures.flatMap(({ page: id }) => PAGES.filter((page) => page.id === id))
    return [...first, ...PAGES.filter((page) => !first.includes(page))]
  })

  useMount(() => {
    void speak(ASK)
  })

  if (choice?.kind === 'wall')
    return (
      <PictureWall
        pictures={wall}
        onBack={() => {
          setChoice(null)
          void speak(ASK)
        }}
      />
    )
  if (choice?.kind === 'numbers') return <NumberPainter onFinish={onFinish} onHome={onHome} />
  if (choice?.kind === 'lesson')
    return (
      <DrawWithMe
        lesson={choice.lesson}
        begun={choice.begun}
        onDrawn={(ops) => setChoice({ kind: 'drawn', lesson: choice.lesson, ops })}
        onHome={onHome}
      />
    )
  if (choice?.kind === 'drawn')
    return (
      <Painter
        page={null}
        drawing={{ id: choice.lesson.id, name: choice.lesson.name, ops: choice.ops }}
        onFinish={onFinish}
        onHome={onHome}
      />
    )
  if (choice && choice.kind !== 'lessons')
    return <Painter page={choice.kind === 'colour' ? choice.page : null} onFinish={onFinish} onHome={onHome} />

  // Each kind of painting says what to do as it opens, so nothing is said here that it would cut short.
  const start = (next: Choice) => {
    unlockAudio()
    sfx.tap()
    setChoice(next)
  }

  /** One she has begun goes on where it was: at the next line, or with the colours. */
  const draw = (lesson: Lesson) => {
    const left = pictures.find(({ page }) => page === lesson.id)
    if (left && left.step === undefined) return start({ kind: 'drawn', lesson, ops: left.ops })
    start({ kind: 'lesson', lesson, begun: left && { ops: left.ops, step: left.step! } })
  }

  if (choice?.kind === 'lessons')
    return (
      <div className="screen paint">
        <TopBar
          onHome={() => {
            sfx.tap()
            setChoice(null)
            void speak(ASK)
          }}
          back
          prompt={DRAW_SAY.pick}
          onReplay={() => void speak(DRAW_SAY.pick)}
        />
        <main className="paint-picker" key="lessons">
          {LESSONS.map((lesson) => (
            <button
              key={lesson.id}
              className="paint-option picture"
              onClick={() => draw(lesson)}
              aria-label={DRAW_SAY.go(lesson)}
            >
              <LessonArt lesson={lesson} />
              {begun.includes(lesson.id) && (
                <span className="paint-begun">
                  <Icon name="brush" />
                </span>
              )}
            </button>
          ))}
        </main>
      </div>
    )

  return (
    <div className="screen paint">
      <TopBar onHome={onHome} prompt={ASK} onReplay={() => void speak(ASK)} />
      <main className="paint-picker">
        <button className="paint-option" onClick={() => start({ kind: 'free' })} aria-label="My own picture">
          <svg className="paint-sample" viewBox="0 0 100 70" aria-hidden="true">
            <path className="scribble-a" d="M10 48C22 14 34 14 40 40S58 62 66 30" />
            <path className="scribble-b" d="M56 54C68 60 82 52 90 38" />
            <circle className="scribble-c" cx={80} cy={18} r={9} />
          </svg>
          <span className="paint-option-label">My picture</span>
        </button>
        <button
          className="paint-option"
          onClick={() => {
            start({ kind: 'lessons' })
            void speak(DRAW_SAY.pick)
          }}
          aria-label="Draw with me"
        >
          <LessonArt lesson={LESSON_BY_ID['draw-cat']} until={2} />
          <span className="paint-option-label">Draw</span>
        </button>
        <button className="paint-option" onClick={() => start({ kind: 'numbers' })} aria-label="Paint by numbers">
          <svg className="paint-sample" viewBox="0 0 100 70" aria-hidden="true">
            <circle cx={22} cy={36} r={17} fill="#E53935" />
            <circle cx={50} cy={30} r={17} fill="#FDD835" />
            <circle cx={78} cy={36} r={17} fill="#1E88E5" />
            <text x={22} y={44} className="paint-sample-number" fill="#fff">
              1
            </text>
            <text x={50} y={38} className="paint-sample-number" fill="#2b2a4c">
              2
            </text>
            <text x={78} y={44} className="paint-sample-number" fill="#fff">
              3
            </text>
          </svg>
          <span className="paint-option-label">By numbers</span>
        </button>
        {wall.length > 0 && (
          <button className="paint-option" onClick={() => start({ kind: 'wall' })} aria-label="My wall">
            <img className="paint-wall-newest" src={wall[0].src} alt="" draggable={false} />
            <span className="paint-option-label">My wall</span>
          </button>
        )}
        {pages.map((page) => (
          <button
            key={page.id}
            className="paint-option picture"
            onClick={() => start({ kind: 'colour', page })}
            aria-label={begun.includes(page.id) ? `Go on colouring the ${page.name}` : `Colour the ${page.name}`}
          >
            <PageArt page={page} />
            {begun.includes(page.id) && (
              <span className="paint-begun">
                <Icon name="brush" />
              </span>
            )}
          </button>
        ))}
      </main>
    </div>
  )
}
