/** Somebody who dances: the figure of the books with joints, so that it glides from one half beat to the next. */
import { memo } from 'react'
import { Clothes, Face, Tail } from '../books/Figure'
import { legColour, LOOKS, sleeveColour, type Look, type Outfit, type Who } from '../books/people'
import { ARM, LEG, sinks, type Body, type Joint } from './dance'

type Props = { who: Who; wears: Outfit; body: Body }

/** An arm or a leg, hanging from a point: `side` is -1 for the left one. */
function Limb({
  at: [x, y],
  side,
  joint: [upper, lower],
  long,
  children,
  ...line
}: {
  at: readonly [number, number]
  side: 1 | -1
  joint: Joint
  long: number
  children: React.ReactNode
  stroke: string
  strokeWidth: number
}) {
  // Arms that go up have to get past a big head.
  const stretch = long === ARM ? 1 + Math.max(0, upper - 80) / 110 : 1
  return (
    <g
      className="dancer-part"
      style={{ transform: `translate(${x}px, ${y}px) rotate(${-side * upper}deg) scale(1, ${stretch.toFixed(2)})` }}
    >
      <path d={`M0 0V${long}`} fill="none" strokeLinecap="round" {...line} />
      <g className="dancer-part" style={{ transform: `translate(0px, ${long}px) rotate(${-side * lower}deg)` }}>
        <path d={`M0 0V${long - 1}`} fill="none" strokeLinecap="round" {...line} />
        {children}
      </g>
    </g>
  )
}

export const DancerArt = memo(function DancerArt({ who, wears, body }: Props) {
  const look: Look = LOOKS[who]
  const { arms, legs, up, x, lean, turn, bow } = body
  const paws = who === 'panda' ? look.limb : look.skin
  const [trousers, sleeves] = [legColour(wears, look), sleeveColour(wears, look)]
  const sink = sinks(body)
  return (
    <svg viewBox="0 0 100 150" className="dancer" aria-hidden="true">
      <ellipse
        className="dancer-part dancer-shadow"
        cx={0}
        cy={0}
        rx={30}
        ry={5}
        style={{ transform: `translate(${50 + x}px, 145px) scale(${(1 - up / 50).toFixed(2)})` }}
      />
      <g
        className="dancer-part"
        style={{
          transform: `translate(${x}px, ${(sink - up).toFixed(1)}px) rotate(${lean}deg)`,
          transformOrigin: '50px 144px',
        }}
      >
        <g className="dancer-part" style={{ transform: `scale(${turn}, 1)`, transformOrigin: '50px 100px' }}>
          {look.tail && <Tail kind={look.tail} look={look} />}
          {([-1, 1] as const).map((side, i) => (
            <Limb
              key={side}
              at={[50 + side * 7.5, 107]}
              side={side}
              joint={legs[i]}
              long={LEG}
              stroke={trousers}
              strokeWidth={11}
            >
              <ellipse
                className="dancer-part"
                rx={8.5}
                ry={5.4}
                fill={paws}
                style={{
                  transform: `translate(0px, ${LEG}px) rotate(${side * (legs[i][0] + legs[i][1])}deg) translate(${side * 2.5}px, 1px)`,
                }}
              />
            </Limb>
          ))}
          <ellipse cx={50} cy={87} rx={22.5} ry={30} fill={look.skin} />
          <Clothes outfit={wears} />
          {([-1, 1] as const).map((side, i) => (
            <Limb
              key={side}
              at={[50 + side * 16, 76]}
              side={side}
              joint={arms[i]}
              long={ARM}
              stroke={sleeves}
              strokeWidth={9.5}
            >
              <circle cy={ARM} r={5.6} fill={paws} />
            </Limb>
          ))}
          <g className="dancer-part" style={{ transform: `translate(17px, ${bow}px)` }}>
            <Face who={who} asleep={bow > 8} />
          </g>
        </g>
      </g>
    </svg>
  )
})
