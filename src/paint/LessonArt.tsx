/** A drawing lesson as a picture: finished, as far as one step, or only the lines of one step. */
import { pathData } from '../tracing/geometry'
import type { Lesson } from './lessons'

type Props = {
  lesson: Lesson
  /** As it looks after this step; the lines of the step itself stand out. */
  until?: number
  /** Nothing but the lines of this step. */
  only?: number
  className?: string
}

export function LessonArt({ lesson, until, only, className }: Props) {
  return (
    <svg
      className={`page-art lesson-art ${className ?? ''}`}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      {lesson.steps.map(({ lines }, i) => {
        if (only !== undefined ? i !== only : until !== undefined && i > until) return null
        return lines.map((points, n) => (
          <path key={`${i}-${n}`} d={pathData(points)} pathLength={1} className={until === i ? 'new' : undefined} />
        ))
      })}
    </svg>
  )
}
