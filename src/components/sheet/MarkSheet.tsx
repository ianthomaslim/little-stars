/** A sheet to draw on: a circle around it, a tick beside it, a line under it, a cross through it. */
import { useRef, useState } from 'react'
import { emojiName } from '../../data/emoji'
import { yes } from '../../games/phrases'
import { MEANS, SEES, SHEET_SAYS, type Item, type Layout, type MarkTask } from '../../games/sheet'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import type { Pt } from '../../tracing/geometry'
import { isStruck, isTap, marksOn, pathOf, tickedAt, type Mark } from '../../tracing/marks'
import { Desk, Done, Paper } from './Desk'
import { ItemArt } from './ItemArt'
import { usePencil } from './usePencil'

/** So long after a line it may be the first part of something. */
const PART_MS = 1100
/** For a cross, there is time to think about the second line. */
const CROSS_MS = 2600
const AGAIN_MS = 2400
const READY_MS = 6000

/** Where it counts which one is the first: an arrow shows from where to where. */
const IN_ROWS: ReadonlySet<Layout> = new Set(['row', 'spelt', 'lines'])

type Found = { at: number; mark: Mark; ids: number[] }
const labelOf = ({ pic, text, dots }: Item): string => (pic ? emojiName(pic) : (text ?? `${dots} dots`))

