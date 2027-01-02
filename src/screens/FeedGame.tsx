/**
 * Feed Munch: Munch asks for an exact number of things. She taps food to
 * put it on the plate, taps it again to take it back, and taps the green
 * button when the plate is ready. Only then does Munch look: the game never
 * stops her at the right number, so knowing when to stop is hers to do.
 *
 * A plate that is not right is explained ("That is 4 apples. I want 3.") and
 * can be put right. After two tries, or with "show me", they count together.
 */
import { useRef, useState } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { Munch, type MunchMood } from '../components/Munch'
import { TopBar } from '../components/TopBar'
import { countPhrase, emojiUrl, type EmojiId } from '../data/emoji'
import { NUMBER_WORDS } from '../data/letters'
import {
  PLATE_SIZE,
  amountOf,
  checkPlate,
  courseOf,
  makeOrders,
  nextPlace,
  type Order,
  type Piece,
} from '../games/feed'
import { useAlive, useLater, useMount, whenIdle } from '../lib/hooks'
import { TWICE_MS } from '../lib/task'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** One piece of food, or a box of ten: in the pile, on the plate (`at` is its place there), or eaten. */
type Item = Piece & { id: number; at: number | null; locked: boolean }
/** Where food is that Munch has eaten: not on the plate any more, and its place in the pile stays empty. */
const EATEN = -1

const same = (a: Piece, b: Piece) => a.food === b.food && Boolean(a.ten) === Boolean(b.ten)

/** With nothing done: the order again, then counting together. */
const IDLE_MS = [12000, 14000]
/** How long Munch is happy, at the least. */
const HAPPY_MS = 2100
/** From one bite to the next, and how long each is on its way from the plate to Munch's mouth. */
const BITE_MS = 230
const FLY_MS = 320
/** This many plates handed over wrong in a round, and it was guessing: no stars for that. */
const WILD = 6

function layOut(order: Order): Item[] {
  const food = order.want[0].food
  const plate: Item[] = Array.from({ length: order.have }, (_, i) => ({ id: i, food, at: i, locked: true }))
  const pile: Item[] = order.pile.map((f, i) => ({ id: order.have + i, food: f, at: null, locked: false }))
  const boxes: Item[] = Array.from({ length: order.boxes ?? 0 }, (_, i) => ({
    id: 100 + i,
    food,
    ten: true,
    at: null,
    locked: false,
  }))
  return [...plate, ...boxes, ...pile]
}

/** The first thing that is still missing from the plate, boxes of ten before the pieces. */
function missingFrom(order: Order, items: Item[]): Piece | null {
  return (
    courseOf(order).find((part) => items.filter((it) => it.at !== null && same(it, part)).length < part.count) ?? null
  )
}

/** A piece of food, or a box with ten of them in two rows. */
function Food({ of: { food, ten } }: { of: Piece }) {
  if (!ten) return <img src={emojiUrl(food)} alt="" draggable={false} />
  return (
    <span className="feed-box">
      {Array.from({ length: 10 }, (_, i) => (
        <img key={i} src={emojiUrl(food)} alt="" draggable={false} />
      ))}
      <b>10</b>
    </span>
  )
}

