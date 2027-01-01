/**
 * Dressing Up: somebody with everything on, from back to front, so that the layers are right by themselves: the cape
 * behind, the jumper under the raincoat, the hat over the hair. And each thing alone, as it lies in the wardrobe.
 */
import { memo, useId, type ReactNode } from 'react'
import { ClothesLayer, Sleeve } from './DressClothes'
import {
  BackpackBefore,
  BackpackBehind,
  Balloon,
  Glasses,
  Mitten,
  Necklace,
  Scarf,
  Shades,
  Teddy,
  Umbrella,
  Wand,
  WandStar,
  Wing,
} from './DressExtras'
import { BOXES, FITS, HAT_SITS, type Mood } from './dressfit'
import { BareArm, Ears, FriendShades, HairBefore, HairBehind, Head, Legs, Tail, Torso } from './DressFriend'
import { HatArt, HatBehind, Hijab, HijabDrape, MuffBand, Muffs } from './DressHats'
import { Tiles } from './DressInk'
import { Ids, inksOf, type Inks } from './dressink'
import { Shoe } from './DressShoes'
import { handOf, type Arm } from './dressshape'
import { isChild, THINGS, type Friend, type Look, type ThingId, type Worn } from './dressup'

const isShoe = (id: ThingId) => (THINGS[id].slots as readonly string[]).includes('feet')

type Held = {
  arm: Arm
  Art: (inks: Inks) => ReactNode
  /** It is higher than the head, and behind it. */
  behind?: boolean
  /** What is in front of everything. */
  Before?: (inks: Inks) => ReactNode
}
const HELD: Partial<Record<ThingId, Held>> = {
  umbrella: { arm: 'up', Art: Umbrella, behind: true },
  balloon: { arm: 'up', Art: Balloon, behind: true },
  wand: { arm: 'up', Art: Wand, Before: WandStar },
  teddy: { arm: 'down', Art: Teddy },
}

/** From the skin outwards. */
const DRESSING: readonly ThingId[] = [
  'skirt',
  'trousers',
  'tshirt',
  'batik',
  'football',
  'jumper',
  'pyjamas',
  'hero',
  'cheongsam',
  'kebaya',
  'dress',
  'princess',
  'overalls',
  'doctor',
  'raincoat',
  'tutu',
  'ring',
]
/** Trousers hang over these, and are tucked into all the others. */
const LOW: readonly ThingId[] = ['trainers', 'sandals']

const Sides = ({ children }: { children: (side: 1 | -1) => ReactNode }) => (
  <>
    <g transform="scale(-1 1)">{children(-1)}</g>
    {children(1)}
  </>
)

type DressedProps = Look & {
  who: Friend
  mood?: Mood
  /** Both arms up in the air, as far as they have nothing to carry. */
  cheers?: boolean
  eyes?: React.Ref<SVGGElement>
}