export function MarkSheet({ task, ...round }: JobProps & { task: MarkTask }) {
  const [found, setFound] = useState<Found[]>([])
  const [drew, setDrew] = useState(false)
  const [toDone, setToDone] = useState(false)
  const s = useRef({ found: [] as Found[], parts: [] as { id: number; points: Pt[] }[], odd: 0, turn: 0, taps: 0 })
  const later = useLater()
  const { now, mood, coaching, say, wait, rest, enjoy, slip, bar } = useJob(task, round, (say) => {
    void say(task.show, true)
    // What is right already stays. Where it does not matter which, she begins again.
    if (task.many) wipe()
    later(teach, 900)
  })

  const has = (at: number, mark?: Mark) => s.current.found.some((one) => one.at === at && (!mark || one.mark === mark))
  const wantedBy = (at: number) => task.orders.find((order) => order.at.includes(at))
  const enough = () =>
    task.many
      ? s.current.found.length === task.many
      : task.orders.every(({ at, mark }) => at.every((one) => has(one, mark)))
  /** The next one that is missing. */
  const missing = (): { at: number; mark: Mark } | null => {
    if (enough()) return null
    for (const { at, mark } of task.orders) {
      const next = at.find((one) => !has(one))
      if (next !== undefined) return { at: next, mark }
    }
    return null
  }

  const pencil = usePencil({
    onStart: () => {
      if (now.current.busy) return false
      rest()
      s.current.turn++
      setDrew(true)
      return true
    },
    onLine: (points, id) => read(points, id),
    onTurn: () => s.current.found.flatMap(({ at, mark }) => pathOf(mark, pencil.rectOf(`${at}`), boxOf(at))),
  })
  const boxOf = (at: number) => (task.boxes ? pencil.rectOf(`box-${at}`) : undefined)

  function teach() {
    const next = missing()
    if (!now.current.coaching || now.current.busy || pencil.drawing()) return
    setToDone(!next)
    if (!next) return
    const mine = ++s.current.turn
    void pencil.show(pathOf(next.mark, pencil.rectOf(`${next.at}`), boxOf(next.at))).then((whole) => {
      if (whole) later(() => mine === s.current.turn && teach(), AGAIN_MS)
    })
  }

  function wipe() {
    s.current.found = []
    s.current.parts = []
    setFound([])
    pencil.drop()
  }
  /** What is not right fades, and what is stays. */
  const fade = () => {
    const ids = s.current.parts.map(({ id }) => id)
    s.current.parts = []
    pencil.drop(ids)
  }
  const wrong = (why: string) => {
    fade()
    if (now.current.coaching) {
      sfx.boop()
      later(teach, 500)
    } else void slip(why)
  }

  /** What can this be? A line may still be a part of something: then there is a moment for the rest of it. */
  const read = (points: Pt[], id: number) => {
    const at = s.current
    const mine = at.turn
    const size = Math.min(...task.items.map((_, i) => Math.min(pencil.rectOf(`${i}`).w, pencil.rectOf(`${i}`).h)))
    if (isTap(points, Math.max(24, size))) {
      pencil.drop([id])
      if (!at.parts.length && ++at.taps % 2 === 0) void say(SHEET_SAYS.draw, true)
      again()
      return
    }
    at.parts.push({ id, points })
    const rects = task.items.map((_, i) => pencil.rectOf(`${i}`))
    const lines = at.parts.map((part) => part.points)
    const ticked = tickedAt(
      points,
      rects.map((rect, i) => (task.boxes ? [rect, boxOf(i)!] : [rect])),
    )
    const hits = rects
      .flatMap((rect, i) => marksOn(lines, rect, boxOf(i)).map((mark) => ({ at: i, mark })))
      .filter((hit) => hit.mark !== 'tick' || hit.at === ticked)
    const right = hits.filter((hit) => wantedBy(hit.at)?.mark === hit.mark)
    const others = hits.filter((hit) => !wantedBy(hit.at))
    const ring = hits.filter(({ mark }) => mark === 'circle').length

    if (right.length && !others.length && (ring < 2 || task.finish)) return accept(right)
    if (ring > 1) return wrong(SHEET_SAYS.both)
    const open = missing()
    const crossing = task.orders.some(({ mark }) => mark === 'cross') && rects.some((rect) => isStruck(points, rect))
    if (crossing && at.parts.length < 3 && !others.some(({ mark }) => mark === 'cross')) {
      later(() => {
        if (at.turn !== mine || now.current.busy) return
        fade()
        void say(SHEET_SAYS.one, true)
        again()
      }, CROSS_MS)
      return
    }
    if (hits.length) {
      const hit = hits[0]
      const order = wantedBy(hit.at)
      const asked = task.orders.some(({ mark }) => mark === hit.mark)
      if (!order && asked) return wrong(SHEET_SAYS.other)
      return wrong(`${SEES[hit.mark]} ${MEANS[order?.mark ?? open?.mark ?? task.orders[0].mark]}`)
    }
    // Nothing that is known: she hears once more how it goes, and it does no harm.
    later(() => {
      if (at.turn !== mine || now.current.busy) return
      fade()
      if (++at.odd % 2 === 0) void say(MEANS[open?.mark ?? task.orders[0].mark], true)
      again()
    }, PART_MS)
  }
  const again = () => (now.current.coaching ? later(teach, 500) : wait())

  const accept = (right: { at: number; mark: Mark }[]) => {
    const at = s.current
    const ids = at.parts.map(({ id }) => id)
    at.parts = []
    const fresh = right.filter((one) => !has(one.at))
    if (!fresh.length) {
      pencil.drop(ids)
      again()
      return
    }
    pencil.keep(ids)
    at.found = [...at.found, ...fresh.map((one) => ({ ...one, ids }))]
    setFound(at.found)
    if (!task.finish && enough()) return enjoy(`${yes(Math.random)} ${task.done}`)
    sfx.ding()
    again()
    remind()
  }
  /** Everything is found, and she waits: it is for her to say that it is done. */
  const remind = () => {
    const mine = s.current.turn
    later(() => {
      if (mine === s.current.turn && enough() && !now.current.busy && !now.current.coaching) void say(SHEET_SAYS.ready)
    }, READY_MS)
  }

  const finish = () => {
    if (now.current.busy || !task.finish) return
    rest()
    if (enough()) return enjoy(`${yes(Math.random)} ${task.done}`)
    if (now.current.coaching) return teach()
    const over = task.many !== null && s.current.found.length > task.many
    if (over) wipe()
    void slip(over ? SHEET_SAYS.many : task.finish.less)
  }

  const happy = mood === 'happy'
  return (
    <Desk
      bar={bar}
      text={task.say}
      read={task.say === task.text ? undefined : task.text}
      mood={mood}
      planes={round.index + (happy ? 1 : 0)}
      tray={task.finish && <Done awake={drew && !happy} pointed={coaching && toDone} onDone={finish} />}
    >
      <Paper
        pencil={pencil}
        className={`is-${task.layout} has-${task.items.length} ${task.boxes ? 'with-boxes' : ''} ${task.items.some(({ text = '' }) => text.length > 5) ? 'with-long' : ''}`}
        label={task.items.map(labelOf).join(', ')}
      >
        {IN_ROWS.has(task.layout) && (
          <svg viewBox="0 0 100 14" className="sheet-way" aria-hidden="true">
            <circle cx={5} cy={7} r={4} />
            <path d="M14 7H94M86 2L94 7L86 12" />
          </svg>
        )}
        {task.items.map((item, i) => (
          <div key={i} className={`sheet-cell ${found.some(({ at }) => at === i) ? 'is-found' : ''}`}>
            <ItemArt item={item} at={`${i}`} />
            {task.boxes && <i className="sheet-box" data-at={`box-${i}`} />}
          </div>
        ))}
      </Paper>
    </Desk>
  )
}
