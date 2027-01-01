/** What is seen of the garden: the land, every plant in its place, those who visit, and the window sill in front. */
import { memo, useLayoutEffect, useRef } from 'react'
import { emojiUrl } from '../data/emoji'
import { Bloom } from './BloomArt'
import { CritterArt, Worm } from './CritterArt'
import { needOf, type Garden, type Pick, type Plant, type Spot, type Store } from './garden'
import { BasketArt, BedArt, FarTrees, Hills, NeedArt, Tuft, VaseArt } from './GardenArt'
import { fruitsOf, pointOf, scaleAt, sizeOf, type Ground } from './gardenground'
import { CRITTERS, type Comer, type Guest } from './gardenguests'
import { PlantArt } from './PlantArt'
import { ANIMAL_NAMES, SEED_NAMES, STAGE_NAMES } from './words'

const px = (n: number) => `${n.toFixed(1)}px`

// ------------------------------------------------------------------ the land

/** Grass all round the bed: across the picture, and up or down from the edge of the bed, in hundredths. */
const TUFTS: readonly [x: number, y: number, flower?: string][] = [
  [1, 4, '#ffffff'],
  [7, -3],
  [20, -4, '#ffd6e6'],
  [37, -5],
  [52, -5, '#ffffff'],
  [68, -5],
  [83, -4, '#fff0a8'],
  [94, 0],
  [97, 34, '#ffffff'],
  [-1, 40],
  [-1, 74, '#ffd6e6'],
  [98, 76],
]

export const Land = memo(function Land({ ground }: { ground: Ground }) {
  const { back, front, size } = ground
  const deep = front - back
  // The bed begins a little further back than the first plants can stand.
  const top = back - Math.max(12, size * 0.16)
  return (
    <>
      <div className="gar-hills" style={{ top: px(back - size * 0.95), height: px(size * 0.95) }}>
        <Hills />
      </div>
      <div
        className="gar-trees"
        style={{ top: px(back - size * 1.02), width: px(size * 1.1), height: px(size * 0.66) }}
      >
        <FarTrees />
      </div>
      <i className="gar-fence" style={{ top: px(back - size * 0.56), height: px(size * 0.5) }} />
      <i className="gar-meadow" style={{ top: px(back - size * 0.2) }} />
      <div className="gar-bed" style={{ top: px(top), height: px(front + Math.max(9, size * 0.12) - top) }}>
        <BedArt />
      </div>
      {TUFTS.map(([x, y, flower]) => (
        <span
          key={`${x} ${y}`}
          className="gar-tuft"
          style={{ left: `${x}%`, top: px(back - size * 0.26 + (y / 100) * deep), width: px(size * 0.3) }}
        >
          <Tuft flower={flower} />
        </span>
      ))}
    </>
  )
})

// ------------------------------------------------------------------ the plants

type PlantProps = {
  plant: Plant
  ground: Ground
  night: boolean
  sways: boolean
  hold: (id: number, element: HTMLElement | null) => void
  onKey: (id: number) => void
}

export const PlantView = memo(function PlantView({ plant, ground, night, sways, hold, onKey }: PlantProps) {
  const { id, seed, stage, y } = plant
  const foot = pointOf(ground, plant)
  const unit = (ground.size / 100) * scaleAt(y)
  const { w, h } = sizeOf(plant)
  return (
    <button
      ref={(element) => {
        hold(id, element)
        return () => hold(id, null)
      }}
      className="gar-plant"
      data-plant={id}
      data-stage={stage}
      data-need={needOf(plant)}
      aria-label={`${SEED_NAMES[seed].replace(/!$/, '')}, ${STAGE_NAMES[stage]}`}
      style={{
        left: px(foot.x - (w / 2) * unit),
        top: px(foot.y - h * unit),
        width: px(w * unit),
        height: px(h * unit),
        zIndex: 10 + Math.round(y * 1000),
        ['--u' as string]: px(unit),
      }}
      // A finger or a mouse is dealt with by the whole garden; this is for the keyboard.
      onClick={({ detail }) => detail === 0 && onKey(id)}
    >
      <span className="gar-act">
        <span className={sways ? 'gar-sways' : ''} style={{ animationDelay: `${-(id % 7) * 0.9}s` }}>
          <PlantArt plant={plant} night={night} />
        </span>
      </span>
    </button>
  )
})

