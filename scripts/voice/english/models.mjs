/**
 * node models.mjs : fetches the voice, once.
 *
 * Kokoro-82M v1.0 (Apache 2.0), from https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX-timestamped
 * Its voice here is a mix of two of its own: mostly Heart, with some of Emma. And the British dictionary of its makers
 * (Apache 2.0), from https://github.com/hexgrad/misaki, for how words are said.
 */
import fs from 'node:fs'
import onnxProto from 'onnx-proto'

const FROM = 'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX-timestamped/resolve/main/'
const WORDS =
  'https://raw.githubusercontent.com/hexgrad/misaki/e820629b96334db28227df37f280e4836d46fadb/misaki/data/gb_gold.json'
const DIR = new URL('./models/', import.meta.url)
const MIX = [
  ['voices/af_heart.bin', 0.7],
  ['voices/bf_emma.bin', 0.3],
]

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
  const voices = await Promise.all(
    MIX.map(async ([path, share]) => [new Float32Array(new Uint8Array(await fetched(path)).buffer), share]),
  )
  const mix = voices[0][0].map((_, i) => voices.reduce((sum, [voice, share]) => sum + voice[i] * share, 0))
  fs.writeFileSync(new URL('voice.bin', DIR), Buffer.from(mix.buffer))
  fs.writeFileSync(new URL('model.onnx', DIR), onnx.ModelProto.encode(model).finish())
}
if (!fs.existsSync(new URL('words.json', DIR))) {
  const res = await fetch(WORDS)
  if (!res.ok) throw Error(`${WORDS}: ${res.status}`)
  fs.writeFileSync(new URL('words.json', DIR), Buffer.from(await res.arrayBuffer()))
}
console.log('the voice is ready')
