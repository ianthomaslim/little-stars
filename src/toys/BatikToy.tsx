/**
 * Batik: she draws on a white cloth with wax, and what she draws is all over the cloth at once. Into the dye with it:
 * only where there is wax it stays as it was. Wax again, another dye, and in the end hot water, which melts the wax.
 * The cloth becomes a dress, a kite or a sail. There is no wrong cloth, and nothing that has to be finished.
 */
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import { calm, useLater, useMount } from '../lib/hooks'
import { hiss, sfx, unlockAudio } from '../lib/sfx'
import { markGuided, needsGuide } from '../lib/store'
import { useIdle, useSay } from '../lib/talk'
import {
  cleanCloth,
  dipsOf,
  DYE_IDS,
  fresh,
  inPiece,
  isStamp,
  isWax,
  lifted,
  mixed,
  MOST_POINTS,
  MOST_STEPS,
  PLACES,
  pointsOf,
  REACH,
  THINGS,
  TOOLS,
  WAYS,
  type Cloth,
  type Dye,
  type Thing,
  type Tool,
  type Wax,
} from './batik'
import { BatikIcon, PotOf, ToolIcon, Vat, WayIcon, Yard } from './BatikArt'
import { BatikLine } from './BatikLine'
import { compose, dip, drawWax, makeLoom, melt, pictureOf, replay, spread, type Loom, type Picture } from './batikpaint'
import { BatikThing, WEARERS } from './BatikThings'
import { BATIK_SAYS, DYE_NAMES, THING_SAYS, WAX_NAMES, WAY_SAYS } from './batikwords'
import { keepToy, loadToy } from './keep'
import type { ToyProps } from './types'
import '../styles/batik.css'
import { holdOn } from '../lib/hold'

/** At work; what has become of the new cloth; the line; or one from the line. */
type Stage = 'work' | 'made' | 'line' | 'look'
const UNDOS = 40
const KEEP_MS = 600
/** Down into the pot, and up again. The colour changes while the cloth cannot be seen. */
const DIP = { under: 1000, over: 2300 }
const HOT = { under: 1900, over: 3600 }
/** A piece of the pattern is never smaller or larger than this on the cloth, in pixels. */
const pieceOn = (w: number, h: number) => Math.min(270, Math.max(132, Math.min(w, h) * 0.46))

type Finger = { pointer: number; wax: Wax; from: { u: number; v: number }; last: [number, number]; felt: number }

