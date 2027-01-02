/**
 * Keeps the painting in progress on this device, and the pictures that are
 * only partly coloured, so that leaving the game by accident (or closing the
 * app) does not lose them.
 */
import { EMOJI_IDS, type EmojiId } from '../data/emoji'
import { COLOR_IDS, type ColorId } from '../data/shapes'
import type { Op } from './ink'

export type Painting = {
  /** Page size in page units (the short side is 100). */
  w: number
  h: number
  ops: Op[]
}

const KEY = 'little-stars/painting'
/** Past this size a painting is no longer stored: it would crowd out everything else the app remembers. */
const MAX_CHARS = 1_500_000

const plain = new Set<string>(COLOR_IDS)
const colours = new Set<string>([...COLOR_IDS, 'rainbow'])
const stickers = new Set<string>(EMOJI_IDS)

function num(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function points(value: unknown): value is number[] {
  return Array.isArray(value) && value.length >= 2 && value.length % 2 === 0 && value.every(num)
}

/** Keeps only steps that are whole and make sense, so a damaged save can never break the game. */
export function cleanOps(raw: unknown): Op[] {
  if (!Array.isArray(raw)) return []
  const ops: Op[] = []
  for (const item of raw as Record<string, unknown>[]) {
    if (!item || typeof item !== 'object') continue
    if (item.t === 's' && typeof item.c === 'string' && colours.has(item.c) && num(item.w) && points(item.p)) {
      ops.push({ t: 's', c: item.c as Extract<Op, { t: 's' }>['c'], w: item.w, p: item.p })
    } else if (item.t === 'e' && num(item.w) && points(item.p)) {
      ops.push({ t: 'e', w: item.w, p: item.p })
    } else if (
      item.t === 'm' &&
      typeof item.id === 'string' &&
      stickers.has(item.id) &&
      num(item.x) &&
      num(item.y) &&
      num(item.s)
    ) {
      ops.push({ t: 'm', id: item.id as EmojiId, x: item.x, y: item.y, s: item.s })
    } else if (item.t === 'f' && typeof item.c === 'string' && plain.has(item.c) && num(item.x) && num(item.y)) {
      ops.push({ t: 'f', c: item.c as ColorId, x: item.x, y: item.y })
    }
  }
  return ops
}

export function loadPainting(): Painting | null {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Painting> | null
    if (!raw || !num(raw.w) || !num(raw.h) || raw.w < 50 || raw.h < 50 || raw.w > 400 || raw.h > 400) return null
    const ops = cleanOps(raw.ops)
    return ops.length > 0 ? { w: raw.w, h: raw.h, ops } : null
  } catch {
    return null
  }
}

export function savePainting(painting: Painting): void {
  try {
    if (painting.ops.length === 0) {
      localStorage.removeItem(KEY)
      return
    }
    const text = JSON.stringify(painting)
    if (text.length <= MAX_CHARS) localStorage.setItem(KEY, text)
  } catch {
    // Storage is full or switched off: the painting simply is not kept.
  }
}

export function clearPainting(): void {
  forget(KEY)
}

/** The pictures she has begun to colour. */
export function clearPictures(): void {
  forget(PICTURES_KEY)
}

function forget(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    // Nothing to clear.
  }
}

/**
 * A picture to colour that is not finished: what was painted over it, and the colour of each part. One that she is
 * still drawing with Twinkle also has the step it has come to.
 */
export type Picture = { page: string; ops: Op[]; fills: (ColorId | null)[]; step?: number }

const PICTURES_KEY = 'little-stars/pictures'
/** The ones she worked on last. */
const PICTURES_KEPT = 4
/** All of them together; the oldest go first. */
const PICTURES_MAX_CHARS = 800_000

const begun = ({ ops, fills }: Picture) => ops.length > 0 || fills.some((c) => c !== null)

export function cleanPictures(raw: unknown): Picture[] {
  if (!Array.isArray(raw)) return []
  return (raw as Partial<Picture>[])
    .filter((item) => item && typeof item.page === 'string' && Array.isArray(item.fills))
    .map(({ page, ops, fills, step }) => ({
      page: page!,
      ops: cleanOps(ops),
      fills: fills!.map((c) => (typeof c === 'string' && plain.has(c) ? c : null)),
      ...(num(step) && step >= 0 ? { step: Math.floor(step) } : {}),
    }))
    .filter(begun)
}

/** The pictures she has begun, the latest first. */
export function loadPictures(): Picture[] {
  try {
    return cleanPictures(JSON.parse(localStorage.getItem(PICTURES_KEY) ?? 'null'))
  } catch {
    return []
  }
}

/** Keeps this picture as it is now. One that is empty again, or finished, is let go. */
export function savePicture(picture: Picture, finished = false): void {
  const others = loadPictures().filter(({ page }) => page !== picture.page)
  const all = (finished || !begun(picture) ? others : [picture, ...others]).slice(0, PICTURES_KEPT)
  try {
    while (all.length > 0 && JSON.stringify(all).length > PICTURES_MAX_CHARS) all.pop()
    if (all.length > 0) localStorage.setItem(PICTURES_KEY, JSON.stringify(all))
    else localStorage.removeItem(PICTURES_KEY)
  } catch {
    // Storage is full or switched off: the picture simply is not kept.
  }
}
