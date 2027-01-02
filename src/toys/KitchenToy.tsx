/**
 * The Little Kitchen. She makes a cake, a pizza or an ice cream just as she likes it: tiers and scoops in any
 * flavour, and anything on top, anywhere. Then her friends come and eat it all up, and the plate is free again.
 */
import { useId, useRef, useState, type PointerEvent } from 'react'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { emojiName, emojiUrl, type EmojiId } from '../data/emoji'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { pick, shuffle } from '../lib/random'
import { sfx, unlockAudio } from '../lib/sfx'
import { getState } from '../lib/store'
import { useSay } from '../lib/talk'
import { SONGS } from './band'
import { Base, DrawnTop, Plate, TopOn } from './Dish'
import { keepToy, loadToy } from './keep'
import {
  basesFor,
  baseOf,
  cleanDish,
  DISHES,
  DRAWN,
  freshDish,
  isDrawn,
  MOST_TOPS,
  onto,
  partAt,
  roomFor,
  topAt,
  toppingsFor,
  type Dish,
  type Made,
  type Topping,
} from './kitchen'
import type { ToyProps } from './types'
import { DISH_NAMES, KITCHEN_SAYS } from './words'
import '../styles/kitchen.css'
import { holdOn } from '../lib/hold'

type Hold = { kind: 'top'; id: Topping } | { kind: 'base'; id: string }

/** Friends who come to eat, when she has no animal stickers yet. */
const GUESTS: EmojiId[] = ['bear', 'rabbit', 'cat']
const CAN_EAT = new Set<EmojiId>([
  ...(['dog', 'cat', 'rabbit', 'bear', 'panda', 'koala', 'tiger', 'lion', 'cow', 'pig', 'frog', 'monkey'] as const),
  ...(['fox', 'mouse', 'hamster', 'penguin', 'chick', 'owl', 'unicorn', 'elephant', 'dinosaur', 'giraffe'] as const),
])
/** So many bites, one friend after the other. */
const BITES = 8
const BITE_MS = 620
const BAKE_MS = 2600
/** A finger that moves less than this (hundredths of the picture) has only tapped. */
const STILL = 2.5
/** With sprinkles she draws: a little heap every so often along the way. */
const SPRINKLE_EVERY = 6
const UNDO_STEPS = 40

const nameOf = (id: Topping): string => (isDrawn(id) ? DRAWN[id] : emojiName(id))

function ToppingArt({ id }: { id: Topping }) {
  if (!isDrawn(id)) return <img src={emojiUrl(id)} alt="" draggable={false} />
  return (
    <svg viewBox={id === 'candle' ? '-7 -13.5 14 16' : '-5.5 -5.5 11 11'} aria-hidden="true">
      <DrawnTop id={id} />
    </svg>
  )
}