export const Dressed = memo(function Dressed({
  who,
  skin,
  hair,
  hairColour,
  worn,
  mood = 'calm',
  cheers,
  eyes,
}: DressedProps) {
  const ids = `d${useId().replace(/\W/g, '')}`
  const fit = FITS[who]
  const inks = new Map(worn.map((one) => [one.id, inksOf(`${ids}-${one.id}`, one)]))
  const inkOf = (id: ThingId) => inks.get(id)!
  const clothes = DRESSING.filter((id) => inks.has(id))
  /** One layer of all the clothes, each in a group by which it can be found again. */
  const layer = (name: 'behind' | 'legs' | 'skirt' | 'body' | 'over') =>
    clothes.map((id) => (
      <Of key={id} id={id}>
        <ClothesLayer id={id} layer={name} inks={inkOf(id)} />
      </Of>
    ))
  const piece = (id: ThingId, art: (inks: Inks) => ReactNode) => inks.has(id) && <Of id={id}>{art(inkOf(id))}</Of>

  const shoes = worn.find(({ id }) => isShoe(id))?.id
  const Shoes = shoes && (
    <Of id={shoes}>
      <Sides>{() => <Shoe id={shoes} inks={inkOf(shoes)} />}</Sides>
    </Of>
  )
  const inHand = (side: 1 | -1) => worn.find((one) => HELD[one.id] && (one.side ?? 1) === side)?.id
  const armOf = (side: 1 | -1): Arm => {
    const held = inHand(side)
    return held ? HELD[held]!.arm : cheers ? 'up' : 'down'
  }
  const carried = (what: (held: Held) => Held['Art'] | false | undefined) => (
    <Sides>
      {(side) => {
        const held = inHand(side)
        const art = held && what(HELD[held]!)
        if (!art) return null
        const [x, y] = handOf(armOf(side))
        return (
          <g transform={`translate(${Math.round(x * fit.girth)} ${y})`}>
            <Of id={held}>{art(inkOf(held))}</Of>
          </g>
        )
      }}
    </Sides>
  )

  const hat = worn.find(({ id }) => HAT_SITS[id])?.id
  const sits = hat && HAT_SITS[hat]
  const covered = sits === 'brow' || inks.has('hijab')
  const child = isChild(who)
  // Curls are higher than other hair.
  const top = child && hair === 'curls' ? fit.top.y - 8 : fit.top.y
  const seat =
    sits === 'brow'
      ? `translate(0 ${fit.hat.y}) scale(${fit.hat.wide / 50})`
      : sits === 'top'
        ? `translate(0 ${top}) scale(${fit.top.wide / 32})`
        : undefined
  const wide = `scale(${fit.girth} 1)`
  const band = piece('muffs', (ink) => <MuffBand {...ink} x={fit.side[0]} y={fit.side[1]} top={top} />)

  return (
    <Ids value={ids}>
      <defs>
        <FriendShades who={who} skin={skin} hair={hairColour} />
        {worn.map((one) => (
          <Tiles key={one.id} ids={`${ids}-${one.id}`} paints={one} />
        ))}
        {sits === 'brow' && (
          <clipPath id={`${ids}-brim`}>
            <rect x={-120} y={fit.hat.y - 4} width={240} height={200} />
          </clipPath>
        )}
      </defs>
      <ellipse cx={0} cy={299} rx={64 * fit.girth} ry={8} fill="#3b2a5a" opacity={0.18} />
      {carried(({ behind, Art }) => behind && Art)}
      <g transform={wide}>
        {layer('behind')}
        {piece('wings', (ink) => (
          <g className="dressup-wings">
            <Sides>{() => <Wing {...ink} />}</Sides>
          </g>
        ))}
        {piece('backpack', (ink) => (
          <BackpackBehind {...ink} />
        ))}
      </g>
      {child && !inks.has('hijab') && (
        <g clipPath={covered ? `url(#${ids}-brim)` : undefined}>
          <HairBehind hair={hair} />
        </g>
      )}
      <Tail who={who} />
      <g transform={wide}>
        <Legs who={who} skin={skin} />
        <Torso who={who} />
        {shoes && LOW.includes(shoes) && Shoes}
        {layer('legs')}
        {shoes && !LOW.includes(shoes) && Shoes}
        {layer('skirt')}
        {layer('body')}
        {piece('backpack', (ink) => (
          <BackpackBefore {...ink} />
        ))}
      </g>
      {carried(({ behind, Art }) => !behind && Art)}
      <g transform={wide}>
        <Sides>
          {(side) => {
            const arm = armOf(side)
            return (
              <>
                <BareArm arm={arm} />
                {clothes.map((id) => (
                  <Of key={id} id={id}>
                    <Sleeve id={id} arm={arm} inks={inkOf(id)} />
                  </Of>
                ))}
                {piece('mittens', (ink) => (
                  <Mitten {...ink} arm={arm} />
                ))}
              </>
            )
          }}
        </Sides>
        {layer('over')}
        {piece('hijab', HijabDrape)}
        {piece('scarf', Scarf)}
        {piece('necklace', Necklace)}
      </g>
      <g className="dressup-head">
        {hat && (
          <g transform={seat}>
            <Of id={hat}>
              <HatBehind id={hat} inks={inkOf(hat)} />
            </Of>
          </g>
        )}
        {!inks.has('hijab') && <Ears who={who} skin={skin} />}
        {/* Otherwise it would go across its eyes. */}
        {who === 'frog' && band}
        <Head who={who} skin={skin} mood={mood} eyes={eyes} />
        {child && !inks.has('hijab') && (
          <g clipPath={covered ? `url(#${ids}-brim)` : undefined}>
            <HairBefore hair={hair} hairColour={hairColour} />
          </g>
        )}
        {piece('hijab', Hijab)}
        {piece('glasses', (ink) => (
          <Glasses {...ink} {...fit.eye} side={fit.side[0]} />
        ))}
        {piece('shades', (ink) => (
          <Shades {...ink} {...fit.eye} side={fit.side[0]} />
        ))}
        {who !== 'frog' && band}
        {piece('muffs', (ink) => (
          <Muffs {...ink} x={fit.side[0]} y={fit.side[1]} />
        ))}
        {hat && (
          <g transform={seat}>
            <Of id={hat}>
              <HatArt id={hat} inks={inkOf(hat)} round={fit.round} />
            </Of>
          </g>
        )}
        {sits === 'brow' && fit.ears === 'before' && <Ears who={who} skin={skin} />}
      </g>
      {carried(({ Before }) => Before)}
    </Ids>
  )
})

