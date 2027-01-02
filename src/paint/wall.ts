/**
 * The wall her finished paintings hang on: small copies, kept on this device only.
 * They must never crowd out her progress, which lives in the same small storage: the oldest come down first.
 */

export type Hung = {
  /** The picture itself, as a data URL. */
  src: string
  /** When it was finished. */
  at: number
}

/** What is said there. */
export const WALL_SAY = {
  open: 'These are your pictures! Tap one to see it big.',
  big: 'You painted this!',
}

const KEY = 'little-stars/wall'
/** Two screens of pictures: more than that and she would not find the one she is looking for. */
export const ROOM = 12
/** All of them together, in characters. A browser may give an app no more than 2.5 million. */
export const MAX_CHARS = 700_000
/** The longer side of a kept picture: sharp enough to fill a phone. */
const LONG_SIDE = 680

/** Only whole pictures: a damaged save must not break the page. */
function whole(raw: unknown): Hung[] {
  if (!Array.isArray(raw)) return []
  return (raw as Partial<Hung>[]).filter(
    (one): one is Hung =>
      typeof one?.src === 'string' && /^data:image\/(jpeg|png);base64,/.test(one.src) && Number.isFinite(one.at),
  )
}

/** The newest first. */
export function loadWall(): Hung[] {
  try {
    return whole(JSON.parse(localStorage.getItem(KEY) ?? 'null'))
  } catch {
    return []
  }
}

/** As many of the newest as there is room for. */
export function whatFits(all: readonly Hung[], room = ROOM, chars = MAX_CHARS): Hung[] {
  let left = chars
  const kept: Hung[] = []
  for (const one of all.slice(0, room)) {
    left -= one.src.length + 40
    if (left < 0) break
    kept.push(one)
  }
  return kept
}

/** Hangs a picture up. When the device has no room left, older ones make way; without any room nothing is kept. */
export function hangUp(one: Hung): void {
  let all = whatFits([one, ...loadWall()])
  while (all.length > 0) {
    try {
      localStorage.setItem(KEY, JSON.stringify(all))
      return
    } catch {
      all = all.slice(0, -1)
    }
  }
}

/**
 * Writes something that matters more than the wall: where the device has no room for it, the oldest paintings come
 * down one by one. False when it could not be written even so.
 */
export function makeRoomFor(write: () => void): boolean {
  for (;;) {
    try {
      write()
      return true
    } catch {
      const left = loadWall().slice(0, -1)
      try {
        if (left.length > 0) localStorage.setItem(KEY, JSON.stringify(left))
        else if (localStorage.getItem(KEY) !== null) localStorage.removeItem(KEY)
        else return false
      } catch {
        return false
      }
    }
  }
}

export function clearWall(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Nothing to clear.
  }
}

/** A smaller copy of a finished painting, on white paper. */
async function smaller(picture: string): Promise<string> {
  const image = new Image()
  image.src = picture
  await image.decode()
  const scale = Math.min(1, LONG_SIDE / Math.max(image.naturalWidth, image.naturalHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.naturalWidth * scale)
  canvas.height = Math.round(image.naturalHeight * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.8)
}

/** Keeps a painting she has just finished. It is a nicety: when it does not work, nothing is said about it. */
export async function keepPicture(picture: string, at: number): Promise<void> {
  try {
    const src = await smaller(picture)
    if (src) hangUp({ src, at })
  } catch {
    // The picture could not be read: the wall stays as it was.
  }
}
