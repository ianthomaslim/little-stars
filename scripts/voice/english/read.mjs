/**
 * node read.mjs <plan.json> <part> <of> : reads the planned sentences out, every so-manieth of them, into read/,
 * and notes where each piece begins and ends.
 */
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { RATE, say, wav } from './say.mjs'
import { split } from './split.mjs'

const [file, part = '0', of = '1'] = process.argv.slice(2)
const { plan } = JSON.parse(fs.readFileSync(file))
const DIR = fileURLToPath(new URL('./read', import.meta.url))
fs.mkdirSync(DIR, { recursive: true })
let count = 0
let seconds = 0
let failed = 0
for (let i = Number(part); i < plan.length; i += Number(of)) {
  const name = `${DIR}/${i}`
  if (fs.existsSync(`${name}.json`)) continue
  const parts = split(plan[i])
  try {
    const { wave, spans } = await say(parts)
    fs.writeFileSync(`${name}.wav`, wav(wave))
    fs.writeFileSync(`${name}.json`, JSON.stringify({ text: plan[i].text, parts, spans }))
    count++
    seconds += wave.length / RATE
  } catch (error) {
    failed++
    console.log('failed:', plan[i].text, String(error).slice(0, 160))
  }
  if (count % 50 === 0) console.log(`${count} sentences, ${seconds.toFixed(0)} seconds of speech`)
}
console.log(`done: ${count} sentences, ${seconds.toFixed(0)} seconds of speech, ${failed} failed`)
process.exit(failed > 0 ? 1 : 0)
