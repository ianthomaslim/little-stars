/**
 * node pack.mjs <plan.json> : cuts the pieces of the plan out of what has been read, compresses them with ffmpeg,
 * and writes them to src/assets/speech, a few hundred kilobytes to a file. A plan that only adds to the recordings
 * leaves the files that are there as they are.
 *
 * A piece in a file is: its length in tenths of a millisecond (two bytes), then the packets of an Opus stream,
 * each after its size (one byte, or 255 and one more). src/lib/recorded.ts reads them.
 */
import fs from 'node:fs'
import { catalogue, cut } from './cut.mjs'
import { encoded } from './opus.mjs'

const plan = JSON.parse(fs.readFileSync(process.argv[2]))
const OUT = new URL('../../../src/assets/speech/', import.meta.url)
const PACK = 400_000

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
