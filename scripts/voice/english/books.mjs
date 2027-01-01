/**
 * The books of the bookshelf (src/books), read aloud.
 *
 * node books.mjs read [part] [of] : reads every line that has not been read as it is now, into read-books/, and every
 *                                   word that is in the books by itself
 * node books.mjs pack             : writes them to src/assets/books, a file for each book and one for the words, and
 *                                   notes.json with the moment every word of a line begins
 */
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { cutFrom, evened, loudness, quietest } from './cut.mjs'
import { encoded } from './opus.mjs'
import { RATE, say, sayWords, wav } from './say.mjs'
import { even } from './words.mjs'

/**
 * Who reads (see models.mjs): how fast, and how much higher than that voice speaks by itself. A small animal is made
 * by speaking slowly and playing it faster, a big one the other way round.
 */
const VOICES = {
  twinkle: { voice: 'voice', speed: 0.85, higher: 1 },
  deep: { voice: 'deep', speed: 0.88, higher: 0.88 },
  cheeky: { voice: 'cheeky', speed: 0.92, higher: 1.12 },
  old: { voice: 'old', speed: 0.84, higher: 0.96 },
  small: { voice: 'small', speed: 0.88, higher: 1.22 },
  kind: { voice: 'kind', speed: 0.88, higher: 0.97 },
  girl: { voice: 'girl', speed: 0.88, higher: 1.12 },
  gruff: { voice: 'gruff', speed: 0.92, higher: 0.95 },
}
/** By itself it would be read like the letter. */
const SPOKEN = { a: 'uh' }
/** The one for bedtime is read slowly, and so are the first books she reads herself. */
const paceOf = ({ id, row }) => (id === 'night' || row === 'first' ? 0.92 : 1)

const [what, part = '0', of = '1'] = process.argv.slice(2)
const OUT = new URL('../../../src/assets/books/', import.meta.url)
const server = await createServer({
  root: fileURLToPath(new URL('../../../', import.meta.url)),
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true },
})
const { BOOKS } = await server.ssrLoadModule('/src/books/shelf.ts')
const { heardAlone, linesOf, NAME, signOf } = await server.ssrLoadModule('/src/books/book.ts')
const { PLAYER_NAME } = await server.ssrLoadModule('/src/lib/store.ts')
/** Her name is only in src/lib/store.ts. */
const named = (text) => text.replaceAll(NAME, PLAYER_NAME)
await server.close()

/** So many times higher and faster, by a short window of the sampling theorem. */
function higher(x, times) {
  if (times === 1) return x
  const out = new Float32Array(Math.floor(x.length / times))
  const reach = 16
  const low = Math.min(1, 1 / times)
  for (let i = 0; i < out.length; i++) {
    const at = i * times
    let sum = 0
    for (let k = Math.ceil(at - reach); k <= at + reach; k++) {
      if (k < 0 || k >= x.length) continue
      const d = (k - at) * low
      const sinc = d === 0 ? 1 : Math.sin(Math.PI * d) / (Math.PI * d)
      sum += x[k] * sinc * (0.5 + 0.5 * Math.cos((Math.PI * (k - at)) / (reach + 1)))
    }
    out[i] = sum * low
  }
  return out
}

/** The line without the silence around it, as loud as every other, and when each word begins and the last one ends. */
function trimmed(wave, spans, times) {
  const x = evened(higher(wave, times))
  let from = 0
  while (from < x.length && loudness(x, from, from + 240) < 0.0045) from += 60
  let to = x.length
  while (to > from + 480 && loudness(x, to - 240, to) < 0.0035) to -= 60
  from = Math.max(0, from - 240)
  to = Math.min(x.length, to + 360)
  const sound = x.slice(from, to)
  for (let i = 0; i < Math.min(120, sound.length); i++) sound[i] *= i / 120
  for (let i = 0; i < Math.min(480, sound.length); i++) sound[sound.length - 1 - i] *= i / 480
  const at = spans.map(([begins], i) => (i === 0 ? 0 : quietest(x, begins / times, 720, 480) - from))
  return { sound, at: [...at, sound.length].map((sample) => Math.round((sample / RATE) * 100)) }
}

