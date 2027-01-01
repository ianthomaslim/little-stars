/** The experiments of this round, for the photos of them on the wall. Filled in by the screen, and read by the room. */
import { createContext } from 'react'
import type { Task } from '../games/lab'

export const Album = createContext<readonly Task[]>([])
