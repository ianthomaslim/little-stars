/** Dinosaurs: each bone, the whole skeleton, and how they looked when they were alive. */
import { useId } from 'react'
import { bones, boxAt } from './dinobones'
import { DINOS, type DinoId } from './dinos'
import { aside, bellyOf, LAYERS, placed, spotsOf, tube, VIEW, type PieceId, type Shape } from './dinoshape'

/** First all outlines and then all bones, so that bones that belong together are one thing. */
function Bones({ shapes }: { shapes: readonly Shape[] }) {
  return (
    <>
      {shapes.map(({ d, line, ink }, i) =>
        ink ? null : (
          <path
            key={i}
            d={d}
            fill={line ? 'none' : '#a88b5f'}
            stroke="#a88b5f"
            strokeWidth={(line ?? 0) + 2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ),
      )}
      {shapes.map(({ d, line, ink }, i) =>
        ink || !line ? (
          <path key={i} d={d} fill={ink ?? '#f9f0dc'} />
        ) : (
          <path key={i} d={d} fill="none" stroke="#f9f0dc" strokeWidth={line} strokeLinecap="round" />
        ),
      )}
    </>
  )
}

/** One piece by itself, as big as it is and no bigger. */
export function PieceArt({ id, piece, className = '' }: { id: DinoId; piece: PieceId; className?: string }) {
  const { x, y, w, h } = boxAt(id, piece)
  return (
    <svg viewBox={`${x} ${y} ${w} ${h}`} className={className} aria-hidden="true">
      <Bones shapes={bones(id)[piece] ?? []} />
    </svg>
  )
}

/** As much of the skeleton as there is, and behind it the shadow of the animal. */
export function SkeletonArt({
  id,
  has,
  shadow,
  className = '',
}: {
  id: DinoId
  has: readonly PieceId[]
  shadow?: boolean
  className?: string
}) {
  return (
    <svg viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} className={className} aria-hidden="true">
      {shadow && <Outline id={id} />}
      {LAYERS.filter((piece) => has.includes(piece)).map((piece) => (
        <g key={piece} className="dino-set">
          <Bones shapes={bones(id)[piece] ?? []} />
        </g>
      ))}
    </svg>
  )
}

/** Only its shape, in one colour. */
function Outline({ id }: { id: DinoId }) {
  const { spine, back, front, far, head, plates = [], wings = [] } = DINOS[id].plan
  const legs = [back, front].filter((leg) => leg.length > 0)
  return (
    <g className="dino-outline">
      <path d={tube(spine, 1.06)} />
      {legs.flatMap((leg, i) => [
        <path key={`near${i}`} d={tube(leg, 1.1)} />,
        <path key={`far${i}`} d={tube(aside(leg, i === 0 ? far : [far[0] * 0.8, far[1]]), 1.1)} />,
      ])}
      {wings.map(({ web }) => (
        <path key={web} d={web} />
      ))}
      {plates.map((d) => (
        <path key={d} d={d} />
      ))}
      {[...head.skin, ...(head.trim ?? [])].map((d) => (
        <path key={d} d={placed(d, head)} />
      ))}
    </g>
  )
}