/** What belongs to one thing: a finger on it finds it by this. */
const Of = ({ id, children }: { id: ThingId; children: ReactNode }) => <g data-worn={id}>{children}</g>

/** One thing by itself. */
export const ThingArt = memo(function ThingArt({ one }: { one: Worn }) {
  const ids = `t${useId().replace(/\W/g, '')}`
  const { id } = one
  const inks = inksOf(`${ids}-${id}`, one)
  const held = HELD[id]
  const layer = (name: 'behind' | 'legs' | 'skirt' | 'body' | 'over') => (
    <ClothesLayer id={id} layer={name} inks={inks} />
  )
  return (
    <svg viewBox={BOXES[id].join(' ')} className="dressup-thing" aria-hidden="true">
      <Ids value={ids}>
        <defs>
          <Tiles ids={`${ids}-${id}`} paints={one} />
        </defs>
        {layer('behind')}
        {layer('legs')}
        {layer('skirt')}
        <Sides>{() => <Sleeve id={id} arm="down" inks={inks} />}</Sides>
        {layer('body')}
        {layer('over')}
        <HatBehind id={id} inks={inks} />
        <HatArt id={id} inks={inks} round={FITS.bear.round} />
        <Sides>{() => <Shoe id={id} inks={inks} />}</Sides>
        {held?.Art(inks)}
        {held?.Before?.(inks)}
        {id === 'hijab' && (
          <>
            <HijabDrape {...inks} />
            <Hijab {...inks} />
          </>
        )}
        {id === 'muffs' && (
          <>
            <MuffBand {...inks} x={56} y={62} top={18} />
            <Muffs {...inks} x={56} y={62} />
          </>
        )}
        {id === 'glasses' && <Glasses {...inks} x={23} y={64} size={1.05} side={56} />}
        {id === 'shades' && <Shades {...inks} x={23} y={64} size={1.05} side={56} />}
        {id === 'scarf' && <Scarf {...inks} />}
        {id === 'necklace' && <Necklace {...inks} />}
        {id === 'mittens' && (
          <Sides>
            {() => (
              <g transform="translate(-36 0)">
                <Mitten {...inks} arm="down" />
              </g>
            )}
          </Sides>
        )}
        {id === 'wings' && <Sides>{() => <Wing {...inks} />}</Sides>}
        {id === 'backpack' && (
          <>
            <BackpackBehind {...inks} />
            <BackpackBefore {...inks} />
          </>
        )}
      </Ids>
    </svg>
  )
})

/** How much room a head needs with its ears: half the width, and where it begins. */
const HEADS: Partial<Record<Friend, readonly [half: number, top: number]>> = {
  rabbit: [64, -52],
  cat: [64, -20],
  fox: [64, -24],
  elephant: [88, -4],
}
/** Somebody's face, as they are in the row of friends. */
export const Face = memo(function Face({ who, skin, hair, hairColour }: Omit<Look, 'worn'> & { who: Friend }) {
  const ids = `f${useId().replace(/\W/g, '')}`
  const child = isChild(who)
  const [half, top] = HEADS[who] ?? [child ? 74 : 66, child ? -12 : 0]
  return (
    <svg viewBox={`${-half} ${top} ${half * 2} ${126 - top}`} className="dressup-thing" aria-hidden="true">
      <Ids value={ids}>
        <defs>
          <FriendShades who={who} skin={skin} hair={hairColour} />
        </defs>
        {child && <HairBehind hair={hair} />}
        <Ears who={who} skin={skin} />
        <Head who={who} skin={skin} mood="calm" />
        {child && <HairBefore hair={hair} hairColour={hairColour} />}
      </Ids>
    </svg>
  )
})
