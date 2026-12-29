/**
 * The recorded voice, for what a device's own voice cannot say: "sss" and
 * "mmm" rather than "ess" and "em". Short recordings are played one after
 * another, with pauses between them, so "c... a... t... cat" is four of them.
 *
 * They go out through the same sound system as the effects. Like `speak`,
 * playing always settles, so no game can get stuck on a recording.
 */
import { SENTENCES, soundOf } from './recorded'
import { audio, awake } from './sfx'
import { stopSpeaking } from './speech'
import { getState } from './store'

/**
 * Recordings by name, and pauses in milliseconds. A pause below zero runs two recordings into each other. What has
 * spaces in it is no name but a sentence, one of those that were read out whole: "I spy something that rhymes with cat."
 */
export type Line = readonly (string | number)[]

export const isSentence = (part: Line[number]): part is string => typeof part === 'string' && part.includes(' ')

/** A sentence for a line, or the recordings that say about the same where there are no sentences: the app in one file. */
export const sentence = (text: string, instead: Line): Line => (SENTENCES ? [text] : instead)

const urls = import.meta.glob<string>('../assets/voice/*.mp3', { eager: true, query: '?url', import: 'default' })
const urlOf: Record<string, string> = {}
for (const [path, url] of Object.entries(urls)) {
  urlOf[path.slice(path.lastIndexOf('/') + 1, -'.mp3'.length)] = url
}

export const hasClip = (name: string): boolean => name in urlOf
export const clipNames = (): string[] => Object.keys(urlOf)

/** The recordings decoded so far. A phone needs a moment for each, so a game asks for its own ahead of time. */
const ready = new Map<string, Promise<AudioBuffer | null>>()

function clip(ctx: AudioContext, name: string): Promise<AudioBuffer | null> {
  const known = ready.get(name)
  if (known) return known
  if (isSentence(name)) {
    const said = soundOf(ctx, name).catch(() => null)
    ready.set(name, said)
    void said.then((buffer) => {
      if (!buffer) ready.delete(name)
    })
    return said
  }
  const url = urlOf[name]
  const made: Promise<AudioBuffer | null> = url
    ? fetch(url)
        .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(new Error('not there'))))
        // The older form with callbacks: some iPads do not have the other. Where there are both, both would complain.
        .then(
          (bytes) =>
            new Promise<AudioBuffer>((done, failed) => {
              void (ctx.decodeAudioData(bytes, done, failed) as Promise<AudioBuffer> | undefined)?.catch(() => {})
            }),
        )
        .catch(() => {
          // Not to be had this time (no connection on the very first visit): try again when it is next wanted.
          ready.delete(name)
          return null
        })
    : Promise.resolve(null)
  ready.set(name, made)
  return made
}

/** True when recordings can be heard: the talking voice is on and the browser can play them. */
export function clipsOn(): boolean {
  return getState().settings.voice && audio() !== null
}

/** Fetches the recordings of these lines, so that they start without a wait. */
export function loadLines(lines: readonly Line[]): void {
  const ctx = getState().settings.voice ? audio() : null
  if (!ctx) return
  for (const part of lines.flat()) if (typeof part === 'string') void clip(ctx, part)
}

let turn = 0
let playing: AudioBufferSourceNode[] = []

export function stopClips(): void {
  turn++
  for (const source of playing) {
    try {
      source.stop()
    } catch {
      // It had not begun, or was over.
    }
  }
  playing = []
}

/** How long to wait for the recordings before going on without them. */
const FETCH_WAIT_MS = 4000

/**
 * Plays a line, in place of anything being said. `onPart` is told the place
 * in the line of each recording as it begins, so that a letter can light up
 * with its sound. The promise resolves when the line ends or is replaced.
 */
export async function playLine(line: Line, onPart?: (at: number) => void): Promise<void> {
  stopClips()
  stopSpeaking()
  const mine = turn
  const ctx = getState().settings.voice ? audio() : null
  if (!ctx || ctx.state === 'closed') return
  try {
    await awake(ctx)
    const buffers = await Promise.race([
      Promise.all(line.map((part) => (typeof part === 'string' ? clip(ctx, part) : null))),
      pause(FETCH_WAIT_MS).then(() => null),
    ])
    if (mine !== turn || !buffers || ctx.state !== 'running') return
    const start = ctx.currentTime + 0.04
    let at = start
    line.forEach((part, i) => {
      if (typeof part === 'number') {
        at = Math.max(start, at + part / 1000)
        return
      }
      const buffer = buffers[i]
      if (!buffer) return
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.connect(ctx.destination)
      source.start(at)
      playing.push(source)
      if (onPart) {
        setTimeout(
          () => {
            if (mine === turn) onPart(i)
          },
          (at - ctx.currentTime) * 1000,
        )
      }
      at += buffer.duration
    })
    // By the clock rather than by the "ended" event, which some browsers forget to send. In small steps, so that
    // whoever is waiting hears at once when the line is cut short.
    const end = at
    while (mine === turn && ctx.currentTime < end) {
      await pause(Math.min(120, Math.max(10, (end - ctx.currentTime) * 1000)))
      if (ctx.state !== 'running' && !(await awake(ctx))) break
    }
  } catch {
    // Without the recordings the game goes on by its pictures and letters.
  }
}

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
