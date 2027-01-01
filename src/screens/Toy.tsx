/** One toy, out of the box. When it is put back, the box is there again, or a break if it is time for one. */
import { useEffect } from 'react'
import type { ToyId } from '../data/toys'
import { goInstead } from '../lib/router'
import { breakDue } from '../lib/session'
import { stopSpeaking } from '../lib/speech'
import { BandToy } from '../toys/BandToy'
import { BooksToy } from '../toys/BooksToy'
import { FireworksToy } from '../toys/FireworksToy'
import { HouseToy } from '../toys/HouseToy'
import { KitchenToy } from '../toys/KitchenToy'
import { MirrorToy } from '../toys/MirrorToy'
import { TankToy } from '../toys/TankToy'

type Props = {
  toy: ToyId
  /** Called instead of going back when the play timer has run out. */
  onBreak: () => void
}

const PARTS = {
  books: BooksToy,
  house: HouseToy,
  fireworks: FireworksToy,
  mirror: MirrorToy,
  band: BandToy,
  kitchen: KitchenToy,
  tank: TankToy,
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
