/**
 * The pictures of what sits on the seesaw. All of them are measured in `em`,
 * so that the same picture can be small on a seat and big on the blanket: the
 * place it lies in sets the size of the letters.
 */
import type { ReactNode } from 'react'
import { emojiUrl, type EmojiId } from '../../data/emoji'
import type { Wrap } from '../../games/seesaw'

type Coat = { fur: string; belly: string; paws: string; edge?: string }

/** The picture set has only the head of these. So that they can sit and hop, they are given a little body in their colours. */
const COATS: Partial<Record<EmojiId, Coat>> = {
  dog: { fur: '#F3C07B', belly: '#FFDEA7', paws: '#D99F55' },
  cat: { fur: '#FFB02E', belly: '#FFE1A3', paws: '#FF822D' },
  rabbit: { fur: '#CDC4D6', belly: '#F4F1F7', paws: '#B4ACBC' },
  bear: { fur: '#A56953', belly: '#F3AD61', paws: '#8C5543' },
  panda: { fur: '#F4F4F4', belly: '#FFFFFF', paws: '#433B6B', edge: '#433B6B' },
  koala: { fur: '#9B9B9B', belly: '#D6D6D6', paws: '#7A7A7A' },
  tiger: { fur: '#FF822D', belly: '#F3EEF8', paws: '#E9661B' },
  lion: { fur: '#FFB02E', belly: '#FFDEA7', paws: '#D3883E' },
  cow: { fur: '#D3D3D3', belly: '#F4F4F4', paws: '#636363' },
  pig: { fur: '#FF8687', belly: '#FBB8AB', paws: '#E56A73' },
  frog: { fur: '#00D26A', belly: '#FCD53F', paws: '#00B259' },
  monkey: { fur: '#7D4533', belly: '#E39D89', paws: '#5F3426' },
  fox: { fur: '#FF822D', belly: '#FFDEA7', paws: '#4A3A3A' },
  wolf: { fur: '#9B9B9B', belly: '#E1E1E1', paws: '#757575' },
  mouse: { fur: '#CDC4D6', belly: '#F4F1F7', paws: '#FF9FA5' },
  hamster: { fur: '#F3AD61', belly: '#FFE6C7', paws: '#E08F3F' },
  polarbear: { fur: '#F4F4F4', belly: '#FFFFFF', paws: '#C9CDD6', edge: '#9B9B9B' },
}

/** An animal, or a thing. An animal with a body of its own throws its arms up when it is fun. */
export function Critter({ id }: { id: EmojiId }) {
  const coat = COATS[id]
  if (!coat) return <img className="seesaw-whole" src={emojiUrl(id)} alt="" draggable={false} />
  const { fur, belly, paws, edge } = coat
  return (
    <span className="seesaw-critter">
      <svg className="seesaw-tummy" viewBox="0 0 100 50" aria-hidden="true">
        <path
          d="M20 44C14 20 28 2 50 2s36 18 30 42q-30 8-60 0z"
          fill={fur}
          stroke={edge}
          strokeWidth={edge ? 3.5 : 0}
        />
        <ellipse cx={50} cy={29} rx={18} ry={17} fill={belly} />
        <ellipse cx={28} cy={42} rx={15} ry={8} fill={paws} />
        <ellipse cx={72} cy={42} rx={15} ry={8} fill={paws} />
      </svg>
      <img className="seesaw-head" src={emojiUrl(id)} alt="" draggable={false} />
      <span className="seesaw-arm left" style={{ background: paws }} />
      <span className="seesaw-arm right" style={{ background: paws }} />
    </span>
  )
}

/** Things on top of each other, five to a pile, from the bottom up: so that five can be seen at once. */
export function Piles({ children }: { children: ReactNode[] }) {
  const piles = Array.from({ length: Math.ceil(children.length / 5) }, (_, pile) => pile * 5)
  return (
    <span className="seesaw-piles">
      {piles.map((from) => (
        <span key={from} className="seesaw-pile">
          {children.slice(from, from + 5)}
        </span>
      ))}
    </span>
  )
}

/** Some more blocks: green, so that they can be told from those of the animals. */
export function BlockPile({ n }: { n: number }) {
  return (
    <Piles>
      {Array.from({ length: n }, (_, i) => (
        <i key={i} className="seesaw-block more" />
      ))}
    </Piles>
  )
}

/** Loose apples in a low crate, four to a row, from the bottom up. */
export function Apples({ n }: { n: number }) {
  return (
    <span className="seesaw-crate">
      <span className="seesaw-apples">
        {Array.from({ length: n }, (_, i) => (
          <img key={i} src={emojiUrl('apple')} alt="" draggable={false} />
        ))}
      </span>
    </span>
  )
}

/** Where the apples are on a bag, as the dots are on a dice. */
const DOTS: Record<number, [number, number][]> = {
  1: [[30, 43]],
  2: [
    [20, 43],
    [40, 43],
  ],
  3: [
    [30, 33],
    [20, 52],
    [40, 52],
  ],
  4: [
    [20, 33],
    [40, 33],
    [20, 53],
    [40, 53],
  ],
  5: [
    [17, 32],
    [43, 32],
    [30, 43],
    [17, 54],
    [43, 54],
  ],
}

