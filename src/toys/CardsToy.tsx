/**
 * Greeting Cards: a card for somebody she likes. What it is for, and for whom; then she makes the front with paper,
 * pictures and crayons, chooses what is written inside and signs it with her own name. When it is opened a picture
 * stands up in it, the card is read aloud, and a tune plays. The best part is outside the app: to show it, or to give
 * it away on paper, which a grown-up can print.
 */
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { emojiName, emojiUrl, type EmojiId } from '../data/emoji'
import { calm, useAlive, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { getState, markGuided, needsGuide, PLAYER_NAME, playerName } from '../lib/store'
import { useClips, useSay } from '../lib/talk'
import { RULES, write } from '../print/writing'
import {
  added,
  BEGINS,
  CRAYON_IDS,
  CRAYONS,
  HIGH,
  keptCards,
  keptOf,
  KINDS,
  LINE,
  MOST_CARDS,
  movedTo,
  newCard,
  PAPER_IDS,
  pathOf,
  PEOPLE,
  pictureAt,
  PICTURES,
  resized,
  roomAt,
  signed,
  simpler,
  SIZES,
  THICK,
  tuneOf,
  WIDE,
  withWish,
  WISHES,
  type Card,
  type Crayon,
  type Kind,
  type PaperId,
  type Person,
  type Thing,
} from './cards'
import { CardSign, Cover, CoverArt, KindArt, Letter, Papers, Sheet, type CardSignName } from './CardArt'
import { PopLayer } from './CardPops'
import { faceUrl, inkOf, LAYERS } from './cardlines'
import {
  CARD_SAYS,
  CRAYON_NAMES,
  FOR_WHOM,
  fromHer,
  KIND_ASKS,
  linesOf,
  PAPER_SAYS,
  TITLES,
  WISH_LINES,
} from './cardwords'
import { FlipIcon } from './FlipArt'
import { keepToy, loadToy } from './keep'
import { clipOf, GREETINGS, nextTongue, pinyinFor, TONGUE_NAMES, type Said, type Tongue } from './tongues'
import type { ToyProps } from './types'
import '../styles/cards.css'
import { holdOn } from '../lib/hold'

/** What there is to do with a card, in this order. The last is to open it. */
const STEPS = ['paper', 'stick', 'draw', 'words', 'sign', 'open'] as const
type Step = (typeof STEPS)[number]
type Stage = 'shelf' | 'kind' | 'who' | Step
const isStep = (stage: Stage): stage is Step => (STEPS as readonly string[]).includes(stage)
const STEP_NAMES: Record<Step, string> = {
  paper: 'The paper',
  stick: 'Pictures to stick on',
  draw: 'Draw',
  words: 'What is written in it',
  sign: 'Write your name',
  open: 'Open the card',
}
const UNDOS = 30
const KEEP_MS = 500
/** How long the closed card lies there before it opens, and until the picture stands. */
const SHUT_MS = 800
const OPENS_MS = 1100

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

export function CardsToy({ onBack }: ToyProps) {
  const [stage, setStage] = useState<Stage>('kind')
  const [cards, setCards] = useState<readonly Card[]>([])
  /** The place of the card she is at on the shelf: past the last one while it is new. */
  const [mine, setMine] = useState(0)
  const [card, setCard] = useState<Card | null>(null)
  const [kind, setKind] = useState<Kind>('birthday')
  const [tongue, setTongue] = useState<Tongue>('en')
  const [crayon, setCrayon] = useState<Crayon>('red')
  const [thick, setThick] = useState<keyof typeof THICK>('thick')
  /** The line under her finger. */
  const [line, setLine] = useState<readonly number[] | null>(null)
  const [held, setHeld] = useState<number | null>(null)
  const [undos, setUndos] = useState(0)
  const [opened, setOpened] = useState(false)
  /** Which line of the letter is being read. */
  const [lit, setLit] = useState(-1)
  const [dances, setDances] = useState(false)
  const [hops, setHops] = useState<{ n: number; at: number }>({ n: -1, at: 0 })
  const [sure, setSure] = useState<number | null>(null)
  const [guide, setGuide] = useState(false)
  const { say, talking, caption } = useSay()
  const clips = useClips()
  const later = useLater()
  const alive = useAlive()
  const ground = useRef<SVGSVGElement>(null)
  const s = useRef({
    past: [] as Card[],
    finger: null as { id: number; x: number; y: number; dx: number; dy: number; moved: boolean } | null,
    saving: undefined as ReturnType<typeof setTimeout> | undefined,
    tune: null as (() => void) | null,
    /** Which reading of the card is going on: a new one ends the one before. */
    reading: 0,
  })
  const now = useRef({ stage, cards, mine, card })
  useEffect(() => {
    now.current = { stage, cards, mine, card }
  })
  const name = playerName(getState())

  // ---------------------------------------------------------------- what is kept

  const allCards = (): readonly Card[] => {
    const { cards: others, mine: place, card: own } = now.current
    if (!own) return others
    return place < others.length ? others.map((one, n) => (n === place ? own : one)) : [...others, own]
  }
  const keepNow = () => keepToy('cards', { tongue: now.current.card?.tongue ?? tongue, cards: allCards().map(keptOf) })
  const change = (next: Card) => {
    now.current.card = next
    setCard(next)
    clearTimeout(s.current.saving)
    s.current.saving = setTimeout(keepNow, KEEP_MS)
  }
  const remember = () => {
    const here = s.current
    if (now.current.card) here.past = [...here.past, now.current.card].slice(-UNDOS)
    setUndos(here.past.length)
  }
  const forget = () => {
    s.current.past = []
    setUndos(0)
  }
  const hushTune = () => {
    s.current.tune?.()
    s.current.tune = null
    setDances(false)
  }

  useMount(() => {
    const { cards: all, tongue: speaks } = keptCards(loadToy('cards'))
    setCards(all)
    setMine(all.length)
    setTongue(speaks)
    now.current = { ...now.current, cards: all, mine: all.length, stage: all.length ? 'shelf' : 'kind' }
    setStage(all.length ? 'shelf' : 'kind')
    void say(all.length === 0 ? CARD_SAYS.what : all.length >= MOST_CARDS ? CARD_SAYS.many : CARD_SAYS.shelf)
    const here = s.current
    return () => {
      clearTimeout(here.saving)
      here.tune?.()
      here.reading++
      keepNow()
    }
  })

  // ---------------------------------------------------------------- reading the card aloud

  const sayIn = (what: Said, as: Tongue): Promise<boolean> =>
    as === 'en'
      ? say(what.en)
      : clips.tell([clipOf(what, as)], as === 'zh' ? `${pinyinFor(what)} · ${what.en}` : what.en)

  /** From the first line to her name. True if nothing came in between. */
  const readAll = async (of: Card): Promise<boolean> => {
    const mineOnly = ++s.current.reading
    const on = () => alive() && s.current.reading === mineOnly
    const lines = linesOf(of)
    for (const [i, what] of lines.entries()) {
      if (!on()) return false
      setLit(i)
      await sayIn(what, of.tongue)
      await wait(180)
    }
    if (!on()) return false
    setLit(lines.length)
    // Her name is recorded, but only the one: with another name the card is read up to it.
    if (name === PLAYER_NAME) await say(fromHer(name))
    else await wait(900)
    if (!on()) return false
    setLit(-1)
    return true
  }
  const stopReading = () => {
    s.current.reading++
    setLit(-1)
    clips.hush()
  }

  const playTune = (of: Card) => {
    hushTune()
    const { notes, ms } = tuneOf(of.kind)
    const stop = sfx.marimba(notes)
    setDances(true)
    const over = setTimeout(() => {
      if (!alive()) return
      s.current.tune = null
      setDances(false)
      if (now.current.stage === 'open' && needsGuide('toy-cards')) {
        markGuided('toy-cards')
        void say(CARD_SAYS.give, true)
      }
    }, ms)
    s.current.tune = () => {
      clearTimeout(over)
      stop()
    }
  }

  const unfold = (of: Card) => {
    setOpened(true)
    sfx.flip()
    later(() => now.current.stage === 'open' && sfx.boing(), calm() ? 60 : 700)
    const mineOnly = s.current.reading
    later(
      () => {
        if (now.current.stage !== 'open' || s.current.reading !== mineOnly) return
        void readAll(of).then((through) => through && now.current.stage === 'open' && playTune(of))
      },
      calm() ? 200 : OPENS_MS,
    )
  }

  // ---------------------------------------------------------------- from one step to the next

  const go = (next: Stage) => {
    stopReading()
    hushTune()
    s.current.finger = null
    setLine(null)
    setHeld(null)
    setSure(null)
    setGuide(false)
    setOpened(false)
    now.current.stage = next
    setStage(next)
  }

  const toStep = (step: Step) => {
    const own = now.current.card
    if (!own) return
    unlockAudio()
    go(step)
    if (step === 'open') {
      sfx.rustle()
      later(() => now.current.stage === 'open' && now.current.card && unfold(now.current.card), SHUT_MS)
      return
    }
    sfx.flip()
    void say(CARD_SAYS[step])
    if ((step === 'draw' || step === 'sign') && needsGuide(`toy-cards-${step}`)) setGuide(true)
  }

  const chooseKind = (what: Kind) => {
    unlockAudio()
    sfx.correct()
    setKind(what)
    go('who')
    void say(KIND_ASKS[what]).then((through) => through && now.current.stage === 'who' && say(CARD_SAYS.who))
  }
  const choosePerson = (who: Person) => {
    unlockAudio()
    sfx.correct()
    forget()
    change(newCard(kind, who, tongue))
    go('paper')
    void say(FOR_WHOM[who]).then((through) => through && now.current.stage === 'paper' && say(CARD_SAYS.paper))
  }

  const toShelf = () => {
    unlockAudio()
    sfx.flip()
    const all = allCards()
    now.current = { ...now.current, cards: all, mine: all.length, card: null }
    setCards(all)
    setMine(all.length)
    setCard(null)
    forget()
    go('shelf')
    keepNow()
    void say(all.length >= MOST_CARDS ? CARD_SAYS.many : CARD_SAYS.shelf)
  }
  const take = (n: number) => {
    unlockAudio()
    const own = cards[n]
    now.current = { ...now.current, mine: n, card: own }
    setMine(n)
    setCard(own)
    setTongue(own.tongue)
    forget()
    toStep('open')
  }
  const another = () => {
    unlockAudio()
    sfx.flip()
    go('kind')
    void say(CARD_SAYS.what)
  }
  const throwIt = (n: number) => {
    unlockAudio()
    sfx.whoosh()
    const left = cards.filter((_, i) => i !== n)
    now.current = { ...now.current, cards: left, mine: left.length, card: null }
    setCards(left)
    setMine(left.length)
    setSure(null)
    keepNow()
    void say(CARD_SAYS.gone)
  }

  const undo = () => {
    const before = s.current.past.at(-1)
    if (!before || s.current.finger) return
    unlockAudio()
    sfx.flip()
    s.current.past = s.current.past.slice(0, -1)
    setUndos(s.current.past.length)
    change(before)
  }

  const speakNext = () => {
    const own = now.current.card
    unlockAudio()
    sfx.flip()
    const next = nextTongue(own?.tongue ?? tongue)
    setTongue(next)
    if (!own) return
    const other = { ...own, tongue: next }
    change(other)
    hushTune()
    stopReading()
    if (stage === 'open' && opened) void readAll(other)
    else void sayIn(TITLES[own.kind], next)
  }

  // ---------------------------------------------------------------- the front

  const choosePaper = (paper: PaperId) => {
    unlockAudio()
    sfx.rustle()
    remember()
    change({ ...card!, paper })
    void say(PAPER_SAYS[paper])
  }
  const put = (thing: Thing): boolean => {
    const next = added(now.current.card!, thing)
    if (!next) {
      sfx.pop()
      void say(CARD_SAYS.full, true)
      return false
    }
    remember()
    change(next)
    return true
  }
  const stickOn = (is: EmojiId) => {
    unlockAudio()
    if (!put({ k: 'pic', is, ...roomAt(card!.things), s: SIZES[1] })) return
    sfx.pat()
    if (needsGuide('toy-cards-grow')) {
      markGuided('toy-cards-grow')
      void say(CARD_SAYS.grow, true)
    } else void say(emojiName(is))
  }

  const spotOf = (event: PointerEvent, wide: number, high: number): [number, number] => {
    const box = event.currentTarget.getBoundingClientRect()
    return [((event.clientX - box.left) / box.width) * wide, ((event.clientY - box.top) / box.height) * high]
  }
  const down = (event: PointerEvent<SVGSVGElement>) => {
    const here = s.current
    const own = now.current.card
    if (here.finger || !own || (event.pointerType === 'mouse' && event.button !== 0)) return
    unlockAudio()
    const signs = stage === 'sign'
    const [x, y] = signs ? spotOf(event, LINE.width, LINE.height) : spotOf(event, WIDE, HIGH)
    if (stage === 'stick') {
      const n = pictureAt(own.things, x, y)
      if (n < 0) return
      const one = own.things[n] as Extract<Thing, { k: 'pic' }>
      here.finger = { id: event.pointerId, x, y, dx: one.x - x, dy: one.y - y, moved: false }
      setHeld(n)
      sfx.tap()
    } else if (stage === 'draw' || signs) {
      here.finger = { id: event.pointerId, x, y, dx: 0, dy: 0, moved: false }
      setLine([x, y])
      if (guide) {
        markGuided(`toy-cards-${stage}`)
        setGuide(false)
      }
    } else return
    holdOn(event.currentTarget, event.pointerId)
  }
  const move = (event: PointerEvent<SVGSVGElement>) => {
    const here = s.current
    const { finger } = here
    if (finger?.id !== event.pointerId) return
    const signs = stage === 'sign'
    const [x, y] = signs ? spotOf(event, LINE.width, LINE.height) : spotOf(event, WIDE, HIGH)
    if (stage === 'stick') {
      if (held === null) return
      if (!finger.moved) {
        if (Math.hypot(x - finger.x, y - finger.y) < 3) return
        finger.moved = true
        remember()
      }
      const { things } = now.current.card!
      const next = movedTo(things, held, x + finger.dx, y + finger.dy)
      if (next.length < things.length) {
        // Pulled off the card.
        here.finger = null
        setHeld(null)
        sfx.whoosh()
      } else setHeld(next.length - 1)
      change({ ...now.current.card!, things: next })
      return
    }
    setLine((p) => (p && Math.hypot(x - p.at(-2)!, y - p.at(-1)!) > 0.7 ? [...p, x, y] : p))
  }
  const up = (event: PointerEvent<SVGSVGElement>) => {
    const here = s.current
    const { finger } = here
    if (finger?.id !== event.pointerId) return
    here.finger = null
    const own = now.current.card!
    if (stage === 'stick') {
      if (held === null) return
      if (finger.moved) sfx.pat()
      else {
        remember()
        change({ ...own, things: resized(own.things, held) })
        sfx.hop(5)
      }
      setHeld(null)
      return
    }
    const p = simpler(line ?? [finger.x, finger.y])
    setLine(null)
    if (stage === 'draw') {
      put({ k: 'line', c: crayon, w: THICK[thick], p })
      return
    }
    const next = signed(own, p)
    if (!next) {
      sfx.pop()
      return
    }
    remember()
    change(next)
  }

  const wish = (n: number) => {
    unlockAudio()
    const wishes = withWish(card!.wishes, n)
    const isIn = wishes.includes(n)
    if (isIn) sfx.pat()
    else sfx.flip()
    remember()
    change({ ...card!, wishes })
    if (isIn) void sayIn(WISH_LINES[card!.kind][n], card!.tongue)
    else stopReading()
  }

  // ---------------------------------------------------------------- the open card

  const poke = (n: number) => () => {
    unlockAudio()
    if (!opened) {
      unfold(card!)
      return
    }
    setHops({ n, at: hops.at + 1 })
    sfx.boing()
  }
  const turnOver = () => {
    unlockAudio()
    if (opened) {
      stopReading()
      hushTune()
      setOpened(false)
      sfx.flip()
      void say(CARD_SAYS.closed)
    } else unfold(card!)
  }

  const replay = () => {
    unlockAudio()
    if (stage === 'open' && card) {
      hushTune()
      if (opened) void readAll(card)
      else void say(CARD_SAYS.ready)
      return
    }
    void say(
      stage === 'shelf'
        ? sure !== null
          ? CARD_SAYS.sure
          : cards.length >= MOST_CARDS
            ? CARD_SAYS.many
            : CARD_SAYS.shelf
        : stage === 'kind'
          ? CARD_SAYS.what
          : CARD_SAYS[stage as Exclude<Step, 'open'> | 'who'],
    )
  }

  const choosing = stage === 'kind' || stage === 'who'
  const front = stage === 'paper' || stage === 'stick' || stage === 'draw'
  const ghost = stage === 'sign' && card && card.name.length === 0 ? write(name) : null
  const many = cards.length
  return (
    <div className={`screen greet at-${stage}`}>
      <Papers />
      <TopBar
        back
        onHome={onBack}
        prompt={stage === 'kind' ? 'What for?' : stage === 'who' ? 'Who for?' : 'Greeting cards'}
        caption={clips.caption ?? caption}
        talking={talking || clips.talking}
        onReplay={replay}
      >
        <div className="greet-acts">
          {isStep(stage) && stage !== 'open' && (
            <button className="round-btn" onClick={undo} disabled={undos === 0} aria-label="Undo">
              <Icon name="undo" />
            </button>
          )}
          {stage !== 'shelf' && (
            <button
              className="greet-tongue"
              onClick={speakNext}
              aria-label={`The card speaks ${TONGUE_NAMES[card?.tongue ?? tongue]}. Another language`}
            >
              <span lang={card?.tongue ?? tongue}>{GREETINGS[card?.tongue ?? tongue]}</span>
            </button>
          )}
          {(isStep(stage) || (choosing && many > 0)) && (
            <button className="round-btn" onClick={toShelf} aria-label="My cards">
              <CardSign name="shelf" />
            </button>
          )}
        </div>
      </TopBar>

      {stage === 'shelf' && (
        <main className="greet-shelf">
          {Array.from({ length: MOST_CARDS }, (_, n) => (
            <div key={n} className="greet-place">
              {n < many ? (
                <div className="greet-stands">
                  <button onClick={() => take(n)} aria-label={`${KIND_ASKS[cards[n].kind]}. ${FOR_WHOM[cards[n].who]}`}>
                    <CoverArt card={cards[n]} />
                  </button>
                  {sure === n ? (
                    <div className="greet-sure">
                      <button onClick={() => (sfx.tap(), setSure(null))} aria-label="No, keep it">
                        <Icon name="back" />
                      </button>
                      <button className="is-yes" onClick={() => throwIt(n)} aria-label="Yes, throw it away">
                        <FlipIcon name="bin" />
                      </button>
                    </div>
                  ) : (
                    <button
                      className="greet-throw"
                      onClick={() => {
                        unlockAudio()
                        sfx.tap()
                        setSure(n)
                        void say(CARD_SAYS.sure, true)
                      }}
                      aria-label="Throw this card away"
                    >
                      <FlipIcon name="bin" />
                    </button>
                  )}
                </div>
              ) : (
                n === many && (
                  <button className="greet-fresh" onClick={another} aria-label="A new card">
                    <Icon name="plus" />
                  </button>
                )
              )}
            </div>
          ))}
        </main>
      )}

      {stage === 'kind' && (
        <main className="greet-choose">
          {KINDS.map((id) => (
            <button key={id} onClick={() => chooseKind(id)} aria-label={KIND_ASKS[id]}>
              <KindArt kind={id} card={{ ...newCard(id, 'mama', tongue), paper: BEGINS[id].paper }} />
            </button>
          ))}
        </main>
      )}
      {stage === 'who' && (
        <main className="greet-choose is-faces">
          {PEOPLE.map((who) => (
            <button key={who} onClick={() => choosePerson(who)} aria-label={FOR_WHOM[who]}>
              <img src={faceUrl(who)} alt="" draggable={false} />
              <span>{FOR_WHOM[who].replace(/^For (my |the |a )?/, '').replace(/^./, (l) => l.toUpperCase())}</span>
            </button>
          ))}
        </main>
      )}

      {card && isStep(stage) && (
        <main className="greet-body" style={{ '--ink-of': inkOf(card.paper) } as CSSProperties}>
          <div className="greet-table">
            {front && (
              <div className={`greet-card ${stage === 'paper' ? 'is-idle' : ''}`}>
                <svg
                  ref={ground}
                  viewBox={`0 0 ${WIDE} ${HIGH}`}
                  onPointerDown={down}
                  onPointerMove={move}
                  onPointerUp={up}
                  onPointerCancel={up}
                  role="img"
                  aria-label="The front of the card"
                >
                  <Cover card={card}>
                    {stage === 'draw' && line && (
                      <path
                        d={pathOf(line)}
                        fill="none"
                        stroke={CRAYONS[crayon]}
                        strokeWidth={THICK[thick]}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}
                  </Cover>
                </svg>
                {guide && stage === 'draw' && <Hand className="greet-scribbles" />}
              </div>
            )}
            {(stage === 'words' || stage === 'sign') && (
              <div className="greet-card is-idle">
                <svg
                  viewBox={`0 0 ${WIDE} ${HIGH}`}
                  preserveAspectRatio="xMidYMin slice"
                  role="img"
                  aria-label="The letter in the card"
                >
                  <Letter card={card} name={name} high={84} picture />
                </svg>
              </div>
            )}
            {stage === 'open' && (
              <div
                className={`greet-opens ${opened ? 'is-open' : ''} ${dances ? 'dances' : ''}`}
                aria-label="The open card"
              >
                <div className="greet-world">
                  <button className="greet-floor" onClick={turnOver} aria-label="Shut the card" tabIndex={-1}>
                    <svg viewBox={`0 0 ${WIDE} ${HIGH}`} aria-hidden="true">
                      <Sheet paper={card.paper} />
                      <rect width={WIDE} height={HIGH} rx={3.5} fill="#fffdf6" fillOpacity={0.55} />
                      {LAYERS.map(({ out }) => (
                        <ellipse key={out} cx={50} cy={out + 1.5} rx={45} ry={4} fill="#2b2350" fillOpacity={0.12} />
                      ))}
                    </svg>
                  </button>
                  <button
                    className="greet-wall"
                    onClick={turnOver}
                    aria-label={opened ? 'Shut the card' : 'Open the card'}
                  >
                    <span className="greet-inside">
                      <svg viewBox={`0 0 ${WIDE} ${HIGH}`} aria-hidden="true">
                        <Letter card={card} name={name} high={84} lit={lit} />
                      </svg>
                    </span>
                    <span className="greet-outside">
                      <CoverArt card={card} />
                    </span>
                  </button>
                  {LAYERS.map(({ high, out }, n) => (
                    <button
                      key={n}
                      className="greet-layer"
                      style={{ '--high': high, '--out': out, '--n': n } as CSSProperties}
                      onClick={poke(n)}
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      <span key={hops.n === n ? hops.at : 0} className={hops.n === n ? 'hops' : ''}>
                        <PopLayer kind={card.kind} n={n as 0 | 1 | 2} />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {stage === 'sign' && (
            <div className="greet-writes">
              <svg
                viewBox={`0 0 ${LINE.width} ${LINE.height}`}
                onPointerDown={down}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={up}
                role="img"
                aria-label="Write your name here"
              >
                <path d="M4 33H116" stroke="#9ec1f7" strokeWidth={0.9} />
                <path d="M4 19H116" stroke="#9ec1f7" strokeWidth={0.5} strokeDasharray="2 2" />
                {ghost && ghost.width > 0 && (
                  <g
                    transform={`translate(${60 - ghost.width * ghostScale(ghost.width) * 0.5} ${33 - RULES.base * ghostScale(ghost.width)}) scale(${ghostScale(ghost.width)})`}
                  >
                    {ghost.strokes.map((stroke, i) => (
                      <path
                        key={i}
                        d={`M${stroke.map(({ x, y }) => `${x} ${y}`).join('L')}`}
                        fill="none"
                        stroke="#cfd6ea"
                        strokeWidth={6}
                        strokeLinecap="round"
                        strokeDasharray="0.1 9"
                      />
                    ))}
                  </g>
                )}
                {[...card.name, ...(line ? [line] : [])].map((p, i) => (
                  <path
                    key={i}
                    d={pathOf(p)}
                    fill="none"
                    stroke="#2f5fc4"
                    strokeWidth={2.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}
              </svg>
              {guide && <Hand className="greet-scribbles" />}
            </div>
          )}
          {stage === 'paper' && (
            <div className="greet-tray" role="group" aria-label="Paper">
              {PAPER_IDS.map((id) => (
                <button
                  key={id}
                  className={card.paper === id ? 'on' : ''}
                  onClick={() => choosePaper(id)}
                  aria-label={PAPER_SAYS[id]}
                  aria-pressed={card.paper === id}
                >
                  <svg viewBox="0 0 46 46" aria-hidden="true">
                    <g clipPath="url(#greet-chip)">
                      <Sheet paper={id} />
                    </g>
                  </svg>
                </button>
              ))}
            </div>
          )}
          {stage === 'stick' && (
            <div className="greet-tray" role="group" aria-label="Pictures">
              {PICTURES[card.kind].map((id) => (
                <button key={id} onClick={() => stickOn(id)} aria-label={emojiName(id)}>
                  <img src={emojiUrl(id)} alt="" draggable={false} />
                </button>
              ))}
            </div>
          )}
          {stage === 'draw' && (
            <div className="greet-tray" role="group" aria-label="Crayons">
              {CRAYON_IDS.map((id) => (
                <button
                  key={id}
                  className={`is-crayon ${crayon === id ? 'on' : ''}`}
                  style={{ '--wax': CRAYONS[id] } as CSSProperties}
                  onClick={() => {
                    unlockAudio()
                    sfx.tap()
                    setCrayon(id)
                    void say(CRAYON_NAMES[id])
                  }}
                  aria-label={CRAYON_NAMES[id]}
                  aria-pressed={crayon === id}
                >
                  <i />
                </button>
              ))}
              {(['thin', 'thick'] as const).map((id) => (
                <button
                  key={id}
                  className={thick === id ? 'on' : ''}
                  onClick={() => {
                    unlockAudio()
                    sfx.tap()
                    setThick(id)
                    void say(CARD_SAYS[id])
                  }}
                  aria-label={CARD_SAYS[id]}
                  aria-pressed={thick === id}
                >
                  <CardSign name={id} ink={CRAYONS[crayon === 'white' ? 'black' : crayon]} />
                </button>
              ))}
            </div>
          )}
          {stage === 'words' && (
            <div className="greet-wishes" role="group" aria-label="What to write">
              {Array.from({ length: WISHES }, (_, n) => {
                const isIn = card.wishes.includes(n)
                return (
                  <button
                    key={n}
                    className={isIn ? 'on' : ''}
                    onClick={() => wish(n)}
                    aria-pressed={isIn}
                    lang={card.tongue}
                  >
                    {WISH_LINES[card.kind][n][card.tongue]}
                    {isIn && <Icon name="check" />}
                  </button>
                )
              })}
            </div>
          )}
          {stage === 'open' && (
            <div className="greet-plays">
              {/* Beside the card there is room for the letter in large. */}
              <div className="greet-letter" lang={card.tongue} aria-hidden="true">
                {linesOf(card).map((what, i, all) => (
                  <p
                    key={i}
                    className={`${i === 1 ? 'is-title' : i === all.length - 1 ? 'is-last' : ''} ${lit === i ? 'lit' : ''}`}
                  >
                    {what[card.tongue]}
                  </p>
                ))}
              </div>
              <button onClick={() => (unlockAudio(), stopReading(), playTune(card))} aria-label="Play the tune">
                <Icon name="music" />
              </button>
            </div>
          )}

          <nav className="greet-steps" aria-label="What next?">
            {STEPS.map((id, i) => (
              <button
                key={id}
                className={`${stage === id ? 'on' : ''} ${STEPS[i - 1] === stage && undos > 0 ? 'next' : ''}`}
                onClick={() => toStep(id)}
                aria-label={STEP_NAMES[id]}
                aria-pressed={stage === id}
              >
                <CardSign name={id as CardSignName} />
              </button>
            ))}
          </nav>
        </main>
      )}
    </div>
  )
}

/** The dotted name fills the line, unless it is very long. */
const ghostScale = (width: number) => Math.min(0.37, 104 / Math.max(1, width))
