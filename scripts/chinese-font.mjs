// Cuts the Chinese font down to the characters the app shows, from 26 MB to a few kilobytes.
// Font: LXGW WenKai GB, SIL Open Font License — https://github.com/lxgw/LxgwWenkaiGB (LXGWWenKaiGB-Medium.ttf)
// Usage: npm install --no-save subset-font && node scripts/chinese-font.mjs <path to LXGWWenKaiGB-Medium.ttf>
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import subsetFont from 'subset-font'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = join(root, 'src')
const files = readdirSync(src, { recursive: true }).filter((file) => /\.tsx?$/.test(file) && !file.includes('.test.'))
const text = files.map((file) => readFileSync(join(src, file), 'utf8')).join('')
const chinese = [...new Set(text.match(/[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/g))].sort().join('')
// Pinyin stands beside the characters, and captions mix the two with English.
const latin = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('')
const marked = 'āáǎàēéěèīíǐìōóǒòūúǔùüǖǘǚǜ·…’'

const font = await subsetFont(readFileSync(process.argv[2]), chinese + latin + marked, { targetFormat: 'woff2' })
writeFileSync(join(root, 'src/assets/fonts/kai-500.woff2'), font)
// `npm test` compares this list with what the app shows.
writeFileSync(join(root, 'scripts/chinese-font.txt'), `${chinese}\n`)
console.log(`${[...chinese].length} Chinese characters, ${Math.round(font.length / 1024)} KB`)
