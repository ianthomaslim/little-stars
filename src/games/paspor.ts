/** Her passport: everything that she has found or brought home on the islands, kept on this device. */
import { HARTA_IDS, WARGA_IDS, type Muatan } from '../data/nusantara'
import { keepToy, loadToy } from '../toys/keep'

const ALL: readonly string[] = [...WARGA_IDS, ...HARTA_IDS]
const isMuatan = (one: unknown): one is Muatan => ALL.includes(one as string)

export function loadPaspor(): Set<Muatan> {
  const kept = loadToy('pulau')
  return new Set(Array.isArray(kept) ? kept.filter(isMuatan) : [])
}

/** Adds what was found in a round, and says which of it is new. */
export function stampPaspor(found: readonly Muatan[]): { all: Set<Muatan>; fresh: Muatan[] } {
  const all = loadPaspor()
  const fresh = [...new Set(found)].filter((one) => !all.has(one))
  fresh.forEach((one) => all.add(one))
  if (fresh.length > 0) keepToy('pulau', [...all])
  return { all, fresh }
}
