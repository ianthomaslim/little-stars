/**
 * The painting page. A finger paints, on a blank page or over a picture to
 * colour. A picture also has a paint pot: with it a tap colours a whole part
 * (and a drag still paints). Colours, a rainbow brush, an eraser, sticker
 * stamps, three brush sizes, undo and a new page.
 *
 * The first time, a hand shows the two steps: pick a colour, then touch the page.
 */
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { emojiName, emojiUrl, type EmojiId } from '../data/emoji'
import { COLORS, type ColorId } from '../data/shapes'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { getState, markGuided, needsGuide, setSetting, useStore, type Colouring, type RoundResult } from '../lib/store'
import {
  drawDot,
  drawEnd,
  drawOp,
  drawPiece,
  exportPicture,
  loadSticker,
  PALETTE,
  redraw,
  regionAt,
  type InkColour,
  type Op,
  type Rub,
  type Stamp,
  type Stroke,
} from './ink'
import { clearPainting, loadPainting, loadPictures, savePainting, savePicture } from './keep'
import { PageFills, PageLines } from './PageArt'
import type { Page } from './pages'

/** Brush widths, in page units (the short side of the page is 100). */
const WIDTHS = [1.8, 4, 8.5]
const STAMP_SIZES = [13, 20, 30]
const SIZE_NAMES = ['Thin brush', 'Medium brush', 'Thick brush']
/** Stickers to stamp with before any have been won. */
const STARTER_STICKERS: EmojiId[] = ['star', 'heart', 'sunflower', 'sun']
/** A finger that moves less than this (in screen pixels) has tapped, not painted. */
const TAP_SLOP = 7
/** How much has to be painted before "finished" earns a reward. */
const ENOUGH = 4
/** With nothing painted for this long at the start, say what to do again. */
const NUDGE_MS = 12000
const SAVE_MS = 700

type Tool = 'brush' | 'eraser' | 'stamp'
type Box = { w: number; h: number }
type Fills = (ColorId | null)[]
type Undo = { k: 'op' } | { k: 'fill'; region: number; was: ColorId | null } | { k: 'clear'; ops: Op[]; fills: Fills }
type Live = { pointer: number; op: Stroke | Rub; length: number; begun: boolean; x: number; y: number }

type Props = {
  /** The picture to colour, or null for a blank page. */
  page: Page | null
  onFinish: (result: RoundResult, picture?: string) => void
  onHome: () => void
}

const round1 = (n: number) => Math.round(n * 10) / 10

/** What to do, said aloud: it depends on the page and, on a picture, on the tool in hand. */
function howTo(page: Page | null, pot: boolean): string {
  if (pot) return 'Pick a colour. Then tap a part of the picture to paint it.'
  return page
    ? 'Pick a colour. Then colour the picture with your finger.'
    : 'Pick a colour. Then paint with your finger.'
}

