/**
 * node models.mjs : fetches the voice, once.
 *
 * Kokoro-82M v1.0 (Apache 2.0), from https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX-timestamped
 * Its voice here is a mix of two of its own: mostly Heart, with some of Emma. Those who speak in the books are mixes of
 * others. And the British dictionary of its makers (Apache 2.0), from https://github.com/hexgrad/misaki, for how words
 * are said.
 */
import fs from 'node:fs'
import onnxProto from 'onnx-proto'

const FROM = 'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX-timestamped/resolve/main/'
const WORDS =
  'https://raw.githubusercontent.com/hexgrad/misaki/e820629b96334db28227df37f280e4836d46fadb/misaki/data/gb_gold.json'
const DIR = new URL('./models/', import.meta.url)
const MIXES = {
  voice: { af_heart: 0.7, bf_emma: 0.3 },
  deep: { bm_george: 0.6, am_michael: 0.4 },
  cheeky: { am_puck: 1 },
  old: { bm_fable: 0.6, bm_lewis: 0.4 },
  small: { af_bella: 0.6, bf_isabella: 0.4 },
  kind: { bf_emma: 0.7, bf_isabella: 0.3 },
  girl: { af_bella: 0.5, bf_emma: 0.5 },
  gruff: { am_fenrir: 0.7, am_michael: 0.3 },
}

async function fetched(path) {
  const res = await fetch(FROM + path)
  if (!res.ok) throw Error(`${path}: ${res.status}`)
  return Buffer.from(await res.arrayBuffer())
}

fs.mkdirSync(DIR, { recursive: true })
if (!fs.existsSync(new URL('model.onnx', DIR))) {
  // The model rounds the length of each sound itself. Here the lengths are given to it instead,
  // so that it is known to the sample where each word begins and ends.
  const { onnx } = onnxProto
  const model = onnx.ModelProto.decode(await fetched('onnx/model.onnx'))
  model.graph.node.find((node) => node.name === '/encoder/Round').input[0] = 'lengths'
  model.graph.input.push(
    onnx.ValueInfoProto.create({
      name: 'lengths',
      type: { tensorType: { elemType: 1, shape: { dim: [{ dimValue: 1 }, { dimParam: 'tokens' }] } } },
    }),
  )
  fs.writeFileSync(new URL('tokenizer.json', DIR), await fetched('tokenizer.json'))
  fs.writeFileSync(new URL('model.onnx', DIR), onnx.ModelProto.encode(model).finish())
}
for (const [name, parts] of Object.entries(MIXES)) {
  const file = new URL(`${name}.bin`, DIR)
  if (fs.existsSync(file)) continue
  const voices = await Promise.all(
    Object.entries(parts).map(async ([voice, share]) => [
      new Float32Array(new Uint8Array(await fetched(`voices/${voice}.bin`)).buffer),
      share,
    ]),
  )
  const mix = voices[0][0].map((_, i) => voices.reduce((sum, [voice, share]) => sum + voice[i] * share, 0))
  fs.writeFileSync(file, Buffer.from(mix.buffer))
}
if (!fs.existsSync(new URL('words.json', DIR))) {
  const res = await fetch(WORDS)
  if (!res.ok) throw Error(`${WORDS}: ${res.status}`)
  fs.writeFileSync(new URL('words.json', DIR), Buffer.from(await res.arrayBuffer()))
}
console.log('the voice is ready')
