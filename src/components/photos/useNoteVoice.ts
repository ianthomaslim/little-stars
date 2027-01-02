/**
 * The voice for a note that she reads by herself. A tap on a word helps her to read it: f, r, o, g, and then the word.
 * When the photo is taken the whole note is read, and each word lights up as it comes.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { bare } from '../../books/book'
import { soundsOf, type Sounded } from '../../books/soundout'
import { WHOLE_WORDS, wordSaid } from '../../data/photos'
import { soundIn } from '../../data/sounds'
import type { Note } from '../../games/photos'
import { bufferOf, clipsOn, playLine, stopClips } from '../../lib/clips'
import { useAlive } from '../../lib/hooks'
import { readWord, stopReading } from '../../lib/readaloud'
import { speak, stopSpeaking, voiceOn } from '../../lib/speech'

const SOUND_GAP_MS = 170
const BREATH_MS = 420
const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/** The word that is heard, and how far it has got in its sounds. */
export type Lit = { word: number; part?: number }
export const partsOf = (word: string): Sounded | null => (WHOLE_WORDS.has(bare(word)) ? null : soundsOf(word))

export function useNoteVoice({ text, words }: Note) {
  const [lit, setLit] = useState<Lit | null>(null)
  const alive = useAlive()
  const turn = useRef(0)
  const timers = useRef<number[]>([])

  const quiet = useCallback(() => {
    turn.current++
    timers.current.forEach(clearTimeout)
    stopReading()
    setLit(null)
  }, [])
  useEffect(() => quiet, [quiet])

  /** While the note is read by the game: every word gets its share of the time by its letters. */
  const follow = useCallback(async () => {
    quiet()
    const mine = turn.current
    const sound = clipsOn() ? await bufferOf(text) : null
    if (!sound || !alive() || turn.current !== mine) return
    const long = words.map((word) => bare(word.text).length + 2 + (/[.,]$/.test(word.text) ? 4 : 0))
    const all = long.reduce((sum, one) => sum + one, 0)
    let before = 0
    timers.current = long.map((one, word) => {
      const at = (before / all) * sound.duration * 1000
      before += one
      return window.setTimeout(() => setLit({ word }), at)
    })
    timers.current.push(window.setTimeout(() => setLit(null), sound.duration * 1000 + 200))
  }, [alive, quiet, text, words])

  /** One word: first its sounds, if it is written as it sounds, and then all of it. */
  const hear = useCallback(
    async (word: number): Promise<void> => {
      quiet()
      stopClips()
      stopSpeaking()
      if (!voiceOn()) return
      const mine = turn.current
      const current = () => alive() && turn.current === mine
      const name = bare(words[word].text)
      const parts = partsOf(name)
      setLit({ word })
      if (parts && clipsOn()) {
        const heard = parts.flatMap(({ magic }, part) => (magic === undefined ? [part] : []))
        const clips = heard.flatMap((part, i) => [
          ...(i > 0 ? [SOUND_GAP_MS] : []),
          soundIn(parts[part].sound, SOUND_GAP_MS),
        ])
        await playLine(clips, (at) => current() && setLit({ word, part: heard[at / 2] }))
        if (current()) await pause(BREATH_MS)
        if (!current()) return
        setLit({ word })
      }
      const read = await readWord('en', name, current)
      if (!read && current()) await speak(wordSaid(name))
      if (current()) setLit(null)
    },
    [alive, quiet, words],
  )
  return { lit, follow, hear, quiet }
}
