/** Her own drum. It sounds the moment she touches it, with one finger or with several. */
import type { KeyboardEvent, PointerEvent } from 'react'
import { Hand } from '../Hand'
import { DrumArt } from './Jungle'

type Props = {
  hits: number
  /** It is her turn. */
  awake: boolean
  hand: boolean
  /** With the time of the touch, which is exact even when the screen is busy. */
  onHit: (at: number) => void
}

export function HerDrum({ hits, awake, hand, onHit }: Props) {
  const down = (event: PointerEvent) => {
    event.preventDefault()
    onHit(event.timeStamp)
  }
  const key = (event: KeyboardEvent) => {
    if (event.repeat || (event.key !== ' ' && event.key !== 'Enter')) return
    event.preventDefault()
    onHit(event.timeStamp)
  }
  return (
    <button
      className={`drums-mine ${awake ? 'awake' : ''}`}
      onPointerDown={down}
      onKeyDown={key}
      onContextMenu={(event) => event.preventDefault()}
      aria-label="Your drum"
    >
      <DrumArt hits={hits} big />
      {hand && <Hand className="drums-pointer" />}
    </button>
  )
}
