/** A sound as src/lib/recorded.ts reads it: compressed with Opus by ffmpeg, without the wrapping of a file. */
import { spawn } from 'node:child_process'
import { RATE, wav } from './say.mjs'

const KBITS = 20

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

/** The length in tenths of a millisecond (two bytes), then the packets, each after its size (one byte, or 255 and one more). */
export async function encoded(sound) {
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
