/**
 * The recorded English voice. What the games say was read aloud ahead of
 * time by a warm, natural voice, because the voices built into phones and
 * tablets often sound like a machine. `speak` (see speech.ts) asks here
 * first; what was never recorded is left to the device's own voice.
 *
 * The recordings are packed together, some hundreds to a file, and stored on
 * the device with the rest of the app. They are compressed with Opus, which
 * is unpacked by a small decoder that comes with the app: not every tablet
 * has one.
 */
import { piecesFor, type Step } from './pieces'
import { audio, awake, heard } from './sfx'
import { getState, playerName, PLAYER_NAME } from './store'

/** For each pack: its file, and the pieces in it in order with the number of bytes of each. */
type Contents = { packs: { file: string; pieces: [id: string, bytes: number][] }[] }
type Place = { pack: number; from: number; to: number }

const RATE = 48000
/** The decoder's run-in: the first moments of every recording, which are not sound yet. */
const RUN_IN = 312
/** Stands for the name of the child in the list of recordings. */
const NAME = '{name}'
/** Pieces of one sentence run over each other this long, so that no seam is heard. */
const OVERLAP = 0.01
/** The page on its own, as one file, would be far too big with the recordings in it. It uses the device's voice. */
const HERE = import.meta.env.MODE !== 'single'

const packUrls: Record<string, string> = HERE
  ? import.meta.glob<string>('../assets/speech/*.bin', { eager: true, query: '?url', import: 'default' })
  : {}

/** What is kept under this name, moved to the end: those not used for longest are let go first. */
export function latest<K, V>(kept: Map<K, V>, name: K): V | undefined {
  const known = kept.get(name)
  if (known === undefined) return undefined
  kept.delete(name)
  kept.set(name, known)
  return known
}

export function letGo<K>(kept: Map<K, unknown>, most: number): void {
  for (const old of kept.keys()) {
    if (kept.size <= most) return
    kept.delete(old)
  }
}

let contents: Promise<void> | null = null
let packs: string[] = []
let places = new Map<string, Place>()

/** Reads the list of recordings. Without it everything is left to the device's voice. */
function open(): Promise<void> {
  contents ??= (HERE ? import('../assets/speech/contents.json') : Promise.reject(new Error('none')))
    .then((file) => {
      const list = file.default as unknown as Contents
      packs = list.packs.map((pack) => packUrls[`../assets/speech/${pack.file}`] ?? '')
      places = new Map(
        list.packs.flatMap(({ pieces }, pack) => {
          let at = 0
          return pieces.map(([id, bytes]): [string, Place] => [id, { pack, from: at, to: (at += bytes) }])
        }),
      )
    })
    .catch(() => {
      // Not to be had this time: try again when it is next wanted.
      contents = null
    })
  return contents
}

/** The packs used last, some 16 MB of them. All of them together would be a lot for a small tablet. */
const bytesOf = new Map<number, Promise<Uint8Array | null>>()
const PACKS_KEPT = 40

function pack(index: number): Promise<Uint8Array | null> {
  const known = latest(bytesOf, index)
  if (known) return known
  const made = fetch(packs[index])
    .then(async (response) => (response.ok ? new Uint8Array(await response.arrayBuffer()) : null))
    .catch(() => null)
    .then((bytes) => {
      // No connection on the very first visit: try again when it is next wanted.
      if (!bytes) bytesOf.delete(index)
      return bytes
    })
  bytesOf.set(index, made)
  letGo(bytesOf, PACKS_KEPT)
  return made
}

type Decoder = import('opus-decoder').OpusDecoder<48000>
let decoder: Promise<Decoder | null> | null = null

function loadDecoder(): Promise<Decoder | null> {
  decoder ??= import('opus-decoder')
    .then(async ({ OpusDecoder }) => {
      const made = new OpusDecoder({ channels: 1, sampleRate: RATE })
      await made.ready
      return made
    })
    .catch(() => {
      decoder = null
      return null
    })
  return decoder
}