/** What the plant waits for, over its head. */
export function NeedView({ plant, ground }: { plant: Plant; ground: Ground }) {
  const need = needOf(plant)
  if (need === 'hand') return null
  const foot = pointOf(ground, plant)
  const unit = (ground.size / 100) * scaleAt(plant.y)
  const high = Math.max(8, foot.y - (sizeOf(plant).h + 4) * unit)
  return (
    <span className="gar-need" style={{ left: px(foot.x), top: px(high) }}>
      <NeedArt need={need} />
    </span>
  )
}

/** A worm looks out where she has tapped the soil. */
export const WormView = ({ at, ground }: { at: Spot; ground: Ground }) => (
  <span
    className="gar-worm"
    style={{ left: px(at.x), top: px(at.y), width: px(Math.max(30, ground.size * 0.34)), zIndex: 10 }}
  >
    <Worm />
  </span>
)

// ------------------------------------------------------------------ the visitors

/** They are drawn a little bigger on a small screen, so that they can be seen and tapped. */
const LEAST_UNIT = 0.8

/** The middle of an animal in the picture, and how big a hundredth of it is. */
function guestPoint({ id, animal, at, leaving, left }: Guest, { plants }: Garden, ground: Ground) {
  const { w, back, size } = ground
  const plain = Math.max(LEAST_UNIT, size / 100)
  const { up } = CRITTERS[animal]
  const walks = animal === 'snail' || animal === 'rabbit' || animal === 'hedgehog'
  if ('on' in at) {
    const plant = plants.find((one) => one.id === at.on)
    if (!plant) return { x: w / 2, y: -80, unit: plain, z: 0 }
    const foot = pointOf(ground, plant)
    const unit = (size / 100) * scaleAt(plant.y)
    const high = sizeOf(plant).h
    const bloom = plant.stage >= 3 ? fruitsOf(plant.seed, plant.gift)[0] : { x: 0, y: -high * 0.8 }
    const side = id % 2 ? 1 : -1
    const sits =
      animal === 'ladybird'
        ? { x: side * 15, y: -high * 0.36 }
        : animal === 'bee'
          ? { x: bloom.x + side * 20, y: bloom.y - 6 }
          : { x: bloom.x - side * 5, y: bloom.y - 8 }
    return {
      x: foot.x + sits.x * unit,
      y: foot.y + sits.y * unit - up * plain * 0.5,
      unit: plain,
      z: 14 + Math.round(plant.y * 1000),
    }
  }
  if (leaving && 'fence' in at) return { x: w * at.fence, y: -90, unit: plain, z: 1100 }
  if ('fence' in at) return { x: w * at.fence, y: back - size * 0.5 - up * plain, unit: plain, z: 5 }
  const foot = pointOf(ground, at)
  const unit = plain * scaleAt(at.y)
  const x = leaving && walks ? (left ? -90 : w + 90) : foot.x
  return { x, y: foot.y - up * unit, unit, z: 12 + Math.round(at.y * 1000) }
}

type GuestProps = {
  guest: Guest
  garden: Garden
  ground: Ground
  /** The rabbit has its carrot. */
  eats: boolean
  hold: (id: number, element: HTMLElement | null) => void
  arrive: (element: HTMLElement, from: Spot) => void
  onKey: (id: number) => void
}

