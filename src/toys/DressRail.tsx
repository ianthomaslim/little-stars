/** Dressing Up: the wardrobe. What hangs there, the friends to choose from, and the paint. */
import { memo } from 'react'
import { Face, ThingArt } from './DressArt'
import { BrushArt, ClothArt, PotArt } from './DressBits'
import {
  after,
  COLOUR_IDS,
  COLOURS,
  fits,
  FRIENDS,
  HAIR_COLOUR_IDS,
  HAIRS,
  hangs,
  isChild,
  isOn,
  PATTERNS,
  paintsOf,
  SKINS,
  TABS,
  type Brush,
  type Dressing,
  type Look,
  type Tab,
  type ThingId,
} from './dressup'
import { THING_NAMES } from './dresswords'

/** What the wardrobe shows: who is dressed, what there is for each part of them, or the paint. */
export type Side = 'who' | Tab | 'paint'
const SIDES: readonly Side[] = ['who', ...TABS, 'paint']
const SIDE_NAMES: Record<Side, string> = {
  who: 'Friends',
  head: 'For the head',
  body: 'Clothes',
  feet: 'Shoes',
  extras: 'More things',
  paint: 'Colours',
}
const SIDE_PICTURES: Record<Tab, ThingId> = { head: 'sunhat', body: 'dress', feet: 'boots', extras: 'glasses' }

/** Something by itself, in its colours. Drawn again only when those change. */
const Hanging = memo(function Hanging({ id, paints }: { id: ThingId; paints: ReturnType<typeof paintsOf> }) {
  return <ThingArt one={{ id, a: paints.a, b: paints.b }} />
})

export function Tabs({ side, dressing, onSide }: { side: Side; dressing: Dressing; onSide: (side: Side) => void }) {
  const { who, looks } = dressing
  const { skin, hair, hairColour } = looks[who]
  return (
    <div className="dressup-tabs" role="group" aria-label="The wardrobe">
      {SIDES.map((one) => (
        <button
          key={one}
          className={`dressup-tab ${one}`}
          onClick={() => onSide(one)}
          aria-label={SIDE_NAMES[one]}
          aria-pressed={side === one}
        >
          {one === 'who' ? (
            <Face who={who} skin={skin} hair={hair} hairColour={hairColour} />
          ) : one === 'paint' ? (
            <BrushArt />
          ) : (
            <Hanging id={SIDE_PICTURES[one]} paints={paintsOf({}, SIDE_PICTURES[one])} />
          )}
        </button>
      ))}
    </div>
  )
}

type RailProps = {
  side: Side
  dressing: Dressing
  brush: Brush
  onThing: (id: ThingId) => void
  onFriend: (who: Dressing['who']) => void
  onLook: (look: Partial<Look>) => void
  onBrush: (brush: Brush) => void
}

/** What hangs on the rail. A thing can be tapped, or pulled over to whoever is dressed: see the toy. */
export function Rail({ side, dressing, brush, onThing, onFriend, onLook, onBrush }: RailProps) {
  const { who, looks, dyes, weather } = dressing
  const look = looks[who]
  if (side === 'who') return <Friends dressing={dressing} onFriend={onFriend} onLook={onLook} />
  if (side === 'paint')
    return (
      <>
        <div className="dressup-pots">
          {COLOUR_IDS.map((colour) => (
            <button
              key={colour}
              className="dressup-pot"
              data-colour={colour}
              onClick={() => onBrush({ colour })}
              aria-label={colour}
              aria-pressed={'colour' in brush && brush.colour === colour}
            >
              <PotArt colour={colour} />
            </button>
          ))}
        </div>
        <div className="dressup-pots">
          {PATTERNS.map((pattern) => (
            <button
              key={pattern}
              className="dressup-pot"
              data-pattern={pattern}
              onClick={() => onBrush({ pattern })}
              aria-label={pattern}
              aria-pressed={'pattern' in brush && brush.pattern === pattern}
            >
              <ClothArt pattern={pattern} />
            </button>
          ))}
        </div>
      </>
    )
  return hangs(side, who).map((id) => (
    <button
      key={id}
      className={`dressup-peg ${fits(id, weather) ? 'fits' : ''}`}
      data-thing={id}
      onClick={() => onThing(id)}
      aria-label={THING_NAMES[id].en.replace('!', '')}
      aria-pressed={isOn(look, id)}
    >
      <Hanging id={id} paints={paintsOf(dyes, id)} />
    </button>
  ))
}

function Friends({ dressing, onFriend, onLook }: Pick<RailProps, 'dressing' | 'onFriend' | 'onLook'>) {
  const { who, looks } = dressing
  const look = looks[who]
  const { skin, hair, hairColour } = look
  const nextSkin = (skin + 1) % SKINS.length
  const nextHair = after(HAIRS, hair)
  const nextColour = after(HAIR_COLOUR_IDS, hairColour)
  const face = (one: Dressing['who']) => {
    const theirs = looks[one]
    return (
      <button
        key={one}
        className="dressup-peg face"
        onClick={() => onFriend(one)}
        aria-label={`The ${one}`}
        aria-pressed={who === one}
      >
        <Face who={one} skin={theirs.skin} hair={theirs.hair} hairColour={theirs.hairColour} />
      </button>
    )
  }
  return (
    <>
      {FRIENDS.filter(isChild).map(face)}
      {isChild(who) && (
        <div className="dressup-own">
          <button className="dressup-peg own" onClick={() => onLook({ skin: nextSkin })} aria-label="Another skin">
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <circle cx={24} cy={24} r={18} fill={SKINS[nextSkin][0]} stroke={SKINS[nextSkin][1]} strokeWidth={2.5} />
              <circle cx={13} cy={28} r={3.6} fill={SKINS[nextSkin][2]} opacity={0.6} />
              <circle cx={35} cy={28} r={3.6} fill={SKINS[nextSkin][2]} opacity={0.6} />
              <path d="M17 29q7 7 14 0" fill="none" stroke="#33304f" strokeWidth={3} strokeLinecap="round" />
            </svg>
          </button>
          <button className="dressup-peg own" onClick={() => onLook({ hair: nextHair })} aria-label="Other hair">
            <Face who={who} skin={skin} hair={nextHair} hairColour={hairColour} />
          </button>
          <button
            className="dressup-peg own"
            onClick={() => onLook({ hairColour: nextColour })}
            aria-label="Another hair colour"
          >
            <Face who={who} skin={skin} hair={hair} hairColour={nextColour} />
          </button>
        </div>
      )}
      {FRIENDS.filter((one) => !isChild(one)).map(face)}
    </>
  )
}

/** What the brush has on it, hanging on her finger. */
export const BrushDrop = ({ brush }: { brush: Brush }) =>
  'colour' in brush ? (
    <svg viewBox="0 0 48 60" aria-hidden="true">
      <path
        d="M24 4C34 20 42 30 42 40A18 18 0 0 1 6 40C6 30 14 20 24 4Z"
        fill={COLOURS[brush.colour][0]}
        stroke="#fff"
        strokeWidth={4}
      />
    </svg>
  ) : (
    <ClothArt pattern={brush.pattern} />
  )
