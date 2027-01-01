/** What is drawn for My Theatre: a puppet on its place, the stage round it, and who sits and watches. */
import { memo, type ReactNode, type Ref } from 'react'
import { Backdrop } from '../books/Backdrop'
import { Figure } from '../books/Figure'
import { emojiUrl } from '../data/emoji'
import { firstOf, hasBody, placeOf, type Film, type NoiseId, type Puppet } from './theatre'

/** Whatever it does next, it does with a little hop. */
export const PuppetArt = memo(function PuppetArt({ who, act, flip }: Pick<Puppet, 'who' | 'act' | 'flip'>) {
  return (
    <span key={act} className={`thea-self ${act === 'walk' ? 'walks' : 'hops'}`}>
      <span className={flip ? 'turned' : ''}>
        {hasBody(who) ? <Figure who={who} pose={act} /> : <img src={emojiUrl(who)} alt="" draggable={false} />}
      </span>
    </span>
  )
})

/** One of the places, or a picture she has painted. */
function Scenery({ place, scene }: Pick<Film, 'place' | 'scene'>) {
  return scene ? <img className="thea-scene" src={scene} alt="" draggable={false} /> : <Backdrop place={place} />
}

/** The stage: the place, the curtain, and the boards round it. */
export function Stage({
  place,
  scene,
  curtain,
  children,
  stage,
}: {
  place: Film['place']
  scene?: string
  /** closed, or open. */
  curtain: 'closed' | 'open'
  children: ReactNode
  stage?: Ref<HTMLDivElement>
}) {
  return (
    <div className={`thea-frame ${curtain}`}>
      <svg className="thea-roof" viewBox="0 0 300 74" aria-hidden="true" focusable="false">
        <path d="M0 74V62L140 8Q150 4 160 8L300 62V74Z" fill="#b0702a" />
        <path d="M22 66L143 19Q150 16 157 19L278 66Z" fill="#a83246" />
        <path d="M150 24l5.3 10.8 11.9 1.7-8.6 8.4 2 11.8L150 51.1l-10.6 5.6 2-11.8-8.6-8.4 11.9-1.7z" fill="#ffc62e" />
        <g fill="#ffe9a8">
          <circle cx={66} cy={58} r={3.2} />
          <circle cx={92} cy={48} r={3.2} />
          <circle cx={208} cy={48} r={3.2} />
          <circle cx={234} cy={58} r={3.2} />
        </g>
      </svg>
      <div ref={stage} className="thea-stage">
        <Scenery place={place} scene={scene} />
        {children}
        <i className="thea-curtain left" />
        <i className="thea-curtain right" />
      </div>
      <i className="thea-top" aria-hidden="true" />
      <Audience />
    </div>
  )
}

const HEADS = [
  // A cat, a rabbit, a bear, somebody with a bun, and a fox, all from behind.
  'M6 40V24L8 6L18 13Q24 11 30 13L40 6L42 24V40Z',
  'M8 40Q6 22 16 17Q9 2 15 -6Q21 -2 22 15H27Q28 -2 34 -6Q40 2 33 17Q43 22 41 40Z',
  'M6 40Q5 20 12 16A7 7 0 1 1 20 11Q24 10 29 11A7 7 0 1 1 37 16Q44 20 43 40Z',
  'M8 40Q5 14 20 11A7 7 0 1 1 29 11Q44 14 41 40Z',
  'M5 40L9 22L6 4L20 13H29L43 4L40 22L44 40Z',
]
/** They sit in front of the stage, in the dark. */
function Audience() {
  return (
    <svg className="thea-crowd" viewBox="0 0 300 40" aria-hidden="true" focusable="false">
      {HEADS.map((d, i) => (
        <g key={i} transform={`translate(${10 + i * 57.5} ${i % 2 ? 9 : 5})`}>
          <path d={d} style={{ animationDelay: `${-i * 0.13}s` }} />
        </g>
      ))}
    </svg>
  )
}

/** A film on the shelf: its place, and who was there when it began. */
export function Poster({ film }: { film: Film }) {
  return (
    <span className="thea-poster">
      <Scenery place={film.place} scene={film.scene} />
      {firstOf(film).map((one) => (
        <span key={one.id} className="thea-one" style={placeOf(one)}>
          <PuppetArt {...one} />
        </span>
      ))}
    </span>
  )
}

const line = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 3,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const
export function NoiseArt({ noise }: { noise: NoiseId }) {
  if (noise === 'drums') return <img src={emojiUrl('drum')} alt="" draggable={false} />
  if (noise === 'knock') return <img src={emojiUrl('door')} alt="" draggable={false} />
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      {noise === 'thunder' && (
        <>
          <path d="M11 24A8 8 0 0 1 11.5 8.5 9 9 0 0 1 28 8 7.5 7.5 0 0 1 30 24Z" fill="#8f93b5" />
          <path d="M21 17L14 28H20L17 37L28 24H22L25 17Z" fill="#ffc62e" />
        </>
      )}
      {noise === 'magic' && (
        <>
          <path d="M8 33L24 17" stroke="#7a5bc7" strokeWidth={5} strokeLinecap="round" />
          <path d="M27 4l2.6 6 6.4.6-4.8 4.3 1.4 6.3L27 18l-5.6 3.2 1.4-6.3L18 10.6l6.4-.6z" fill="#ffc62e" />
          <circle cx={9} cy={13} r={2.4} fill="#ff8ab5" />
          <circle cx={33} cy={29} r={2.4} fill="#58b4ff" />
        </>
      )}
      {noise === 'boing' && (
        <g color="#2f9e8f">
          <path d="M10 35h20M12 31q16 1 16 -4t-15 -3 1 -7 12 0 1 -7" {...line} />
          <circle cx={26} cy={7} r={4} fill="#f0555b" />
        </g>
      )}
      {noise === 'clap' && (
        <g>
          <path
            d="M9 22l8 -8a3 3 0 0 1 4 4l8 -8a3 3 0 0 1 4 4L23 32a9 9 0 0 1 -13 0 7 7 0 0 1 -1 -10z"
            fill="#ffc83d"
          />
          <path d="M8 9l3 4M16 5l1 5M4 17l4 1" {...line} color="#f08a24" />
        </g>
      )}
    </svg>
  )
}
