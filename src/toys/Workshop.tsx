/** Where a fish is made: the fish in the middle, and what there is to choose from in four boxes. */
import { useState, type ReactNode } from 'react'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import { useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { useSay } from '../lib/talk'
import { BODIES, EXTRAS, EYES, PAINTS, PATTERNS, TAILS, type Fish } from './fish'
import { ExtraArt, EyeArt, FinArt, FishArt, LooksArt, PaintArt, SwatchArt } from './FishArt'
import { BODY_NAMES, EXTRA_NAMES, EYE_NAMES, PAINT_NAMES, PATTERN_NAMES, TAIL_NAMES, TANK_SAYS } from './words'

const BOXES = ['shape', 'colours', 'pattern', 'face'] as const
type Box = (typeof BOXES)[number]
const BOX_NAMES: Record<Box, string> = { shape: 'Shape', colours: 'Colours', pattern: 'Pattern', face: 'Face' }

type Props = {
  fish: Fish
  /** True for one that swims in the tank already. */
  known: boolean
  onChange: (fish: Fish) => void
  /** The name that comes after this one. */
  onRename: () => string
  onSurprise: () => Fish
  onBack: () => void
  onDone: () => void
}

export function Workshop({ fish, known, onChange, onRename, onSurprise, onBack, onDone }: Props) {
  const [box, setBox] = useState<Box>('shape')
  /** Counts the changes: each makes the fish jump. */
  const [jump, setJump] = useState(0)
  const { say, talking, caption } = useSay()
  const ask = known ? TANK_SAYS.change : TANK_SAYS.make
  useMount(() => {
    void say(ask)
  })

  const change = (what: Partial<Fish>, words: string) => {
    unlockAudio()
    sfx.pop()
    onChange({ ...fish, ...what })
    setJump(jump + 1)
    void say(words)
  }

  const row = <T extends string>(
    key: 'body' | 'tail' | 'colour' | 'second' | 'pattern' | 'eyes' | 'extra',
    list: readonly T[],
    names: Record<T, string>,
    art: (one: T) => ReactNode,
    note = '',
  ) => (
    <div className={`tank-row ${key}`} role="group">
      {list.map((one) => (
        <button
          key={one}
          className={`tank-pick ${fish[key] === one ? 'on' : ''}`}
          onClick={() => change({ [key]: one }, names[one])}
          aria-label={`${note}${names[one]}`}
          aria-pressed={fish[key] === one}
        >
          {art(one)}
        </button>
      ))}
    </div>
  )

  return (
    <div className="screen tank-shopfloor">
      <TopBar
        back
        onHome={onBack}
        prompt={ask}
        caption={caption}
        talking={talking}
        onReplay={() => {
          unlockAudio()
          void say(ask)
        }}
      />
      <main className="tank-stage">
        <i className="tank-ray" />
        <i className="tank-ray two" />
        <div key={jump} className={`tank-model ${jump ? 'jump' : ''}`}>
          <FishArt fish={fish} />
        </div>
        <button
          className="tank-dice"
          onClick={() => {
            unlockAudio()
            sfx.star()
            onChange(onSurprise())
            setJump(jump + 1)
          }}
          aria-label="Surprise me"
        >
          <img src={emojiUrl('dice')} alt="" draggable={false} />
        </button>
        <button
          className="tank-name"
          onClick={() => {
            const name = onRename()
            change({ name }, `${name}!`)
          }}
          aria-label={`${fish.name}. Another name`}
        >
          {fish.name}
        </button>
        <button
          className="tank-done"
          onClick={() => {
            unlockAudio()
            onDone()
          }}
          aria-label="Into the tank"
        >
          <Icon name="check" />
        </button>
      </main>
      <div className="tank-choices">
        <div className="tank-boxes" role="group" aria-label="What to choose">
          {BOXES.map((one) => (
            <button
              key={one}
              className={`tank-box ${box === one ? 'on' : ''}`}
              onClick={() => {
                unlockAudio()
                sfx.tap()
                setBox(one)
              }}
              aria-label={BOX_NAMES[one]}
              aria-pressed={box === one}
            >
              <BoxArt box={one} fish={fish} />
            </button>
          ))}
        </div>
        <div className={`tank-lot ${box}`} key={box}>
          {box === 'shape' && (
            <>
              {row('body', BODIES, BODY_NAMES, (body) => (
                <FishArt fish={{ ...fish, body, extra: 'none' }} />
              ))}
              {row('tail', TAILS, TAIL_NAMES, (tail) => (
                <FinArt tail={tail} paint={fish.second} />
              ))}
            </>
          )}
          {box === 'colours' && (
            <>
              {row('colour', PAINTS, PAINT_NAMES, (paint) => (
                <PaintArt paint={paint} />
              ))}
              {row(
                'second',
                PAINTS,
                PAINT_NAMES,
                (paint) => (
                  <FinArt paint={paint} tail={fish.tail} />
                ),
                'Fins: ',
              )}
            </>
          )}
          {box === 'pattern' &&
            row('pattern', PATTERNS, PATTERN_NAMES, (pattern) => (
              <SwatchArt pattern={pattern} colour={fish.colour} second={fish.second} />
            ))}
          {box === 'face' && (
            <>
              {row('eyes', EYES, EYE_NAMES, (eyes) => (
                <LooksArt eyes={eyes} paint={fish.colour} />
              ))}
              {row('extra', EXTRAS, EXTRA_NAMES, (extra) => (
                <WornArt extra={extra} />
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function WornArt({ extra }: { extra: Fish['extra'] }) {
  const views = {
    none: '-20 -20 40 40',
    crown: '-20 -28 40 38',
    bow: '-20 -24 40 40',
    partyhat: '-21 -33 42 42',
    glasses: '-42 -28 60 56',
    moustache: '-28 -16 46 32',
    lamp: '-8 -32 48 42',
    flower: '-18 -24 36 36',
  }
  return (
    <svg viewBox={views[extra]} aria-hidden="true">
      {extra === 'none' ? (
        <circle r={14} fill="none" stroke="#9aa3bd" strokeWidth={3} strokeDasharray="5 5" />
      ) : (
        <ExtraArt extra={extra} />
      )}
    </svg>
  )
}

function BoxArt({ box, fish }: { box: Box; fish: Fish }) {
  if (box === 'shape')
    return (
      <FishArt fish={{ ...fish, colour: 'white', second: 'white', pattern: 'plain', eyes: 'round', extra: 'none' }} />
    )
  if (box === 'pattern') return <SwatchArt pattern="stripes" colour="white" second="blue" />
  return (
    <svg viewBox="-20 -20 40 40" aria-hidden="true">
      {box === 'colours' ? (
        <>
          <circle cx={-6} cy={-6} r={9} fill="#ff6b63" />
          <circle cx={7} cy={-3} r={9} fill="#ffd94d" />
          <circle cx={0} cy={8} r={9} fill="#5aa2ff" />
        </>
      ) : (
        <>
          <circle r={18} fill="#ffb52e" />
          <EyeArt eyes="lashes" x={-7} y={-2} r={6} />
          <EyeArt eyes="lashes" x={7} y={-2} r={6} />
          <path d="M-6 8q6 6 12 0" fill="none" stroke="#2f2b45" strokeWidth={2.6} strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}
