/**
 * A copy of the progress in a file, for a new device or for the day this one
 * is lost. There is no server: a grown-up saves the file somewhere, and
 * chooses it again to bring the progress back.
 *
 * It is a .txt file because phones let a page share those. The first lines
 * tell whoever finds it what it is; the progress is the line after them.
 */
import { makeRoomFor } from '../paint/wall'
import { getState, normalise, roundsPlayed, setState, type Save } from './store'

export type Copy = {
  /** When it was saved (ms since epoch). */
  at: number
  save: Save
}

const MARK = 'little-stars-progress'
/** What was on this device before a copy was brought back or the progress was cleared. */
const BEFORE_KEY = 'little-stars/before'

export const dayOf = (at: number): string =>
  new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

export const momentOf = (at: number): string =>
  `${dayOf(at)}, ${new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`

const some = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`

/** "43 rounds, 180 stars, 31 stickers" */
export const inWords = (save: Save): string =>
  [
    some(roundsPlayed(save), 'round', 'rounds'),
    some(save.stars, 'star', 'stars'),
    some(save.stickers.length, 'sticker', 'stickers'),
  ].join(', ')

export function fileNameFor(at: number): string {
  const day = new Date(at)
  const two = (n: number) => String(n).padStart(2, '0')
  return `little-stars-${day.getFullYear()}-${two(day.getMonth() + 1)}-${two(day.getDate())}.txt`
}

export function writeCopy(save: Save, at: number): string {
  return [
    `Little Stars: progress on ${dayOf(at)} (${inWords(save)}).`,
    'Keep this file as it is. To bring the progress back, open the app, go to the grown-ups\' area, "Keep a copy", and choose this file.',
    '',
    JSON.stringify({ [MARK]: 1, app: __APP_VERSION__, at, save }),
    '',
  ].join('\n')
}

/** other: not one of these files. damaged: one that cannot be read. newer: written by a later version of the app. */
export type Unreadable = 'other' | 'damaged' | 'newer'

/** True when version `a` ("1.12.0") comes after `b`. */
function isLater(a: string, b: string): boolean {
  const [x, y] = [a, b].map((version) => version.split('.').map(Number))
  const at = x.findIndex((n, i) => n !== y[i])
  return at >= 0 && x[at] > y[at]
}

export function readCopy(text: string, app: string = __APP_VERSION__): Copy | Unreadable {
  if (!text.includes(MARK)) return 'other'
  try {
    const raw = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)) as Record<string, unknown>
    if (typeof raw.app !== 'string' || typeof raw.at !== 'number' || !Number.isFinite(raw.at)) return 'damaged'
    if (!raw.save || typeof raw.save !== 'object') return 'damaged'
    // A later version may know games that this one would leave out without a word.
    if (isLater(raw.app, app)) return 'newer'
    return { at: raw.at, save: normalise(raw.save) }
  } catch {
    return 'damaged'
  }
}

// ---------------------------------------------------------------- bringing it back

/** The last few are kept: choosing the wrong copy twice must not lose what was here at first. */
const ASIDES = 3

/** What was put aside, the latest first, where there is anything in it worth having back. */
export function asides(): Copy[] {
  try {
    const raw = JSON.parse(localStorage.getItem(BEFORE_KEY) ?? '[]') as unknown
    if (!Array.isArray(raw)) return []
    return (raw as (Partial<Copy> | null)[])
      .flatMap((one) => (one && typeof one.at === 'number' ? [{ at: one.at, save: normalise(one.save) }] : []))
      .filter(({ save }) => roundsPlayed(save) > 0)
  } catch {
    return []
  }
}

/** False when the storage is full or blocked: there is no way back then. */
const keepAsides = (list: Copy[]): boolean =>
  makeRoomFor(() => localStorage.setItem(BEFORE_KEY, JSON.stringify(list.slice(0, ASIDES))))

/** Puts what is here now aside, so that it can be had back. False when there is no room for that. */
export function setAside(now: number): boolean {
  return roundsPlayed(getState()) === 0 || keepAsides([{ at: now, save: getState() }, ...asides()])
}

/**
 * Puts a copy in the place of what is on this device. How the device sounds
 * (its voice, and whether that is on) stays as it is here. False, and nothing done, when what is here now could not be
 * put aside.
 */
export function bringBack(copy: Copy, now: number): boolean {
  if (!setAside(now)) return false
  setState((here) => ({
    ...copy.save,
    // A name or a birthday that is not in the copy stays as it was typed in here.
    profile: {
      name: copy.save.profile.name.trim() ? copy.save.profile.name : here.profile.name,
      birthday: copy.save.profile.birthday || here.profile.birthday,
    },
    settings: {
      ...copy.save.settings,
      voice: here.settings.voice,
      sfx: here.settings.sfx,
      recorded: here.settings.recorded,
      voiceName: here.settings.voiceName,
    },
    copied: { at: copy.at, rounds: roundsPlayed(copy.save) },
  }))
  return true
}

/** Goes back to something that was put aside. What is here now is put aside instead, so this can be undone as well. */
export function changeBack(to: Copy, now: number): void {
  keepAsides(asides().filter((one) => one.at !== to.at))
  setAside(now)
  setState(() => to.save)
}

// ---------------------------------------------------------------- the file

export type Way = 'share' | 'download'

const fileOf = (at: number): File => new File([writeCopy(getState(), at)], fileNameFor(at), { type: 'text/plain' })

/** Whether this device can pass a file on to another app (email, chat, a cloud drive). */
export function canPassOn(): boolean {
  try {
    return navigator.canShare?.({ files: [new File(['x'], 'x.txt', { type: 'text/plain' })] }) ?? false
  } catch {
    return false
  }
}

/**
 * Hands the copy to a grown-up. Resolves with false when they closed the
 * share sheet without choosing anything: then there is no copy.
 */
export async function saveCopy(way: Way, at: number): Promise<boolean> {
  const file = fileOf(at)
  if (way === 'share') {
    try {
      // Only the file: with a title, some phones save that as a second file.
      await navigator.share({ files: [file] })
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return false
      download(file)
    }
  } else {
    download(file)
  }
  setState((s) => ({ ...s, copied: { at, rounds: roundsPlayed(s) } }))
  return true
}

function download(file: File): void {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
