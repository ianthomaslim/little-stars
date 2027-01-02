/**
 * The bones have to go where they belong. She pulls one over the shadow of the animal, or taps it and then the place
 * that lights up. What is let go of somewhere else goes back, and its place lights up.
 */
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { useLater, useMount } from '../lib/hooks'
import { shuffle } from '../lib/random'
import { sfx, unlockAudio } from '../lib/sfx'
import { useIdle } from '../lib/talk'
import { PieceArt, SkeletonArt } from './DinoArt'
import { boxAt, piecesOf } from './dinobones'
import type { DinoId } from './dinos'
import { VIEW, type PieceId } from './dinoshape'
import { BONE_NAMES, DINO_SAYS } from './words'
import { holdOn } from '../lib/hold'

const HINT_MS = 9000
/** So near to its place, as a part of the width of the whole animal, and it slips in. */
const NEAR = 0.2

type Props = {
  id: DinoId
  guide: boolean
  say: (text: string, shown?: boolean) => void
  onBuilt: () => void
}

export function DinoBuild({ id, guide, say, onBuilt }: Props) {
  const stage = useRef<HTMLDivElement>(null)
  const ghost = useRef<HTMLDivElement>(null)
  const [tray] = useState(() => shuffle(Math.random, piecesOf(id)))
  const [set, setSet] = useState<PieceId[]>([])
  const [held, setHeld] = useState<{ piece: PieceId; scale: number } | null>(null)
  const [glow, setGlow] = useState<PieceId | null>(null)
  const [touched, setTouched] = useState(false)
  const grip = useRef<{ id: number; piece: PieceId; x: number; y: number; moved: boolean } | null>(null)
  /** Letting go of a bone that was pulled is a click for the browser, too. */
  const pulled = useRef(false)
  const later = useLater()
  const { watch, rest } = useIdle()

  const hint = (there: readonly PieceId[]) =>
    watch(() => {
      const next = tray.find((piece) => !there.includes(piece))
      if (!next) return
      setGlow(next)
      say(DINO_SAYS.there, true)
      hint(there)
    }, HINT_MS)
  useMount(() => hint([]))

  /** How many pixels one step of the plan is. */
  const scale = () => (stage.current?.clientWidth ?? VIEW.w) / VIEW.w
  const follow = (x: number, y: number) => {
    const at = grip.current
    const el = ghost.current
    if (!at || !el) return
    el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
  }

  const put = (piece: PieceId) => {
    if (set.includes(piece)) return
    const there = [...set, piece]
    setSet(there)
    setGlow(null)
    sfx.tock(1)
    sfx.chime(there.length * 2)
    if (there.length < tray.length) return hint(there)
    rest()
    later(onBuilt, 700)
  }

  const down = (piece: PieceId) => (event: PointerEvent<HTMLButtonElement>) => {
    if (grip.current || set.includes(piece)) return
    unlockAudio()
    setTouched(true)
    pulled.current = false
    holdOn(event.currentTarget, event.pointerId)
    grip.current = { id: event.pointerId, piece, x: event.clientX, y: event.clientY, moved: false }
  }
  const move = (event: PointerEvent) => {
    const at = grip.current
    if (!at || at.id !== event.pointerId) return
    if (!at.moved) {
      if (Math.hypot(event.clientX - at.x, event.clientY - at.y) < 8) return
      at.moved = true
      pulled.current = true
      sfx.pop()
      say(BONE_NAMES[at.piece])
      setGlow(null)
      setHeld({ piece: at.piece, scale: scale() })
      hint(set)
    }
    follow(event.clientX, event.clientY)
  }
  const up = (event: PointerEvent) => {
    const at = grip.current
    if (!at || at.id !== event.pointerId) return
    grip.current = null
    setHeld(null)
    if (!at.moved || !stage.current) return
    if (event.type === 'pointercancel') return
    const box = stage.current.getBoundingClientRect()
    const { x, y, w, h } = boxAt(id, at.piece)
    const k = scale()
    const far = Math.hypot(event.clientX - box.left - (x + w / 2) * k, event.clientY - box.top - (y + h / 2) * k)
    if (far < NEAR * box.width) return put(at.piece)
    sfx.boing()
    setGlow(at.piece)
    say(DINO_SAYS.there, true)
    hint(set)
  }
  /** Without pulling: first the bone, then the place. */
  const choose = (piece: PieceId) => {
    if (set.includes(piece) || held || pulled.current) return
    unlockAudio()
    setTouched(true)
    sfx.pop()
    setGlow(piece)
    say(BONE_NAMES[piece])
    hint(set)
  }

  const left = tray.filter((piece) => !set.includes(piece))
  const lit = glow && !set.includes(glow) ? glow : null
  const spot = lit ? boxAt(id, lit) : null
  const across = (n: number) => `${(n / VIEW.w) * 100}%`
  const along = (n: number) => `${(n / VIEW.h) * 100}%`
  return (
    <div className="dino-bench">
      <div className="dino-board">
        <div ref={stage} className={`dino-frame ${left.length === 0 ? 'is-whole' : ''}`}>
          <SkeletonArt id={id} has={set} shadow className="dino-skeleton" />
          {lit && spot && (
            <button
              className="dino-place"
              style={{ left: across(spot.x), top: along(spot.y), width: across(spot.w), height: along(spot.h) }}
              onClick={() => {
                unlockAudio()
                put(lit)
              }}
              aria-label="Put it here"
            >
              <PieceArt id={id} piece={lit} />
            </button>
          )}
        </div>
      </div>
      <div className={`dino-tray of-${tray.length}`} role="group" aria-label="Bones">
        {tray.map((piece, n) => (
          <button
            key={piece}
            className={`dino-bone ${set.includes(piece) ? 'is-set' : ''} ${held?.piece === piece ? 'is-held' : ''} ${lit === piece ? 'is-lit' : ''}`}
            style={{ '--n': n } as CSSProperties}
            disabled={set.includes(piece)}
            onPointerDown={down(piece)}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            onClick={() => choose(piece)}
            aria-label={BONE_NAMES[piece]}
          >
            <PieceArt id={id} piece={piece} />
            {guide && !touched && n === 0 && (
              <span className="dino-point">
                <Hand />
              </span>
            )}
          </button>
        ))}
      </div>
      {held && (
        <div
          ref={(el) => {
            ghost.current = el
            if (el && grip.current) follow(grip.current.x, grip.current.y)
          }}
          className="dino-held"
          style={{ width: boxAt(id, held.piece).w * held.scale, height: boxAt(id, held.piece).h * held.scale }}
        >
          <PieceArt id={id} piece={held.piece} />
        </div>
      )}
    </div>
  )
}
