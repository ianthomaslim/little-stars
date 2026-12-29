/**
 * node words.mjs <word> [speed] : reads out one word by itself, in the voice of the sentences, and writes it to
 * src/assets/voice. It is what a child hears after "c, a, t". Another speed (0.75 to 0.92) gives another reading, for
 * a word that did not come out clearly.
 */
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { cutFrom } from './cut.mjs'
import { RATE, say, wav } from './say.mjs'

/** As loud as the letter sounds, which it is heard with: by its loudest tenth of a second. */
export function even(x) {
  const size = RATE / 10
  let loud = 0
  let peak = 0
  for (const v of x) peak = Math.max(peak, Math.abs(v))
  for (let from = 0; from === 0 || from + size <= x.length; from += size / 5) {
    const part = x.slice(from, from + size)
    loud = Math.max(loud, Math.sqrt(part.reduce((sum, v) => sum + v * v, 0) / part.length))
  }
  const gain = Math.min(0.13 / loud, 0.9 / peak)
  return x.map((v) => v * gain)
}

export function save(word, sound) {
  const file = fileURLToPath(new URL(`../../../src/assets/voice/w-${word.replace(/[^a-z]/g, '')}.mp3`, import.meta.url))
  const options = '-ac 1 -ar 24000 -codec:a libmp3lame -b:a 48k -map_metadata -1'.split(' ')
  const made = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', 'pipe:0', ...options, file], {
    input: wav(even(sound)),
  })
  if (made.status !== 0) throw Error(String(made.stderr ?? made.error))
  return file
}

const [word, speed = '0.85'] = process.argv.slice(2)
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!/^[a-z-]+$/.test(word ?? '')) throw Error('which word? node words.mjs <word> [speed]')
  const { wave, spans } = await say(['Now we say, ', `${word}.`], Number(speed))
  console.log(save(word, cutFrom(wave, spans[1])))
  process.exit(0)
}
