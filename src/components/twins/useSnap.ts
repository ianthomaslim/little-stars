/** When everything is found a photo is taken of it for the album: a flash, and off it goes. */
import { useState } from 'react'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import type { JobProps } from '../../lib/task'

const SNAP_MS = 750

/** The round, but before the next job comes the photo. */
export function useSnap(round: JobProps): { snapped: boolean; round: JobProps } {
  const [snapped, setSnapped] = useState(false)
  const later = useLater()
  const onNext = () => {
    setSnapped(true)
    sfx.shutter()
    later(round.onNext, SNAP_MS)
  }
  return { snapped, round: { ...round, onNext } }
}