/** The latest pieces, ready to play. */
const ready = new Map<string, Promise<AudioBuffer | null>>()
const KEPT = 80
/** One piece is unpacked at a time: they share the decoder. */
let queue: Promise<unknown> = Promise.resolve()

/** A recording: how long it is in tenths of a millisecond (two bytes), then its packets, each after its size. */
async function decode(ctx: AudioContext, bytes: Uint8Array, from: number, to: number): Promise<AudioBuffer | null> {
  const opus = await loadDecoder()
  if (!opus) return null
  const samples = Math.round((((bytes[from] << 8) | bytes[from + 1]) * RATE) / 10000)
  const packets: Uint8Array[] = []
  for (let at = from + 2; at < to;) {
    const size = bytes[at] < 255 ? bytes[at] : 255 + bytes[at + 1]
    at += bytes[at] < 255 ? 1 : 2
    packets.push(bytes.subarray(at, at + size))
    at += size
  }
  await opus.reset()
  const sound = opus.decodeFrames(packets).channelData[0]
  if (sound.length < RUN_IN + samples) return null
  const buffer = ctx.createBuffer(1, samples, RATE)
  buffer.getChannelData(0).set(sound.subarray(RUN_IN, RUN_IN + samples))
  return buffer
}

/** The recording that lies there among the bytes, once it is its turn. */
export function soundIn(ctx: AudioContext, bytes: Uint8Array, from: number, to: number): Promise<AudioBuffer | null> {
  const made = queue.then(() => decode(ctx, bytes, from, to)).catch(() => null)
  queue = made
  return made
}

async function unpack(ctx: AudioContext, id: string): Promise<AudioBuffer | null> {
  const place = places.get(id)
  const [bytes] = await Promise.all([place && pack(place.pack), loadDecoder()])
  return place && bytes ? decode(ctx, bytes, place.from, place.to) : null
}

function piece(ctx: AudioContext, id: string): Promise<AudioBuffer | null> {
  const known = latest(ready, id)
  if (known) return known
  const made = queue.then(() => unpack(ctx, id)).catch(() => null)
  queue = made
  ready.set(id, made)
  void made.then((buffer) => {
    if (!buffer) ready.delete(id)
  })
  letGo(ready, KEPT)
  return made
}

/** How loud the loud parts of a whole sentence are: every one was made alike. */
const LOUD = 0.14
const FRAME = 480

/**
 * How much louder a piece should be when it is all there is to say. Many words were cut out of the end of a sentence,
 * where a voice goes down. That is right at the end of a sentence, but in "4, 5, 6" the 6 would be hard to hear.
 */
export function evenedBy(samples: Float32Array): number {
  const frames: number[] = []
  let peak = 0
  for (let from = 0; from + FRAME <= samples.length; from += FRAME) {
    let sum = 0
    for (let i = from; i < from + FRAME; i++) {
      sum += samples[i] * samples[i]
      peak = Math.max(peak, Math.abs(samples[i]))
    }
    frames.push(sum / FRAME)
  }
  frames.sort((a, b) => b - a)
  const loud = frames.slice(0, Math.ceil(frames.length * 0.4))
  const level = Math.sqrt(loud.reduce((sum, v) => sum + v, 0) / loud.length)
  if (!(level > 0)) return 1
  return Math.max(0.8, Math.min(2.5, LOUD / level, 0.95 / peak))
}

const gains = new WeakMap<AudioBuffer, number>()

/** The loudness of each piece: as it was read inside a sentence, and evened out where it stands alone. */
function gainsFor(steps: Step[], sounds: (AudioBuffer | null)[]): number[] {
  return steps.map(({ rest }, i) => {
    const sound = sounds[i]
    const alone = (i === 0 || steps[i - 1].rest > 0) && (rest > 0 || i === steps.length - 1)
    if (!sound || !alone) return 1
    const gain = gains.get(sound) ?? evenedBy(sound.getChannelData(0))
    gains.set(sound, gain)
    return gain
  })
}

