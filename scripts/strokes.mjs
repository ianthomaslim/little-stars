// Takes the strokes of the characters that Magic Brush writes out of "hanzi-writer-data" (made from Make Me a Hanzi):
// the outline of each stroke and the line down its middle, in the order they are written.
// Shapes: Arphic Technology's AR PL KaitiM GB, Arphic Public License (public/licenses/arphic-PL.txt).
// Usage: npm pack hanzi-writer-data, unpack it, and node scripts/strokes.mjs <folder of the package>
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const CHARACTERS =
  '一二三十八人大小口七日月山木门水火上下六九马飞五云牛手心天车书牙四白目田石鸟羊耳灯伞妈花走雨鱼爸果草'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const folder = process.argv[2]

/** Theirs are 1024 wide with y upwards from -124; ours are 512 wide with y downwards. */
const x = (n) => Math.round(n / 2)
const y = (n) => Math.round((900 - n) / 2)
const signed = (n) => (n < 0 ? String(n) : ` ${n}`)

/** The same outline, each point told from the one before it, which takes half as many letters. */
function outline(path) {
  const parts = path.match(/[MLQCZ]|-?\d+(?:\.\d+)?/g)
  let [atX, atY] = [0, 0]
  let out = ''
  for (let i = 0; i < parts.length;) {
    const command = parts[i++]
    if (command === 'Z') {
      out += 'z'
      continue
    }
    const points = { M: 1, L: 1, Q: 2, C: 3 }[command]
    if (!points) throw new Error(`What is ${command}?`)
    const numbers = Array.from({ length: points }, () => [x(Number(parts[i++])), y(Number(parts[i++]))])
    const text = numbers.map(([px, py]) => signed(px - atX) + signed(py - atY)).join('')
    // Only the first is told from the corner of the box.
    out += (out === '' ? 'M' : command.toLowerCase()) + text.trimStart()
    ;[atX, atY] = numbers[points - 1]
  }
  return out
}

const middle = (points) => points.map(([px, py]) => `${x(px)} ${y(py)}`).join(' ')

const rows = [...CHARACTERS].map((hanzi) => {
  const { strokes, medians } = JSON.parse(readFileSync(join(folder, `${hanzi}.json`), 'utf8'))
  const lines = strokes.map((stroke, i) => `    ['${outline(stroke)}', '${middle(medians[i])}'],`)
  return `  ${hanzi}: [\n${lines.join('\n')}\n  ],`
})

writeFileSync(
  join(root, 'src/data/strokes.ts'),
  `/**
 * How the characters of Magic Brush are written: for each stroke, in order, its outline (an SVG path) and the line
 * down its middle, from where the brush is put down to where it is lifted (x y x y ...). In a box of 512 by 512.
 *
 * Made by scripts/strokes.mjs: do not edit by hand. The shapes come from the font AR PL KaitiM GB, Copyright (C) 1999
 * Arphic Technology Co., Ltd., by way of Make Me a Hanzi and hanzi-writer-data 2.0.1, under the Arphic Public License:
 * see public/licenses/arphic-PL.txt. Changed on 1 January 2027: ${rows.length} characters were taken out of it, turned the
 * right way up for a screen, made half as large and rounded. This file may be used under the same licence.
 */
export type StrokeData = [outline: string, middle: string]

// prettier-ignore
export const STROKES: Record<string, StrokeData[]> = {
${rows.join('\n')}
}
`,
)
console.log(`${rows.length} characters`)
