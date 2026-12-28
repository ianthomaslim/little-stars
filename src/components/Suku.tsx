/** Bahasa Indonesia as it is read here, syllable by syllable, each second one in a colour of its own: ba-ju. */
import type { CSSProperties } from 'react'
import { written, type Kata } from '../data/bahasa'
import { Look } from './Look'

/** A word with its syllables in turns of two colours. With `only`, that syllable stands out and the rest step back. */
export function KataText({ word, only, className }: { word: Kata; only?: string; className?: string }) {
  const at = only === undefined ? -1 : word.suku.indexOf(only)
  return (
    <span className={`kata ${only === undefined ? '' : 'pointing'} ${className ?? ''}`}>
      {word.suku.map((suku, i) => (
        <span key={i} className={i === at ? 'this' : i % 2 === 1 ? 'odd' : undefined}>
          {written(suku)}
          {word.dash === i + 1 && '-'}
        </span>
      ))}
    </span>
  )
}

const lettersOf = (text: string) => ({ '--letters': text.length }) as CSSProperties

/** A syllable she has not met: big, with a word that has it. A tap says it again. */
export function MeetSuku({ suku, example, onHear }: { suku: string; example?: Kata; onHear: () => void }) {
  return (
    <button className="zh-meet suku-meet" onClick={onHear} aria-label={written(suku)}>
      <b style={lettersOf(written(suku))}>{written(suku)}</b>
      {example && (
        <span className="suku-example" style={lettersOf(example.written)}>
          <Look look={example.look} className="suku-example-look" />
          <KataText word={example} only={suku} />
        </span>
      )}
    </button>
  )
}
