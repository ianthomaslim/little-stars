/**
 * The picture of Hide and Seek: a place, the things that stand in it, and whoever is in, on, under or behind them.
 * Each thing has a quarter of the picture to itself, drawn in layers: who is behind it, its back, who is in it or under
 * it, its front, and then who is on it, next to it or in front of it. So a place always looks like the word for it.
 */
import { useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react'
import { emojiUrl, type EmojiId } from '../data/emoji'
import { SHELVES, bodyOf, heightOf, tapOf, the, type Picture, type SceneId, type Spot, type Stand } from '../games/hide'
import type { Rect, Word } from '../data/hideThings'
import { sfx, unlockAudio } from '../lib/sfx'
import { Hand } from './Hand'
import { HideBackdrop } from './HideBackdrop'
import { ThingArt } from './HideThings'
import '../styles/hide.css'

const LAYER: Record<Word, number> = {
  behind: 1,
  in: 3,
  under: 3,
  on: 5,
  next: 5,
  between: 5,
  above: 5,
  below: 5,
  front: 6,
}

const box = ([left, top, right, bottom]: Rect): CSSProperties => ({
  left: `${left}%`,
  top: `${top}%`,
  width: `${right - left}%`,
  height: `${bottom - top}%`,
})

/** On the shelves everything stands close together: what can be tapped is the whole place, from plank to plank. */
const SHELF_TAP: Rect = [22, 31, 78, 93]

/** What else stands on the shelves when it is only about which shelf. */
const TRINKETS: Record<SceneId, readonly EmojiId[]> = {
  playroom: ['books', 'train', 'puzzle', 'guitar', 'yoyo', 'palette', 'dice', 'rocket', 'piano'],
  kitchen: ['apple', 'honey', 'bread', 'milk', 'cheese', 'juice', 'spoon', 'lemon', 'cupcake'],
  garden: ['sunflower', 'apple', 'mushroom', 'tulip', 'strawberry', 'rose', 'leaf', 'plant', 'cactus'],
  farm: ['egg', 'carrot', 'corn', 'milk', 'pumpkin', 'apple', 'tomato', 'potato', 'honey'],
  beach: ['shell', 'coconut', 'icecream', 'sunglasses', 'pineapple', 'goggles', 'watermelon', 'swimsuit', 'kiwi'],
}

const capital = (text: string) => text[0].toUpperCase() + text.slice(1)

type Props = {
  picture: Picture
  /** What is to be seen at a place. */
  show: (spot: Spot, i: number) => ReactNode
  /** Places that can be tapped, and what that does. */
  onSpot?: (i: number) => void
  /** Only this one can, when it is not about finding a place. */
  only?: number
  /** What else a finger can do there: a toy that is dragged away again. */
  spotEvents?: (i: number) => ButtonHTMLAttributes<HTMLButtonElement>
  /** Somebody who has come to look, beside whoever or whatever is there. */
  guest?: { at: number; node: ReactNode }
  /** A thing that is touched says what it is. */
  onThing?: (stand: Stand) => void
  /** The things that are being talked about, by their place. */
  lit?: readonly number[]
  /** The shelf that is being talked about. */
  litShelf?: number | null
  /** Where the hand points. */
  pointed?: number | null
  /** A box is open when somebody can be in it, unless this says otherwise. */
  open?: boolean
  /** Somebody looks into a box that is shut: for that moment its walls can be seen through. */
  peek?: boolean
  className?: string
  children?: ReactNode
}

export function HideScene({
  picture,
  show,
  onSpot,
  only,
  spotEvents,
  guest,
  onThing,
  lit = [],
  litShelf = null,
  pointed = null,
  open,
  peek = false,
  className = '',
  children,
}: Props) {
  const { scene, layout, stands, spots } = picture
  const [touched, setTouched] = useState({ at: -1, times: 0 })
  const shelves = layout === 'shelves'
  /** Nothing to be in: the whole shelf is the place. */
  const bare = shelves && stands.every((stand) => !stand)

  const touch = (stand: Stand, at: number) => {
    unlockAudio()
    sfx.knock()
    setTouched({ at, times: touched.times + 1 })
    onThing?.(stand)
  }

  /** On which side of the thing somebody behind it looks out. */
  const lean = (spot: Spot): 'left' | 'right' => {
    const stand = stands[spot.at]
    const [left, , right] = stand ? bodyOf(stand) : [50, 0, 50]
    return spot.x < (left + right) / 2 ? 'left' : 'right'
  }

  const placed = (spot: Spot, i: number) => {
    const { thing: id, which = '' } = stands[spot.at] ?? { thing: '' }
    return (
      <div
        key={spot.phrase + i}
        data-at={`${id} ${which}`}
        className={`hide-at ${spot.word} ${spot.word === 'behind' ? `lean-${lean(spot)}` : ''} ${peek && id === 'box' ? 'shut' : ''}`}
        style={{
          ...box([spot.x - spot.w / 2, spot.y - heightOf(spot), spot.x + spot.w / 2, spot.y]),
          zIndex: LAYER[spot.word],
        }}
      >
        {show(spot, i)}
      </div>
    )
  }

  const tapped = (spot: Spot, i: number) =>
    onSpot &&
    (only === undefined || only === i) && (
      <button
        key={`tap ${spot.phrase}${i}`}
        className={`hide-tap ${pointed === i ? 'pointed' : ''}`}
        style={box(shelves ? SHELF_TAP : tapOf(spot))}
        aria-label={capital(spot.phrase)}
        onClick={() => onSpot(i)}
        {...spotEvents?.(i)}
        data-spot={i}
      >
        {pointed === i && <Hand className="hide-hand" />}
      </button>
    )

  const visitor = (spot: Spot, i: number) =>
    guest?.at === i && (
      <div
        key={`guest ${i}`}
        className="hide-guest"
        style={{ left: `${spot.x + (spot.x < 40 ? 29 : -29)}%`, top: `${spot.y - 26}%` }}
      >
        {guest.node}
      </div>
    )

  /** The places at a thing; those between two things have a place of their own in the picture. */
  const here = (at: number, middle: boolean) =>
    spots.map((spot, i) => ({ spot, i })).filter(({ spot }) => spot.at === at && (spot.word === 'between') === middle)

  const thing = (stand: Stand, at: number, layer: 'back' | 'front', isOpen: boolean) => {
    const art = (
      <ThingArt
        id={stand.thing}
        layer={layer}
        look={{ tone: stand.tone, open: isOpen, glass: peek }}
        cooking={scene === 'kitchen'}
      />
    )
    return (
      <div
        className="hide-stand"
        style={{
          transform: `translateX(${stand.dx}%) scale(${stand.flip ? -stand.scale : stand.scale}, ${stand.scale})`,
          zIndex: layer === 'back' ? 2 : 4,
        }}
      >
        <div
          key={touched.at === at ? touched.times : 0}
          className={`${touched.at === at ? 'hide-wobble' : ''} ${lit.includes(at) ? 'hide-lit' : ''}`}
        >
          {art}
        </div>
      </div>
    )
  }

  return (
    <div className={`hide-scene ${className}`}>
      <div className={`hide-set as-${layout} ${spots.some((spot) => spot.word === 'above') ? 'airy' : ''}`}>
        <HideBackdrop scene={scene} />
        {shelves && (
          <div className="hide-shelves">
            {SHELVES.map((name, row) => {
              const spot = bare ? spots[row] : null
              return (
                <div key={name} className={`hide-shelf ${litShelf === row ? 'lit' : ''}`}>
                  {spot &&
                    [0, 1, 2, 3].map((col) => (
                      <span key={col}>
                        {col !== spot.at % 4 && (
                          <img
                            src={emojiUrl(TRINKETS[scene][row * 3 + col - (col > spot.at % 4 ? 1 : 0)])}
                            alt=""
                            draggable={false}
                          />
                        )}
                      </span>
                    ))}
                  {spot && onSpot && (
                    <button
                      className={`hide-tap whole ${pointed === row ? 'pointed' : ''}`}
                      onClick={() => onSpot(row)}
                      data-spot={row}
                      aria-label={capital(spot.phrase)}
                      style={{ '--at': spot.at % 4 } as CSSProperties}
                    >
                      {pointed === row && <Hand className="hide-hand" />}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
        {stands.map((stand, at) => {
          const places = here(at, false)
          const isOpen = open ?? places.some(({ spot }) => spot.word === 'in')
          if (!stand && places.length === 0) return null
          return (
            <div
              key={at}
              className={`hide-cell at-${at}`}
              style={shelves ? ({ '--col': at % 4, '--row': Math.floor(at / 4) } as CSSProperties) : undefined}
            >
              {stand && thing(stand, at, 'back', isOpen)}
              {stand && thing(stand, at, 'front', isOpen)}
              {places.map(({ spot, i }) => placed(spot, i))}
              {stand && onThing && !shelves && (
                <button
                  className="hide-touch"
                  style={box(bodyOf(stand))}
                  onClick={() => touch(stand, at)}
                  aria-label={the(stand)}
                />
              )}
              {!bare && places.map(({ spot, i }) => tapped(spot, i))}
              {places.map(({ spot, i }) => visitor(spot, i))}
            </div>
          )
        })}
        {stands.map((_, at) => {
          const places = here(at, true)
          return places.length > 0 ? (
            <div key={`mid ${at}`} className={`hide-cell mid-${at}`}>
              {places.map(({ spot, i }) => placed(spot, i))}
              {places.map(({ spot, i }) => tapped(spot, i))}
            </div>
          ) : null
        })}
        {children}
      </div>
    </div>
  )
}
