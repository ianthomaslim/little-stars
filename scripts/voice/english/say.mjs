/**
 * One sentence, read out, with the time of every piece in it:
 * say(['Give me ', 'two apples', ', please.']) gives the sound, and where each piece begins and ends.
 */
import fs from 'node:fs'
import { phonesOf } from './signs.mjs'

export const RATE = 24000
export const SPEED = 0.92
/** Samples to one step of the model's lengths. */
const STEP = 600
const DIR = new URL('./models/', import.meta.url)

// Only when something is read out: with this loaded, node prints a page of code in place of what went wrong.
let ort
let loaded
async function start() {
  ort = (await import('onnxruntime-node')).default
  return {
    vocab: JSON.parse(fs.readFileSync(new URL('tokenizer.json', DIR))).model.vocab,
    session: await ort.InferenceSession.create(new URL('model.onnx', DIR).pathname, {
      intraOpNumThreads: Number(process.env.THREADS ?? 4),
    }),
  }
}
const load = () => (loaded ??= start())

const voices = new Map()
/** Twinkle is `voice`; the others read in the books (see models.mjs). */
function voiceOf(name) {
  if (!voices.has(name))
    voices.set(name, new Float32Array(new Uint8Array(fs.readFileSync(new URL(`${name}.bin`, DIR))).buffer))
  return voices.get(name)
}

export async function say(pieces, speed = SPEED) {
  const phones = []
  for (const piece of pieces) phones.push(await phonesOf(piece, pieces.join('')))
  return aloud(phones, speed, 'voice')
}

/** The same with every word as a piece, for the books: as much as can be is worked out from the whole line. */
export async function sayWords(text, speed, voice) {
  const words = text.split(' ')
  const whole = (await phonesOf(text)).trim().split(' ')
  const phones = []
  for (const [i, word] of words.entries())
    phones.push(whole.length === words.length ? `${whole[i]} ` : await phonesOf(`${word} `, text))
  return aloud(phones, speed, voice)
}

async function aloud(phones, speed, voiceName) {
  const { vocab, session } = await load()
  const voice = voiceOf(voiceName)
  phones[0] = phones[0].trimStart()
  phones[phones.length - 1] = phones[phones.length - 1].trimEnd()

  const signs = [...phones.join('')]
  const strange = signs.find((sign) => !(sign in vocab))
  if (strange) throw Error(`no token for ${strange} in ${phones.join('')}`)
  const ids = [0, ...signs.map((sign) => vocab[sign]), 0]
  const style = voice.slice(signs.length * 256, signs.length * 256 + 256)
  const run = (lengths) =>
    session.run({
      input_ids: new ort.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
      style: new ort.Tensor('float32', style, [1, 256]),
      speed: new ort.Tensor('float32', Float32Array.of(speed), [1]),
      lengths: new ort.Tensor('float32', Float32Array.from(lengths), [1, ids.length]),
    })

  // Once to hear how long each sound would be, and once more with those lengths.
  const wished = Array.from((await run(ids.map(() => 1))).durations.data)
  const lengths = wished.map((length) => Math.max(1, Math.round(length)))
  const wave = Float32Array.from((await run(lengths)).waveform.data)

  // The sound comes three steps sooner than the lengths say. The makers of the voice take them off as well
  // (join_timestamps, github.com/hexgrad/kokoro). Without this every cut falls just inside the next word.
  const at = [-3 * STEP]
  for (const length of lengths) at.push(at[at.length - 1] + length * STEP)
  let sign = 1
  const spans = phones.map((part) => {
    const from = sign
    sign += [...part].length
    return [at[from], at[sign]]
  })
  return { wave, spans }
}

export function wav(samples) {
  const b = Buffer.alloc(44 + samples.length * 2)
  b.write('RIFF', 0)
  b.writeUInt32LE(36 + samples.length * 2, 4)
  b.write('WAVEfmt ', 8)
  b.writeUInt32LE(16, 16)
  b.writeUInt16LE(1, 20)
  b.writeUInt16LE(1, 22)
  b.writeUInt32LE(RATE, 24)
  b.writeUInt32LE(RATE * 2, 28)
  b.writeUInt16LE(2, 32)
  b.writeUInt16LE(16, 34)
  b.write('data', 36)
  b.writeUInt32LE(samples.length * 2, 40)
  samples.forEach((v, i) => b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * 32767))), 44 + i * 2))
  return b
}