/** The living animal. Its tail, head, legs and wings are parts of their own, for the stylesheet to move. */
export function LivingArt({ id, className = '' }: { id: DinoId; className?: string }) {
  const clip = useId()
  const { plan, skin, horn } = DINOS[id]
  const { spine, hip, shoulder, back, front, far, head, plates = [], wings } = plan
  const [body, belly, spots] = skin
  const [eyeX, eyeY] = placed(`${head.eye[0]} ${head.eye[1]}`, head).split(' ').map(Number)
  const eye = head.eye[2] * (head.size ?? 1)
  const from = (at: readonly [number, number, ...number[]]) => ({ transformOrigin: `${at[0]}px ${at[1]}px` })
  const trunk = spine.slice(hip, shoulder + 1)
  const tail = spine.slice(0, hip + 1)
  const neck = spine.slice(shoulder - 1)
  const [trim, ...horns] = head.trim ?? []
  return (
    <svg viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} className={`dino-living is-${id} ${className}`} aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <path d={tube(trunk)} />
        </clipPath>
      </defs>
      {wings && (
        <g className="dino-wing is-far" style={from(wings[0].arm[0])}>
          <path d={wings[0].web} fill={spots} />
        </g>
      )}
      {back.length > 0 && (
        <g className="dino-leg is-far" style={from(aside(back, far)[0])}>
          <path d={tube(aside(back, far))} fill={spots} />
        </g>
      )}
      {front.length > 0 && (
        <g className="dino-leg is-far is-front" style={from(aside(front, far)[0])}>
          <path d={tube(aside(front, [far[0] * 0.8, far[1]]))} fill={spots} />
        </g>
      )}
      <g className="dino-tail" style={from(spine[hip])}>
        {plates
          .filter((d) => Number(/M(-?[\d.]+)/.exec(d)![1]) < spine[hip][0] - 6)
          .map((d) => (
            <path key={d} d={d} fill={horn} stroke={horn} strokeWidth={4} strokeLinejoin="round" />
          ))}
        {id === 'raptor' && <Feathers at={[15, 73]} turns={[150, 205, 177]} long={25} colour={horn} />}
        <path d={tube(tail)} fill={body} />
        {spotsOf(tail).map(({ x, y, r }) => (
          <circle key={x} cx={x} cy={y} r={r} fill={spots} opacity={0.5} />
        ))}
      </g>
      {plates
        .filter((d) => Number(/M(-?[\d.]+)/.exec(d)![1]) >= spine[hip][0] - 6)
        .map((d) => (
          <path key={d} d={d} fill={horn} stroke={horn} strokeWidth={4} strokeLinejoin="round" />
        ))}
      <g className="dino-neck" style={from(spine[shoulder - 1])}>
        <path d={tube(neck)} fill={body} />
        {id === 'raptor' && <Feathers at={[158, 30]} turns={[226, 196, 211]} long={17} colour={horn} />}
        {trim && <path d={placed(trim, head)} fill={horn} />}
        {head.skin.map((d) => (
          <path key={d} d={placed(d, head)} fill={body} />
        ))}
        {horns.map((d) => (
          <path key={d} d={placed(d, head)} fill={horn} />
        ))}
        {head.teeth && <path d={placed(head.teeth, head)} fill="#fff" className="dino-teeth" />}
        <path
          d={placed(head.marks, head)}
          fill="none"
          stroke="#2b2a4c"
          strokeWidth={1.9}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={eyeX - 1} cy={eyeY + eye * 2.3} r={eye * 0.75} fill="#ff8f8f" opacity={0.45} />
        <g className="dino-eye" style={from([eyeX, eyeY])}>
          <circle cx={eyeX} cy={eyeY} r={eye * 1.12} fill="#fff" />
          <circle cx={eyeX + eye * 0.22} cy={eyeY} r={eye * 0.7} fill="#2b2a4c" />
          <circle cx={eyeX + eye * 0.44} cy={eyeY - eye * 0.28} r={eye * 0.24} fill="#fff" />
        </g>
      </g>
      <path d={tube(trunk)} fill={body} />
      <g clipPath={`url(#${clip})`}>
        <path d={bellyOf(trunk)} fill={belly} opacity={0.85} />
      </g>
      {spotsOf(trunk).map(({ x, y, r }) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={spots} opacity={0.5} />
      ))}
      {back.length > 0 && (
        <g className="dino-leg" style={from(back[0])}>
          <path d={tube(back)} fill={body} />
          <Nails at={back.at(-1)!} />
        </g>
      )}
      {front.length > 0 && (
        <g className="dino-leg is-front" style={from(front[0])}>
          {id === 'raptor' && (
            <>
              <Feathers at={[141, 95]} turns={[118, 96]} long={19} colour={spots} />
              <Feathers at={[149, 94]} turns={[104, 82]} long={15} colour={horn} />
            </>
          )}
          <path d={tube(front)} fill={body} />
          {front.at(-1)![1] > 150 && <Nails at={front.at(-1)!} />}
        </g>
      )}
      {wings && (
        <g className="dino-wing" style={from(wings[1].arm[0])}>
          <path d={wings[1].web} fill={body} />
          <path
            d={`M${wings[1].arm.map(([x, y]) => `${x} ${y}`).join('L')}`}
            fill="none"
            stroke={spots}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.55}
          />
        </g>
      )}
    </svg>
  )
}

const Nails = ({ at: [x, y, r] }: { at: readonly [number, number, number] }) => (
  <g fill="#fff" opacity={0.9}>
    {[-1, 0, 1].map((i) => (
      <circle key={i} cx={x + r * 0.2 + i * 1.2} cy={y + i * r * 0.55} r={1.25} />
    ))}
  </g>
)

/** Feathers that spread from one place, each a narrow leaf. */
const Feathers = ({ at: [x, y], turns, long, colour }: FeatherProps) => (
  <g fill={colour} transform={`translate(${x} ${y})`}>
    {turns.map((turn, i) => (
      <path
        key={turn}
        d={`M0 -2Q${long * 0.6} ${-long * 0.26} ${long} 0Q${long * 0.6} ${long * 0.26} 0 2Z`}
        transform={`rotate(${turn})`}
        opacity={i % 2 ? 0.82 : 1}
      />
    ))}
  </g>
)
type FeatherProps = { at: readonly [x: number, y: number]; turns: readonly number[]; long: number; colour: string }