export function Painter({ page, onFinish, onHome }: Props) {
  const earned = useStore((s) => s.stickers)
  const colouring = useStore((s) => s.settings.colouring)
  /** With the paint pot on a picture, a tap colours the whole part under the finger. */
  const pot = page !== null && colouring === 'fill'
  const stickers = [...[...earned].reverse(), ...STARTER_STICKERS.filter((id) => !earned.includes(id))]
  const [box, setBox] = useState<Box | null>(page ? { w: 100, h: 100 } : null)
  const [colour, setColour] = useState<InkColour>('blue')
  const [tool, setTool] = useState<Tool>('brush')
  const [size, setSize] = useState(1)
  const [sticker, setSticker] = useState<EmojiId>(stickers[0])
  const [fills, setFills] = useState<Fills>(() => (page ? page.regions.map(() => null) : []))
  /** How much there is on the page: strokes, stickers and coloured parts. */
  const [marks, setMarks] = useState(0)
  const [canUndo, setCanUndo] = useState(false)
  const [hint, setHint] = useState<'colour' | 'page' | null>(null)
  const [talking, setTalking] = useState(false)
  const [finished, setFinished] = useState(false)

  const stage = useRef<HTMLDivElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const ops = useRef<Op[]>([])
  /** The same as `fills`, for what runs later. */
  const filled = useRef<Fills>(fills)
  const undos = useRef<Undo[]>([])
  const live = useRef<Live | null>(null)
  // What the timers and the clean-up need to know when they run later.
  const now = useRef({ box, touched: false, guiding: false, finished: false, turn: 0 })
  const saving = useRef<ReturnType<typeof setTimeout> | null>(null)
  const voice = useRef(0)
  const later = useLater()
  const alive = useAlive()

  const how = howTo(page, pot)
  const kind = page ? 'paint-colour' : 'paint-free'

  const say = (text: string) => {
    const mine = ++voice.current
    setTalking(true)
    return speak(text).then(() => {
      if (alive() && voice.current === mine) setTalking(false)
    })
  }

  const ink = () => canvas.current?.getContext('2d') ?? null
  const scale = () => (canvas.current && box ? canvas.current.width / box.w : 1)

  /** Draws the whole painting again: after undo, a new page, or a change of screen size. */
  const paintAll = (fetchMissing = true) => {
    const ctx = ink()
    if (!ctx || !box) return
    const missing = redraw(ctx, ops.current, ctx.canvas.width / box.w)
    if (fetchMissing && missing.length > 0) {
      void Promise.all(missing.map(loadSticker)).then(() => {
        if (alive()) paintAll(false)
      })
    }
  }

  const store = () => {
    const { box: size, finished: over } = now.current
    if (over) return
    if (page) savePicture({ page: page.id, ops: ops.current, fills: filled.current })
    else if (size) savePainting({ ...size, ops: ops.current })
  }

  /** Something on the page has changed: count what is there, and store it when her finger rests. */
  const keep = () => {
    setMarks(ops.current.filter((op) => op.t !== 'e').length + filled.current.filter((c) => c !== null).length)
    if (saving.current) clearTimeout(saving.current)
    saving.current = setTimeout(() => {
      saving.current = null
      store()
    }, SAVE_MS)
  }

  const putFills = (next: Fills) => {
    filled.current = next
    setFills(next)
  }

  useMount(() => {
    // What was left unfinished comes back as it was.
    const left = page && loadPictures().find((picture) => picture.page === page.id)
    if (left) {
      ops.current = left.ops
      putFills(page.regions.map((_, i) => left.fills[i] ?? null))
    }
    // A blank page takes the shape of the space it has.
    if (!page) {
      const saved = loadPainting()
      if (saved) {
        ops.current = saved.ops
        now.current.box = { w: saved.w, h: saved.h }
      } else {
        const space = stage.current?.getBoundingClientRect()
        const ratio = Math.min(2, Math.max(0.5, (space?.width || 3) / (space?.height || 4)))
        now.current.box = ratio >= 1 ? { w: Math.round(100 * ratio), h: 100 } : { w: 100, h: Math.round(100 / ratio) }
      }
      setBox(now.current.box)
    }
    if (ops.current.length > 0 || left) keep()
    const first = needsGuide(kind)
    now.current.guiding = first
    void say(page ? `Let's colour the ${page.name}. ${how}` : how)
    if (first) setHint('colour')
    later(() => {
      if (now.current.touched || now.current.finished) return
      // The tool may have changed since the page opened.
      void say(howTo(page, page !== null && getState().settings.colouring === 'fill'))
      setHint((shown) => shown ?? 'colour')
    }, NUDGE_MS)
    void loadSticker(sticker)
    return () => {
      if (saving.current) clearTimeout(saving.current)
      store()
    }
  })

  // Keep the canvas as sharp as the screen, whatever size the page ends up.
  useEffect(() => {
    const el = sheet.current
    const cv = canvas.current
    if (!el || !cv || !box) return
    const fit = () => {
      const area = el.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.max(1, Math.round(area.width * dpr))
      const h = Math.max(1, Math.round(area.height * dpr))
      if (cv.width === w && cv.height === h) return
      cv.width = w
      cv.height = h
      const ctx = cv.getContext('2d')
      if (!ctx) return
      const missing = redraw(ctx, ops.current, w / box.w)
      if (missing.length > 0) {
        void Promise.all(missing.map(loadSticker)).then(() => redraw(ctx, ops.current, cv.width / box.w))
      }
    }
    fit()
    const watcher = new ResizeObserver(fit)
    watcher.observe(el)
    return () => watcher.disconnect()
  }, [box])

  /** Something has been painted: it can be undone, and the first-time help has done its job. */
  const painted = () => {
    now.current.touched = true
    setCanUndo(true)
    keep()
    if (now.current.guiding) {
      now.current.guiding = false
      markGuided(kind)
    }
  }

  const commit = (op: Op) => {
    ops.current.push(op)
    undos.current.push({ k: 'op' })
    painted()
  }

  const fill = (region: number, value: ColorId | null) => {
    if (fills[region] === value) return
    undos.current.push({ k: 'fill', region, was: fills[region] })
    putFills(fills.map((c, i) => (i === region ? value : c)))
    sfx.pop()
    painted()
  }

  const at = (clientX: number, clientY: number): [number, number] => {
    const area = sheet.current?.getBoundingClientRect()
    if (!area || !box) return [0, 0]
    return [round1(((clientX - area.left) / area.width) * box.w), round1(((clientY - area.top) / area.height) * box.h)]
  }

  const begin = (stroke: Live) => {
    const ctx = ink()
    if (!ctx) return
    stroke.begun = true
    drawDot(ctx, stroke.op, scale())
  }

  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (!box || live.current || finished) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    unlockAudio()
    now.current.touched = true
    if (hint) setHint(null)
    const [x, y] = at(event.clientX, event.clientY)
    if (tool === 'stamp') {
      const op: Stamp = { t: 'm', id: sticker, x, y, s: STAMP_SIZES[size] }
      const ctx = ink()
      if (ctx && !drawOp(ctx, op, scale())) void loadSticker(sticker).then(() => alive() && paintAll(false))
      sfx.pop()
      commit(op)
      return
    }
    event.currentTarget.setPointerCapture?.(event.pointerId)
    const op: Stroke | Rub =
      tool === 'eraser'
        ? { t: 'e', w: WIDTHS[size] * 1.7, p: [x, y] }
        : { t: 's', c: colour, w: WIDTHS[size], p: [x, y] }
    const stroke: Live = { pointer: event.pointerId, op, length: 0, begun: false, x: event.clientX, y: event.clientY }
    live.current = stroke
    // The brush leaves a dot at the first touch. With the paint pot or the eraser on a picture it may be a tap
    // on a part instead: wait and see.
    if (!page || (tool === 'brush' && !pot)) begin(stroke)
  }

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const stroke = live.current
    if (!stroke || event.pointerId !== stroke.pointer) return
    if (!stroke.begun) {
      if (Math.hypot(event.clientX - stroke.x, event.clientY - stroke.y) < TAP_SLOP) return
      begin(stroke)
    }
    const ctx = ink()
    if (!ctx) return
    // The screen reports a fast finger several times between frames: use every position for a smooth line.
    const native = event.nativeEvent
    const between = typeof native.getCoalescedEvents === 'function' ? native.getCoalescedEvents() : []
    const p = stroke.op.p
    for (const e of between.length > 0 ? between : [native]) {
      const [x, y] = at(e.clientX, e.clientY)
      if (Math.hypot(x - p[p.length - 2], y - p[p.length - 1]) < 0.5) continue
      p.push(x, y)
      stroke.length = drawPiece(ctx, stroke.op, p.length / 2 - 1, scale(), stroke.length)
    }
  }

  /** A tap on a picture: colour the part under the finger, or leave a dot where there is none. */
  const tap = (stroke: Live) => {
    if (!page) return
    const region = regionAt(page, stroke.op.p[0], stroke.op.p[1])
    if (stroke.op.t === 'e') {
      if (region >= 0 && fills[region]) return fill(region, null)
    } else if (region >= 0) {
      // The rainbow brush colours each part it taps with the next colour along.
      const c = stroke.op.c === 'rainbow' ? PALETTE[now.current.turn++ % 7] : stroke.op.c
      return fill(region, c)
    }
    begin(stroke)
    commit(stroke.op)
  }

  const up = (event: PointerEvent<HTMLDivElement>) => {
    const stroke = live.current
    if (!stroke || event.pointerId !== stroke.pointer) return
    live.current = null
    if (!stroke.begun) {
      if (event.type !== 'pointercancel') tap(stroke)
      return
    }
    const ctx = ink()
    if (ctx) drawEnd(ctx, stroke.op, scale(), stroke.length)
    commit(stroke.op)
  }

  const pickColour = (c: InkColour) => {
    unlockAudio()
    sfx.tap()
    setColour(c)
    setTool('brush')
    void say(c === 'rainbow' ? 'Rainbow' : c)
    if (hint === 'colour') setHint('page')
  }

  const pickColouring = (next: Colouring) => {
    unlockAudio()
    sfx.tap()
    setSetting('colouring', next)
    setTool('brush')
    void say(next === 'fill' ? 'Paint pot. Tap a part to fill it.' : 'Brush. Colour with your finger.')
  }

  const pickEraser = () => {
    unlockAudio()
    sfx.tap()
    setTool('eraser')
    void say('Eraser')
  }

  const openStickers = () => {
    unlockAudio()
    sfx.tap()
    setTool('stamp')
    void loadSticker(sticker)
    void say('Stickers. Pick one, then tap your picture.')
  }

  const pickSticker = (id: EmojiId) => {
    sfx.tap()
    setSticker(id)
    void loadSticker(id)
    void say(emojiName(id))
  }

  const nextSize = () => {
    unlockAudio()
    sfx.tap()
    const next = (size + 1) % WIDTHS.length
    setSize(next)
    void say(SIZE_NAMES[next])
  }

  const undo = () => {
    const last = undos.current.pop()
    if (!last) return
    sfx.tap()
    if (last.k === 'op') {
      ops.current.pop()
      paintAll()
    } else if (last.k === 'fill') {
      putFills(fills.map((c, i) => (i === last.region ? last.was : c)))
    } else {
      ops.current = last.ops
      putFills(last.fills)
      paintAll()
    }
    setCanUndo(undos.current.length > 0)
    keep()
  }

  const newPage = () => {
    unlockAudio()
    sfx.flip()
    void say('A new page.')
    if (ops.current.length === 0 && fills.every((c) => c === null)) return
    // Clearing the page can be undone, so a slip of the finger never loses a picture.
    undos.current.push({ k: 'clear', ops: ops.current, fills })
    ops.current = []
    putFills(fills.map(() => null))
    paintAll()
    setCanUndo(true)
    keep()
  }

  const allFilled = page !== null && fills.every((c) => c !== null)
  const enough = marks >= ENOUGH || allFilled

  const done = () => {
    if (finished) return
    unlockAudio()
    if (!enough) {
      sfx.tap()
      void say('Paint a little more first.')
      return
    }
    const cv = canvas.current
    const picture = cv && box ? exportPicture({ ...box, ink: cv, page, fills }) : ''
    now.current.finished = true
    setFinished(true)
    if (saving.current) clearTimeout(saving.current)
    // A finished painting is done with: the next one starts on a clean page.
    if (page) savePicture({ page: page.id, ops: [], fills: [] }, true)
    else clearPainting()
    sfx.correct()
    const full = marks >= 12 || allFilled
    const result: RoundResult = { asked: 3, firstTry: 3, stars: full ? 3 : 2, outcome: 'same' }
    const wait = new Promise<void>((resolve) => later(resolve, 900))
    void Promise.all([say('What a lovely picture!'), wait]).then(() => {
      if (alive()) onFinish(result, picture || undefined)
    })
  }

  const showMe = () => {
    unlockAudio()
    void say(how)
    setTool('brush')
    setHint('colour')
  }

  // Where the hand rests on the page: on a part of the picture, or in the middle of a blank page.
  const spot = page ? page.regions[page.regions.length - 1].at : [50, 50]
  const sheetStyle = { '--ar': box ? box.w / box.h : 1 } as CSSProperties

  return (
    <div className="screen paint">
      <TopBar
        onHome={onHome}
        prompt={pot ? 'Pick a colour, then tap' : 'Pick a colour, then paint'}
        onReplay={() => void say(how)}
        talking={talking}
        onShowMe={showMe}
      >
        <div className="paint-actions">
          <button className="round-btn" onClick={nextSize} aria-label={`${SIZE_NAMES[size]}. Tap to change.`}>
            <span className={`brush-dot size-${size}`} />
          </button>
          <button className="round-btn" onClick={undo} disabled={!canUndo} aria-label="Undo">
            <Icon name="undo" />
          </button>
          <button className="round-btn" onClick={newPage} aria-label="New page">
            <Icon name="page" />
          </button>
          <button className={`round-btn paint-done ${enough ? 'ready' : ''}`} onClick={done} aria-label="Finished">
            <Icon name="check" />
          </button>
        </div>
      </TopBar>
      <main className="paint-body">
        <div className="paint-stage" ref={stage}>
          {box && (
            <div
              className={`paint-sheet tool-${tool}`}
              ref={sheet}
              style={sheetStyle}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
              onContextMenu={(event) => event.preventDefault()}
              role="img"
              aria-label={page ? `A picture of ${page.name} to colour` : 'Your painting'}
            >
              <div className="paint-clip">
                {page && <PageFills page={page} fills={fills} />}
                <canvas ref={canvas} className="paint-ink" />
                {page && <PageLines page={page} />}
              </div>
              {hint === 'page' && (
                <span
                  className={`paint-spot ${pot ? '' : 'scribble'}`}
                  style={{ left: `${spot[0]}%`, top: `${spot[1]}%` }}
                >
                  <Hand />
                </span>
              )}
            </div>
          )}
        </div>
        {tool === 'stamp' ? (
          <div className="paint-tools stickers">
            <button className="paint-chip tool" onClick={() => setTool('brush')} aria-label="Back to the colours">
              <img src={emojiUrl('palette')} alt="" draggable={false} />
            </button>
            {stickers.map((id) => (
              <button
                key={id}
                className={`paint-chip sticker ${sticker === id ? 'on' : ''}`}
                onClick={() => pickSticker(id)}
                aria-label={emojiName(id)}
                aria-pressed={sticker === id}
              >
                <img src={emojiUrl(id)} alt="" draggable={false} />
              </button>
            ))}
          </div>
        ) : (
          <div className={`paint-tools ${page ? 'picture' : ''}`}>
            {PALETTE.map((c) => (
              <button
                key={c}
                className={`paint-chip ${tool === 'brush' && colour === c ? 'on' : ''}`}
                style={{ '--chip': COLORS[c] } as CSSProperties}
                onClick={() => pickColour(c)}
                aria-label={c}
                aria-pressed={tool === 'brush' && colour === c}
              >
                {hint === 'colour' && c === 'red' && <Hand className="chip-hand" />}
              </button>
            ))}
            <button
              className={`paint-chip rainbow ${tool === 'brush' && colour === 'rainbow' ? 'on' : ''}`}
              onClick={() => pickColour('rainbow')}
              aria-label="Rainbow"
              aria-pressed={tool === 'brush' && colour === 'rainbow'}
            />
            {page && (
              <>
                <button
                  className={`paint-chip tool way ${tool === 'brush' && !pot ? 'on' : ''}`}
                  onClick={() => pickColouring('brush')}
                  aria-label="Brush: colour with your finger"
                  aria-pressed={tool === 'brush' && !pot}
                >
                  <Icon name="brush" />
                </button>
                <button
                  className={`paint-chip tool way ${tool === 'brush' && pot ? 'on' : ''}`}
                  onClick={() => pickColouring('fill')}
                  aria-label="Paint pot: tap a part to fill it"
                  aria-pressed={tool === 'brush' && pot}
                >
                  <Icon name="pot" />
                </button>
              </>
            )}
            <button
              className={`paint-chip tool ${tool === 'eraser' ? 'on' : ''}`}
              onClick={pickEraser}
              aria-label="Eraser"
              aria-pressed={tool === 'eraser'}
            >
              <Icon name="eraser" />
            </button>
            <button className="paint-chip tool" onClick={openStickers} aria-label="Stickers">
              <img src={emojiUrl(sticker)} alt="" draggable={false} />
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
