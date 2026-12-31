/**
 * What she has made with a toy, kept on this device so that it is there again the next time. Each toy has a place
 * of its own in the storage, apart from her progress, and must never crowd that out: what is too big is not kept.
 */
import { TOY_IDS, type ToyId } from '../data/toys'

const keyOf = (toy: ToyId) => `little-stars/toy/${toy}`
/** In characters. All that a browser gives an app may be 2.5 million, for paintings and progress too. */
const ROOM = 250_000

/** What was kept, as it is found: the toy looks for itself whether it makes sense. */
export function loadToy(toy: ToyId): unknown {
  try {
    return JSON.parse(localStorage.getItem(keyOf(toy)) ?? 'null')
  } catch {
    return null
  }
}

export function keepToy(toy: ToyId, made: unknown): void {
  try {
    const text = JSON.stringify(made)
    if (text.length <= ROOM) localStorage.setItem(keyOf(toy), text)
  } catch {
    // Storage is full or switched off: it is simply not kept.
  }
}

/** For the grown-up who starts everything afresh. */
export function clearToys(): void {
  for (const toy of TOY_IDS) {
    try {
      localStorage.removeItem(keyOf(toy))
    } catch {
      // Nothing to clear.
    }
  }
}