export function FeedGame({ onFinish, onHome }: Props) {
  const [round] = useState<Order[]>(() => makeOrders(getState().games.feed.level, Math.random, itemWeight))
  const [index, setIndex] = useState(0)
  const [items, setItems] = useState<Item[]>(() => layOut(round[0]))
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  const [mood, setMood] = useState<MunchMood>('wait')
  /** Counting together: a hand shows what to tap, and nothing else answers. */
  const [coaching, setCoaching] = useState(false)
  const [talking, setTalking] = useState(false)
  const [caption, setCaption] = useState<string | null>(null)
  /** What is on its way to Munch's mouth, and how far that is from its place on the plate. */
  const [flying, setFlying] = useState<Record<number, { x: number; y: number }>>({})
  const body = useRef<HTMLElement>(null)
  const later = useLater()
  const alive = useAlive()

  const now = useRef({
    index: 0,
    items,
    marks: round.map(() => null) as (boolean | null)[],
    clean: true,
    firstTime: false,
    coaching: false,
    /** Munch is eating, or the next order is on its way: nothing can be tapped. */
    busy: false,
    done: false,
    tries: 0,
    wrong: 0,
    wrongAt: -Infinity,
  })
  const voice = useRef(0)
  const idle = useRef<(() => void) | null>(null)

  const say = (text: string, shown = false) => {
    const mine = ++voice.current
    setTalking(true)
    setCaption(shown ? text : null)
    return speak(text).then(() => {
      if (alive() && voice.current === mine) setTalking(false)
    })
  }

  const keep = (next: Item[]) => {
    now.current.items = next
    setItems(next)
  }
  const order = () => round[now.current.index]
  const onPlate = () => now.current.items.filter((it) => it.at !== null)

  /** What counting together still needs: the next food to put on the plate, or nothing when it is ready. */
  const needed = (): Piece | null => missingFrom(order(), now.current.items)

  /** Said as something is put on the plate or taken back: how many there are now. */
  const countSay = (food: EmojiId): string => {
    const { want, whole } = order()
    const count = amountOf(onPlate(), food)
    // Towards a number altogether she counts on: "three apples" and then "four, five".
    const said = whole && food !== want[0].food ? onPlate().length : count
    if (count === 0) return 'None'
    if (want.length === 1 || said !== count) return NUMBER_WORDS[said] ?? String(said)
    return countPhrase(count, food)
  }

  const rest = () => {
    idle.current?.()
    idle.current = null
  }

  const watch = (stage = 0) => {
    rest()
    idle.current = whenIdle(
      () => {
        idle.current = null
        const s = now.current
        if (!alive() || s.done || s.busy || s.coaching) return
        if (stage >= 1) {
          coach()
          return
        }
        void say(order().say)
        watch(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  /** Counts with her: the plate is cleared, a hand shows each thing to tap, then the button. */
  function coach() {
    const s = now.current
    if (s.done || s.busy) return
    rest()
    if (!s.firstTime) s.clean = false
    s.coaching = true
    setCoaching(true)
    setMood('wait')
    keep(s.items.map((it) => (it.locked ? it : { ...it, at: null })))
    void say(order().how ?? "Let's count together. Tap the food the hand shows.", true)
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.clean = true
    s.tries = 0
    s.busy = false
    s.coaching = false
    s.firstTime = needsGuide(round[i].guide)
    setIndex(i)
    setCoaching(false)
    setMood('wait')
    setFlying({})
    keep(layOut(round[i]))
    const id = voice.current + 1
    void say(round[i].say).then(() => {
      if (!alive() || voice.current !== id || s.done) return
      if (s.firstTime) coach()
    })
    if (!s.firstTime) watch()
  }

  useMount(() => {
    start(0)
    return rest
  })

  const finish = () => {
    const s = now.current
    s.done = true
    const clean = s.marks.filter(Boolean).length
    const wild = s.wrong >= WILD
    onFinish({
      asked: round.length,
      firstTry: clean,
      stars: wild ? 0 : clean,
      wild,
      outcome: outcomeFor(round.length, clean),
      earned: !wild && clean * 5 >= round.length * 3,
    })
  }

  /** One bite leaves the plate for Munch's mouth, wherever the screen has put the two. */
  const fly = (id: number) => {
    const from = body.current?.querySelector(`[data-food="${id}"]`)?.getBoundingClientRect()
    const mouth = body.current?.querySelector('.munch-mouth')?.getBoundingClientRect()
    if (!from || !mouth) return
    const x = mouth.left + mouth.width / 2 - from.left - from.width / 2
    const y = mouth.top + mouth.height / 2 - from.top - from.height / 2
    setFlying((all) => ({ ...all, [id]: { x, y } }))
  }

  /** Munch eats what is on the plate, one bite at a time. */
  const eat = () => {
    const s = now.current
    s.busy = true
    rest()
    s.coaching = false
    setCoaching(false)
    setMood('eat')
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) {
      markGuided(order().guide)
      s.firstTime = false
    } else {
      recordItem(round[s.index].key, !s.clean)
    }
    sfx.correct()
    buzz()
    const bites = onPlate().sort((a, b) => (b.at ?? 0) - (a.at ?? 0))
    bites.forEach((bite, n) => {
      const off = 350 + n * BITE_MS
      later(() => fly(bite.id), off)
      later(() => {
        keep(now.current.items.map((it) => (it.id === bite.id ? { ...it, at: EATEN } : it)))
        sfx.pop()
      }, off + FLY_MS)
    })
    const after = 350 + bites.length * BITE_MS + FLY_MS
    later(() => {
      setMood('happy')
      // The thanks are heard to the end: they say how many it was, and what two parts make together.
      const moment = new Promise<void>((resolve) => later(resolve, HAPPY_MS))
      void Promise.all([say(order().yum, true), moment]).then(() =>
        later(() => {
          if (s.index + 1 < round.length) start(s.index + 1)
          else finish()
        }, 300),
      )
    }, after)
  }

  const add = (item: Item) => {
    const s = now.current
    if (s.done || s.busy || item.at !== null) return
    unlockAudio()
    const next = needed()
    if (s.coaching && !(next && same(next, item))) return
    const place = nextPlace(order(), new Set(onPlate().map((it) => it.at ?? -1)))
    if (place === null) {
      void say('The plate is full.', true)
      return
    }
    keep(s.items.map((it) => (it.id === item.id ? { ...it, at: place } : it)))
    sfx.pop()
    if (s.coaching && needed() === null) {
      const all = order()
        .want.map((w) => countPhrase(w.count, w.food))
        .join(' and ')
      void say(`${all}. Now tap the green button to feed Munch.`, true)
      return
    }
    void say(countSay(item.food))
    if (!s.coaching) watch()
  }

  const takeBack = (item: Item) => {
    const s = now.current
    if (s.done || s.busy || s.coaching || item.at === null || item.locked) return
    unlockAudio()
    keep(s.items.map((it) => (it.id === item.id ? { ...it, at: null } : it)))
    sfx.tap()
    void say(countSay(item.food))
    watch()
  }

  const hand = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (s.coaching && needed() !== null) return
    if (onPlate().every((it) => it.locked)) {
      void say(`The plate is empty. ${order().say}`, true)
      watch()
      return
    }
    const result = checkPlate(order(), onPlate())
    if (result.ok) {
      eat()
      return
    }
    const at = performance.now()
    if (at - s.wrongAt < TWICE_MS) return
    s.wrongAt = at
    if (!s.firstTime) s.clean = false
    s.tries++
    s.wrong++
    setMood('no')
    sfx.wrong()
    later(() => {
      if (!now.current.busy) setMood('wait')
    }, 1600)
    const stuck = s.tries >= 2
    const id = voice.current + 1
    void say(result.say, true).then(() => {
      if (alive() && voice.current === id && stuck && !now.current.busy) coach()
    })
    if (!stuck) watch()
  }

  const replay = () => {
    if (now.current.done || now.current.busy) return
    unlockAudio()
    const id = voice.current + 1
    void say(order().say).then(() => {
      const s = now.current
      // Counting together goes on where it was: starting it afresh would clear the plate.
      if (!alive() || voice.current !== id || s.done || s.busy || s.coaching) return
      if (s.firstTime) coach()
      else watch()
    })
  }

  const showMe = () => {
    unlockAudio()
    coach()
  }

  const current = round[index]
  const plate = Array.from({ length: PLATE_SIZE }, (_, i) => items.find((it) => it.at === i) ?? null)
  const pile = items.filter((it) => !it.locked && it.at === null)
  // While counting together the hand rests on the next thing to tap.
  const want = coaching ? missingFrom(current, items) : null
  const pointed = want ? (pile.find((it) => same(it, want))?.id ?? null) : null
  const pointGive = coaching && !want
  // Every piece keeps its own place in the pile, so the others do not jump about when one is taken.
  const places = items.filter((it) => !it.locked)

  return (
    <div className="screen feed">
      <TopBar
        onHome={onHome}
        prompt={current.text}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={index}
      />
      <main className="feed-body" ref={body}>
        <section className="feed-munch">
          <button className="feed-creature" onClick={hand} aria-label="Feed Munch">
            <Munch mood={mood} />
          </button>
          <div className={`feed-bubble of-${current.bubble.length}`} role="img" aria-label={current.text}>
            {current.bubble.map((b) => (
              <span className="feed-chip" key={b.food ?? b.label}>
                <b>{b.label}</b>
                {b.food && <img src={emojiUrl(b.food)} alt="" draggable={false} />}
                {b.step && <i>{b.step}</i>}
              </span>
            ))}
          </div>
        </section>
        <section className="feed-table">
          <div className="feed-plate" role="group" aria-label="Munch's plate">
            {plate.map((it, i) =>
              it ? (
                <button
                  key={it.id}
                  data-food={it.id}
                  className={`feed-item on-plate ${it.locked ? 'locked' : ''} ${flying[it.id] ? 'flying' : ''}`}
                  style={
                    flying[it.id] && {
                      ['--to-x' as string]: `${flying[it.id].x}px`,
                      ['--to-y' as string]: `${flying[it.id].y}px`,
                    }
                  }
                  onClick={() => takeBack(it)}
                  aria-label={`Take back the ${it.ten ? 'box of ten' : it.food}`}
                  aria-disabled={it.locked}
                >
                  <Food of={it} />
                </button>
              ) : (
                <span key={`gap-${i}`} className="feed-gap" />
              ),
            )}
          </div>
          <button className={`feed-give ${pointGive ? 'pointed' : ''}`} onClick={hand} aria-label="The plate is ready">
            <Icon name="check" />
            {pointGive && <Hand className="feed-hand" />}
          </button>
        </section>
        <section className="feed-pile" role="group" aria-label="Food to give">
          {places.map((it) =>
            it.at === null ? (
              <button
                key={it.id}
                className="feed-item"
                onClick={() => add(it)}
                aria-label={it.ten ? 'Give a box of ten' : `Give ${it.food}`}
              >
                <Food of={it} />
                {pointed === it.id && <Hand className="feed-hand" />}
              </button>
            ) : (
              <span key={it.id} className="feed-gap" />
            ),
          )}
        </section>
      </main>
    </div>
  )
}