export function BatikToy({ onBack }: ToyProps) {
  const [stage, setStage] = useState<Stage>('work')
  const [cloth, setCloth] = useState<Cloth>(fresh)
  const [line, setLine] = useState<Cloth[]>([])
  const [tool, setTool] = useState<Tool>('broad')
  const [busy, setBusy] = useState<Dye | 'hot' | null>(null)
  const [undos, setUndos] = useState(0)
  const [guide, setGuide] = useState<'draw' | 'dip' | null>(null)
  const [chosen, setChosen] = useState(-1)
  const [picture, setPicture] = useState<Picture | null>(null)
  const [gift, setGift] = useState(false)
  const { say, talking, caption } = useSay()
  const { watch, rest } = useIdle()
  const later = useLater()
  const canvas = useRef<HTMLCanvasElement>(null)
  const s = useRef({
    loom: null as Loom | null,
    past: [] as Cloth[],
    finger: null as Finger | null,
    size: 160,
    frame: 0,
    saving: undefined as ReturnType<typeof setTimeout> | undefined,
  })
  const now = useRef({ stage, cloth, line, tool, busy })
  useEffect(() => {
    now.current = { stage, cloth, line, tool, busy }
  })

  // ---------------------------------------------------------------- what is kept

  const keepNow = () => {
    const { stage: at, cloth: own, line: hung } = now.current
    keepToy('batik', { stage: at === 'made' ? 'made' : 'work', cloth: own, line: hung })
  }
  const keep = () => {
    clearTimeout(s.current.saving)
    s.current.saving = setTimeout(keepNow, KEEP_MS)
  }
  /** Known at once: were she to leave this very moment, all of it must still be there. */
  const change = (next: Cloth) => {
    now.current.cloth = next
    setCloth(next)
    keep()
  }
  const hang = (next: Cloth[]) => {
    now.current.line = next
    setLine(next)
    keep()
  }

  useMount(() => {
    const kept = loadToy('batik') as { stage?: unknown; cloth?: unknown; line?: unknown } | null
    const hung = (Array.isArray(kept?.line) ? kept.line : []).map(cleanCloth).filter((one) => one !== null)
    const own = cleanCloth(kept?.cloth) ?? fresh()
    const made = kept?.stage === 'made' && dipsOf(own).length > 0
    setLine(hung.slice(0, PLACES))
    setCloth(own)
    now.current = { ...now.current, cloth: own, line: hung.slice(0, PLACES), stage: made ? 'made' : 'work' }
    if (own.steps.length > 0) {
      s.current.past = [fresh(own.way)]
      setUndos(1)
    }
    if (made) {
      setPicture(pictureOf(own))
      setStage('made')
      void say(BATIK_SAYS.done)
    } else {
      if (needsGuide('toy-batik')) setGuide('draw')
      void say(own.steps.length === 0 ? BATIK_SAYS.how : dipsOf(own).length > 0 ? BATIK_SAYS.more : BATIK_SAYS.dip)
    }
    const at = s.current
    return () => {
      clearTimeout(at.saving)
      cancelAnimationFrame(at.frame)
      keepNow()
    }
  })

  // ---------------------------------------------------------------- what is seen

  const draw = () => {
    const at = s.current
    cancelAnimationFrame(at.frame)
    at.frame = requestAnimationFrame(() => {
      const cv = canvas.current
      const ctx = cv?.getContext('2d')
      if (!cv || !ctx || !at.loom) return
      const scale = cv.width / Math.max(1, cv.clientWidth)
      spread(ctx, compose(at.loom, now.current.cloth.way), cv.width, cv.height, at.size * scale)
    })
  }

  const working = stage === 'work'
  useEffect(() => {
    const cv = canvas.current
    if (!working || !cv) return
    const at = s.current
    at.loom ??= makeLoom()
    if (at.loom) replay(at.loom, now.current.cloth)
    const fit = () => {
      const [w, h] = [cv.clientWidth, cv.clientHeight]
      if (w < 2 || h < 2) return
      const scale = Math.min(2, window.devicePixelRatio || 1)
      cv.width = Math.round(w * scale)
      cv.height = Math.round(h * scale)
      at.size = pieceOn(w, h)
      draw()
    }
    fit()
    const watcher = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null
    watcher?.observe(cv)
    return () => watcher?.disconnect()
  }, [working])

  // ---------------------------------------------------------------- what her finger does

  /** Where on the cloth, in pieces of the pattern from its middle. */
  const spotOf = (event: PointerEvent): { u: number; v: number } => {
    const box = canvas.current!.getBoundingClientRect()
    const { size } = s.current
    return {
      u: (event.clientX - box.left - box.width / 2) / size,
      v: (event.clientY - box.top - box.height / 2) / size,
    }
  }

  const remember = () => {
    const at = s.current
    at.past = [...at.past, now.current.cloth].slice(-UNDOS)
    setUndos(at.past.length)
  }

  const down = (event: PointerEvent<HTMLCanvasElement>) => {
    const at = s.current
    const { cloth: own, tool: holding, busy: dipping } = now.current
    if (dipping || at.finger || !at.loom || (event.pointerType === 'mouse' && event.button !== 0)) return
    unlockAudio()
    rest()
    if (pointsOf(own.steps) > MOST_POINTS || own.steps.length >= MOST_STEPS) {
      void say(BATIK_SAYS.enough)
      return
    }
    if (guide === 'draw') {
      markGuided('toy-batik')
      setGuide(null)
    }
    holdOn(event.currentTarget, event.pointerId)
    const from = spotOf(event)
    const wax: Wax = { t: holding, p: inPiece(own.way, from.u, from.v, from) }
    at.finger = { pointer: event.pointerId, wax, from, last: [from.u, from.v], felt: 0 }
    drawWax(at.loom, own.way, wax)
    draw()
    if (isStamp(holding)) sfx.thump(0.25)
    else sfx.brushing(0.2)
  }

  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    const at = s.current
    const { finger, loom } = at
    if (finger?.pointer !== event.pointerId || !loom) return
    const { way } = now.current.cloth
    const { u, v } = spotOf(event)
    const [lu, lv] = finger.last
    const far = Math.hypot(u - lu, v - lv)
    const { wax } = finger
    const stamps = isStamp(wax.t)
    if (far < (stamps ? REACH[wax.t] * 2.15 : 0.012) || wax.p.length / 2 > MOST_POINTS / 2) return
    const before = wax.p.length / 2
    // In the mirror a quick line must not miss the edge where it turns back.
    const parts = stamps ? 1 : Math.ceil(far / 0.05)
    for (let k = 1; k <= parts; k++)
      wax.p.push(...inPiece(way, lu + ((u - lu) * k) / parts, lv + ((v - lv) * k) / parts, finger.from))
    finger.last = [u, v]
    drawWax(loom, way, wax, stamps ? before : before - 1)
    draw()
    if (stamps) sfx.thump(0.25)
    else if (event.timeStamp - finger.felt > 180) {
      finger.felt = event.timeStamp
      sfx.brushing(Math.min(1, far * 6))
    }
  }

  const up = (event: PointerEvent<HTMLCanvasElement>) => {
    const at = s.current
    const { finger } = at
    if (finger?.pointer !== event.pointerId) return
    at.finger = null
    remember()
    const { cloth: own } = now.current
    change({ ...own, steps: [...own.steps, lifted(finger.wax)] })
    // She may go on as long as she likes. When she stops, she hears what comes next.
    if (dipsOf(own).length === 0)
      watch(() => {
        if (now.current.stage !== 'work' || now.current.busy) return
        void say(BATIK_SAYS.dip)
        if (needsGuide('toy-batik-dip')) setGuide('dip')
      }, 3600)
  }

  // ---------------------------------------------------------------- the pots

  const into = (dye: Dye) => () => {
    const at = s.current
    const { cloth: own } = now.current
    if (busy || at.finger || own.steps.length >= MOST_STEPS) return
    unlockAudio()
    rest()
    markGuided('toy-batik')
    markGuided('toy-batik-dip')
    setGuide(null)
    const had = dipsOf(own)
    remember()
    setBusy(dye)
    now.current.busy = dye
    sfx.whoosh()
    void say(DYE_NAMES[dye], true)
    const quick = calm()
    later(
      () => {
        sfx.splash()
        if (at.loom) dip(at.loom, dye)
        change({ ...now.current.cloth, steps: [...now.current.cloth.steps, { d: dye }] })
        draw()
      },
      quick ? 250 : DIP.under,
    )
    later(
      () => {
        setBusy(null)
        now.current.busy = null
        const mix = mixed(had, dye)
        if (mix) void say(BATIK_SAYS[mix], true)
        else if (had.length === 0) void say(BATIK_SAYS.more)
      },
      quick ? 700 : DIP.over,
    )
  }

  const intoHot = () => {
    const at = s.current
    if (busy || at.finger) return
    unlockAudio()
    rest()
    setGuide(null)
    setBusy('hot')
    now.current.busy = 'hot'
    sfx.whoosh()
    void say(BATIK_SAYS.hot, true)
    const quick = calm()
    for (const ms of quick ? [200] : [700, 1150, 1600, 2050]) later(() => sfx.bubbles(), ms)
    later(() => hiss([{ freq: 2400, to: 900, dur: 1.1, gain: 0.05, tight: 0.5 }]), quick ? 200 : 900)
    later(
      () => {
        if (at.loom) melt(at.loom)
        draw()
      },
      quick ? 300 : HOT.under,
    )
    later(
      () => {
        setBusy(null)
        now.current.busy = null
        const made = { ...now.current.cloth, as: THINGS[now.current.line.length % THINGS.length] }
        change(made)
        setPicture(pictureOf(made))
        go('made')
        sfx.star()
        void say(BATIK_SAYS.done, true)
      },
      quick ? 900 : HOT.over,
    )
  }

  // ---------------------------------------------------------------- from one thing to the next

  const go = (next: Stage) => {
    rest()
    now.current.stage = next
    s.current.finger = null
    setStage(next)
    setGuide(null)
    setGift(false)
    keep()
  }

  const undo = () => {
    const at = s.current
    if (stage === 'made') {
      // Once more to the wax: the cloth is as it was before the hot water.
      unlockAudio()
      sfx.flip()
      go('work')
      return
    }
    const before = at.past.at(-1)
    if (!before || at.finger || busy) return
    unlockAudio()
    sfx.flip()
    rest()
    at.past = at.past.slice(0, -1)
    setUndos(at.past.length)
    change({ ...before, way: cloth.way })
    if (at.loom) replay(at.loom, now.current.cloth)
    draw()
  }

  const another = () => {
    if (busy) return
    unlockAudio()
    sfx.flip()
    rest()
    remember()
    change(fresh(cloth.way))
    if (s.current.loom) replay(s.current.loom, now.current.cloth)
    draw()
    void say(BATIK_SAYS.fresh)
  }

  const turn = () => {
    if (busy || s.current.finger) return
    unlockAudio()
    sfx.tap()
    const way = WAYS[(WAYS.indexOf(cloth.way) + 1) % WAYS.length]
    change({ ...cloth, way })
    if (s.current.loom) replay(s.current.loom, now.current.cloth)
    draw()
    void say(WAY_SAYS[way])
  }

  const toLine = () => {
    if (busy) return
    unlockAudio()
    sfx.flip()
    go('line')
    void say(line.length === 0 ? BATIK_SAYS.first : line.length >= PLACES ? BATIK_SAYS.full : BATIK_SAYS.line)
  }

  /** It is finished, and gets its place on the line. In the workshop hangs a new one. */
  const hangUp = () => {
    unlockAudio()
    sfx.flip()
    const next = [...line, cloth].slice(-PLACES)
    hang(next)
    s.current.past = []
    setUndos(0)
    change(fresh(cloth.way))
    go('line')
    void say(next.length >= PLACES ? BATIK_SAYS.full : BATIK_SAYS.kept)
  }

  const take = (n: number) => {
    unlockAudio()
    sfx.tap()
    setChosen(n)
    setPicture(pictureOf(line[n]))
    go('look')
    void say(THING_SAYS[line[n].as ?? 'dress'])
  }

  const become = (thing: Thing) => () => {
    unlockAudio()
    sfx.pop()
    if (stage === 'look') hang(line.map((one, n) => (n === chosen ? { ...one, as: thing } : one)))
    else change({ ...cloth, as: thing })
    void say(THING_SAYS[thing])
  }

  const give = () => {
    unlockAudio()
    sfx.giggle()
    setGift(true)
    void say(BATIK_SAYS.gift, true).then((through) => {
      later(
        () => {
          if (now.current.stage !== 'look') return
          hang(line.filter((_, n) => n !== chosen))
          go('line')
        },
        through ? 700 : 2400,
      )
    })
  }

  const dips = dipsOf(cloth).length
  const last = cloth.steps.at(-1)
  const full = line.length >= PLACES
  const shown = stage === 'look' ? line[chosen] : cloth
  const thing = shown?.as ?? 'dress'
  const who = WEARERS[(stage === 'look' ? chosen : line.length) % WEARERS.length]
  return (
    <div className={`screen batik at-${stage === 'look' ? 'made' : stage}`}>
      <TopBar
        back
        onHome={onBack}
        prompt="Batik"
        caption={caption}
        talking={talking}
        onReplay={() => {
          unlockAudio()
          void say(
            stage === 'work'
              ? dips > 0
                ? BATIK_SAYS.more
                : cloth.steps.length > 0
                  ? BATIK_SAYS.dip
                  : BATIK_SAYS.how
              : stage === 'line'
                ? line.length === 0
                  ? BATIK_SAYS.first
                  : full
                    ? BATIK_SAYS.full
                    : BATIK_SAYS.line
                : stage === 'made'
                  ? BATIK_SAYS.done
                  : THING_SAYS[thing],
          )
        }}
      >
        <div className="batik-acts">
          {(stage === 'work' || stage === 'made') && (
            <button
              className="round-btn"
              onClick={undo}
              disabled={busy !== null || (stage === 'work' && undos === 0)}
              aria-label={stage === 'made' ? 'Back to the wax' : 'Undo'}
            >
              <Icon name="undo" />
            </button>
          )}
          {stage === 'work' && (
            <>
              <button
                className="round-btn"
                onClick={another}
                disabled={busy !== null || cloth.steps.length === 0}
                aria-label="A new cloth"
              >
                <BatikIcon name="cloth" />
              </button>
              <button className="round-btn" onClick={toLine} disabled={busy !== null} aria-label="My washing line">
                <BatikIcon name="line" />
              </button>
            </>
          )}
        </div>
      </TopBar>
      {stage === 'line' ? (
        <main className="batik-stage">
          <Yard garden />
          <BatikLine
            cloths={line}
            going={cloth.steps.length > 0}
            onTake={take}
            onWork={() => (sfx.flip(), go('work'))}
          />
        </main>
      ) : stage === 'work' ? (
        <>
          <main className={`batik-stage ${busy === 'hot' ? 'is-hot' : busy ? 'is-dipping' : ''}`}>
            <Yard garden={false} />
            {busy && <Vat key={busy} dye={busy} />}
            <div className="batik-hang">
              <canvas
                ref={canvas}
                className="batik-cloth"
                data-draw
                onPointerDown={down}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={up}
              />
              <i className="batik-folds" />
              {guide === 'draw' && <Hand className="batik-hand" />}
            </div>
            {!busy && (
              <button className="round-btn batik-way" onClick={turn} aria-label="How the pattern lies">
                <WayIcon way={cloth.way} />
              </button>
            )}
          </main>
          <div className={`batik-tools ${busy ? 'is-busy' : ''}`}>
            <div className="batik-row" role="group" aria-label="Wax">
              {TOOLS.map((id) => (
                <button
                  key={id}
                  className={`batik-pick ${tool === id ? 'on' : ''}`}
                  onClick={() => {
                    unlockAudio()
                    sfx.tap()
                    setTool(id)
                    void say(WAX_NAMES[id])
                  }}
                  aria-label={WAX_NAMES[id]}
                  aria-pressed={tool === id}
                >
                  <ToolIcon tool={id} />
                </button>
              ))}
            </div>
            <div className="batik-row is-pots" role="group" aria-label="Dyes">
              {DYE_IDS.map((id) => (
                <button
                  key={id}
                  className={`batik-pot ${dips === 0 && last && isWax(last) ? 'next' : ''}`}
                  onClick={into(id)}
                  disabled={busy !== null}
                  aria-label={`Dip it in ${DYE_NAMES[id].toLowerCase()}`}
                >
                  <PotOf dye={id} />
                  {guide === 'dip' && id === 'blue' && <Hand className="batik-dip-hand" />}
                </button>
              ))}
              <button
                className={`batik-pot is-hot ${dips > 0 ? 'next' : ''}`}
                onClick={intoHot}
                disabled={busy !== null || dips === 0}
                aria-label="Wash the wax out in hot water"
              >
                <PotOf dye="hot" />
              </button>
            </div>
          </div>
        </>
      ) : (
        <>
          <main className="batik-stage is-garden">
            <Yard garden />
            {picture && (
              <div key={`${thing} ${gift}`} className={`batik-show ${gift ? 'is-gift' : ''}`}>
                <BatikThing thing={thing} cloth={picture.href} pieces={picture.pieces} who={who} />
              </div>
            )}
            {gift && (
              <div className="batik-friend" aria-hidden="true">
                <img src={emojiUrl(WEARERS[(chosen + 3) % WEARERS.length])} alt="" draggable={false} />
                {[0, 1, 2].map((n) => (
                  <i key={n}>
                    <BatikIcon name="heart" />
                  </i>
                ))}
              </div>
            )}
            <div className="batik-next">
              {stage === 'made' ? (
                <button className="big-btn" onClick={hangUp} aria-label="Hang it on my line">
                  <BatikIcon name="line" />
                  <Icon name="check" />
                </button>
              ) : (
                !gift && (
                  <>
                    <button
                      className="big-btn is-back"
                      onClick={() => (unlockAudio(), sfx.flip(), go('line'))}
                      aria-label="Back to my line"
                    >
                      <BatikIcon name="line" />
                    </button>
                    <button className="big-btn is-back" onClick={give} aria-label="Give it to a friend">
                      <BatikIcon name="gift" />
                    </button>
                  </>
                )
              )}
            </div>
          </main>
          <div className="batik-things" role="group" aria-label="What to make">
            {THINGS.map((id) => (
              <button
                key={id}
                className={`batik-made ${thing === id ? 'on' : ''}`}
                onClick={become(id)}
                disabled={gift}
                aria-label={THING_SAYS[id].split('!')[0]}
                aria-pressed={thing === id}
              >
                {picture && <BatikThing thing={id} cloth={picture.href} pieces={picture.pieces} who={who} size={56} />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
