/** One picture of the film: the place, whoever is in it, and what they have. */
import type { CSSProperties, ReactNode } from 'react'
import { Backdrop } from '../../books/Backdrop'
import { itemsFrom } from '../../books/book'
import { Figure } from '../../books/Figure'
import { boxOf } from '../../books/people'
import { PageThing } from '../../books/PageArt'
import type { Actor, Scene } from '../../games/film'
import { BOXES, isFilmProp } from './boxes'
import { FilmPropArt, HeldArt } from './Things'

/** Where the feet are, and how big: as in the books, in hundredths of the picture. */
const place = (x: number, y: number, height: number, aspectRatio: number): CSSProperties => ({
  left: `${x}%`,
  top: `${y}%`,
  height: `${height}%`,
  aspectRatio,
})

const Body = ({ of, still }: { of: Actor; still: boolean }) => {
  const [width, height] = boxOf(of.pose)
  return (
    <span className={`tale-act ${still ? '' : (of.act ?? '')}`}>
      <span className="tale-self">
        <span className={of.flip ? 'turned' : ''}>
          <Figure who={of.who} pose={of.pose} />
          {of.has && (
            <svg className="film-held" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
              <HeldArt thing={of.has} />
            </svg>
          )}
        </span>
      </span>
    </span>
  )
}

/** What is not alive: a fence, a cake, a tower that is being built. */
function Extras({ text, still }: { text: string; still: boolean }) {
  return text.split(',').map((one, i) => {
    const [id, x, y, size] = one.trim().split(/\s+/)
    if (!isFilmProp(id)) return itemsFrom(one).map((item) => <PageThing key={i} item={item} still={still} />)
    const [, , w, h] = BOXES[id].split(' ').map(Number)
    return (
      <span key={i} className="tale-one" style={place(Number(x), Number(y), Number(size), w / h)}>
        <svg className="film-prop" viewBox={BOXES[id]} aria-hidden="true">
          <FilmPropArt id={id} />
        </svg>
      </span>
    )
  })
}

type ShotProps = {
  scene: Scene
  /** Nothing moves: in a small picture, or before the film is turned. */
  still?: boolean
  /** Somebody in it can be tapped. */
  onPick?: (actor: number) => void
  /** Over somebody: a hand, for one. */
  over?: (actor: number) => ReactNode
  looks?: (actor: number) => string
  names?: (actor: number) => string
}
export function Shot({ scene, still = false, onPick, over, looks, names }: ShotProps) {
  return (
    <span className={`tale-art film-shot ${still ? 'still' : ''}`}>
      <Backdrop place={scene.place} />
      {scene.things && <Extras text={scene.things} still={still} />}
      {scene.actors.map((one, i) => {
        const [width, height] = boxOf(one.pose)
        const style = place(one.x, one.y, (one.size * height) / 150, width / height)
        return onPick ? (
          <button
            key={i}
            className={`tale-one film-actor ${looks?.(i) ?? ''}`}
            style={style}
            aria-label={names?.(i)}
            onClick={() => onPick(i)}
          >
            <Body of={one} still={still} />
            {over?.(i)}
          </button>
        ) : (
          <span key={i} className="tale-one" style={style}>
            <Body of={one} still={still} />
          </span>
        )
      })}
      {scene.front && <Extras text={scene.front} still={still} />}
    </span>
  )
}
