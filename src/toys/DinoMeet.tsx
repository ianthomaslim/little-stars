/** It is alive! It calls when she taps it and tells something about itself, eats what it likes, and shows how big it was. */
import { useRef, useState, type CSSProperties } from 'react'
import { Figure } from '../books/Figure'
import { emojiUrl } from '../data/emoji'
import { useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { LivingArt, SkeletonArt } from './DinoArt'
import { piecesOf } from './dinobones'
import { DinoLand, FoodArt } from './DinoLand'
import { DINOS, type DinoId, type Food } from './dinos'
import { placed, VIEW } from './dinoshape'
import { call, eat, rattle, stamp } from './dinosounds'
import { DINO_SAYS, FOOD_NO, FOOD_YES } from './words'

const FOODS: readonly Food[] = ['leaves', 'meat', 'fish']
/** The bones shake for so long, and then it is there. */
const WAKE_MS = 1500
const FLY_MS = 620
const BITE_MS = 1300

type Props = {
  id: DinoId
  /** It has just been put together: first there are only bones. */
  born: boolean
  say: (text: string, shown?: boolean) => Promise<boolean>
  onPark: () => void
}

export function DinoMeet({ id, born, say, onPark }: Props) {
  const { name, facts, eats, size, metres, plan } = DINOS[id]
  const [bones, setBones] = useState(born)
  const [does, setDoes] = useState<'call' | 'eat' | 'shake' | null>(null)
  const [food, setFood] = useState<Food | null>(null)
  const [measured, setMeasured] = useState(false)
  const told = useRef(0)
  const turn = useRef(0)
  const later = useLater()

  /** One thing after the other: what came last is what counts. */
  const act = (what: typeof does, ms: number, then?: () => void) => {
    const mine = ++turn.current
    setDoes(what)
    later(() => {
      if (turn.current !== mine) return
      setDoes(null)
      then?.()
    }, ms)
  }
  const greet = () => {
    act('call', 1100)
    call(id)
    later(() => {
      void say(`${name}!`, true).then((through) => {
        if (through) void say(facts[told.current++ % facts.length], true)
      })
    }, 700)
  }
  useMount(() => {
    if (!born) return greet()
    rattle()
    later(() => rattle(), 450)
    later(() => rattle(), 900)
    later(() => {
      setBones(false)
      sfx.star()
      greet()
    }, WAKE_MS)
  })

  const tap = () => {
    if (bones || food) return
    unlockAudio()
    call(id)
    act('call', 1000)
    later(() => void say(facts[told.current++ % facts.length], true), 650)
  }
  const feed = (what: Food) => {
    if (bones || food) return
    unlockAudio()
    sfx.whoosh()
    setMeasured(false)
    setFood(what)
    later(() => {
      const likes = what === eats
      if (likes) eat()
      else sfx.boing()
      act(likes ? 'eat' : 'shake', BITE_MS, () => setFood(null))
      void say(likes ? FOOD_YES[what] : FOOD_NO[what], true)
    }, FLY_MS)
  }
  const measure = () => {
    if (bones) return
    unlockAudio()
    stamp()
    setMeasured(!measured)
    if (!measured) void say(size, true)
  }

  const [mouthX, mouthY] = placed(`${id === 'ptero' ? 52 : 40} 10`, plan.head)
    .split(' ')
    .map(Number)
  return (
    <div className="dino-meet">
      <div className={`dino-stage ${measured ? 'is-measured' : ''}`}>
        <DinoLand />
        <div
          className={`dino-scale of-${id}`}
          style={
            {
              // A child is as tall as 1.2 metres, and everything else is as big as it was beside her.
              '--metre': 1 / metres,
              '--mouth-x': `${(mouthX / VIEW.w) * 100}%`,
              '--mouth-y': `${(mouthY / VIEW.h) * 100}%`,
            } as CSSProperties
          }
        >
          <button
            className={`dino-self ${bones ? 'is-bones' : born ? 'is-new' : ''} ${does ? `does-${does}` : ''}`}
            onClick={tap}
            aria-label={name}
          >
            {bones ? <SkeletonArt id={id} has={piecesOf(id)} className="dino-rattle" /> : <LivingArt id={id} />}
          </button>
          {food && (
            <span
              key={food}
              className={`dino-food ${does === 'eat' ? 'is-eaten' : ''} ${does === 'shake' ? 'is-left' : ''}`}
            >
              <FoodArt food={food} />
            </span>
          )}
          {measured && <Beside id={id} metres={metres} />}
        </div>
      </div>
      <div className="dino-row" role="group" aria-label={DINO_SAYS.feed}>
        {FOODS.map((what) => (
          <button key={what} className="dino-pick" onClick={() => feed(what)} aria-label={what} disabled={bones}>
            <FoodArt food={what} />
          </button>
        ))}
        <button
          className={`dino-pick ${measured ? 'is-on' : ''}`}
          onClick={measure}
          aria-label="How big was it?"
          aria-pressed={measured}
          disabled={bones}
        >
          <SizeArt />
        </button>
        <button className="dino-pick is-go" onClick={onPark} aria-label="To the park" disabled={bones}>
          <img src={emojiUrl('palm')} alt="" draggable={false} />
        </button>
      </div>
    </div>
  )
}

/** A girl, and as many cars or buses as it was long. */
function Beside({ id, metres }: { id: DinoId; metres: number }) {
  const [what, count, long] =
    id === 'rex'
      ? (['bus', 1, 11] as const)
      : id === 'long'
        ? (['bus', 2, 11] as const)
        : (['car', metres > 8 ? 2 : 1, 4.25] as const)
  return (
    <>
      <span className="dino-child">
        <Figure who="girl" pose="wave" />
      </span>
      {id !== 'raptor' && (
        <span className="dino-cars" style={{ '--long': long } as CSSProperties}>
          {Array.from({ length: count }, (_, n) => (what === 'bus' ? <BusArt key={n} /> : <CarArt key={n} />))}
        </span>
      )}
    </>
  )
}

const Wheel = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <>
    <circle cx={x} cy={y} r={r} fill="#3a3f55" />
    <circle cx={x} cy={y} r={r * 0.45} fill="#d5dbe6" />
  </>
)
const CarArt = () => (
  <svg viewBox="0 0 120 44" aria-hidden="true">
    <path d="M3 34Q2 20 16 18L30 5Q33 2 38 2H72Q77 2 81 6L94 18Q116 20 117 34Z" fill="#e2574c" />
    <path d="M36 8H52V18H26ZM58 8H71L83 18H58Z" fill="#cfeafa" />
    <Wheel x={28} y={34} r={9} />
    <Wheel x={92} y={34} r={9} />
  </svg>
)
const BusArt = () => (
  <svg viewBox="0 0 240 72" aria-hidden="true">
    <rect x={2} y={2} width={236} height={58} rx={9} fill="#f5b52e" />
    <path
      d="M14 12H42V34H14ZM50 12H78V34H50ZM86 12H114V34H86ZM122 12H150V34H122ZM158 12H186V34H158ZM196 12H230V54H196Z"
      fill="#cfeafa"
    />
    <path d="M2 44H190" stroke="#d98e12" strokeWidth={4} />
    <Wheel x={52} y={59} r={12} />
    <Wheel x={170} y={59} r={12} />
  </svg>
)

/** A small one and a big one, with the line to compare them by. */
const SizeArt = () => (
  <svg viewBox="0 0 60 60" aria-hidden="true">
    <path d="M6 54H54" stroke="#8a5a34" strokeWidth={4} strokeLinecap="round" />
    <path
      d="M44 8V48M37 15L44 7L51 15M37 41L44 49L51 41"
      stroke="#2f6cd6"
      strokeWidth={5}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <circle cx={17} cy={29} r={7} fill="#ffc83d" />
    <path d="M10 50Q11 38 17 38Q23 38 24 50Z" fill="#f0555b" />
  </svg>
)