export function GuestView({ guest, garden, ground, eats, hold, arrive, onKey }: GuestProps) {
  const { id, animal, look, left, leaving } = guest
  const element = useRef<HTMLButtonElement>(null)
  const { x, y, unit, z } = guestPoint(guest, garden, ground)
  const { w, h } = CRITTERS[animal]
  const [wide, high] = [w * unit, h * unit]
  const flies = animal === 'butterfly' || animal === 'bee' || animal === 'ladybird' || animal === 'bird'
  const entry = useRef({ x: left ? ground.w + 60 : -wide - 60, y: flies ? -60 : y - high / 2 })
  useLayoutEffect(() => {
    const mine = element.current!
    hold(id, mine)
    arrive(mine, entry.current)
    return () => hold(id, null)
  }, [id, hold, arrive])
  return (
    <button
      ref={element}
      className={`gar-guest gar-${animal}`}
      data-guest={animal}
      aria-label={ANIMAL_NAMES[animal].replace(/!$/, '')}
      tabIndex={leaving ? -1 : 0}
      style={{
        transform: `translate(${px(x - wide / 2)}, ${px(y - high / 2)})`,
        width: px(wide),
        height: px(high),
        zIndex: z,
      }}
      onClick={({ detail }) => detail === 0 && onKey(id)}
    >
      <span className={`gar-turn ${left ? 'left' : ''}`}>
        <span className={`gar-act ${eats ? 'eats' : ''}`}>
          <CritterArt animal={animal} look={look} carrot={eats} />
        </span>
      </span>
    </button>
  )
}

const FLIES: readonly [x: number, y: number, seconds: number][] = [
  [14, 46, 7],
  [30, 62, 9],
  [46, 40, 8],
  [60, 66, 10],
  [74, 48, 7.5],
  [88, 60, 9.5],
  [52, 24, 11],
]

/** Small lights that wander about at night. */
export const Fireflies = memo(function Fireflies({ bright }: { bright: boolean }) {
  return (
    <div className={`gar-flies ${bright ? 'bright' : ''}`}>
      {FLIES.map(([x, y, seconds]) => (
        <i key={x} style={{ left: `${x}%`, top: `${y}%`, animationDuration: `${seconds}s` }} />
      ))}
    </div>
  )
})

// ------------------------------------------------------------------ the window sill

/** Somebody who would like a present: `got` is what it has been given. */
export type Friend = { who: Comer; at: Store; got: readonly Pick[] | null }

const LABELS: Record<Store, string> = { vase: 'The vase', basket: 'The basket' }

type SillProps = {
  garden: Garden
  ground: Ground
  friend: Friend | null
  onStore: (store: Store) => void
}

export function Sill({ garden, ground, friend, onStore }: SillProps) {
  const high = ground.h - ground.sill
  return (
    <div className="gar-sill" style={{ height: px(high), ['--s' as string]: px(high) }}>
      {(['vase', 'basket'] as const).map((store) => (
        <button
          key={store}
          className={`gar-store ${store} ${garden[store].length > 0 ? 'holds' : ''}`}
          data-store={store}
          aria-label={`${LABELS[store]}, ${garden[store].length}`}
          onClick={() => onStore(store)}
        >
          {store === 'vase' ? <VaseArt picks={garden.vase} /> : <BasketArt picks={garden.basket} />}
        </button>
      ))}
      {friend && (
        <button
          key={`${friend.who} ${friend.at}`}
          className={`gar-friend ${friend.at} ${friend.got ? 'glad' : ''}`}
          aria-label="Give it to your friend"
          onClick={() => onStore(friend.at)}
        >
          <img src={emojiUrl(friend.who)} alt="" draggable={false} />
          {friend.got && (
            <svg viewBox="-60 -34 120 68" aria-hidden="true" focusable="false">
              {friend.got.slice(0, 5).map((one, i, all) => {
                const x = (i - (all.length - 1) / 2) * 23
                return (
                  <g key={i} transform={`translate(${x} ${Math.abs(x) * 0.16}) rotate(${x * 0.5}) scale(0.78)`}>
                    <Bloom {...one} />
                  </g>
                )
              })}
            </svg>
          )}
        </button>
      )}
    </div>
  )
}
