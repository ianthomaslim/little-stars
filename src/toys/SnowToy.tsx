/**
 * A snow day: she rolls three balls for a snowman and gives him a hat, a nose and a scarf, and she cuts snowflakes out
 * of folded paper, which hang in the sky of her garden. The sun melts a snowman when she wants it to. Nothing can go
 * wrong, and nothing waits for her.
 */
import { useEffect, useRef, useState } from 'react'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { calm, useLater, useMount } from '../lib/hooks'
import { hiss, sfx, unlockAudio } from '../lib/sfx'
import { markGuided, needsGuide } from '../lib/store'
import { useIdle, useSay } from '../lib/talk'
import { keepToy, loadToy } from './keep'
import {
  flakeOf,
  MOST_FLAKES,
  MOST_SNOWMEN,
  newSnowman,
  nextOf,
  PAPERS,
  PART_IDS,
  snowmanOf,
  type Flake,
  type PartId,
  type Snowman,
} from './snow'
import { Falling, PartArt, SnowIcon, SnowLand, SnowmanArt } from './SnowArt'
import { PAPER } from './snowpaint'
import { FlakeArt, SnowPaper } from './SnowPaper'
import { SnowRoll } from './SnowRoll'
import { SNOW_HELLOS, SNOW_NAMES, SNOW_SAYS, SNOW_VISITS } from './snowwords'
import { emojiUrl, type EmojiId } from '../data/emoji'
import type { ToyProps } from './types'
import '../styles/snow.css'

type Stage = 'yard' | 'roll' | 'dress' | 'paper' | 'opened'
const KEEP_MS = 500
const MELT_MS = 3600
/** How long somebody looks out from behind a tree. */
const VISIT_MS = 5000
const plainPaper = (paper: Flake['paper'] = 'white'): Flake => ({ paper, cuts: [] })