/** True when the recorded voice is the one to use. */
export const recordedOn = (): boolean => HERE && getState().settings.voice && getState().settings.recorded

/** Only one name was recorded. Another is left out: "Hello!" rather than a stranger's voice for one word. */
export function withoutName(text: string, name: string): string {
  if (name === PLAYER_NAME) return text.replaceAll(name, NAME)
  // The whole word only: "Sun" is not to be taken out of "Sunday".
  const word = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return text.replace(new RegExp(`,? ${word}(?![\\p{L}\\p{M}])`, 'gu'), '')
}

/** The pieces that say it, for the player and for the test. Null when some of it was never recorded. */
export const stepsFor = (text: string): Step[] | null =>
  piecesFor(withoutName(text, playerName(getState())), (id) => places.has(id))

/** True where whole sentences can be part of a line of recordings (see clips.ts). */
export const SENTENCES = HERE

/** The text as one sound, for a line of recordings. Null when some of it was never recorded. */
export async function soundOf(ctx: AudioContext, text: string): Promise<AudioBuffer | null> {
  await open()
  const steps = stepsFor(text)
  const sounds = steps && (await Promise.all(steps.map(({ id }) => piece(ctx, id))))
  if (!sounds || sounds.length === 0) return null
  const starts: number[] = []
  let at = 0
  for (const [i, sound] of sounds.entries()) {
    if (!sound) return null
    starts.push(at)
    const { rest } = steps[i]
    at += sound.length + Math.round((rest > 0 ? rest / 1000 : i < sounds.length - 1 ? -OVERLAP : 0) * RATE)
  }
  const whole = ctx.createBuffer(1, at, RATE)
  const samples = whole.getChannelData(0)
  const loud = gainsFor(steps, sounds)
  sounds.forEach((sound, i) =>
    sound!.getChannelData(0).forEach((value, k) => (samples[starts[i] + k] += value * loud[i])),
  )
  return whole
}

/** Fetches the list and the decoder, so that the first words do not wait for them. */
export function loadRecorded(): void {
  if (!recordedOn()) return
  void open()
  void loadDecoder()
}

let playing: AudioBufferSourceNode[] = []

export function stopRecorded(): void {
  for (const source of playing) {
    try {
      source.stop()
    } catch {
      // It had not begun, or was over.
    }
  }
  playing = []
}

/**
 * How long to wait for the recordings before the device's voice says it instead. Once they are stored on the device
 * they are sure to come, however busy it is, and another voice for one sentence is worse than a short wait.
 */
const waitMs = () => (navigator.serviceWorker?.controller ? 6000 : 2500)
const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/**
 * Says the text with the recordings. False when it cannot be done, before
 * anything is heard; otherwise true, once it has been said or cut short.
 */
export async function playRecorded(text: string, current: () => boolean): Promise<boolean> {
  const ctx = audio()
  if (!ctx || ctx.state === 'closed') return false
  try {
    await awake(ctx)
    const late = pause(waitMs())
    await Promise.race([open(), late])
    if (!current()) return true
    const steps = stepsFor(text)
    if (!steps) return false
    const sounds = await Promise.race([Promise.all(steps.map(({ id }) => piece(ctx, id))), late.then(() => null)])
    if (!current()) return true
    if (!sounds || sounds.some((sound) => !sound) || ctx.state !== 'running') return false
    stopRecorded()
    const loud = gainsFor(steps, sounds)
    let at = ctx.currentTime + 0.03
    steps.forEach(({ rest }, i) => {
      const source = ctx.createBufferSource()
      source.buffer = sounds[i]
      const volume = ctx.createGain()
      volume.gain.value = loud[i]
      source.connect(volume).connect(ctx.destination)
      source.start(at)
      playing.push(source)
      at += sounds[i]!.duration + (rest > 0 ? rest / 1000 : i < steps.length - 1 ? -OVERLAP : 0)
    })
    await heard(ctx, at, current)
    return true
  } catch {
    return false
  }
}