const DIR = fileURLToPath(new URL('./read-books', import.meta.url))
fs.mkdirSync(DIR, { recursive: true })
const all = BOOKS.flatMap((book) => linesOf(book).map((line) => ({ book, line, sign: signOf(line) })))
const wordsOf = (lang) => [...new Set(BOOKS.filter((book) => book.lang === lang).flatMap(heardAlone))].sort()
const LANGS = [...new Set(BOOKS.map(({ lang }) => lang))]
/** What is not in English is read by other voices (see ../README.md), which leave their recordings in the same place. */
const wordFile = (lang, word) => `${DIR}/word-${lang === 'en' ? '' : `${lang}-`}${word}`
if (what === 'read') {
  const todo = [...new Map(all.filter(({ book }) => book.lang === 'en').map((one) => [one.sign, one])).values()]
  const words = wordsOf('en')
  for (let i = Number(part); i < todo.length; i += Number(of)) {
    const { book, line, sign } = todo[i]
    const file = `${DIR}/${sign}`
    if (fs.existsSync(`${file}.json`)) continue
    const { voice, speed, higher: times } = VOICES[line.voice]
    const { wave, spans } = await sayWords(named(line.text), (speed * paceOf(book)) / times, voice)
    const { sound, at } = trimmed(wave, spans, times)
    fs.writeFileSync(`${file}.wav`, wav(sound))
    fs.writeFileSync(`${file}.json`, JSON.stringify({ voice: line.voice, text: line.text, at }))
  }
  for (let i = Number(part); i < words.length; i += Number(of)) {
    const file = `${wordFile('en', words[i])}.wav`
    if (fs.existsSync(file)) continue
    const { wave, spans } = await say(['Now we say, ', `${SPOKEN[words[i]] ?? named(words[i])}.`], 0.85)
    fs.writeFileSync(file, wav(even(cutFrom(wave, spans[1]))))
  }
  console.log('read')
} else if (what === 'pack') {
  const missing = [
    ...all.filter(({ sign }) => !fs.existsSync(`${DIR}/${sign}.json`)).map(({ line }) => line.text),
    ...LANGS.flatMap((lang) => wordsOf(lang).filter((word) => !fs.existsSync(`${wordFile(lang, word)}.wav`))),
  ]
  if (missing.length > 0) throw Error(`not read: ${missing.join(' | ')}`)
  const encodedFile = (path) => {
    const bytes = fs.readFileSync(`${path}.wav`)
    return encoded(
      Float32Array.from({ length: (bytes.length - 44) / 2 }, (_, i) => bytes.readInt16LE(44 + i * 2) / 32767),
    )
  }
  const encodedFiles = async (paths) => {
    const out = []
    for (let at = 0; at < paths.length; at += 8)
      out.push(...(await Promise.all(paths.slice(at, at + 8).map(encodedFile))))
    return out
  }
  const notes = { books: {}, words: {} }
  let size = 0
  const write = (name, sounds) => {
    fs.writeFileSync(new URL(`${name}.bin`, OUT), Buffer.concat(sounds))
    size += sounds.reduce((sum, { length }) => sum + length, 0)
  }
  for (const book of BOOKS) {
    const signs = linesOf(book).map(signOf)
    const sounds = await encodedFiles(signs.map((sign) => `${DIR}/${sign}`))
    notes.books[book.id] = signs.map((sign, i) => [
      sign,
      sounds[i].length,
      ...JSON.parse(fs.readFileSync(`${DIR}/${sign}.json`)).at,
    ])
    write(book.id, sounds)
  }
  for (const lang of LANGS) {
    const words = wordsOf(lang)
    const sounds = await encodedFiles(words.map((word) => wordFile(lang, word)))
    notes.words[lang] = words.map((word, i) => [word, sounds[i].length])
    write(`words-${lang}`, sounds)
  }
  fs.writeFileSync(new URL('notes.json', OUT), `${JSON.stringify(notes)}\n`)
  console.log(
    `${BOOKS.length} books, ${all.length} lines, ${LANGS.map((lang) => `${wordsOf(lang).length} words (${lang})`).join(', ')}, ${(size / 1e6).toFixed(2)} MB`,
  )
} else throw Error('node books.mjs read [part] [of] | pack')
process.exit(0)
