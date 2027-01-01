/**
 * Where her films are kept: in the storage of the browser on this device, which has room for a voice. They are never
 * sent anywhere. The newest few are kept, and the oldest makes room. Where a browser has no such storage they are
 * there until the app is closed.
 */
import { cleanFilm, type Film } from './theatre'

const NAME = 'little-stars'
const SHELF = 'films'
/** One shelf full. */
export const KEPT = 6

let loose: Film[] = []

function opened(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      const asked = indexedDB.open(NAME, 1)
      asked.onupgradeneeded = () => asked.result.createObjectStore(SHELF, { keyPath: 'id' })
      asked.onsuccess = () => resolve(asked.result)
      asked.onerror = asked.onblocked = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

/** Does something with the shelf, and waits until it is done. */
async function shelf<T>(how: IDBTransactionMode, act: (store: IDBObjectStore) => IDBRequest<T>): Promise<T | null> {
  const db = await opened()
  if (!db) return null
  return new Promise((resolve) => {
    try {
      const deal = db.transaction(SHELF, how)
      const asked = act(deal.objectStore(SHELF))
      deal.oncomplete = () => {
        db.close()
        resolve(asked.result)
      }
      deal.onerror = deal.onabort = () => {
        db.close()
        resolve(null)
      }
    } catch {
      db.close()
      resolve(null)
    }
  })
}

/** The newest first. */
export async function loadFilms(): Promise<Film[]> {
  const kept = await shelf<unknown[]>('readonly', (store) => store.getAll())
  const films = (kept ?? loose).map(cleanFilm).filter((film) => film !== null)
  return films.sort((a, b) => b.id - a.id).slice(0, KEPT)
}

export async function keepFilm(film: Film): Promise<void> {
  loose = [film, ...loose].slice(0, KEPT)
  await shelf('readwrite', (store) => store.put(film))
  const ids = (await shelf<IDBValidKey[]>('readonly', (store) => store.getAllKeys())) ?? []
  const old = ids.filter((id) => typeof id === 'number').sort((a, b) => b - a)
  for (const id of old.slice(KEPT)) await shelf('readwrite', (store) => store.delete(id))
}

/** For the grown-up who starts everything afresh. */
export function clearFilms(): void {
  loose = []
  if (typeof indexedDB !== 'undefined') void shelf('readwrite', (store) => store.clear())
}
