/**
 * The microphone. It is only on while she is being listened to. For the Copycats, what it hears stays in the memory of
 * the app until the next thing she says, and nothing of it is stored or sent.
 */
import { audio, micInUse } from '../lib/sfx'
import { Listener, loudness } from './copycat'

/** So much of what came before she was noticed belongs to it: the "s" of "star" is soft. */
const BEFORE_S = 0.4
/** In samples. Large enough for a slow tablet, small enough to follow her. */
const PIECE = 2048

export type Heard = {
  /** How loud it is at the moment. */
  onLevel: (level: number) => void
  onBegin: () => void
  /** What she said. */
  onEnd: (samples: Float32Array, perSecond: number) => void
}

/** True when this device has a microphone that an app may ask for. */
export const canListen = (): boolean =>
  typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && audio() !== null

/** Listens as long as it is on, and hands on every piece of what it hears. Nothing is kept here. */
export abstract class Ear {
  private stream: MediaStream | null = null
  private source: MediaStreamAudioSourceNode | null = null
  private node: ScriptProcessorNode | null = null
  private gone = false

  /** In samples, a piece of `PIECE`. */
  protected abstract hear(samples: Float32Array, perSecond: number): void

  /** Asks for it. False when a grown-up has said no, or there is none. */
  async start(): Promise<boolean> {
    const ctx = audio()
    if (!ctx || !canListen()) return false
    micInUse(true)
    try {
      // With echo cancelling a phone thinks it is on a call, and everything sounds like one. It does not listen while
      // it talks, so there is no echo.
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true },
      })
      if (this.gone) {
        for (const track of stream.getTracks()) track.stop()
        return false
      }
      this.stream = stream
      if (ctx.state !== 'running') await ctx.resume()
      this.source = ctx.createMediaStreamSource(stream)
      // The older way, but the only one that every tablet has and that needs no file of its own.
      this.node = ctx.createScriptProcessor(PIECE, 1, 1)
      this.node.onaudioprocess = ({ inputBuffer }) => this.hear(inputBuffer.getChannelData(0), ctx.sampleRate)
      this.source.connect(this.node)
      this.node.connect(ctx.destination)
      return true
    } catch {
      this.stop()
      return false
    }
  }

  /** Off: the little light of the device goes out. */
  stop(): void {
    this.gone = true
    if (this.node) this.node.onaudioprocess = null
    this.source?.disconnect()
    this.node?.disconnect()
    for (const track of this.stream?.getTracks() ?? []) track.stop()
    this.stream = this.source = this.node = null
    micInUse(false)
  }
}

export class Microphone extends Ear {
  private listener = new Listener()
  private pieces: Float32Array[] = []
  private open = false
  private readonly told: Heard

  constructor(told: Heard) {
    super()
    this.told = told
  }

  /** From now on she is listened to, or not: nobody can listen while talking. */
  listen(open: boolean): void {
    this.open = open
    this.pieces = []
    this.listener.speaking = false
  }

  protected hear(samples: Float32Array, perSecond: number): void {
    if (!this.open) return
    const level = loudness(samples)
    this.told.onLevel(level)
    this.pieces.push(samples.slice())
    const now = this.listener.hear(level, (samples.length / perSecond) * 1000)
    if (now === 'begins') this.told.onBegin()
    else if (now === 'ends') {
      const all = new Float32Array(this.pieces.reduce((sum, piece) => sum + piece.length, 0))
      let at = 0
      for (const piece of this.pieces) {
        all.set(piece, at)
        at += piece.length
      }
      this.listen(false)
      this.told.onEnd(all, perSecond)
    } else if (now === 'quiet' || now === 'nothing') {
      const most = Math.ceil((BEFORE_S * perSecond) / samples.length)
      if (this.pieces.length > most) this.pieces.splice(0, this.pieces.length - most)
      if (now === 'nothing') this.told.onLevel(0)
    }
  }

  override stop(): void {
    this.open = false
    this.pieces = []
    super.stop()
  }
}