export function SnowToy({ onBack }: ToyProps) {
  const [stage, setStage] = useState<Stage>('yard')
  const [men, setMen] = useState<readonly Snowman[]>([])
  const [flakes, setFlakes] = useState<readonly Flake[]>([])
  const [paper, setPaper] = useState<Flake>(plainPaper)
  /** Who is being dressed. */
  const [who, setWho] = useState(0)
  const [melting, setMelting] = useState(false)
  const [guide, setGuide] = useState<'roll' | 'cut' | null>(null)
  const [shaken, setShaken] = useState<readonly number[]>([0, 0])
  /** Who looks out from behind which tree. `key` counts, so that each comes anew. */
  const [visitor, setVisitor] = useState<{ key: number; n: number; who: EmojiId } | null>(null)
  const { say, talking, caption } = useSay()
  const { watch, rest } = useIdle()
  const later = useLater()
  const s = useRef({ saving: undefined as ReturnType<typeof setTimeout> | undefined, hello: 0, opened: 0, shakes: 0 })
  const now = useRef({ stage, men, flakes, paper })
  useEffect(() => {
    now.current = { stage, men, flakes, paper }
  })

  const keepNow = () => {
    const { men: all, flakes: hung, paper: own } = now.current
    keepToy('snow', { men: all, flakes: hung, paper: own })
  }
  const keep = () => {
    clearTimeout(s.current.saving)
    s.current.saving = setTimeout(keepNow, KEEP_MS)
  }
  /** Known at once: were she to leave this very moment, all of it must still be there. */
  const change = (next: Partial<{ men: readonly Snowman[]; flakes: readonly Flake[]; paper: Flake }>) => {
    now.current = { ...now.current, ...next }
    if (next.men) setMen(next.men)
    if (next.flakes) setFlakes(next.flakes)
    if (next.paper) setPaper(next.paper)
    keep()
  }

  useMount(() => {
    const kept = loadToy('snow') as { men?: unknown; flakes?: unknown; paper?: unknown } | null
    const list = <T,>(from: unknown, read: (one: unknown) => T | null, most: number): T[] =>
      (Array.isArray(from) ? from : [])
        .map(read)
        .filter((one) => one !== null)
        .slice(0, most)
    const all = list(kept?.men, snowmanOf, MOST_SNOWMEN)
    const hung = list(kept?.flakes, flakeOf, MOST_FLAKES)
    const own = flakeOf(kept?.paper) ?? plainPaper()
    setMen(all)
    setFlakes(hung)
    setPaper(own)
    now.current = { ...now.current, men: all, flakes: hung, paper: own }
    void say(SNOW_SAYS.yard)
    const here = s.current
    return () => {
      clearTimeout(here.saving)
      keepNow()
    }
  })

  const go = (next: Stage) => {
    rest()
    now.current.stage = next
    setStage(next)
    setGuide(null)
  }

  const toYard = () => {
    unlockAudio()
    sfx.flip()
    go('yard')
  }

  // ---------------------------------------------------------------- snowmen

  const build = () => {
    unlockAudio()
    sfx.flip()
    if (men.length >= MOST_SNOWMEN) {
      void say(SNOW_SAYS.full, true)
      return
    }
    go('roll')
    if (needsGuide('toy-snow')) setGuide('roll')
    void say(SNOW_SAYS.roll)
  }

  const built = () => {
    markGuided('toy-snow')
    change({ men: [...now.current.men, newSnowman(Math.random)] })
    setWho(now.current.men.length - 1)
    go('dress')
    sfx.star()
    void say(SNOW_SAYS.stands)
  }

  const visit = (n: number) => () => {
    unlockAudio()
    sfx.giggle()
    setWho(n)
    go('dress')
    void say(SNOW_HELLOS[s.current.hello++ % SNOW_HELLOS.length], true)
  }

  const wear = (part: PartId) => () => {
    if (melting) return
    unlockAudio()
    sfx.pop()
    const old = now.current.men[who]
    const next = nextOf(part, old[part])
    change({ men: now.current.men.map((one, n) => (n === who ? { ...one, [part]: next } : one)) })
    void say((SNOW_NAMES[part] as Record<string, string>)[next])
  }

  const shine = () => {
    if (melting) return
    unlockAudio()
    rest()
    setMelting(true)
    sfx.star()
    for (const ms of calm() ? [] : [900, 1500, 2200, 2800]) later(() => sfx.bubbles(), ms)
    void say(SNOW_SAYS.sun, true)
    later(
      () => {
        setMelting(false)
        change({ men: now.current.men.filter((_, n) => n !== who) })
        if (now.current.stage !== 'dress') return
        go('yard')
        void say(SNOW_SAYS.melted, true)
      },
      calm() ? 2200 : MELT_MS,
    )
  }

  // ---------------------------------------------------------------- snowflakes

  const suggest = () => {
    watch(() => now.current.stage === 'paper' && void say(SNOW_SAYS.open), 4200)
  }
  const toPaper = () => {
    unlockAudio()
    sfx.flip()
    go('paper')
    if (needsGuide('toy-snow-paper')) setGuide('cut')
    void say(SNOW_SAYS.paper)
  }
  const cut = (one: readonly number[]) => {
    markGuided('toy-snow-paper')
    setGuide(null)
    const own = now.current.paper
    change({ paper: { ...own, cuts: [...own.cuts, one] } })
    suggest()
  }
  const uncut = () => {
    const own = now.current.paper
    if (own.cuts.length === 0) return
    unlockAudio()
    sfx.flip()
    change({ paper: { ...own, cuts: own.cuts.slice(0, -1) } })
  }
  const openIt = () => {
    unlockAudio()
    sfx.whoosh()
    go('opened')
    void say(s.current.opened++ % 3 === 0 ? SNOW_SAYS.arms : SNOW_SAYS.beautiful)
  }
  const hang = () => {
    unlockAudio()
    sfx.star()
    const own = now.current.paper
    change({ flakes: [...now.current.flakes, own].slice(-MOST_FLAKES), paper: plainPaper(own.paper) })
    go('yard')
    void say(SNOW_SAYS.hangs)
  }

  const shake = (n: number) => {
    unlockAudio()
    sfx.patter()
    hiss([{ freq: 900, to: 300, dur: 0.5, gain: 0.07, tight: 0.4 }])
    setShaken((was) => was.map((count, i) => (i === n ? count + 1 : count)))
    const own = ++s.current.shakes
    const [who, says] = SNOW_VISITS[(own - 1) % SNOW_VISITS.length]
    setVisitor(null)
    later(() => {
      if (s.current.shakes !== own || now.current.stage !== 'yard') return
      sfx.pop()
      setVisitor({ key: own, n, who })
      void say(says)
      later(() => setVisitor((was) => (was?.key === own ? null : was)), VISIT_MS)
    }, 700)
    if (own === 1) void say(SNOW_SAYS.tree)
  }

  const man = men[who]
  return (
    <div className={`screen snowday at-${stage}`}>
      <TopBar
        back
        onHome={onBack}
        prompt="Snow Day"
        caption={caption}
        talking={talking}
        onReplay={() => {
          unlockAudio()
          void say(
            stage === 'yard'
              ? men.length >= MOST_SNOWMEN
                ? SNOW_SAYS.full
                : SNOW_SAYS.yard
              : stage === 'roll'
                ? SNOW_SAYS.roll
                : stage === 'dress'
                  ? SNOW_SAYS.stands
                  : stage === 'paper'
                    ? SNOW_SAYS.paper
                    : SNOW_SAYS.beautiful,
          )
        }}
      >
        <div className="snow-acts">
          {stage === 'paper' && (
            <button className="round-btn" onClick={uncut} disabled={paper.cuts.length === 0} aria-label="Undo">
              <Icon name="undo" />
            </button>
          )}
          {stage === 'dress' && (
            <button className="round-btn" onClick={shine} disabled={melting} aria-label="Let the sun melt him">
              <SnowIcon name="sun" />
            </button>
          )}
          {stage !== 'yard' && (
            <button className="round-btn" onClick={toYard} disabled={melting} aria-label="My garden">
              <SnowIcon name="garden" />
            </button>
          )}
        </div>
      </TopBar>

      <main className="snow-stage">
        {/* Before the trees, to be behind them. */}
        <SnowLand onTree={stage === 'yard' ? shake : undefined}>
          {visitor && stage === 'yard' && (
            <span key={visitor.key} className={`snow-visit is-${visitor.n}`} aria-hidden="true">
              <img src={emojiUrl(visitor.who)} alt="" draggable={false} />
            </span>
          )}
        </SnowLand>
        {stage !== 'paper' && stage !== 'opened' && <Falling />}
        {stage === 'yard' && (
          <>
            {shaken.map((count, n) =>
              count > 0 ? (
                <div key={`${n} ${count}`} className={`snow-lumps is-${n}`} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
              ) : null,
            )}
            <div className="snow-sky">
              {flakes.map((flake, n) => (
                <span key={n} className="snow-hung" style={{ ['--col' as string]: n % 4, ['--row' as string]: n >> 2 }}>
                  <FlakeArt flake={flake} size={180} />
                </span>
              ))}
            </div>
            <div className="snow-men">
              {men.map((one, n) => (
                <button key={n} className="snow-man" onClick={visit(n)} aria-label={`Snowman number ${n + 1}`}>
                  <SnowmanArt look={one} />
                </button>
              ))}
            </div>
          </>
        )}
        {stage === 'roll' && (
          <SnowRoll
            guided={guide === 'roll'}
            onBall={(ready) => void say(ready === 1 ? SNOW_SAYS.second : SNOW_SAYS.third)}
            onDone={built}
          />
        )}
        {stage === 'dress' && man && (
          <>
            {melting && (
              <span className="snow-sun" aria-hidden="true">
                <SnowIcon name="sun" />
              </span>
            )}
            <div className={`snow-dressed ${melting ? 'is-melting' : ''}`}>
              <i className="snow-pool" />
              <SnowmanArt look={man} />
            </div>
          </>
        )}
        {stage === 'paper' && (
          <>
            <SnowPaper
              flake={paper}
              guided={guide === 'cut'}
              onCut={cut}
              onFull={() => void say(SNOW_SAYS.enough, true)}
            />
            <span className="snow-soon" aria-hidden="true">
              <FlakeArt flake={paper} size={220} />
            </span>
          </>
        )}
        {stage === 'opened' && (
          <div className="snow-opened">
            <FlakeArt flake={paper} size={820} opens />
          </div>
        )}
      </main>

      <div className="snow-tools">
        {stage === 'yard' && (
          <>
            <button className="snow-big" onClick={build} aria-label="Build a snowman">
              <SnowIcon name="ball" />
            </button>
            <button className="snow-big" onClick={toPaper} aria-label="Cut a snowflake">
              <SnowIcon name="paper" />
              <SnowIcon name="scissors" />
            </button>
          </>
        )}
        {stage === 'dress' && man && (
          <>
            <div className="snow-parts" role="group" aria-label="What he wears">
              {PART_IDS.map((part) => (
                <button
                  key={part}
                  className="snow-part"
                  onClick={wear(part)}
                  disabled={melting}
                  aria-label={`Change: ${part}`}
                >
                  <PartArt part={part} look={man} />
                </button>
              ))}
            </div>
            <button
              className="snow-big is-go"
              disabled={melting}
              onClick={() => {
                toYard()
                void say(SNOW_SAYS.lovely)
              }}
              aria-label="He is ready"
            >
              <Icon name="check" />
            </button>
          </>
        )}
        {stage === 'paper' && (
          <>
            <div className="snow-papers" role="group" aria-label="Paper">
              {PAPERS.map((id) => (
                <button
                  key={id}
                  className={`snow-swatch ${paper.paper === id ? 'on' : ''}`}
                  style={{ ['--top' as string]: PAPER[id][0], ['--deep' as string]: PAPER[id][1] }}
                  onClick={() => {
                    unlockAudio()
                    sfx.tap()
                    change({ paper: { ...now.current.paper, paper: id } })
                  }}
                  aria-label={`Paper: ${id}`}
                  aria-pressed={paper.paper === id}
                />
              ))}
            </div>
            <button
              className="snow-big is-go"
              onClick={openIt}
              disabled={paper.cuts.length === 0}
              aria-label="Open the paper"
            >
              <SnowIcon name="open" />
            </button>
          </>
        )}
        {stage === 'opened' && (
          <>
            <button className="snow-big" onClick={toPaper} aria-label="Cut some more">
              <SnowIcon name="scissors" />
            </button>
            <button className="snow-big is-go" onClick={hang} aria-label="Hang it in the sky">
              <Icon name="check" />
            </button>
          </>
        )}
      </div>
    </div>
  )
}
