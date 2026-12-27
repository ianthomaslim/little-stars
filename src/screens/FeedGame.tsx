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
import { PLATE_SIZE, checkPlate, makeOrders, type Order } from '../games/feed'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** One piece of food: in the pile, or on the plate (`at` is its place there). */
type Item = { id: number; food: EmojiId; at: number | null; locked: boolean }

const GUIDE = 'feed'
/** With nothing done: the order again, then counting together. */
const IDLE_MS = [12000, 14000]
/** This many plates handed over wrong in a round, and it was guessing: no stars for that. */
const WILD = 6

function layOut(order: Order): Item[] {
  const food = order.want[0].food
  const plate: Item[] = Array.from({ length: order.have }, (_, i) => ({ id: i, food, at: i, locked: true }))
  const pile: Item[] = order.pile.map((f, i) => ({ id: order.have + i, food: f, at: null, locked: false }))
  return [...plate, ...pile]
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
  })
  const voice = useRef(0)
  const idle = useRef<ReturnType<typeof setTimeout> | null>(null)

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
  const onPlate = (food?: EmojiId) =>
    now.current.items.filter((it) => it.at !== null && (food === undefined || it.food === food))

  /** What counting together still needs: the next food to put on the plate, or nothing when it is ready. */
  const needed = (): EmojiId | null => {
    for (const want of order().want) if (onPlate(want.food).length < want.count) return want.food
    return null
  }

  const rest = () => {
    if (idle.current) clearTimeout(idle.current)
    idle.current = null
  }

  const watch = (stage = 0) => {
    rest()
    idle.current = setTimeout(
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
    void say("Let's count together. Tap the food the hand shows.", true)
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.clean = true
    s.tries = 0
    s.busy = false
    s.coaching = false
    setIndex(i)
    setCoaching(false)
    setMood('wait')
    keep(layOut(round[i]))
    const id = voice.current + 1
    void say(round[i].say).then(() => {
      if (!alive() || voice.current !== id || s.done) return
      if (s.firstTime) coach()
    })
    if (!s.firstTime) watch()
  }

  useMount(() => {
    now.current.firstTime = needsGuide(GUIDE)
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
      outcome: outcomeFor(round.length, clean),
      earned: !wild && clean * 5 >= round.length * 3,
    })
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
      markGuided(GUIDE)
      s.firstTime = false
    } else {
      recordItem(round[s.index].key, !s.clean)
    }
    sfx.correct()
    buzz()
    const bites = onPlate().sort((a, b) => (b.at ?? 0) - (a.at ?? 0))
    bites.forEach((bite, n) => {
      later(
        () => {
          keep(now.current.items.filter((it) => it.id !== bite.id))
          sfx.pop()
        },
        350 + n * 230,
      )
    })
    const after = 350 + bites.length * 230
    later(() => {
      setMood('happy')
      void say(order().yum, true)
    }, after)
    later(() => {
      if (s.index + 1 < round.length) start(s.index + 1)
      else finish()
    }, after + 2100)
  }

  const add = (item: Item) => {
    const s = now.current
    if (s.done || s.busy || item.at !== null) return
    unlockAudio()
    if (s.coaching && needed() !== item.food) return
    const taken = new Set(onPlate().map((it) => it.at))
    const place = Array.from({ length: PLATE_SIZE }, (_, i) => i).find((i) => !taken.has(i))
    if (place === undefined) {
      void say('The plate is full.', true)
      return
    }
    keep(s.items.map((it) => (it.id === item.id ? { ...it, at: place } : it)))
    sfx.pop()
    const count = onPlate(item.food).length
    const single = order().want.length === 1
    if (s.coaching && needed() === null) {
      const all = order()
        .want.map((w) => countPhrase(w.count, w.food))
        .join(' and ')
      void say(`${all}. Now tap the green button to feed Munch.`, true)
      return
    }
    void speak(single ? (NUMBER_WORDS[count] ?? String(count)) : countPhrase(count, item.food))
    if (!s.coaching) watch()
  }

  const takeBack = (item: Item) => {
    const s = now.current
    if (s.done || s.busy || s.coaching || item.at === null || item.locked) return
    unlockAudio()
    keep(s.items.map((it) => (it.id === item.id ? { ...it, at: null } : it)))
    sfx.tap()
    const count = onPlate(item.food).length
    void speak(count === 0 ? 'None' : order().want.length === 1 ? NUMBER_WORDS[count] : countPhrase(count, item.food))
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
    const result = checkPlate(
      order(),
      onPlate().map((it) => it.food),
    )
    if (result.ok) {
      eat()
      return
    }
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
    if (now.current.done) return
    unlockAudio()
    void say(order().say)
  }

  const showMe = () => {
    unlockAudio()
    coach()
  }

  const current = round[index]
  const plate = Array.from({ length: PLATE_SIZE }, (_, i) => items.find((it) => it.at === i) ?? null)
  const pile = items.filter((it) => !it.locked && it.at === null)
  // While counting together the hand rests on the next thing to tap.
  const want = coaching
    ? (current.want.find((w) => items.filter((it) => it.at !== null && it.food === w.food).length < w.count) ?? null)
    : null
  const pointed = coaching && want ? (pile.find((it) => it.food === want.food)?.id ?? null) : null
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
      <main className="feed-body">
        <section className="feed-munch">
          <button className="feed-creature" onClick={hand} aria-label="Feed Munch">
            <Munch mood={mood} />
          </button>
          <div className="feed-bubble" role="img" aria-label={current.text}>
            {current.bubble.map((b) => (
              <span className="feed-chip" key={b.food}>
                <b>{b.label}</b>
                <img src={emojiUrl(b.food)} alt="" draggable={false} />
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
                  className={`feed-item on-plate ${it.locked ? 'locked' : ''}`}
                  onClick={() => takeBack(it)}
                  aria-label={`Take back the ${it.food}`}
                  aria-disabled={it.locked}
                >
                  <img src={emojiUrl(it.food)} alt="" draggable={false} />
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
              <button key={it.id} className="feed-item" onClick={() => add(it)} aria-label={`Give ${it.food}`}>
                <img src={emojiUrl(it.food)} alt="" draggable={false} />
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
