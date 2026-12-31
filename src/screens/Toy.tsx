/** One toy, out of the box. When it is put back, the box is there again, or a break if it is time for one. */
import { useEffect } from 'react'
import type { ToyId } from '../data/toys'
import { goInstead } from '../lib/router'
import { breakDue } from '../lib/session'
import { stopSpeaking } from '../lib/speech'
import { FireworksToy } from '../toys/FireworksToy'
import { MirrorToy } from '../toys/MirrorToy'

type Props = {
  toy: ToyId
  /** Called instead of going back when the play timer has run out. */
  onBreak: () => void
}

const PARTS = {
  fireworks: FireworksToy,
  mirror: MirrorToy,
} satisfies Record<ToyId, unknown>

export function Toy({ toy, onBreak }: Props) {
  // The device's own Back button leaves too, and what was being said must not go on over the next screen.
  useEffect(() => stopSpeaking, [])
  const back = () => {
    stopSpeaking()
    if (breakDue()) onBreak()
    else goInstead('/toys')
  }
  const Part = PARTS[toy]
  return <Part onBack={back} />
}
