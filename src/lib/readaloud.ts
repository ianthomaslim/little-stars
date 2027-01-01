/**
 * The books read aloud. Every line of a book has a recording of its own, in the voice of whoever says it, and for each
 * word the moment it begins, so that the words light up one after the other. Every word of all the books has one too:
 * cut out of a line, a word that she taps would sound chopped.
 */
import { latest, letGo, recordedOn, soundIn } from './recorded'
import { audio, awake, heard } from './sfx'

/** Of every line: a sign for what was read, how many bytes it has, and when each word begins and the last one ends. */
type Notes = {
  books: Record<string, [sign: string, bytes: number, ...at: number[]][]>
  /** The words of all the books of a language. */
  words: Record<string, [word: string, bytes: number][]>
}
/** The words have files of their own beside those of the books: words-en, words-id. */
const WORDS = 'words-'

const HERE = import.meta.env.MODE !== 'single'
const files: Record<string, string> = HERE
  ? import.meta.glob<string>('../assets/books/*.bin', { eager: true, query: '?url', import: 'default' })
  : {}

type Voice = { bytes: Uint8Array; lines: { from: number; to: number; at: number[] }[] }

let notes: Promise<Notes | null> | null = null
function readNotes(): Promise<Notes | null> {
  notes ??= (HERE ? import('../assets/books/notes.json') : Promise.reject(new Error('none')))
    .then((file) => file.default as unknown as Notes)
    .catch(() => {
      notes = null
      return null
    })
  return notes
}

const voices = new Map<string, Promise<Voice | null>>()
const FILES_KEPT = 4

async function fetchVoice(id: string): Promise<Voice | null> {
  const url = files[`../assets/books/${id}.bin`]
  if (!url) return null
  const [all, response] = await Promise.all([readNotes(), fetch(url)])
  const mine: [string, number, ...number[]][] | undefined = id.startsWith(WORDS)
    ? all?.words[id.slice(WORDS.length)]
    : all?.books[id]
  if (!mine || !response.ok) return null
  let from = 0
  return {
    bytes: new Uint8Array(await response.arrayBuffer()),
    lines: mine.map(([, bytes, ...at]) => ({ from, to: (from += bytes), at: at.map((time) => time / 100) })),
  }
}

function voiceOf(id: string): Promise<Voice | null> {
  const known = latest(voices, id)
  if (known) return known
  const made = fetchVoice(id).catch(() => null)
  voices.set(id, made)
  void made.then((voice) => {
    // No connection on the very first visit: it is tried again.
    if (!voice) voices.delete(id)
  })
  letGo(voices, FILES_KEPT)
  return made
}

const sounds = new Map<string, Promise<AudioBuffer | null>>()
const LINES_KEPT = 12

function soundOf(ctx: AudioContext, id: string, line: number): Promise<AudioBuffer | null> {
  const name = `${id} ${line}`
  const known = latest(sounds, name)
  if (known) return known
  const made = voiceOf(id).then((voice) => {
    const place = voice?.lines[line]
    return place ? soundIn(ctx, voice.bytes, place.from, place.to) : null
  })
  sounds.set(name, made)
  void made.then((sound) => {
    if (!sound) sounds.delete(name)
  })
  letGo(sounds, LINES_KEPT)
  return made
}

/** Gets some lines ready, so that the next page begins without a wait. */
export function prepareLines(id: string, from: number, count: number): void {
  const ctx = recordedOn() ? audio() : null
  if (!ctx) return
  for (let line = from; line < from + count; line++) void soundOf(ctx, id, line)
}

let playing: AudioBufferSourceNode | null = null

export function stopReading(): void {
  try {
    playing?.stop()
  } catch {
    // It was over already.
  }
  playing = null
}

const WAIT_MS = 6000

/**
 * Plays one recording of a file. False when it is not to be had, before anything is heard; otherwise true, once it has
 * been heard or cut short.
 */
async function play(
  id: string,
  line: number,
  current: () => boolean,
  begun?: (ctx: AudioContext, begins: number, at: number[]) => void,
): Promise<boolean> {
  const ctx = recordedOn() ? audio() : null
  if (!ctx || ctx.state === 'closed') return false
  try {
    await awake(ctx)
    const late = new Promise<null>((resolve) => setTimeout(() => resolve(null), WAIT_MS))
    const [voice, sound] = (await Promise.race([Promise.all([voiceOf(id), soundOf(ctx, id, line)]), late])) ?? []
    if (!current()) return true
    if (!voice || !sound || ctx.state !== 'running') return false
    stopReading()
    const source = ctx.createBufferSource()
    source.buffer = sound
    source.connect(ctx.destination)
    const begins = ctx.currentTime + 0.03
    source.start(begins)
    playing = source
    begun?.(ctx, begins, voice.lines[line].at)
    await heard(ctx, begins + sound.duration, current)
    return true
  } catch {
    return false
  }
}

/** Reads a line of a book. `onWord` hears which word it is at. */
export const readLine = (
  id: string,
  line: number,
  current: () => boolean,
  onWord: (word: number) => void,
): Promise<boolean> => play(id, line, current, (ctx, begins, at) => follow(ctx, begins, at, current, onWord))

/** Reads a word by itself: "fish", in small letters. */
export async function readWord(lang: string, word: string, current: () => boolean): Promise<boolean> {
  const at = recordedOn() ? (await readNotes())?.words[lang]?.findIndex(([one]) => one === word) : undefined
  return at !== undefined && at >= 0 && play(WORDS + lang, at, current)
}

/** Lights the words as they are heard, which with some headphones is a little after they are played. */
function follow(
  ctx: AudioContext,
  begins: number,
  at: number[],
  current: () => boolean,
  onWord: (word: number) => void,
) {
  let shown = -1
  const look = () => {
    if (!current()) return
    const time = ctx.currentTime - begins - (ctx.outputLatency || ctx.baseLatency || 0)
    let word = shown
    while (word + 1 < at.length - 1 && at[word + 1] <= time + 0.02) word++
    if (word !== shown) onWord((shown = word))
    if (time < at[at.length - 1]) requestAnimationFrame(look)
  }
  look()
}