/** A paper bag, with as many apples on it as are inside. */
export function AppleBag({ n }: { n: number }) {
  return (
    <svg className="seesaw-bag" viewBox="0 0 60 70" aria-hidden="true">
      <path
        d="M5 17l5-6 5 6 5-6 5 6 5-6 5 6 5-6 5 6 5-6 5 6v46q0 5-5 5H10q-5 0-5-5z"
        fill="#EBC48E"
        stroke="#B98645"
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <path d="M49 13l6 4v46q0 5-5 5h-4z" fill="#D9AC70" />
      {DOTS[n].map(([x, y]) => (
        <image key={`${x},${y}`} href={emojiUrl('apple')} x={x - 9.5} y={y - 9.5} width={19} height={19} />
      ))}
    </svg>
  )
}

/** The colour of each weight, and of its edge. */
const METAL: [string, string][] = [
  ['#F27BA4', '#C24C78'],
  ['#EF5A5A', '#B83239'],
  ['#F0803C', '#BD5517'],
  ['#D9A100', '#A37600'],
  ['#4FA84B', '#317F30'],
  ['#17A08F', '#0A7467'],
  ['#2F8FDB', '#1C68A8'],
  ['#5C6BD6', '#3D49A6'],
  ['#8E5CCB', '#683C9E'],
  ['#4A566E', '#2D374A'],
]

/** A weight with a ring to lift it by. The heavier ones are a little bigger. */
export function IronWeight({ n }: { n: number }) {
  const [paint, edge] = METAL[n - 1]
  return (
    <svg className="seesaw-weight" viewBox="0 0 60 64" aria-hidden="true" style={{ width: `${0.78 + n * 0.022}em` }}>
      <path d="M19 25v-9a11 10 0 0 1 22 0v9" fill="none" stroke={edge} strokeWidth={6.5} />
      <path d="M14 22h32q5 0 6 5l5 28q1 8-7 8H10q-8 0-7-8l5-28q1-5 6-5z" fill={paint} />
      <path d="M4 51h52l1 4q1 8-7 8H10q-8 0-7-8z" fill={edge} opacity={0.45} />
      <path d="M13 28q1-2 3-2h9" fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={3} strokeLinecap="round" />
      <text x={30} y={53} textAnchor="middle" fontSize={n === 10 ? 26 : 30} stroke={edge}>
        {n}
      </text>
    </svg>
  )
}

const PAPER: Record<Wrap, { paper: string; lid: string; edge: string; bow: string }> = {
  stripy: { paper: '#EF5A5A', lid: '#D84349', edge: '#A92B34', bow: '#FFD23F' },
  spotty: { paper: '#2F9BE0', lid: '#1F83C6', edge: '#14629A', bow: '#FF8FB8' },
  starry: { paper: '#8E5CCB', lid: '#7747B4', edge: '#55308A', bow: '#7BD88F' },
}
const STAR = 'M0-6 1.7-1.9 6-1.7 2.7 1.1 3.8 5.4 0 3-3.8 5.4-2.7 1.1-6-1.7-1.7-1.9z'

/** A present: stripes, spots or stars on the paper. The lid comes off when it is opened, and somebody looks out. */
export function PresentBox({ wrap, inside }: { wrap: Wrap; inside?: EmojiId | null }) {
  const { paper, lid, edge, bow } = PAPER[wrap]
  return (
    <span className={`seesaw-present ${inside ? 'open' : ''}`}>
      {inside && (
        <span className="seesaw-surprise">
          <Critter id={inside} />
        </span>
      )}
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M8 27h48v31q0 4-4 4H12q-4 0-4-4z" fill={paper} />
        {wrap === 'stripy' && <path d="M14 27h7v35h-7zM28.500 27h7v35h-7zM43 27h7v35h-7z" fill="#fff" />}
        {wrap === 'spotty' && (
          <g fill="#fff">
            {[
              [17, 35],
              [32, 38],
              [47, 35],
              [24, 47],
              [40, 47],
              [16, 56],
              [32, 56],
              [48, 56],
            ].map(([x, y]) => (
              <circle key={`${x},${y}`} cx={x} cy={y} r={3.7} />
            ))}
          </g>
        )}
        {wrap === 'starry' && (
          <g fill="#FFD94D">
            {[
              [18, 38],
              [46, 37],
              [32, 46],
              [17, 54],
              [47, 54],
            ].map(([x, y]) => (
              <path key={`${x},${y}`} d={STAR} transform={`translate(${x} ${y})`} />
            ))}
          </g>
        )}
        <path d="M8 27h48v31q0 4-4 4H12q-4 0-4-4z" fill="none" stroke={edge} strokeWidth={2.4} />
      </svg>
      <svg className="seesaw-lid" viewBox="0 0 64 64" aria-hidden="true">
        <path
          d="M32 18C20 20 13 14 17 8s13 0 15 10zM32 18c12 2 19-4 15-10s-13 0-15 10z"
          fill={bow}
          stroke={edge}
          strokeWidth={2}
        />
        <rect x={4} y={17} width={56} height={13} rx={4} fill={lid} stroke={edge} strokeWidth={2.4} />
        <circle cx={32} cy={17} r={4} fill={bow} stroke={edge} strokeWidth={2} />
      </svg>
    </span>
  )
}
