// Downloads the picture set used by the games into src/assets/emoji/, and the pictures of the short words
// of Word Wizard into src/assets/words/, those of Word Mixer into src/assets/mix/, and those of Helper Town into
// src/assets/help/, and the food of Lunch Box into src/assets/lunch/.
// Art: Microsoft Fluent Emoji (MIT licence) — https://github.com/microsoft/fluentui-emoji
// Usage: node scripts/fetch-emoji.mjs [--force]
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const sets = [
  ['scripts/emoji-sources.json', 'src/assets/emoji'],
  ['scripts/word-sources.json', 'src/assets/words'],
  ['scripts/mix-sources.json', 'src/assets/mix'],
  ['scripts/help-sources.json', 'src/assets/help'],
  ['scripts/trip-sources.json', 'src/assets/trip'],
  ['scripts/lunch-sources.json', 'src/assets/lunch'],
]
const force = process.argv.includes('--force')
const base = 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets'

const sources = sets.flatMap(([list, dir]) =>
  Object.entries(JSON.parse(readFileSync(join(root, list), 'utf8'))).map(([id, folder]) => ({ id, folder, dir })),
)
for (const [, dir] of sets) mkdirSync(join(root, dir), { recursive: true })
let fetched = 0
const failed = []
for (const { id, folder, dir: outDir } of sources) {
  const out = join(root, outDir, `${id}.svg`)
  if (existsSync(out) && !force) continue
  // Pictures of people come in several skin tones, each in its own folder: "Princess/Default".
  const [name, tone] = folder.split('/')
  const stem = `${name.toLowerCase().replaceAll(' ', '_')}_flat`
  const file = tone ? `${stem}_${tone.toLowerCase()}.svg` : `${stem}.svg`
  const dir = tone ? `${encodeURIComponent(name)}/${tone}` : encodeURIComponent(name)
  const url = `${base}/${dir}/Flat/${encodeURIComponent(file)}`
  try {
    const svg = execFileSync('curl', ['-fsSL', '--retry', '3', url], { encoding: 'utf8' })
    if (!svg.trimStart().startsWith('<svg') || /<script|onload=|javascript:/i.test(svg)) {
      throw new Error('unexpected content')
    }
    writeFileSync(out, svg)
    fetched++
  } catch (err) {
    failed.push(`${id} (${folder}): ${err.message.split('\n')[0]}`)
  }
}
console.log(`fetched ${fetched}, already present ${sources.length - fetched - failed.length}`)
if (failed.length) {
  console.error(`failed:\n  ${failed.join('\n  ')}`)
  process.exit(1)
}
