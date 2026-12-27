/**
 * Keeps the painting in progress on this device, so that leaving the game by
 * accident (or closing the app) does not lose it.
 */
import { EMOJI_IDS, type EmojiId } from '../data/emoji'
import { COLOR_IDS } from '../data/shapes'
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
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Nothing to clear.
  }
}