export function KitchenToy({ onBack }: ToyProps) {
  const [made, setMade] = useState<Made | null>(() => cleanDish(loadToy('kitchen')))
  const [past, setPast] = useState<Made[]>([])
  const [hold, setHold] = useState<Hold>({ kind: 'top', id: toppingsFor(made?.dish ?? 'cake')[0] })
  /** What is happening on its own: in the oven, wishing, being eaten (so many bites are gone), or nothing. */
  const [busy, setBusy] = useState<{ is: 'baking' | 'wishing' } | { is: 'eating'; gone: number } | null>(null)
  const [baked, setBaked] = useState(false)
  const [guests, setGuests] = useState<EmojiId[]>([])
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const table = useRef<SVGSVGElement>(null)
  const seats = useRef<HTMLDivElement>(null)
  const drag = useRef<{ pointer: number; top: number; x: number; y: number; moved: boolean; fresh: boolean } | null>(
    null,
  )
  const gone = useId()

  const keep = (next: Made | null) => {
    setMade(next)
    keepToy('kitchen', next)
  }

  /** A change she can take back. */
  const change = (next: Made) => {
    if (made) setPast((steps) => [...steps, made].slice(-UNDO_STEPS))
    keep(next)
  }

  useMount(() => {
    void say(made ? KITCHEN_SAYS.how : KITCHEN_SAYS.what)
  })

  const begin = (dish: Dish) => {
    unlockAudio()
    sfx.tap()
    setPast([])
    setBaked(false)
    setHold({ kind: 'top', id: toppingsFor(dish)[0] })
    keep(freshDish(dish))
    void say(`${DISH_NAMES[dish]}! ${KITCHEN_SAYS.how}`)
  }

  const place = (event: PointerEvent): { x: number; y: number } => {
    const box = table.current!.getBoundingClientRect()
    const side = Math.min(box.width, box.height)
    return {
      x: ((event.clientX - box.left - (box.width - side) / 2) / side) * 100,
      y: ((event.clientY - box.top - (box.height - side) / 2) / side) * 100,
    }
  }

  const turned = (id: Topping) => (id === 'candle' ? 0 : Math.round(Math.random() * 50 - 25))

  const down = (event: PointerEvent<SVGSVGElement>) => {
    if (!made || busy || drag.current || (event.pointerType === 'mouse' && event.button !== 0)) return
    unlockAudio()
    const { x, y } = place(event)
    if (hold.kind === 'base') {
      const room = roomFor(made)
      const part = partAt(made, x, y)
      // Above the top, where the empty place is shown: one more.
      if (room && part < 0) {
        sfx.pop()
        change({ ...made, parts: [...made.parts, hold.id] })
      } else if (part >= 0 && made.parts[part] !== hold.id) {
        sfx.flip()
        change({ ...made, parts: made.parts.map((id, i) => (i === part ? hold.id : id)) })
      }
      return
    }
    holdOn(event.currentTarget, event.pointerId)
    const there = topAt(made, x, y)
    if (there >= 0) {
      drag.current = { pointer: event.pointerId, top: there, x, y, moved: false, fresh: false }
      return
    }
    if (made.tops.length >= MOST_TOPS) {
      void say(KITCHEN_SAYS.full, true)
      return
    }
    sfx.pop()
    const at = onto(made, x, y)
    const top = { id: hold.id, ...at, turn: turned(hold.id), ...(hold.id === 'candle' ? { lit: true } : {}) }
    change({ ...made, tops: [...made.tops, top] })
    drag.current = { pointer: event.pointerId, top: made.tops.length, x, y, moved: false, fresh: true }
  }

  const move = (event: PointerEvent<SVGSVGElement>) => {
    const d = drag.current
    if (!made || !d || d.pointer !== event.pointerId) return
    const { x, y } = place(event)
    const far = Math.hypot(x - d.x, y - d.y)
    const top = made.tops[d.top]
    if (!top) return
    if (top.id === 'sprinkles' && d.fresh) {
      if (far < SPRINKLE_EVERY || made.tops.length >= MOST_TOPS || partAt(made, x, y) < 0) return
      sfx.tap()
      drag.current = { ...d, x, y, top: made.tops.length }
      keep({ ...made, tops: [...made.tops, { id: 'sprinkles', ...onto(made, x, y), turn: turned('sprinkles') }] })
      return
    }
    if (!d.moved && far < STILL) return
    d.moved = true
    const free = { x: Math.min(99, Math.max(1, x)), y: Math.min(99, Math.max(1, y)) }
    setMade({ ...made, tops: made.tops.map((one, i) => (i === d.top ? { ...one, ...free } : one)) })
  }

  const up = (event: PointerEvent<SVGSVGElement>) => {
    const d = drag.current
    if (!made || !d || d.pointer !== event.pointerId) return
    drag.current = null
    const top = made.tops[d.top]
    if (!top) return
    if (d.moved) {
      if (partAt(made, top.x, top.y) >= 0) {
        sfx.tap()
        keep({
          ...made,
          tops: made.tops.map((one, i) => (i === d.top ? { ...one, ...onto(made, top.x, top.y) } : one)),
        })
      } else {
        // Pulled off the dish: it is taken away.
        sfx.flip()
        keep({ ...made, tops: made.tops.filter((_, i) => i !== d.top) })
      }
      return
    }
    if (top.id === 'candle' && !d.fresh) {
      if (top.lit) sfx.puff()
      else sfx.star()
      keep({ ...made, tops: made.tops.map((one, i) => (i === d.top ? { ...one, lit: !one.lit } : one)) })
    }
  }

  const undo = () => {
    const last = past[past.length - 1]
    if (!last || busy) return
    unlockAudio()
    sfx.flip()
    setPast(past.slice(0, -1))
    keep(last)
  }

  /** Her friends sit down and eat, one bite after the other, until nothing is left. */
  const eat = (who: EmojiId[]) => {
    void say(KITCHEN_SAYS.eat)
    for (let i = 1; i <= BITES; i++)
      later(
        () => {
          sfx.munch()
          setBusy({ is: 'eating', gone: i })
          seats.current?.children[i % who.length]?.animate?.(
            [{ transform: 'none' }, { transform: 'translateY(-16%) scale(1.08)' }, { transform: 'none' }],
            { duration: 380, easing: 'ease-out' },
          )
        },
        900 + i * BITE_MS,
      )
    later(
      () => {
        sfx.win()
        void say(pick(Math.random, KITCHEN_SAYS.thanks), true).then(() => {
          if (!alive()) return
          setBusy(null)
          setGuests([])
          setPast([])
          keep(null)
          void say(KITCHEN_SAYS.next)
        })
      },
      900 + (BITES + 1.5) * BITE_MS,
    )
  }

  const serve = () => {
    if (!made || busy) return
    unlockAudio()
    const own = shuffle(
      Math.random,
      [...getState().stickers].filter((id) => CAN_EAT.has(id)),
    )
    const who = [...own, ...GUESTS.filter((id) => !own.includes(id))].slice(0, 3)
    setGuests(who)
    if (made.dish === 'pizza') {
      setBusy({ is: 'baking' })
      void say(KITCHEN_SAYS.oven, true)
      later(() => {
        sfx.bell(8)
        setBaked(true)
        setBusy({ is: 'eating', gone: 0 })
        eat(who)
      }, BAKE_MS)
      return
    }
    const candles = made.tops.filter((top) => top.id === 'candle' && top.lit).length
    if (candles > 0) {
      setBusy({ is: 'wishing' })
      void say(KITCHEN_SAYS.wish, true).then(() => {
        // The first line of the birthday song, and the last, on little bells.
        const song = SONGS.find(({ id }) => id === 'birthday')!
        let t = 100
        for (const [step, beats] of [...song.lines[0], ...song.lines[3]]) {
          later(() => sfx.bell(step), t)
          t += beats * song.beat * 1000
        }
        later(() => {
          sfx.puff()
          setMade(
            (now) =>
              now && { ...now, tops: now.tops.map((top) => (top.id === 'candle' ? { ...top, lit: false } : top)) },
          )
          later(() => {
            setBusy({ is: 'eating', gone: 0 })
            eat(who)
          }, 1100)
        }, t + 200)
      })
      return
    }
    setBusy({ is: 'eating', gone: 0 })
    eat(who)
  }

  if (!made)
    return (
      <div className="screen kitchen">
        <TopBar
          back
          onHome={onBack}
          prompt={KITCHEN_SAYS.what}
          caption={caption}
          talking={talking}
          onReplay={() => void say(KITCHEN_SAYS.what)}
        />
        <main className="kitchen-menu">
          {DISHES.map((dish) => (
            <button
              key={dish}
              className={`kitchen-dish ${dish}`}
              onClick={() => begin(dish)}
              aria-label={DISH_NAMES[dish]}
            >
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <Plate dish={dish} />
                <Base
                  dish={dish}
                  parts={
                    {
                      cake: ['strawberry', 'vanilla', 'pandan'],
                      pizza: ['tomato'],
                      icecream: ['chocolate', 'strawberry', 'vanilla'],
                    }[dish]
                  }
                  baked
                />
              </svg>
            </button>
          ))}
        </main>
      </div>
    )

  const room = hold.kind === 'base' && !busy ? roomFor(made) : null
  const eaten = busy?.is === 'eating' ? busy.gone : 0
  return (
    <div className="screen kitchen">
      <TopBar
        back
        onHome={onBack}
        prompt="Little kitchen"
        caption={caption}
        talking={talking}
        onReplay={() => {
          unlockAudio()
          void say(KITCHEN_SAYS.how)
        }}
      >
        <div className="mirror-acts">
          <button className="round-btn" onClick={undo} disabled={!!busy || past.length === 0} aria-label="Undo">
            <Icon name="undo" />
          </button>
          <button
            className="round-btn"
            onClick={() => {
              if (busy) return
              unlockAudio()
              sfx.flip()
              // A tap beside Undo: the cake can be had back.
              if (made) setPast([...past, made])
              keep(null)
              void say(KITCHEN_SAYS.what)
            }}
            disabled={!!busy}
            aria-label="Something else"
          >
            <Icon name="page" />
          </button>
        </div>
      </TopBar>
      <main className={`kitchen-table ${busy?.is ?? ''}`}>
        <svg
          ref={table}
          viewBox="0 0 100 100"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        >
          <mask id={gone} maskUnits="userSpaceOnUse" x={0} y={0} width={100} height={100}>
            <rect width={100} height={100} fill="#fff" />
            {made.dish === 'pizza'
              ? Array.from({ length: eaten }, (_, i) => {
                  // A slice at a time.
                  const at = (n: number) =>
                    `${50 + 60 * Math.sin((n * Math.PI) / 4)} ${50 - 60 * Math.cos((n * Math.PI) / 4)}`
                  return (
                    <path key={i} d={`M50 50 ${at(i)} ${at(i + 1)}z`} fill="#000" stroke="#000" strokeWidth={0.8} />
                  )
                })
              : eaten > 0 && (
                  // Bite after bite, from the top down.
                  <g fill="#000">
                    <rect width={100} height={(eaten / BITES) * 100} />
                    {Array.from({ length: 9 }, (_, i) => (
                      <circle key={i} cx={4 + i * 11.5} cy={(eaten / BITES) * 100} r={6.5} />
                    ))}
                  </g>
                )}
          </mask>
          <Plate dish={made.dish} />
          <g mask={eaten > 0 ? `url(#${gone})` : undefined}>
            <Base dish={made.dish} parts={made.parts} baked={baked} />
            {made.tops.map((top, i) => (
              <TopOn key={i} top={top} />
            ))}
          </g>
          {room && (
            <g className="kitchen-room" transform={`translate(${room.x} ${room.y})`}>
              <circle r={7} />
              <path d="M-3 0h6M0 -3v6" />
            </g>
          )}
        </svg>
        {busy?.is === 'baking' && (
          <div className="kitchen-oven" aria-hidden="true">
            <i />
            <i />
          </div>
        )}
        {guests.length > 0 && busy?.is !== 'baking' && (
          <div className="kitchen-guests" ref={seats} aria-hidden="true">
            {guests.map((id) => (
              <img key={id} src={emojiUrl(id)} alt="" draggable={false} />
            ))}
          </div>
        )}
        <button className="kitchen-serve" onClick={serve} disabled={!!busy} aria-label={KITCHEN_SAYS.eat}>
          <Icon name="eat" />
        </button>
      </main>
      <div className="kitchen-tools">
        <div className="kitchen-row bases" role="group" aria-label="Flavours">
          {basesFor(made.dish).map((id) => (
            <button
              key={id}
              className={`kitchen-pick base ${hold.id === id && hold.kind === 'base' ? 'on' : ''}`}
              style={{ ['--flavour' as string]: baseOf(id).colour, ['--deep' as string]: baseOf(id).deep }}
              onClick={() => {
                if (busy) return
                unlockAudio()
                sfx.tap()
                setHold({ kind: 'base', id })
                if (made.dish === 'pizza' && made.parts[0] !== id) change({ ...made, parts: [id] })
                void say(baseOf(id).name)
              }}
              aria-label={baseOf(id).name}
              aria-pressed={hold.id === id && hold.kind === 'base'}
            />
          ))}
        </div>
        <div className="kitchen-row tops" role="group" aria-label="Toppings">
          {toppingsFor(made.dish).map((id) => (
            <button
              key={id}
              className={`kitchen-pick ${hold.id === id && hold.kind === 'top' ? 'on' : ''}`}
              onClick={() => {
                if (busy) return
                unlockAudio()
                sfx.tap()
                setHold({ kind: 'top', id })
                void say(nameOf(id))
              }}
              aria-label={nameOf(id)}
              aria-pressed={hold.id === id && hold.kind === 'top'}
            >
              <ToppingArt id={id} />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
