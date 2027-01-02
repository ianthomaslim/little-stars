/**
 * Snip and Stick: she cuts shapes out of coloured paper with a finger, from folded paper too, and sticks a picture
 * together. With eyes on it, it looks at her; and for a moment all of it comes alive. There is nothing to win.
 */
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { calm, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { markGuided, needsGuide } from '../lib/store'
import { useIdle, useSay } from '../lib/talk'
import { CutTable, type Cutter } from './CutTable'
import { FlipIcon } from './FlipArt'
import { keepToy, loadToy } from './keep'
import {
  BACKS,
  BIT_IDS,
  changed,
  fresh,
  hitAt,
  isEmpty,
  keptOf,
  MOST_PICTURES,
  MOST_PIECES,
  onTop,
  PAPERS,
  pictureOf,
  pieceOf,
  PUNCHES,
  reachOf,
  rootsOf,
  shapeOf,
  SIZE,
  stuckTo,
  without,
  type BitId,
  type Dot,
  type Mis,
  type PaperId,
  type Picture,
  type Piece,
  type PunchId,
} from './paper'
import { BackArt, BitIcon, PaperPrints, PaperSign, PictureArt, PieceArt, PunchIcon, SheetIcon } from './PaperArt'
import { BACK_SAYS, BIT_SAYS, PAPER_SAYS, PUNCH_SAYS, SHAPE_SAYS, SHEET_SAYS } from './paperwords'
import type { ToyProps } from './types'
import '../styles/paper.css'
import { holdOn } from '../lib/hold'

type Stage = 'picture' | 'cut' | 'wall'
const UNDOS = 40
const KEEP_MS = 600
const ALIVE_MS = 6400
/** A little tune while the picture is alive. */
const TUNE = [1, 3, 5, 3, 6, 5, 3, 1, 2, 4, 6, 4, 5, 3, 2, 1].map((step, i) => ({ ms: i * 360 + 120, step: step + 7 }))

type Finger = { x: number; y: number }
/** The picture with a new piece on it, not quite on top of what is there already. */
const withCut = (own: Picture, { ring, paper }: { ring: readonly Dot[]; paper: PaperId }): Picture => {
  const beside = (own.pieces.length % 3) * 70
  return { ...own, pieces: [...own.pieces, { ...pieceOf(ring, paper), x: 430 + beside, y: 470 + beside / 2 }] }
}
/** What her fingers hold, as it was when they took it. */
type Grip = { from: readonly Piece[]; held: readonly number[]; fingers: readonly Finger[]; did: boolean }

export function PaperToy({ onBack }: ToyProps) {
  const [stage, setStage] = useState<Stage>('picture')
  const [picture, setPicture] = useState<Picture>(fresh)
  const [wall, setWall] = useState<readonly Picture[]>([])
  /** The place on the wall of the picture she is at: past the last one while it is new. */
  const [mine, setMine] = useState(0)
  /** The piece she had last, and what is stuck on it. */
  const [held, setHeld] = useState<readonly number[]>([])
  const [tray, setTray] = useState<'papers' | 'bits'>('papers')
  const [paper, setPaper] = useState<PaperId>('red')
  const [folded, setFolded] = useState(false)
  const [undos, setUndos] = useState(0)
  /** Where the eyes look. */
  const [look, setLook] = useState<Dot>([SIZE / 2, SIZE * 1.4])
  const [alive, setAlive] = useState(false)
  const [sure, setSure] = useState<number | null>(null)
  const [guide, setGuide] = useState<'paper' | 'cut' | 'eyes' | null>(null)
  const { say, talking, caption } = useSay()
  const { watch, rest } = useIdle()
  const later = useLater()
  const ground = useRef<SVGSVGElement>(null)
  const cutter = useRef<Cutter>(null)
  const s = useRef({
    past: [] as Picture[],
    fingers: new Map<number, Finger>(),
    grip: null as Grip | null,
    saving: undefined as ReturnType<typeof setTimeout> | undefined,
    waking: undefined as ReturnType<typeof setTimeout> | undefined,
    tune: null as (() => void) | null,
    /** What is cut out and still on its way to the picture. */
    cut: null as { ring: readonly Dot[]; paper: PaperId } | null,
  })
  const now = useRef({ stage, picture, wall, mine, held })
  useEffect(() => {
    now.current = { stage, picture, wall, mine, held }
  })

  // ---------------------------------------------------------------- what is kept

  /** The wall with the picture she is at in its place. */
  const allPictures = (): readonly Picture[] => {
    const { wall: others, mine: place, picture: own } = now.current
    if (place < others.length) return others.map((one, n) => (n === place ? own : one))
    return isEmpty(own) ? others : [...others, own]
  }
  const keepNow = () => keepToy('paper', { mine: now.current.mine, pictures: allPictures().map(keptOf) })
  /** Known at once: were she to leave this very moment, all of it must still be there. */
  const change = (next: Picture, holds: readonly number[] = now.current.held) => {
    now.current.picture = next
    now.current.held = holds
    setPicture(next)
    setHeld(holds)
    clearTimeout(s.current.saving)
    s.current.saving = setTimeout(keepNow, KEEP_MS)
  }
  const remember = () => {
    const here = s.current
    here.past = [...here.past, now.current.picture].slice(-UNDOS)
    setUndos(here.past.length)
  }
  const sleep = () => {
    const here = s.current
    clearTimeout(here.waking)
    here.tune?.()
    here.tune = null
    setAlive(false)
  }

  useMount(() => {
    const kept = loadToy('paper') as { mine?: unknown; pictures?: unknown } | null
    const pictures = (Array.isArray(kept?.pictures) ? kept.pictures : [])
      .map(pictureOf)
      .filter((one) => one !== null)
      .slice(0, MOST_PICTURES)
    const place = Math.max(0, Math.min(typeof kept?.mine === 'number' ? Math.floor(kept.mine) : 0, pictures.length))
    const own = pictures[place] ?? fresh()
    setWall(pictures)
    setMine(place)
    setPicture(own)
    now.current = { ...now.current, wall: pictures, mine: place, picture: own }
    if (isEmpty(own) && needsGuide('toy-paper')) setGuide('paper')
    void say(isEmpty(own) ? PAPER_SAYS.how : PAPER_SAYS.again)
    const here = s.current
    return () => {
      clearTimeout(here.saving)
      clearTimeout(here.waking)
      here.tune?.()
      if (here.cut) now.current.picture = withCut(now.current.picture, here.cut)
      keepNow()
    }
  })

  const go = (next: Stage) => {
    rest()
    sleep()
    now.current.stage = next
    s.current.fingers.clear()
    s.current.grip = null
    setStage(next)
    setSure(null)
    setGuide(null)
  }

  // ---------------------------------------------------------------- cutting

  const isFull = (more = 1) => {
    if (now.current.picture.pieces.length + more <= MOST_PIECES) return false
    sfx.pop()
    void say(PAPER_SAYS.full, true)
    return true
  }

  const toSheet = (id: PaperId) => {
    unlockAudio()
    sfx.rustle()
    if (isFull()) return
    setPaper(id)
    go('cut')
    const first = needsGuide('toy-paper')
    if (first) setGuide('cut')
    void say(first ? PAPER_SAYS.cut : SHEET_SAYS[id])
    watch(() => now.current.stage === 'cut' && void say(PAPER_SAYS.cut), 9000)
  }

  const fold = () => {
    unlockAudio()
    sfx.flip()
    if (s.current.cut) {
      bring()
      return
    }
    rest()
    cutter.current?.anew()
    setFolded(!folded)
    setGuide(folded ? null : 'cut')
    void say(folded ? PAPER_SAYS.flat : PAPER_SAYS.fold, true)
  }

  const mis = (what: Mis) => {
    if (what === 'fold') setGuide('cut')
    void say(what === 'fold' ? PAPER_SAYS.begin : PAPER_SAYS.small, true)
  }

  const isOut = (ring: readonly Dot[], opened: boolean) => {
    s.current.cut = { ring, paper }
    rest()
    markGuided('toy-paper')
    const shape = shapeOf(ring)
    void say(opened ? PAPER_SAYS.both : shape ? SHAPE_SAYS[shape] : PAPER_SAYS.nice, true)
  }

  /** The piece that she cut goes to the picture, and she with it. */
  const bring = () => {
    const { cut } = s.current
    if (!cut) return
    s.current.cut = null
    const own = now.current.picture
    remember()
    const next = withCut(own, cut)
    const piece = next.pieces[own.pieces.length]
    change(next, [own.pieces.length])
    sfx.pat()
    setFolded(false)
    go('picture')
    setLook([piece.x, piece.y])
    if (needsGuide('toy-paper-stick')) {
      markGuided('toy-paper-stick')
      void say(PAPER_SAYS.stick)
    }
    if (needsGuide('toy-paper-eyes'))
      watch(() => {
        if (now.current.stage !== 'picture') return
        setGuide('eyes')
        void say(PAPER_SAYS.eyes)
      }, 5000)
  }

  // ---------------------------------------------------------------- sticking

  const spotOf = (event: PointerEvent): Finger => {
    const box = ground.current!.getBoundingClientRect()
    return { x: ((event.clientX - box.left) / box.width) * SIZE, y: ((event.clientY - box.top) / box.height) * SIZE }
  }
  const gripOf = (pieces: readonly Piece[], holds: readonly number[], did = false) => {
    const fingers = [...s.current.fingers.values()].slice(0, 2).map((one) => ({ ...one }))
    s.current.grip = holds.length && fingers.length ? { from: pieces, held: holds, fingers, did } : null
  }

  const down = (event: PointerEvent<SVGSVGElement>) => {
    const here = s.current
    if (here.fingers.size > 1 || (event.pointerType === 'mouse' && event.button !== 0)) return
    unlockAudio()
    rest()
    sleep()
    const at = spotOf(event)
    holdOn(event.currentTarget, event.pointerId)
    here.fingers.set(event.pointerId, at)
    setLook([at.x, at.y])
    const { pieces } = now.current.picture
    if (here.fingers.size === 2) {
      // A second finger turns what the first one holds, and makes it bigger or smaller.
      gripOf(pieces, now.current.held, here.grip?.did)
      return
    }
    const hit = hitAt(pieces, [at.x, at.y], reachOf)
    const holds = hit < 0 ? [] : stuckTo(pieces, hit)
    setHeld(holds)
    now.current.held = holds
    if (holds.length) sfx.tap()
    gripOf(pieces, holds)
  }

  const move = (event: PointerEvent<SVGSVGElement>) => {
    const here = s.current
    if (!here.fingers.has(event.pointerId)) return
    const at = spotOf(event)
    here.fingers.set(event.pointerId, at)
    setLook([at.x, at.y])
    const { grip } = here
    if (!grip) return
    const [a, b] = [...here.fingers.values()]
    const [c, d] = grip.fingers
    const two = b && d
    const middle = (p: Finger, q?: Finger) => (q ? { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 } : p)
    const [is, was] = [middle(a, two ? b : undefined), middle(c, two ? d : undefined)]
    if (!grip.did) {
      if (!two && Math.hypot(is.x - was.x, is.y - was.y) < 12) return
      // It is taken off the picture, and lies on top when it is put down again.
      remember()
      grip.from = onTop(grip.from, grip.held)
      grip.held = grip.held.map((_, i) => grip.from.length - grip.held.length + i)
      grip.did = true
    }
    const angle = (p: Finger, q: Finger) => (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI
    const apart = (p: Finger, q: Finger) => Math.max(40, Math.hypot(q.x - p.x, q.y - p.y))
    const by = {
      dx: is.x - was.x,
      dy: is.y - was.y,
      ...(two ? { turn: angle(a, b) - angle(c, d), grow: apart(a, b) / apart(c, d) } : {}),
    }
    change({ ...now.current.picture, pieces: changed(grip.from, grip.held, by) }, grip.held)
  }

  const up = (event: PointerEvent<SVGSVGElement>) => {
    const here = s.current
    if (!here.fingers.delete(event.pointerId)) return
    const did = here.grip?.did ?? false
    if (here.fingers.size > 0) {
      gripOf(now.current.picture.pieces, now.current.held, did)
      return
    }
    here.grip = null
    if (did) sfx.pat()
    if (did && guide !== 'eyes' && needsGuide('toy-paper-eyes'))
      watch(() => {
        if (now.current.stage !== 'picture') return
        setGuide('eyes')
        void say(PAPER_SAYS.eyes)
      }, 3200)
  }

  const stickOn = (id: BitId) => {
    unlockAudio()
    rest()
    sleep()
    setGuide(null)
    if (isFull()) return
    const { picture: own, held: holds } = now.current
    const { pieces } = own
    // On the piece that she had last; or beside the last little thing, where the other eye goes.
    const near = pieces[holds[0] ?? pieces.length - 1]
    const beside = near?.k === 'bit'
    const big = beside && near.is === id ? near.grow : 1
    const t = ((near?.turn ?? 0) * Math.PI) / 180
    const step = beside ? reachOf(near.is) * near.grow + reachOf(id) * big * 0.9 : 0
    const at = near ? { x: near.x + step * Math.cos(t), y: near.y + step * Math.sin(t) } : { x: SIZE / 2, y: SIZE / 2 }
    remember()
    const bit: Piece = {
      k: 'bit',
      is: id,
      x: Math.round(Math.max(40, Math.min(SIZE - 40, at.x))),
      y: Math.round(Math.max(40, Math.min(SIZE - 40, at.y))),
      turn: near?.turn ?? 0,
      grow: big,
    }
    change({ ...own, pieces: [...pieces, bit] }, [pieces.length])
    sfx.pat()
    if (id === 'eye' && needsGuide('toy-paper-eyes')) {
      markGuided('toy-paper-eyes')
      later(() => void say(PAPER_SAYS.stick), 1300)
    }
    void say(BIT_SAYS[id], true)
  }

  const act = (what: 'turn' | 'smaller' | 'bigger' | 'twin' | 'away') => {
    unlockAudio()
    rest()
    sleep()
    const { picture: own, held: last } = now.current
    const { pieces } = own
    if (pieces.length === 0) {
      sfx.pop()
      void say(PAPER_SAYS.none, true)
      return
    }
    const holds = last.length ? last : stuckTo(pieces, rootsOf(pieces)[pieces.length - 1])
    if (what === 'twin') {
      if (isFull(holds.length)) return
      remember()
      const more = changed(
        holds.map((i) => pieces[i]),
        holds.map((_, i) => i),
        { dx: pieces[holds[0]].x > SIZE - 200 ? -130 : 130, dy: 40 },
      )
      change(
        { ...own, pieces: [...pieces, ...more] },
        more.map((_, i) => pieces.length + i),
      )
      sfx.pop()
      void say(PAPER_SAYS.twin)
      return
    }
    remember()
    if (what === 'away') {
      change({ ...own, pieces: without(pieces, holds) }, [])
      sfx.whoosh()
      return
    }
    const by = what === 'turn' ? { turn: 30 } : { grow: what === 'bigger' ? 1.2 : 1 / 1.2 }
    change({ ...own, pieces: changed(pieces, holds, by) }, holds)
    sfx.hop(what === 'smaller' ? 2 : what === 'bigger' ? 6 : 4)
  }

  const undo = () => {
    const here = s.current
    const before = here.past.at(-1)
    if (!before || here.fingers.size > 0) return
    unlockAudio()
    sfx.flip()
    rest()
    sleep()
    here.past = here.past.slice(0, -1)
    setUndos(here.past.length)
    change(before, [])
  }

  const elsewhere = () => {
    unlockAudio()
    sfx.tap()
    rest()
    const own = now.current.picture
    const back = BACKS[(BACKS.indexOf(own.back) + 1) % BACKS.length]
    remember()
    change({ ...own, back })
    void say(BACK_SAYS[back], true)
  }

  const wake = () => {
    unlockAudio()
    rest()
    sleep()
    if (isEmpty(now.current.picture)) {
      sfx.pop()
      void say(PAPER_SAYS.none, true)
      return
    }
    setHeld([])
    now.current.held = []
    setAlive(true)
    void say(PAPER_SAYS.wake, true)
    s.current.tune = sfx.marimba(TUNE)
    s.current.waking = setTimeout(sleep, ALIVE_MS)
  }

  // ---------------------------------------------------------------- the wall

  const toWall = () => {
    unlockAudio()
    sfx.flip()
    const all = allPictures()
    now.current.wall = all
    setWall(all)
    go('wall')
    void say(all.length >= MOST_PICTURES ? PAPER_SAYS.many : PAPER_SAYS.shelf)
  }

  /** A picture from the wall, or a new one: what could be undone in the other is no longer asked for. */
  const take = (n: number) => {
    unlockAudio()
    sfx.flip()
    now.current.mine = n
    setMine(n)
    s.current.past = []
    setUndos(0)
    change(wall[n] ?? fresh(), [])
    go('picture')
    void say(wall[n] ? PAPER_SAYS.more : PAPER_SAYS.fresh)
  }

  const throwIt = (n: number) => {
    unlockAudio()
    sfx.whoosh()
    const left = wall.filter((_, i) => i !== n)
    now.current.wall = left
    now.current.mine = left.length
    setWall(left)
    setMine(left.length)
    s.current.past = []
    setUndos(0)
    change(fresh(), [])
    setSure(null)
    void say(PAPER_SAYS.gone)
  }

  const { pieces } = picture
  const roots = alive ? rootsOf(pieces) : []
  return (
    <div className={`screen paper at-${stage}`}>
      <PaperPrints />
      <TopBar
        back
        onHome={onBack}
        prompt="Snip and Stick"
        caption={caption}
        talking={talking}
        onReplay={() => {
          unlockAudio()
          void say(
            stage === 'wall'
              ? sure !== null
                ? PAPER_SAYS.sure
                : wall.length >= MOST_PICTURES
                  ? PAPER_SAYS.many
                  : PAPER_SAYS.shelf
              : stage === 'cut'
                ? folded
                  ? PAPER_SAYS.fold
                  : PAPER_SAYS.cut
                : isEmpty(picture)
                  ? PAPER_SAYS.how
                  : tray === 'bits'
                    ? PAPER_SAYS.bits
                    : PAPER_SAYS.more,
          )
        }}
      >
        <div className="paper-acts">
          {stage === 'picture' && (
            <>
              <button className="round-btn" onClick={undo} disabled={undos === 0} aria-label="Undo">
                <Icon name="undo" />
              </button>
              <button className="round-btn" onClick={wake} aria-label="Wake it up">
                <FlipIcon name="magic" />
              </button>
              <button className="round-btn" onClick={toWall} aria-label="My pictures">
                <PaperSign name="wall" />
              </button>
            </>
          )}
          {stage === 'cut' && (
            <button
              className="round-btn"
              onClick={() => (unlockAudio(), sfx.flip(), setFolded(false), s.current.cut ? bring() : go('picture'))}
              aria-label="Back to my picture"
            >
              <PaperSign name="picture" />
            </button>
          )}
        </div>
      </TopBar>
      {stage === 'wall' ? (
        <main className="paper-wall">
          {Array.from({ length: MOST_PICTURES }, (_, n) => (
            <div key={n} className="paper-place">
              {n < wall.length ? (
                <div className="paper-frame">
                  <button onClick={() => take(n)} aria-label={`Picture number ${n + 1}`}>
                    <PictureArt picture={wall[n]} />
                  </button>
                  {sure === n ? (
                    <div className="paper-sure">
                      <button onClick={() => (sfx.tap(), setSure(null))} aria-label="No, keep it">
                        <Icon name="back" />
                      </button>
                      <button className="is-yes" onClick={() => throwIt(n)} aria-label="Yes, throw it away">
                        <FlipIcon name="bin" />
                      </button>
                    </div>
                  ) : (
                    <button
                      className="paper-throw"
                      onClick={() => {
                        unlockAudio()
                        sfx.tap()
                        setSure(n)
                        void say(PAPER_SAYS.sure, true)
                      }}
                      aria-label="Throw this picture away"
                    >
                      <FlipIcon name="bin" />
                    </button>
                  )}
                </div>
              ) : (
                n === wall.length && (
                  <button className="paper-fresh" onClick={() => take(n)} aria-label="A new picture">
                    <Icon name="plus" />
                  </button>
                )
              )}
            </div>
          ))}
        </main>
      ) : (
        <main className="paper-body">
          <div className="paper-desk">
            {stage === 'cut' ? (
              <CutTable
                key={`${paper}${folded}`}
                ref={cutter}
                paper={paper}
                folded={folded}
                guide={guide === 'cut'}
                onBegin={() => (rest(), setGuide(null))}
                onMis={mis}
                onOut={isOut}
                onPiece={bring}
              />
            ) : (
              <div className="paper-page">
                <svg
                  ref={ground}
                  viewBox={`0 0 ${SIZE} ${SIZE}`}
                  onPointerDown={down}
                  onPointerMove={move}
                  onPointerUp={up}
                  onPointerCancel={up}
                  role="img"
                  aria-label="Her picture"
                >
                  <BackArt id={picture.back} />
                  {pieces.map((piece, i) =>
                    alive ? (
                      <g
                        key={i}
                        className={`paper-wakes is-${['hops', 'sways', 'swells'][roots[i] % 3]}`}
                        style={
                          {
                            transformOrigin: `${pieces[roots[i]].x}px ${pieces[roots[i]].y + 60}px`,
                            animationDelay: `${-0.17 * (roots[i] % 5)}s`,
                          } as CSSProperties
                        }
                      >
                        <PieceArt piece={piece} look={piece.k === 'bit' && piece.is === 'eye' ? look : undefined} />
                      </g>
                    ) : (
                      <PieceArt
                        key={i}
                        piece={piece}
                        look={piece.k === 'bit' && piece.is === 'eye' ? look : undefined}
                        lit={i === held[0]}
                      />
                    ),
                  )}
                </svg>
              </div>
            )}
          </div>
          {stage === 'cut' ? (
            <div className="paper-tools is-cutting">
              <button
                className={`paper-fold ${folded ? 'on' : ''}`}
                onClick={fold}
                aria-label="Fold the paper in half"
                aria-pressed={folded}
              >
                <PaperSign name="fold" />
              </button>
              <button
                onClick={() => {
                  unlockAudio()
                  sfx.rustle()
                  rest()
                  cutter.current?.anew()
                  void say(PAPER_SAYS.over, true)
                }}
                className="paper-over"
                aria-label="A new sheet"
              >
                <Icon name="undo" />
              </button>
              {PUNCHES.map((id: PunchId) => (
                <button
                  key={id}
                  onClick={() => {
                    unlockAudio()
                    rest()
                    // Another shape is still on its way to the picture.
                    if (s.current.cut) return
                    setGuide(null)
                    setFolded(false)
                    void say(PUNCH_SAYS[id], true)
                    // Folded paper is flat again before the scissors begin.
                    if (folded) later(() => cutter.current?.punch(id), calm() ? 60 : 250)
                    else cutter.current?.punch(id)
                  }}
                  aria-label={PUNCH_SAYS[id]}
                >
                  <PunchIcon id={id} paper={paper} />
                </button>
              ))}
            </div>
          ) : (
            <div className="paper-tools">
              <button onClick={elsewhere} aria-label="Another place">
                <FlipIcon name="scene" />
              </button>
              {(['turn', 'smaller', 'bigger', 'twin', 'away'] as const).map((id) => (
                <button
                  key={id}
                  onClick={() => act(id)}
                  className={pieces.length ? '' : 'is-pale'}
                  aria-label={
                    { turn: 'Turn it', smaller: 'Smaller', bigger: 'Bigger', twin: 'One more', away: 'Away with it' }[
                      id
                    ]
                  }
                >
                  {id === 'away' ? <FlipIcon name="bin" /> : <PaperSign name={id} />}
                </button>
              ))}
              <div className="paper-tabs">
                {(['papers', 'bits'] as const).map((id) => (
                  <button
                    key={id}
                    className={tray === id ? 'on' : ''}
                    onClick={() => {
                      unlockAudio()
                      sfx.tap()
                      rest()
                      setTray(id)
                      if (guide === 'eyes' && id === 'papers') setGuide(null)
                      void say(id === 'bits' ? PAPER_SAYS.bits : PAPER_SAYS.more)
                    }}
                    aria-label={id === 'bits' ? 'Little things to stick on' : 'Paper'}
                    aria-pressed={tray === id}
                  >
                    {id === 'bits' ? <BitIcon id="eye" /> : <PaperSign name="papers" />}
                    {guide === 'eyes' && id === 'bits' && tray !== 'bits' && <Hand className="paper-nods" />}
                  </button>
                ))}
              </div>
              <div
                className="paper-tray"
                role="group"
                aria-label={tray === 'papers' ? 'Paper' : 'Little things to stick on'}
              >
                {tray === 'papers'
                  ? PAPERS.map((id, i) => (
                      <button key={id} onClick={() => toSheet(id)} aria-label={SHEET_SAYS[id]}>
                        <SheetIcon paper={id} />
                        {guide === 'paper' && i === 0 && <Hand className="paper-nods" />}
                      </button>
                    ))
                  : BIT_IDS.map((id) => (
                      <button key={id} onClick={() => stickOn(id)} aria-label={BIT_SAYS[id]}>
                        <BitIcon id={id} />
                        {guide === 'eyes' && id === 'eye' && <Hand className="paper-nods" />}
                      </button>
                    ))}
              </div>
            </div>
          )}
        </main>
      )}
    </div>
  )
}
