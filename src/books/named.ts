/** One of the books has the child herself in it. Her name is not in the book: it says {name}, and that is filled in here. */
import { getState, PLAYER_NAME, playerName } from '../lib/store'
import { NAME } from './book'

export const named = (text: string): string => text.replaceAll(NAME, playerName(getState()))

/** The recordings know one name only. With another one typed in, the device's voice reads what has the name in it. */
export const wasRead = (text: string): boolean => !text.includes(NAME) || playerName(getState()) === PLAYER_NAME
