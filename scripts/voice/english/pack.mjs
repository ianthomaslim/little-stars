/**
 * node pack.mjs <plan.json> : cuts the pieces of the plan out of what has been read, compresses them with ffmpeg,
 * and writes them to src/assets/speech, a few hundred kilobytes to a file. A plan that only adds to the recordings
 * leaves the files that are there as they are.
 *
 * A piece in a file is: its length in tenths of a millisecond (two bytes), then the packets of an Opus stream,
 * each after its size (one byte, or 255 and one more). src/lib/recorded.ts reads them.
 */
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import { catalogue, cut } from './cut.mjs'
import { RATE, wav } from './say.mjs'

const plan = JSON.parse(fs.readFileSync(process.argv[2]))
const OUT = new URL('../../../src/assets/speech/', import.meta.url)
const KBITS = 20
const PACK = 400_000

function ffmpeg(args, input) {
  return new Promise((resolve, reject) => {
    const program = spawn('ffmpeg', args)
    const out = []
    let errors = ''
    program.stdout.on('data', (data) => out.push(data))
    program.stderr.on('data', (data) => (errors += data))
    program.on('error', reject)
    program.on('close', (code) => (code ? reject(Error(errors.slice(0, 300))) : resolve(Buffer.concat(out))))
    program.stdin.end(input)
  })
}

/** The packets of an Ogg Opus stream, without the two that only describe it. */
function packetsOf(ogg) {
  const packets = []
  let open = []
  for (let page = 0; page < ogg.length;) {
    const count = ogg[page + 26]
    let at = page + 27 + count
    for (const size of ogg.subarray(page + 27, page + 27 + count)) {
      open.push(ogg.subarray(at, at + size))
      at += size
      if (size < 255) {
        packets.push(Buffer.concat(open))
        open = []
      }
    }
    page = at
  }
  return packets.slice(2)
}

async function encoded(sound) {
  // Whole packets of 20 ms, with room after the sound for the codec's delay.
  const padded = new Float32Array(Math.ceil((sound.length + 196) / 480) * 480)
  padded.set(sound)
  const options = `-c:a libopus -b:a ${KBITS}k -vbr on -application voip -frame_duration 20 -f ogg pipe:1`
  const ogg = await ffmpeg(['-loglevel', 'error', '-i', 'pipe:0', ...options.split(' ')], wav(padded))
  const length = Math.round((sound.length / RATE) * 10_000)
  return Buffer.concat([
    Buffer.from([length >> 8, length & 255]),
    ...packetsOf(ogg).flatMap((packet) => [
      Buffer.from(packet.length < 255 ? [packet.length] : [255, packet.length - 255]),
      packet,
    ]),
  ])
}

const all = catalogue()
const missing = plan.pieces.filter((id) => !all.has(id))
if (missing.length > 0) throw Error(`not read: ${missing.slice(0, 20).join(', ')} (${missing.length})`)

const done = new Map()
const queue = [...plan.pieces]
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let id = queue.shift(); id !== undefined; id = queue.shift()) done.set(id, await encoded(cut(all.get(id))))
  }),
)

const packs = []
for (const id of plan.pieces) {
  const data = done.get(id)
  let pack = packs.at(-1)
  if (!pack || pack.size + data.length > PACK) packs.push((pack = { size: 0, pieces: [], data: [] }))
  // Her name is only in src/lib/store.ts.
  pack.pieces.push([id.replaceAll(plan.name, '{name}'), data.length])
  pack.data.push(data)
  pack.size += data.length
}
fs.mkdirSync(OUT, { recursive: true })
const kept = plan.adding ? JSON.parse(fs.readFileSync(new URL('contents.json', OUT))).packs : []
if (kept.length === 0)
  for (const name of fs.readdirSync(OUT)) if (/^\d+\.bin$/.test(name)) fs.unlinkSync(new URL(name, OUT))
const fileOf = (i) => `${kept.length + i + 1}.bin`
packs.forEach((pack, i) => fs.writeFileSync(new URL(fileOf(i), OUT), Buffer.concat(pack.data)))
const contents = { packs: [...kept, ...packs.map(({ pieces }, i) => ({ file: fileOf(i), pieces }))] }
fs.writeFileSync(new URL('contents.json', OUT), `${JSON.stringify(contents)}\n`)
const size = packs.reduce((sum, pack) => sum + pack.size, 0)
console.log(`${plan.pieces.length} pieces, ${(size / 1e6).toFixed(1)} MB in ${packs.length} files`)
process.exit(0)
